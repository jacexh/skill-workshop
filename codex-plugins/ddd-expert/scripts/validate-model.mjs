#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const usage = "usage: validate-model.mjs <model.md> [--root <Aggregate Root>] [--transitions]";
const arguments_ = process.argv.slice(2);
// --root names the Aggregate Root whose description a write completed: every Business Rule
// of that Root must then be cited by a Behavior.
let completedRoot = null;
// --transitions prints each object's Lifecycle State transitions as one table.
let showTransitions = false;
const positional = [];
for (let index = 0; index < arguments_.length; index += 1) {
  if (arguments_[index] === "--root" && arguments_[index + 1]) completedRoot = arguments_[++index].trim();
  else if (arguments_[index] === "--transitions") showTransitions = true;
  else if (arguments_[index].startsWith("--")) { console.error(usage); process.exit(2); }
  else positional.push(arguments_[index]);
}
if (positional.length !== 1) { console.error(usage); process.exit(2); }

const file = positional[0];
let source;
try {
  source = fs.readFileSync(file, "utf8");
} catch (error) {
  console.error(`unable to read Model: ${error.message}`);
  process.exit(2);
}

// An error is a name that resolves nowhere: the artifacts contradict each other.
// A note is a gap that review must judge: the artifacts may still be correct.
const errors = [];
const notes = [];

