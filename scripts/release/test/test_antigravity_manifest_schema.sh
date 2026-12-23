#!/usr/bin/env bash
# Validate Antigravity plugin manifests, subagent tool isolation, README install
# commands, and catalog schema, plus `agy plugin validate --strict` when installed.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
MARKETPLACE="$ROOT/.antigravity-plugin/marketplace.json"
ROOT_README="$ROOT/README.md"

[ -f "$MARKETPLACE" ] || { echo "FAIL missing $MARKETPLACE"; exit 1; }
jq -e '
  (.name | type == "string" and length > 0) and
  (.version | type == "string" and length > 0) and
  (.plugins | type == "array")
' "$MARKETPLACE" >/dev/null || {
  echo "FAIL invalid .antigravity-plugin/marketplace.json top-level schema"
  exit 1
}

# Every populated entry in .antigravity-plugin/marketplace.json must use https url + 64-hex sha256.
jq -e '
  all(.plugins[];
    (.name | type == "string" and length > 0) and
    (.version | type == "string" and length > 0) and
    (.description | type == "string" and length > 0) and
    (.source.source == "url") and
    (.source.url | type == "string" and startswith("https://")) and
    (.source.sha256 | type == "string" and test("^[0-9a-f]{64}$"))
  )
' "$MARKETPLACE" >/dev/null || {
  echo "FAIL .antigravity-plugin/marketplace.json contains invalid plugin source entry"
  exit 1
}

plugins_found=0
for plugin_dir in "$ROOT"/antigravity-plugins/*; do
  [ -d "$plugin_dir" ] || continue
  plugins_found=$((plugins_found + 1))
  name=$(basename "$plugin_dir")
  manifest="$plugin_dir/.antigravity-plugin/plugin.json"

  [ -f "$manifest" ] || { echo "FAIL $name manifest missing at $manifest"; exit 1; }
  jq -e --arg n "$name" '
    .["$schema"] == "https://antigravity.google/schemas/v1/plugin.json" and
    .name == $n and
    (.displayName | type == "string" and length > 0) and
    (.version | type == "string" and length > 0) and
    (.description | type == "string" and length > 0) and
    (.license | type == "string" and length > 0) and
    (.repository | type == "string" and startswith("https://")) and
    (.suggestedPrompts | type == "array" and length > 0)
  ' "$manifest" >/dev/null || {
    echo "FAIL $name .antigravity-plugin/plugin.json missing required Antigravity fields"
    exit 1
  }

  # Native Antigravity plugins must not reference Claude/Codex hook internals.
  if grep -R -n -E 'CLAUDE_PLUGIN_ROOT|hook-runtime\.js' "$plugin_dir" >/dev/null; then
    echo "FAIL $name Antigravity plugin source must not reference CLAUDE_PLUGIN_ROOT or hook-runtime.js"
    exit 1
  fi

  # Published docs must include the direct GitHub subdirectory install command
  # and must not tell users to pass a GitHub Release .zip URL to `agy plugin install`.
  expected_install="agy plugin install https://github.com/jacexh/skill-workshop/tree/main/antigravity-plugins/${name}"
  if [ -f "$ROOT_README" ] && ! grep -Fq "$expected_install" "$ROOT_README"; then
    echo "FAIL root README missing Antigravity install command: $expected_install"
    exit 1
  fi
  if [ -f "$ROOT_README" ] && grep -Eq 'agy plugin install https://github\.com/.*/releases/download/' "$ROOT_README"; then
    echo "FAIL root README must not instruct installing GitHub Release .zip URLs with agy plugin install"
    exit 1
  fi
  readme="$plugin_dir/README.md"
  [ -f "$readme" ] || { echo "FAIL $name missing README.md"; exit 1; }
  if ! grep -Fq "$expected_install" "$readme"; then
    echo "FAIL $name README missing Antigravity install command: $expected_install"
    exit 1
  fi
  if grep -Eq 'agy plugin install https://github\.com/.*/releases/download/' "$readme"; then
    echo "FAIL $name README must not instruct installing GitHub Release .zip URLs with agy plugin install"
    exit 1
  fi

  # Validate with native agy CLI when available.
  if command -v agy >/dev/null 2>&1; then
    agy plugin validate "$plugin_dir" --strict >/dev/null
  fi
done

[ "$plugins_found" -gt 0 ] || { echo "FAIL no Antigravity plugins found"; exit 1; }

# Verify ddd-expert native Antigravity subagent tool isolation and prompt body parity.
ROOT="$ROOT" node <<'NODE'
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = process.env.ROOT;

function splitFrontmatter(file) {
  const raw = fs.readFileSync(file, "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(match, file + ": expected YAML frontmatter");
  return { fm: match[1], body: match[2].trim() };
}

for (const agentName of ["advisor", "auditor"]) {
  const claude = splitFrontmatter(path.join(root, "plugins/ddd-expert/agents", agentName + ".md"));
  const agy = splitFrontmatter(path.join(root, "antigravity-plugins/ddd-expert/agents", agentName + ".md"));
  assert.equal(agy.body, claude.body, agentName + ": prompt body must match Claude track");
  assert.ok(!agy.fm.includes("disallowedTools:"), agentName + ": Antigravity agent must use tools allowlist, not disallowedTools");
  assert.match(agy.fm, /^subagent: true$/m, agentName + ": must set subagent: true");
  assert.match(agy.fm, /^mainAgent: false$/m, agentName + ": must set mainAgent: false");
  assert.match(agy.fm, /^tools:\n/m, agentName + ": must declare explicit tools allowlist");
}

const advisorFm = splitFrontmatter(path.join(root, "antigravity-plugins/ddd-expert/agents/advisor.md")).fm;
assert.match(advisorFm, /^excludeDefaultComponents: true$/m, "advisor: must exclude default components");
for (const forbidden of ["read_file", "run_command", "write_file", "edit_file", "grep_search", "find_by_name", "invoke_subagent"]) {
  assert.ok(!advisorFm.includes(forbidden), "advisor must not allow " + forbidden);
}

const auditorFm = splitFrontmatter(path.join(root, "antigravity-plugins/ddd-expert/agents/auditor.md")).fm;
for (const required of ["read_file", "send_message"]) {
  assert.ok(auditorFm.includes(required), "auditor must allow " + required);
}
for (const forbidden of ["write_file", "edit_file", "invoke_subagent", "define_subagent"]) {
  assert.ok(!auditorFm.includes(forbidden), "auditor must not allow " + forbidden);
}
NODE

echo "  antigravity manifests: schema-compatible and subagent isolation verified"
