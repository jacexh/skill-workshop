#!/usr/bin/env bash
# Static packaging and resource-discovery checks, not model-behavior evidence.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
node - "$ROOT" <<'NODE'
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = process.argv[2];
const read = p => fs.readFileSync(p, "utf8");
const json = p => JSON.parse(read(p));
const skills = ["codify", "consult", "guard", "setup", "strategic-design", "tactical-design", "using-house-style", "wish"];
// These skills are user-invoked; each host declares that in its own invocation mechanism.
const userInvoked = ["setup", "wish"];
const modelDisableLine = "disable-model-invocation: true\n";
const codexOnlyFiles = userInvoked.map(s => s + "/agents/openai.yaml");
const tracks = [
  { kind: "claude", dir: "plugins/ddd-expert", manifest: ".claude-plugin/plugin.json" },
  { kind: "codex", dir: "codex-plugins/ddd-expert", manifest: ".codex-plugin/plugin.json" },
  { kind: "antigravity", dir: "antigravity-plugins/ddd-expert", manifest: ".antigravity-plugin/plugin.json" },
];

function filesUnder(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const p = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(p) : [p];
  });
}

for (const track of tracks) {
  const plugin = path.join(root, track.dir);
  if (track.kind === "claude" || track.kind === "codex") {
    const marketplace = json(path.join(root, track.kind === "codex" ? ".agents/plugins/marketplace.json" : ".claude-plugin/marketplace.json"));
    const entry = marketplace.plugins.find(p => p.name === "ddd-expert");
    assert.ok(entry, track.dir + ": marketplace entry");
    assert.equal(track.kind === "codex" ? entry.source.path : entry.source, "./" + track.dir);
  }
  const manifest = json(path.join(plugin, track.manifest));
  assert.equal(manifest.name, "ddd-expert");
  assert.ok(manifest.description.length);
  assert.equal(manifest.hooks, undefined, "DDD Expert remains hookless");
  assert.equal(fs.existsSync(path.join(plugin, "hooks")), false);
  assert.equal(fs.existsSync(path.join(plugin, "hooks.json")), false);
  assert.deepEqual(fs.readdirSync(path.join(plugin, "skills")).sort(), skills);

  for (const skill of skills) {
    const text = read(path.join(plugin, "skills", skill, "SKILL.md"));
    assert.ok(text.startsWith("---\n"), skill + ": frontmatter");
    assert.match(text, new RegExp("^name: " + skill + "$", "m"));
    assert.match(text, /^description: .+$/m);
  }

  if (track.kind === "codex") {
    assert.equal(manifest.skills, "./skills/");
    assert.ok(manifest.interface.capabilities.includes("Read"));
    assert.ok(manifest.interface.capabilities.includes("Write"));
    const prompts = manifest.interface.defaultPrompt;
    assert.ok(Array.isArray(prompts) && prompts.length > 0);
    for (const prompt of prompts) {
      const invoked = [...prompt.matchAll(/\$ddd-expert:([a-z-]+)/g)].map(m => m[1]);
      assert.ok(invoked.length > 0, "default prompt reaches a public skill");
      for (const name of invoked) assert.ok(skills.includes(name), "unknown default-prompt skill: " + name);
    }
  }

  if (track.kind === "antigravity") {
    const prompts = manifest.suggestedPrompts;
    assert.ok(Array.isArray(prompts) && prompts.length > 0);
    for (const prompt of prompts) {
      const invoked = [...prompt.matchAll(/\/ddd-expert:([a-z-]+)/g)].map(m => m[1]);
      assert.ok(invoked.length > 0, "suggested prompt reaches a public skill");
      for (const name of invoked) assert.ok(skills.includes(name), "unknown suggested prompt skill: " + name);
    }
  }

  // Check every local Markdown/script link, then walk from actual skill entries.
  // README-only resources are not discoverable from a skill execution.
  const graph = new Map();
  for (const file of filesUnder(plugin).filter(p => p.endsWith(".md"))) {
    const targets = [];
    for (const match of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1].split("#")[0];
      if (!target || /^(?:https?:|mailto:)/.test(target)) continue;
      if (file.includes("/templates/") && /<[^>]+>/.test(target)) continue;
      const resolved = path.resolve(path.dirname(file), target);
      assert.ok(resolved.startsWith(plugin + path.sep), "resource escapes plugin: " + file + " -> " + target);
      assert.ok(fs.statSync(resolved).isFile(), "missing linked resource: " + resolved);
      targets.push(resolved);
    }
    graph.set(file, targets);
  }

  function reachable(entries) {
    const visited = new Set();
    const pending = [...entries];
    while (pending.length) {
      const file = pending.pop();
      if (visited.has(file)) continue;
      visited.add(file);
      pending.push(...(graph.get(file) || []));
    }
    return visited;
  }
  const entries = skills.map(s => path.join(plugin, "skills", s, "SKILL.md"));
  const reached = reachable(entries);
  // The workflow contract and every House Style file must be reachable from a skill entry.
  for (const dir of ["references", "skills"]) {
    for (const file of filesUnder(path.join(plugin, dir)).filter(p => p.endsWith(".md"))) {
      assert.ok(reached.has(file), "resource unreachable from skills: " + file);
    }
  }
}

for (const [i, skill] of userInvoked.entries()) {
  const claudeSkill = read(path.join(root, tracks[0].dir, "skills", skill, "SKILL.md"));
  const agySkill = read(path.join(root, tracks[2].dir, "skills", skill, "SKILL.md"));
  assert.ok(claudeSkill.includes("\n" + modelDisableLine), "Claude " + skill + " is user-invoked");
  assert.ok(agySkill.includes("\n" + modelDisableLine), "Antigravity " + skill + " is user-invoked");
  assert.match(read(path.join(root, tracks[1].dir, "skills", codexOnlyFiles[i])), /allow_implicit_invocation: false/,
    "Codex " + skill + " is user-invoked");
}

// All three packages share the same skills, references, and scripts.
for (const dir of ["skills", "references", "scripts"]) {
  const claudeDir = path.join(root, tracks[0].dir, dir);
  const codexDir = path.join(root, tracks[1].dir, dir);
  const agyDir = path.join(root, tracks[2].dir, dir);
  const inventory = base => filesUnder(base).map(p => path.relative(base, p)).sort();
  const claudeInventory = inventory(claudeDir);
  const codexInventory = inventory(codexDir).filter(f => dir !== "skills" || !codexOnlyFiles.includes(f));
  const agyInventory = inventory(agyDir);
  assert.deepEqual(claudeInventory, codexInventory, dir + ": Claude/Codex mirror inventory");
  assert.deepEqual(claudeInventory, agyInventory, dir + ": Claude/Antigravity mirror inventory");
  for (const relative of claudeInventory) {
    const claudeText = read(path.join(claudeDir, relative));
    assert.equal(claudeText.replace(modelDisableLine, ""), read(path.join(codexDir, relative)), dir + "/" + relative + ": Claude/Codex mirror content");
    assert.equal(claudeText, read(path.join(agyDir, relative)), dir + "/" + relative + ": Claude/Antigravity mirror content");
  }
}
const claude = json(path.join(root, tracks[0].dir, tracks[0].manifest));
const codex = json(path.join(root, tracks[1].dir, tracks[1].manifest));
const agy = json(path.join(root, tracks[2].dir, tracks[2].manifest));
assert.equal(claude.description, codex.description);
assert.equal(claude.description, agy.description);
assert.equal(claude.version, codex.version);
assert.equal(claude.version, agy.version);
console.log("PASS ddd-expert packaging, mirrors, and reachable resources (static checks)");
NODE
