#!/usr/bin/env bash
# Package Antigravity plugins into deterministic .zip release archives and
# update .antigravity-plugin/marketplace.json with release download URLs and
# SHA-256 checksums.
#
# Inputs (env):
#   NEXT                 — release version without leading 'v', e.g. "1.24.0" (required)
#   OUT_DIR              — directory where <name>-v<NEXT>.zip archives are written (required)
#   ANTIGRAVITY_PLUGINS  — space-separated changed plugin names under antigravity-plugins/ (optional)
#   REPO                 — GitHub owner/repo for download URLs (default: jacexh/skill-workshop)
#
# Behavior:
#   - Always sets .antigravity-plugin/marketplace.json .version = $NEXT.
#   - Removes catalog entries whose antigravity-plugins/<name> directory no longer exists.
#   - Packages every plugin in ANTIGRAVITY_PLUGINS (when present), plus any existing
#     plugin under antigravity-plugins/* not yet recorded with a non-empty source.sha256.
#   - Preserves unchanged plugins' existing version, url, and sha256 in the catalog.
set -euo pipefail

NEXT="${NEXT:-}"
OUT_DIR="${OUT_DIR:-}"
ANTIGRAVITY_PLUGINS="${ANTIGRAVITY_PLUGINS:-}"
REPO="${REPO:-jacexh/skill-workshop}"

if [ -z "$NEXT" ]; then
  echo "ERROR: NEXT env var required" >&2
  exit 2
fi
if [ -z "$OUT_DIR" ]; then
  echo "ERROR: OUT_DIR env var required" >&2
  exit 2
fi

MK=".antigravity-plugin/marketplace.json"
[ -f "$MK" ] || { echo "ERROR: $MK not found" >&2; exit 3; }

mkdir -p "$OUT_DIR"

python3 - "$NEXT" "$OUT_DIR" "$REPO" "$MK" "$ANTIGRAVITY_PLUGINS" <<'PY'
import hashlib
import json
import os
import stat
import sys
import zipfile
from pathlib import Path

next_ver, out_dir, repo, mk_path, requested_raw = sys.argv[1:6]
root = Path.cwd()
plugins_root = root / "antigravity-plugins"
mk_file = Path(mk_path)
out_path = Path(out_dir)

catalog = json.loads(mk_file.read_text(encoding="utf-8"))
catalog["version"] = next_ver

existing_entries = {
    entry["name"]: entry
    for entry in catalog.get("plugins", [])
    if isinstance(entry, dict) and entry.get("name")
}

# Discover currently existing Antigravity plugins.
present_plugins = set()
if plugins_root.is_dir():
    for child in sorted(plugins_root.iterdir()):
        if child.is_dir() and (child / ".antigravity-plugin" / "plugin.json").is_file():
            present_plugins.add(child.name)

# Prune deleted plugins from catalog.
for name in list(existing_entries.keys()):
    if name not in present_plugins:
        del existing_entries[name]

to_package = set()
for name in requested_raw.split():
    if name not in present_plugins:
        print(f"WARN: antigravity-plugins/{name} missing — skipping Antigravity package for '{name}'", file=sys.stderr)
        continue
    to_package.add(name)

# Backfill any existing plugin that does not yet have a published sha256 in the catalog.
for name in sorted(present_plugins):
    entry = existing_entries.get(name)
    sha = ((entry or {}).get("source") or {}).get("sha256") if isinstance(entry, dict) else None
    if not sha:
        to_package.add(name)

FIXED_DATE = (2026, 1, 1, 0, 0, 0)

def build_deterministic_zip(plugin_dir: Path, plugin_name: str, zip_path: Path) -> str:
    files = []
    for dirpath, dirnames, filenames in os.walk(plugin_dir):
        dirnames.sort()
        filenames.sort()
        for fname in filenames:
            full = Path(dirpath) / fname
            if full.is_symlink():
                raise RuntimeError(f"symlinks are not supported in plugin archives: {full}")
            files.append(full)

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for full in files:
            rel = full.relative_to(plugin_dir).as_posix()
            arcname = f"{plugin_name}/{rel}"
            info = zipfile.ZipInfo(filename=arcname, date_time=FIXED_DATE)
            info.compress_type = zipfile.ZIP_DEFLATED
            mode = full.stat().st_mode
            perms = 0o755 if (mode & stat.S_IXUSR) else 0o644
            info.external_attr = (stat.S_IFREG | perms) << 16
            zf.writestr(info, full.read_bytes())

    digest = hashlib.sha256()
    with zip_path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()

for name in sorted(to_package):
    plugin_dir = plugins_root / name
    manifest = json.loads((plugin_dir / ".antigravity-plugin" / "plugin.json").read_text(encoding="utf-8"))
    zip_name = f"{name}-v{next_ver}.zip"
    zip_path = out_path / zip_name
    sha256 = build_deterministic_zip(plugin_dir, name, zip_path)
    url = f"https://github.com/{repo}/releases/download/v{next_ver}/{zip_name}"
    existing_entries[name] = {
        "name": name,
        "description": manifest["description"],
        "version": manifest["version"],
        "source": {
            "source": "url",
            "url": url,
            "sha256": sha256,
        },
    }

catalog["plugins"] = [existing_entries[name] for name in sorted(existing_entries.keys())]
mk_file.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
PY