function plain(value) {
  return value
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function linesOf(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
}

function quoted(text) {
  return [...text.matchAll(/`([^`]+)`/g)].map((match) => match[1].trim());
}

// Model: the names of the `- **Name:** ...` entries under one `## ` section.
function entryNames(lines, heading, label) {
  const names = new Set();
  let inside = false;
  for (const line of lines) {
    if (/^##\s/.test(line)) {
      inside = line.trim() === heading;
      continue;
    }
    const entry = inside && line.match(/^-\s+\*\*(.+?)\*\*/);
    if (!entry) continue;
    const name = plain(entry[1]).replace(/:$/, "").trim();
    if (names.has(name)) errors.push(`duplicate ${label} "${name}"`);
    names.add(name);
  }
  return names;
}

const modelLines = linesOf(source);
const rules = entryNames(modelLines, "## Business Rules", "Business Rule");
const policies = entryNames(modelLines, "## Policies", "Policy");
entryNames(modelLines, "## Read Needs", "Read Need");
entryNames(modelLines, "## Delivery Constraints", "Delivery Constraint");

// Owners: each Business Rule sits in the `### <Aggregate Root>` subsection of the Root that
// decides it. A Model with no such subsection has the earlier flat shape.
const roots = new Set();
const ruleOwner = new Map();
const subsections = [];
{
  let section = null;
  let owner = null;
  for (const line of modelLines) {
    if (/^##\s/.test(line)) { section = line.trim(); owner = null; continue; }
    if (section === "## Aggregate Roots") {
      const trimmed = line.trim();
      if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) continue;
      const name = plain(trimmed.slice(1, -1).split("|")[0]);
      if (name !== "" && name !== "Aggregate Root" && !/^:?-{3,}/.test(name)) roots.add(name);
    }
    if (section !== "## Business Rules") continue;
    const heading = line.match(/^###\s+(.+)$/);
    if (heading) { owner = plain(heading[1]); subsections.push(owner); continue; }
    const entry = line.match(/^-\s+\*\*(.+?)\*\*/);
    if (entry) ruleOwner.set(plain(entry[1]).replace(/:$/, "").trim(), owner);
  }
}
const grouped = subsections.some((name) => roots.has(name));
if (grouped) {
  for (const name of new Set(subsections)) {
    if (!roots.has(name)) errors.push(`Business Rules subsection "${name}" names no Aggregate Root of the Model`);
  }
  for (const [name, owner] of ruleOwner) {
    if (owner === null) errors.push(`Business Rule "${name}" sits outside an Aggregate Root subsection`);
  }
} else if (rules.size > 0) {
  notes.push("Business Rules are not grouped by Aggregate Root");
}
if (completedRoot !== null && !(grouped && roots.has(completedRoot))) {
  errors.push(`--root "${completedRoot}" needs a Business Rules subsection of that Aggregate Root`);
}

// Domain objects: each object's Lifecycle States, Behaviors, and Domain Events.
const objects = [];
const domainObjectsPath = path.join(path.dirname(file), "domain-objects.md");
const hasDomainObjects = fs.existsSync(domainObjectsPath);
if (hasDomainObjects) {
  let section = "";
  let object = null;
  let field = null;
  let item = null;
  for (const line of linesOf(fs.readFileSync(domainObjectsPath, "utf8"))) {
    const heading = line.match(/^###\s+(.+?)\s+—\s/);
    if (heading) {
      object = { name: plain(heading[1]), section, states: [], behaviors: [], events: [] };
      objects.push(object);
      field = null;
      item = null;
      continue;
    }
    if (/^#{1,2}\s/.test(line)) {
      section = plain(line.replace(/^#+\s+/, ""));
      object = null;
      continue;
    }
    if (!object) continue;
    const fieldMatch = line.match(/^-\s+\*\*(.+?):\*\*/);
    if (fieldMatch) {
      field = fieldMatch[1];
      item = null;
      continue;
    }
    const itemMatch = line.match(/^ {2}-\s+`([^`]+)`(.*)$/);
    if (itemMatch) {
      item = { name: itemMatch[1].trim(), text: itemMatch[2] };
      // A state may carry its lifecycle name: `Slot.State = Free`.
      if (field === "Lifecycle State" && item.name !== "No explicit Lifecycle State") {
        object.states.push(item.name.split(/\s+(?:=|—)\s+/).pop());
      }
      if (field === "Behavior") object.behaviors.push(item);
      if (field === "Domain Events") object.events.push(item);
      continue;
    }
    // Nested entries and wrapped lines belong to the current item.
    if (item && /^ {3,}\S/.test(line)) item.text += ` ${line.trim()}`;
    else if (line.trim() !== "") item = null;
  }
}

// A lifecycle name may join the words of its object: Client Secret owns ClientSecret.State.
const objectByName = new Map(objects.map((object) => [object.name.replace(/\s+/g, ""), object]));

// Each `Rules:` citation names a Business Rule, or the Policy a reaction realizes, of this Model.
const citedRules = new Set();
const citingSections = new Map();
for (const object of objects) {
  for (const behavior of object.behaviors) {
    const citation = behavior.text.match(/\bRules?:\s*(.*)$/);
    if (!citation) continue;
    for (const name of quoted(citation[1])) {
      citedRules.add(name);
      if (!citingSections.has(name)) citingSections.set(name, new Set());
      citingSections.get(name).add(object.section);
      if (!rules.has(name) && !policies.has(name)) {
        errors.push(`${object.name} Behavior "${behavior.name}" cites "${name}", which is not a Business Rule or Policy in the Model`);
      }
    }
  }
}
function listed(names) {
  const shown = names.slice(0, 20).map((name) => `"${name}"`).join(", ");
  return shown + (names.length > 20 ? `, and ${names.length - 20} more` : "");
}
if (hasDomainObjects && rules.size > 0) {
  const uncited = [...rules].filter((name) => !citedRules.has(name));
  if (citedRules.size === 0) notes.push("no Behavior cites a Business Rule");
  else if (!grouped && uncited.length > 0) {
    notes.push(`${uncited.length} of ${rules.size} Business Rules are cited by no Behavior: ${listed(uncited)}`);
  }
}
// A Root with a description realizes each of its rules in a Behavior. The gap is a note while
// Tactical Design may still follow, and an error for the Root that --root names as complete.
if (grouped && hasDomainObjects) {
  const described = new Set(objects.map((object) => object.name));
  if (completedRoot !== null && roots.has(completedRoot) && !described.has(completedRoot)) {
    errors.push(`--root "${completedRoot}" has no description in domain-objects.md`);
  }
  for (const root of roots) {
    if (!described.has(root)) continue;
    const owned = [...ruleOwner].filter(([, owner]) => owner === root).map(([name]) => name);
    const uncited = owned.filter((name) => !citedRules.has(name));
    if (root === completedRoot) {
      for (const name of uncited) errors.push(`Business Rule "${name}" of ${root} is cited by no Behavior`);
    } else if (uncited.length > 0 && citedRules.size > 0) {
      notes.push(`${uncited.length} of ${owned.length} Business Rules of ${root} are cited by no Behavior: ${listed(uncited)}`);
    }
    for (const name of owned) {
      const sections = citingSections.get(name);
      if (sections && !sections.has(root) && !sections.has("Domain Services")) {
        notes.push(`Business Rule "${name}" of ${root} is cited only by Behaviors of another Aggregate`);
      }
    }
  }
} else if (completedRoot !== null && grouped) {
  errors.push(`--root "${completedRoot}" has no description in domain-objects.md`);
}

// Each Domain Event names its recording Behaviors in its own Aggregate, the Policies that
// consume it, and the contract that publishes it.
const publishedContracts = [];
for (const object of objects) {
  const behaviorNames = new Set(objects
    .filter((other) => other.section === object.section)
    .flatMap((other) => other.behaviors.map((behavior) => behavior.name)));
  for (const event of object.events) {
    // "recorded by `A`, `B` and `C`" names its Behaviors exactly. Looser wording, such as
    // "recorded by each accepted `A`", must still name one Behavior before its ";".
    const listed = event.text.match(/recorded by\s+((?:`[^`]+`(?:\s*,\s*|\s+and\s+|\s+or\s+)?)+)/);
    const loose = quoted((event.text.match(/\brecorded\b([^;]*)/) ?? ["", ""])[1]);
    for (const name of listed ? quoted(listed[1]) : []) {
      if (!behaviorNames.has(name)) {
        errors.push(`Domain Event "${event.name}" is recorded by "${name}", which is not a Behavior under ${object.section}`);
      }
    }
    if (!listed && !loose.some((name) => behaviorNames.has(name))) {
      errors.push(`Domain Event "${event.name}" names no recording Behavior under ${object.section}`);
    }
    for (const consumer of event.text.matchAll(/Consumed by:\*\*\s+Policy\s+`([^`]+)`/g)) {
      if (!policies.has(consumer[1].trim())) {
        errors.push(`Domain Event "${event.name}" is consumed by Policy "${consumer[1].trim()}", which is not in the Model`);
      }
    }
    const published = event.text.match(/published as\s+`([^`]+)`/);
    if (published) publishedContracts.push({ event: event.name, contract: published[1].trim() });
  }
}

// Lifecycle: every transition a Behavior states moves between declared Lifecycle States.
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The declared state a piece of text starts with, or null.
function leadingState(piece, states) {
  const text = piece.trim();
  const tick = text.match(/^`([^`]+)`/);
  if (tick) return states.includes(tick[1].trim()) ? tick[1].trim() : null;
  return [...states]
    .sort((a, b) => b.length - a.length)
    .find((state) => new RegExp(`^${escapeRegExp(state)}(?![\\w-])`).test(text)) ?? null;
}

function pieces(text) {
  return text.split(/\s*,\s*|\s+or\s+/).filter((piece) => piece.trim() !== "");
}

// Read "<lifecycle> [from <states>] to <states>" against one object's declared states.
// "from none" is the transition that creates the object. Text may follow the target states,
// so only the first target must be a declared state.
function readTransition(lifecycle, fromText, toText, states) {
  const unknown = [];
  const from = [];
  for (const piece of fromText === null ? [] : pieces(fromText)) {
    if (/^none$/i.test(plain(piece))) continue;
    if (/^(any|every)\b/i.test(piece.trim())) from.push(...states);
    else if (leadingState(piece, states)) from.push(leadingState(piece, states));
    else unknown.push(plain(piece));
  }
  const to = [];
  for (const [index, piece] of pieces(toText).entries()) {
    const state = leadingState(piece, states);
    if (state) to.push(state);
    else {
      if (index === 0) unknown.push(plain(piece));
      break;
    }
  }
  return { lifecycle, from, to, unknown };
}

let transitionCount = 0;
const transitions = [];
for (const object of objects) object.touched = new Set();
for (const object of objects) {
  for (const behavior of object.behaviors) {
    const body = behavior.text.split(/\bRules?:/)[0];
    for (const match of body.matchAll(/\btransition(?:ing|s)\s+/g)) {
      const where = `${object.name} Behavior "${behavior.name}"`;
      const clause = body.slice(match.index + match[0].length).split(/\.\s|;|\.$/)[0];
      const toAt = clause.indexOf(" to ");
      if (toAt < 0) {
        notes.push(`${where} states a transition that has no "to <state>"; it was not checked`);
        continue;
      }
      const fromAt = clause.indexOf(" from ");
      const hasFrom = fromAt >= 0 && fromAt < toAt;
      const lifecycle = plain(clause.slice(0, hasFrom ? fromAt : toAt));
      const fromText = hasFrom ? clause.slice(fromAt + 6, toAt) : null;
      const toText = clause.slice(toAt + 4);

      // `<Object>.State` names that object's lifecycle; a bare `State` names the owner's.
      const qualified = lifecycle.match(/^(.+?)[. ](?:Lifecycle State|State|Status)$/);
      const named = qualified ? objectByName.get(qualified[1].replace(/\s+/g, "")) : null;
      const bare = /^(?:Lifecycle State|State|Status)$/.test(lifecycle);
      const target = named ?? object;
      const transition = readTransition(lifecycle, fromText, toText, target.states);

      if (!named && !bare && transition.unknown.length > 0) {
        notes.push(`${where} transitions "${lifecycle}", which names no object's Lifecycle State; it was not checked`);
        continue;
      }
      transitionCount += 1;
      if (fromText === null) notes.push(`${where} transitions ${lifecycle} to ${transition.to.join(" or ") || plain(toText)} without a source state`);
      transitions.push({
        object: target.name,
        behavior: object === target ? behavior.name : `${object.name}.${behavior.name}`,
        from: fromText === null ? "not stated" : transition.from.length === 0 ? "none" : transition.from.join(", "),
        to: transition.to.join(", "),
      });
      for (const state of transition.unknown) {
        errors.push(`${where} transitions ${lifecycle} through "${state}", which is not a Lifecycle State of ${target.name}`);
      }
      for (const state of [...transition.from, ...transition.to]) target.touched.add(state);
    }
  }
}
// A state that no transition reaches or leaves, and no Behavior of its object names, is dead.
for (const object of objects) {
  if (object.touched.size === 0) continue;
  const bodies = object.behaviors.map((behavior) => behavior.text.split(/\bRules?:/)[0]).join(" ");
  for (const state of object.states) {
    if (object.touched.has(state)) continue;
    if (new RegExp(`(?<![\\w-])${escapeRegExp(state)}(?![\\w-])`).test(bodies)) continue;
    notes.push(`${object.name} Lifecycle State "${state}" takes part in no transition and no Behavior names it`);
  }
}

