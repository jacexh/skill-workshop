#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/../package-antigravity.sh"

setup_repo() {
  local dir
  dir=$(mktemp -d)
  mkdir -p "$dir/.antigravity-plugin" \
           "$dir/antigravity-plugins/alpha/.antigravity-plugin" \
           "$dir/antigravity-plugins/alpha/skills/s1" \
           "$dir/antigravity-plugins/beta/.antigravity-plugin" \
           "$dir/antigravity-plugins/beta/skills/s2"
  cat > "$dir/.antigravity-plugin/marketplace.json" <<'JSON'
{
  "name": "skill-workshop-antigravity",
  "owner": { "name": "xuhao" },
  "description": "Test marketplace",
  "version": "1.0.0",
  "plugins": []
}
JSON
  cat > "$dir/antigravity-plugins/alpha/.antigravity-plugin/plugin.json" <<'JSON'
{
  "$schema": "https://antigravity.google/schemas/v1/plugin.json",
  "name": "alpha",
  "displayName": "Alpha",
  "version": "1.1.0",
  "description": "Alpha plugin",
  "author": { "name": "xuhao" },
  "license": "MIT"
}
JSON
  cat > "$dir/antigravity-plugins/alpha/skills/s1/SKILL.md" <<'MD'
---
name: s1
description: Alpha skill
---
Alpha body
MD
  cat > "$dir/antigravity-plugins/beta/.antigravity-plugin/plugin.json" <<'JSON'
{
  "$schema": "https://antigravity.google/schemas/v1/plugin.json",
  "name": "beta",
  "displayName": "Beta",
  "version": "1.0.0",
  "description": "Beta plugin",
  "author": { "name": "xuhao" },
  "license": "MIT"
}
JSON
  cat > "$dir/antigravity-plugins/beta/skills/s2/SKILL.md" <<'MD'
---
name: s2
description: Beta skill
---
Beta body
MD
  echo "$dir"
}

assert_eq() {
  if [ "$1" != "$2" ]; then
    echo "  FAIL: expected '$2', got '$1'"
    exit 1
  fi
}

# Case 1: first release with empty catalog backfills all existing plugins
dir=$(setup_repo)
out1="$dir/out1"
( cd "$dir" && NEXT=1.1.0 OUT_DIR="$out1" ANTIGRAVITY_PLUGINS="alpha" REPO="acme/workshop" bash "$SCRIPT" )
[ -f "$out1/alpha-v1.1.0.zip" ] || { echo "FAIL missing alpha zip"; exit 1; }
[ -f "$out1/beta-v1.1.0.zip" ] || { echo "FAIL missing backfilled beta zip"; exit 1; }
alpha_sha=$(sha256sum "$out1/alpha-v1.1.0.zip" | awk '{print $1}')
beta_sha=$(sha256sum "$out1/beta-v1.1.0.zip" | awk '{print $1}')
assert_eq "$(jq -r .version "$dir/.antigravity-plugin/marketplace.json")" "1.1.0"
assert_eq "$(jq -r '.plugins[]|select(.name=="alpha").source.url' "$dir/.antigravity-plugin/marketplace.json")" "https://github.com/acme/workshop/releases/download/v1.1.0/alpha-v1.1.0.zip"
assert_eq "$(jq -r '.plugins[]|select(.name=="alpha").source.sha256' "$dir/.antigravity-plugin/marketplace.json")" "$alpha_sha"
assert_eq "$(jq -r '.plugins[]|select(.name=="beta").source.url' "$dir/.antigravity-plugin/marketplace.json")" "https://github.com/acme/workshop/releases/download/v1.1.0/beta-v1.1.0.zip"
assert_eq "$(jq -r '.plugins[]|select(.name=="beta").source.sha256' "$dir/.antigravity-plugin/marketplace.json")" "$beta_sha"

# Validate generated archive with agy CLI if available
if command -v agy >/dev/null 2>&1; then
  agy plugin validate "$out1/alpha-v1.1.0.zip" --strict >/dev/null
  agy plugin validate "$out1/beta-v1.1.0.zip" --strict >/dev/null
fi

# Case 2: subsequent release changing only alpha preserves beta's previous url/sha256/version
out2="$dir/out2"
jq '.version = "1.2.0"' "$dir/antigravity-plugins/alpha/.antigravity-plugin/plugin.json" > "$dir/tmp.json"
mv "$dir/tmp.json" "$dir/antigravity-plugins/alpha/.antigravity-plugin/plugin.json"
echo "more" >> "$dir/antigravity-plugins/alpha/skills/s1/SKILL.md"
( cd "$dir" && NEXT=1.2.0 OUT_DIR="$out2" ANTIGRAVITY_PLUGINS="alpha" REPO="acme/workshop" bash "$SCRIPT" )
[ -f "$out2/alpha-v1.2.0.zip" ] || { echo "FAIL missing alpha v1.2.0 zip"; exit 1; }
[ ! -f "$out2/beta-v1.2.0.zip" ] || { echo "FAIL unchanged beta should not be repackaged"; exit 1; }
alpha_sha2=$(sha256sum "$out2/alpha-v1.2.0.zip" | awk '{print $1}')
assert_eq "$(jq -r '.plugins[]|select(.name=="alpha").version' "$dir/.antigravity-plugin/marketplace.json")" "1.2.0"
assert_eq "$(jq -r '.plugins[]|select(.name=="alpha").source.url' "$dir/.antigravity-plugin/marketplace.json")" "https://github.com/acme/workshop/releases/download/v1.2.0/alpha-v1.2.0.zip"
assert_eq "$(jq -r '.plugins[]|select(.name=="alpha").source.sha256' "$dir/.antigravity-plugin/marketplace.json")" "$alpha_sha2"
assert_eq "$(jq -r '.plugins[]|select(.name=="beta").version' "$dir/.antigravity-plugin/marketplace.json")" "1.0.0"
assert_eq "$(jq -r '.plugins[]|select(.name=="beta").source.url' "$dir/.antigravity-plugin/marketplace.json")" "https://github.com/acme/workshop/releases/download/v1.1.0/beta-v1.1.0.zip"
assert_eq "$(jq -r '.plugins[]|select(.name=="beta").source.sha256' "$dir/.antigravity-plugin/marketplace.json")" "$beta_sha"

# Case 3: deterministic output — re-running produces identical zip hash and catalog
out2b="$dir/out2b"
before_mk=$(sha256sum "$dir/.antigravity-plugin/marketplace.json" | awk '{print $1}')
( cd "$dir" && NEXT=1.2.0 OUT_DIR="$out2b" ANTIGRAVITY_PLUGINS="alpha" REPO="acme/workshop" bash "$SCRIPT" )
alpha_sha2b=$(sha256sum "$out2b/alpha-v1.2.0.zip" | awk '{print $1}')
after_mk=$(sha256sum "$dir/.antigravity-plugin/marketplace.json" | awk '{print $1}')
assert_eq "$alpha_sha2b" "$alpha_sha2"
assert_eq "$after_mk" "$before_mk"

# Case 4: deleted plugin is pruned from catalog
out3="$dir/out3"
rm -rf "$dir/antigravity-plugins/beta"
( cd "$dir" && NEXT=1.2.1 OUT_DIR="$out3" ANTIGRAVITY_PLUGINS="" REPO="acme/workshop" bash "$SCRIPT" )
assert_eq "$(jq -r '[.plugins[].name] | join(",")' "$dir/.antigravity-plugin/marketplace.json")" "alpha"

echo "  4 cases passed"
