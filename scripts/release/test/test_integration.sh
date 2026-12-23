#!/usr/bin/env bash
# Integration: simulate the workflow's Step 2/3/4/5 chain on a fresh git repo,
# verify the resulting NEXT, plugin lists, manifest state, and Antigravity
# release archive + marketplace.json are consistent.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPTS="$HERE/.."

dir=$(mktemp -d)
cd "$dir"
git init -q
git config user.email t@t
git config user.name t

# Seed marketplaces + 2 Claude, 2 Codex, and 2 Antigravity plugins
mkdir -p .claude-plugin .antigravity-plugin .agents/plugins \
         plugins/alpha/.claude-plugin plugins/beta/.claude-plugin \
         codex-plugins/alpha/.codex-plugin codex-plugins/beta/.codex-plugin \
         antigravity-plugins/alpha/.antigravity-plugin antigravity-plugins/alpha/skills/s1 \
         antigravity-plugins/beta/.antigravity-plugin antigravity-plugins/beta/skills/s2
cat > .claude-plugin/marketplace.json <<JSON
{
  "name": "test-mk",
  "metadata": { "version": "1.11.0" },
  "plugins": [
    { "name": "alpha", "version": "1.11.0" },
    { "name": "beta",  "version": "1.6.2" }
  ]
}
JSON
cat > .antigravity-plugin/marketplace.json <<JSON
{
  "name": "test-mk-antigravity",
  "version": "1.11.0",
  "plugins": [
    {
      "name": "beta",
      "description": "Beta plugin",
      "version": "1.6.2",
      "source": {
        "source": "url",
        "url": "https://github.com/jacexh/skill-workshop/releases/download/v1.6.2/beta-v1.6.2.zip",
        "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
      }
    }
  ]
}
JSON
echo '{"name":"alpha","version":"1.11.0"}' > plugins/alpha/.claude-plugin/plugin.json
echo '{"name":"beta","version":"1.6.2"}'  > plugins/beta/.claude-plugin/plugin.json
echo '{"name":"alpha","version":"1.11.0"}' > codex-plugins/alpha/.codex-plugin/plugin.json
echo '{"name":"beta","version":"1.6.2"}'  > codex-plugins/beta/.codex-plugin/plugin.json
echo '{"$schema":"https://antigravity.google/schemas/v1/plugin.json","name":"alpha","displayName":"Alpha","version":"1.11.0","description":"Alpha plugin"}' > antigravity-plugins/alpha/.antigravity-plugin/plugin.json
echo '{"$schema":"https://antigravity.google/schemas/v1/plugin.json","name":"beta","displayName":"Beta","version":"1.6.2","description":"Beta plugin"}' > antigravity-plugins/beta/.antigravity-plugin/plugin.json
printf -- '---\nname: s1\ndescription: s1\n---\nbody\n' > antigravity-plugins/alpha/skills/s1/SKILL.md
printf -- '---\nname: s2\ndescription: s2\n---\nbody\n' > antigravity-plugins/beta/skills/s2/SKILL.md
echo '{"name":"test-mk-codex"}' > .agents/plugins/marketplace.json

git add -A && git commit -q -m baseline
git tag v1.12.0

# Now make a change: only plugins/alpha/ touched
echo "skill change" >> plugins/alpha/skill.md
git add -A && git commit -q -m "feat(alpha): tweak"

# Step 2: compute next
out=$(BRANCH=feat/alpha-tweak bash "$SCRIPTS/compute-next-version.sh")
NEXT=$(echo "$out" | grep ^NEXT= | cut -d= -f2)
PREV=$(echo "$out" | grep ^PREV_TAG= | cut -d= -f2)
[ "$NEXT" = "1.12.1" ] || { echo "FAIL NEXT=$NEXT (want 1.12.1)"; exit 1; }
[ "$PREV" = "v1.12.0" ] || { echo "FAIL PREV=$PREV"; exit 1; }