// Context Map: the Policies it cites for this context exist, and it carries each contract
// that a Domain Event of this context is published as.
function tableRows(lines, heading) {
  const rows = [];
  let inside = false;
  for (const line of lines) {
    if (/^##\s/.test(line)) {
      inside = line.trim() === heading;
      continue;
    }
    const trimmed = line.trim();
    if (!inside || !trimmed.startsWith("|") || !trimmed.endsWith("|")) continue;
    rows.push(trimmed.slice(1, -1).split("|").map((cell) => cell.trim()));
  }
  return rows.slice(2);
}

let contextMapCheck = "no Context Map entry to cross-check";
const contextDirectory = path.dirname(path.resolve(file));
const contextMapPath = path.join(contextDirectory, "..", "..", "context-map.md");
if (fs.existsSync(contextMapPath)) {
  const mapLines = linesOf(fs.readFileSync(contextMapPath, "utf8"));
  const link = `(context/${path.basename(contextDirectory)}/model.md)`;
  const row = tableRows(mapLines, "## Bounded Contexts").find((cells) => (cells[2] ?? "").includes(link));
  if (row) {
    const context = plain(row[0]);
    const dependencies = tableRows(mapLines, "## Semantic Dependencies").filter((cells) => cells.length === 4);
    for (const [, downstream, , use] of dependencies) {
      if (plain(downstream) !== context) continue;
      for (const policy of use.matchAll(/Policy\s+`([^`]+)`/g)) {
        if (!policies.has(policy[1].trim())) {
          errors.push(`Context Map cites Policy "${policy[1].trim()}" for ${context}, which is not in the Model`);
        }
      }
    }
    const published = dependencies
      .filter(([upstream]) => plain(upstream) === context)
      .map(([, , contract]) => plain(contract));
    for (const { event, contract } of publishedContracts) {
      if (!published.some((cell) => cell.includes(contract))) {
        errors.push(`Domain Event "${event}" is published as "${contract}", which the Context Map does not list as a contract ${context} publishes`);
      }
    }
    contextMapCheck = "Context Map names match";
  }
}

for (const note of notes) console.log(`note: ${note}`);
if (errors.length > 0) {
  for (const error of errors) console.error(`invalid Model: ${error}`);
  process.exit(1);
}
console.log(
  `valid Model: ${rules.size} Business Rules, ${policies.size} Policies, ` +
  `${hasDomainObjects ? `${objects.length} domain objects, ${transitionCount} transitions` : "no domain-objects.md to cross-check"}; ` +
  contextMapCheck,
);
if (showTransitions) {
  for (const object of objects) {
    const rows = transitions.filter((transition) => transition.object === object.name);
    if (rows.length === 0) continue;
    console.log(`\n${object.name} transitions\n\n| Behavior | From | To |\n|---|---|---|`);
    for (const row of rows) console.log(`| ${row.behavior} | ${row.from} | ${row.to} |`);
  }
}
