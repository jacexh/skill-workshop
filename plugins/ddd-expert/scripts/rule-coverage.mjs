#!/usr/bin/env node
// Report which Business Rules and Policies of one Model a test cites.
// A test cites them on a comment line: `Rule: <name>[, <name>]` or `Policy: <name>[, <name>]`.

import fs from "node:fs";
import path from "node:path";

const usage = "usage: rule-coverage.mjs <model.md> --tests <path> [--tests <path>]... [--rule <name>]...";
const argv = process.argv.slice(2);
const testPaths = [];
// --rule names a Business Rule or Policy that the current change realizes: it must be cited.
const required = [];
const positional = [];
for (let index = 0; index < argv.length; index += 1) {
  if (argv[index] === "--tests" && argv[index + 1]) testPaths.push(argv[++index]);
  else if (argv[index] === "--rule" && argv[index + 1]) required.push(argv[++index].trim());
  else if (argv[index].startsWith("--")) { console.error(usage); process.exit(2); }
  else positional.push(argv[index]);
}
if (positional.length !== 1 || testPaths.length === 0) { console.error(usage); process.exit(2); }

let source;
try {
  source = fs.readFileSync(positional[0], "utf8");
} catch (error) {
  console.error(`unable to read Model: ${error.message}`);
  process.exit(2);
}

function plain(value) {
  return value.replace(/[*_`~]/g, "").replace(/\s+/g, " ").trim();
}

// Model: each Business Rule with its owning Root subsection, and each Policy.
const owners = new Map();
const policies = [];
{
  let section = null;
  let owner = null;
  for (const line of source.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    if (/^##\s/.test(line)) { section = line.trim(); owner = null; continue; }
    const heading = line.match(/^###\s+(.+)$/);
    if (heading) { owner = plain(heading[1]); continue; }
    const entry = line.match(/^-\s+\*\*(.+?)\*\*/);
    if (!entry) continue;
    const name = plain(entry[1]).replace(/:$/, "").trim();
    if (section === "## Business Rules") owners.set(name, owner ?? "Business Rules");
    if (section === "## Policies") policies.push(name);
  }
}
const known = new Set([...owners.keys(), ...policies]);

// Test files by the naming of the supported languages, under each --tests path.
const TEST_FILE = /(?:_test\.go|(?:^|\/)test_[^/]*\.py|_test\.py|\.(?:test|spec)\.[cm]?[jt]sx?)$/;
const TEST_DIRECTORY = /(?:^|\/)(?:tests?|__tests__)\//;
const SKIPPED = new Set([".git", "node_modules", "vendor", "dist", "build", ".venv", "__pycache__"]);
function testFiles(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  return fs.readdirSync(target, { withFileTypes: true }).flatMap((entry) => {
    const next = path.join(target, entry.name);
    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : testFiles(next);
    const posix = next.split(path.sep).join("/");
    return TEST_FILE.test(posix) || TEST_DIRECTORY.test(posix) ? [next] : [];
  });
}

const cited = new Map();
const unknown = [];
let fileCount = 0;
for (const target of testPaths) {
  if (!fs.existsSync(target)) {
    console.error(`unable to read tests: ${target} does not exist`);
    process.exit(2);
  }
  for (const file of testFiles(target)) {
    fileCount += 1;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      const marker = line.match(/(?:^|[^\w])(?:Rules?|Polic(?:y|ies)):\s*(.+)$/);
      if (!marker) return;
      const where = `${file}:${index + 1}`;
      for (const piece of marker[1].replace(/\s*(?:\*\/|-->)\s*$/, "").split(",")) {
        const name = plain(piece).replace(/^["']+|["'.]+$/g, "").trim();
        if (name === "") continue;
        if (!known.has(name)) { unknown.push(`${where} cites "${name}"`); continue; }
        if (!cited.has(name)) cited.set(name, []);
        cited.get(name).push(where);
      }
    });
  }
}

function report(title, names) {
  if (names.length === 0) return;
  const missing = names.filter((name) => !cited.has(name));
  console.log(`${title}: ${names.length - missing.length} of ${names.length} cited by a test`);
  for (const name of missing) console.log(`  no test: "${name}"`);
}
for (const owner of new Set(owners.values())) {
  report(owner, [...owners].filter(([, value]) => value === owner).map(([name]) => name));
}
report("Policies", policies);
for (const entry of unknown) console.log(`note: ${entry}, which is not a Business Rule or Policy in the Model`);

const failures = [];
for (const name of required) {
  if (!known.has(name)) failures.push(`--rule "${name}" is not a Business Rule or Policy in the Model`);
  else if (!cited.has(name)) failures.push(`"${name}" is cited by no test`);
}
if (failures.length > 0) {
  for (const failure of failures) console.error(`uncovered: ${failure}`);
  process.exit(1);
}
console.log(`${cited.size} of ${known.size} Business Rules and Policies are cited in ${fileCount} test files`);
