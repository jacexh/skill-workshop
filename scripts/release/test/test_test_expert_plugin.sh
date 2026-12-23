#!/usr/bin/env bash
# Validate the hookless test-expert plugin contract and cross-track parity.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
CLAUDE_ROOT="$ROOT/plugins/test-expert"
CODEX_ROOT="$ROOT/codex-plugins/test-expert"
AGY_ROOT="$ROOT/antigravity-plugins/test-expert"

fail() {
  echo "FAIL $1" >&2
  exit 1
}

for removed in \
  "$CLAUDE_ROOT/hooks" \
  "$CODEX_ROOT/hooks" \
  "$CODEX_ROOT/codex-hooks-snippet.json" \
  "$CODEX_ROOT/scripts/install-codex-hooks.js" \
  "$AGY_ROOT/hooks" \
  "$AGY_ROOT/hooks.json"; do
  [ ! -e "$removed" ] || fail "test-expert must be hookless: ${removed#"$ROOT/"}"
done

jq -e 'has("hooks") | not' "$CODEX_ROOT/.codex-plugin/plugin.json" >/dev/null ||
  fail "Codex test-expert manifest must not declare hooks"

jq -e 'has("hooks") | not' "$AGY_ROOT/.antigravity-plugin/plugin.json" >/dev/null ||
  fail "Antigravity test-expert manifest must not declare hooks"

if rg -n 'PreToolUse|UserPromptSubmit' "$CLAUDE_ROOT" "$CODEX_ROOT" "$AGY_ROOT" >/dev/null; then
  fail "test-expert must not contain cross-workflow hook routing"
fi

CLAUDE_ROOT="$CLAUDE_ROOT" CODEX_ROOT="$CODEX_ROOT" AGY_ROOT="$AGY_ROOT" node <<'NODE'
const fs = require("fs");
const path = require("path");

const root = path.resolve(process.env.CLAUDE_ROOT, "../..");
const claudeRoot = process.env.CLAUDE_ROOT;
const codexRoot = process.env.CODEX_ROOT;
const agyRoot = process.env.AGY_ROOT;
const expectedSkills = ["designing-tests", "pruning-tests"];

function fail(message) {
  console.error(`FAIL ${message}`);
  process.exit(1);
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function frontmatter(file) {
  const raw = read(file);
  const match = raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) fail(`${file} has no YAML frontmatter`);
  const fields = {};
  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }
  return { fields, body: raw.slice(match[0].length) };
}

function markdownFiles(directory) {
  const found = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...markdownFiles(file));
    else if (entry.name.endsWith(".md")) found.push(file);
  }
  return found;
}

function relativeFiles(directory, current = directory) {
  const found = [];
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const file = path.join(current, entry.name);
    if (entry.isDirectory()) found.push(...relativeFiles(directory, file));
    else found.push(path.relative(directory, file));
  }
  return found.sort();
}

for (const tree of [claudeRoot, codexRoot, agyRoot]) {
  const names = fs.readdirSync(path.join(tree, "skills")).sort();
  if (names.join(",") !== expectedSkills.join(",")) {
    fail(`${tree} skills are ${names.join(", ")}; expected ${expectedSkills.join(", ")}`);
  }
}