# Step 3: detect changed
out=$(bash "$SCRIPTS/detect-changed-plugins.sh" "$PREV")
CLAUDE=$(echo "$out" | grep ^CLAUDE_PLUGINS= | cut -d= -f2-)
CODEX=$(echo "$out" | grep ^CODEX_PLUGINS= | cut -d= -f2-)
ANTIGRAVITY=$(echo "$out" | grep ^ANTIGRAVITY_PLUGINS= | cut -d= -f2-)
[ "$CLAUDE" = "alpha" ] || { echo "FAIL CLAUDE=$CLAUDE"; exit 1; }
[ "$CODEX" = "alpha" ] || { echo "FAIL CODEX=$CODEX"; exit 1; }
[ "$ANTIGRAVITY" = "alpha" ] || { echo "FAIL ANTIGRAVITY=$ANTIGRAVITY"; exit 1; }

# Step 4: bump
NEXT="$NEXT" CLAUDE_PLUGINS="$CLAUDE" CODEX_PLUGINS="$CODEX" ANTIGRAVITY_PLUGINS="$ANTIGRAVITY" \
  bash "$SCRIPTS/bump-versions.sh"

# Step 5: package Antigravity release archives and update catalog
OUT_DIR="$dir/release-assets"
NEXT="$NEXT" ANTIGRAVITY_PLUGINS="$ANTIGRAVITY" OUT_DIR="$OUT_DIR" \
  bash "$SCRIPTS/package-antigravity.sh"

# Verify final state
[ "$(jq -r .metadata.version .claude-plugin/marketplace.json)" = "1.12.1" ] \
  || { echo "FAIL metadata.version"; exit 1; }
[ "$(jq -r .version .antigravity-plugin/marketplace.json)" = "1.12.1" ] \
  || { echo "FAIL antigravity marketplace version"; exit 1; }
[ "$(jq -r '.plugins[]|select(.name=="alpha").version' .claude-plugin/marketplace.json)" = "1.12.1" ] \
  || { echo "FAIL alpha mk entry"; exit 1; }
[ "$(jq -r '.plugins[]|select(.name=="beta").version' .claude-plugin/marketplace.json)" = "1.6.2" ] \
  || { echo "FAIL beta mk entry should stay"; exit 1; }
[ "$(jq -r .version plugins/alpha/.claude-plugin/plugin.json)" = "1.12.1" ] \
  || { echo "FAIL alpha plugin.json"; exit 1; }
[ "$(jq -r .version plugins/beta/.claude-plugin/plugin.json)" = "1.6.2" ] \
  || { echo "FAIL beta plugin.json should stay"; exit 1; }
[ "$(jq -r .version codex-plugins/alpha/.codex-plugin/plugin.json)" = "1.12.1" ] \
  || { echo "FAIL codex/alpha should sync with Claude alpha"; exit 1; }
[ "$(jq -r .version antigravity-plugins/alpha/.antigravity-plugin/plugin.json)" = "1.12.1" ] \
  || { echo "FAIL antigravity/alpha should sync with Claude alpha"; exit 1; }
[ "$(jq -r .version antigravity-plugins/beta/.antigravity-plugin/plugin.json)" = "1.6.2" ] \
  || { echo "FAIL antigravity/beta should stay"; exit 1; }
[ -f "$OUT_DIR/alpha-v1.12.1.zip" ] \
  || { echo "FAIL missing alpha-v1.12.1.zip"; exit 1; }
[ ! -f "$OUT_DIR/beta-v1.12.1.zip" ] \
  || { echo "FAIL unchanged beta should not be packaged"; exit 1; }
alpha_sha=$(sha256sum "$OUT_DIR/alpha-v1.12.1.zip" | awk '{print $1}')
[ "$(jq -r '.plugins[]|select(.name=="alpha").source.sha256' .antigravity-plugin/marketplace.json)" = "$alpha_sha" ] \
  || { echo "FAIL alpha sha256 mismatch in antigravity marketplace"; exit 1; }
[ "$(jq -r '.plugins[]|select(.name=="beta").source.sha256' .antigravity-plugin/marketplace.json)" = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" ] \
  || { echo "FAIL beta sha256 should remain untouched"; exit 1; }
[ "$(cat .agents/plugins/marketplace.json)" = '{"name":"test-mk-codex"}' ] \
  || { echo "FAIL .agents marketplace must not be touched"; exit 1; }

echo "  integration: full pipeline correct"