for (const name of expectedSkills) {
  const claudeSkill = path.join(claudeRoot, "skills", name);
  const codexSkill = path.join(codexRoot, "skills", name);
  const agySkill = path.join(agyRoot, "skills", name);
  const claudeFile = path.join(claudeSkill, "SKILL.md");
  const codexFile = path.join(codexSkill, "SKILL.md");
  const agyFile = path.join(agySkill, "SKILL.md");
  const claude = frontmatter(claudeFile);
  const codex = frontmatter(codexFile);
  const agy = frontmatter(agyFile);

  for (const parsed of [claude, codex, agy]) {
    if (parsed.fields.name !== name) fail(`${name}: unexpected skill name ${parsed.fields.name}`);
    if (!parsed.fields.description) fail(`${name}: skill must have a discovery description`);
    if (!parsed.body.trim()) fail(`${name}: skill instructions are empty`);
  }
  if (read(claudeFile) !== read(codexFile)) fail(`${name}: Claude and Codex SKILL.md files differ`);
  if (read(claudeFile) !== read(agyFile)) fail(`${name}: Claude and Antigravity SKILL.md files differ`);

  const claudeInventory = relativeFiles(claudeSkill);
  const codexInventory = relativeFiles(codexSkill);
  const agyInventory = relativeFiles(agySkill);
  if (claudeInventory.join("\0") !== codexInventory.join("\0")) {
    fail(`${name}: Claude and Codex skill file inventories differ`);
  }
  if (claudeInventory.join("\0") !== agyInventory.join("\0")) {
    fail(`${name}: Claude and Antigravity skill file inventories differ`);
  }
  for (const relative of claudeInventory) {
    if (read(path.join(claudeSkill, relative)) !== read(path.join(codexSkill, relative))) {
      fail(`${name}: Claude and Codex skill file differs: ${relative}`);
    }
    if (read(path.join(claudeSkill, relative)) !== read(path.join(agySkill, relative))) {
      fail(`${name}: Claude and Antigravity skill file differs: ${relative}`);
    }
  }

  for (const skillRoot of [claudeSkill, codexSkill, agySkill]) {
    const reachable = new Set();
    function visit(file) {
      if (reachable.has(file)) return;
      reachable.add(file);
      const raw = read(file);
      for (const match of raw.matchAll(/\]\(([^)]+)\)/g)) {
        const target = match[1].split("#", 1)[0];
        if (!target || /^(?:https?:|mailto:)/.test(target)) continue;
        const resolved = path.resolve(path.dirname(file), target);
        if (!fs.existsSync(resolved)) fail(`${file} has broken link ${target}`);
        if (resolved.endsWith(".md")) visit(resolved);
      }
    }
    visit(path.join(skillRoot, "SKILL.md"));
    for (const file of markdownFiles(skillRoot)) {
      if (!reachable.has(file)) fail(`skill reference is unreachable: ${file}`);
    }
  }
}

const claudeManifest = JSON.parse(read(path.join(claudeRoot, ".claude-plugin", "plugin.json")));
const codexManifest = JSON.parse(read(path.join(codexRoot, ".codex-plugin", "plugin.json")));
const agyManifest = JSON.parse(read(path.join(agyRoot, ".antigravity-plugin", "plugin.json")));
const marketplace = JSON.parse(read(path.join(root, ".claude-plugin", "marketplace.json")));
const marketplaceEntry = marketplace.plugins.find((plugin) => plugin.name === "test-expert");
if (!marketplaceEntry) fail("Claude marketplace lacks test-expert");
if (new Set([claudeManifest.description, codexManifest.description, agyManifest.description, marketplaceEntry.description]).size !== 1) {
  fail("test-expert manifest descriptions drifted");
}
if (new Set([claudeManifest.version, codexManifest.version, agyManifest.version]).size !== 1) {
  fail("test-expert manifest versions drifted");
}
if (claudeManifest.name !== "test-expert" || codexManifest.name !== "test-expert" || agyManifest.name !== "test-expert") {
  fail("plugin manifests must be named test-expert");
}
if (marketplaceEntry.source !== "./plugins/test-expert") fail("Claude marketplace source is not ./plugins/test-expert");
const codexMarketplace = JSON.parse(read(path.join(root, ".agents", "plugins", "marketplace.json")));
const codexEntry = codexMarketplace.plugins.find((plugin) => plugin.name === "test-expert");
if (!codexEntry || codexEntry.source.path !== "./codex-plugins/test-expert") {
  fail("Codex marketplace lacks test-expert at ./codex-plugins/test-expert");
}
const agyMarketplace = JSON.parse(read(path.join(root, ".antigravity-plugin", "marketplace.json")));
for (const catalog of [marketplace, codexMarketplace, agyMarketplace]) {
  if (catalog.plugins.some((plugin) => plugin.name === "designing-tests")) {
    fail("a marketplace still lists the renamed designing-tests plugin");
  }
}
NODE

echo "  test-expert plugin: hookless workflow and cross-track parity correct"
