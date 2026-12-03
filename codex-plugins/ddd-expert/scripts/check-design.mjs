#!/usr/bin/env node
// Checks the files under docs/ddd-expert/ against themselves and replays the
// user journeys through the state transition tables.
//
//   node check-design.mjs [docs/ddd-expert]
//
// "0 errors" means the design is consistent and accepts the journeys. Replay
// follows one instance of each Aggregate and takes every guard as true, so it
// does not prove a guard, an invariant, or a boundary right.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const root = process.argv[2] ?? "docs/ddd-expert";
const errors = [];
const warnings = [];
const error = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);
const read = file => readFileSync(join(root, file), "utf8");

// ---------- parsing

function sections(text) {
  const result = {};
  let name = "";
  for (const line of text.split("\n")) {
    const heading = line.match(/^#{2,3} (.+)/);
    if (heading) name = heading[1].trim();
    else (result[name] ??= []).push(line);
  }
  return result;
}

const link = cell => cell.match(/^\[(.+?)\]\((.+?)\)/);
const plain = cell => (link(cell)?.[1] ?? cell).trim();

function table(lines, where, columns) {
  const rows = (lines ?? [])
    .filter(line => line.trim().startsWith("|"))
    .map(line => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim()));
  if (rows.length < 2) return [];
  const missing = columns.filter(column => !rows[0].includes(column));
  if (missing.length) {
    error(where, `table lacks column ${missing.map(c => `"${c}"`).join(", ")}`);
    return [];
  }
  return rows.slice(2).map(cells => Object.fromEntries(rows[0].map((column, i) => [column, cells[i] ?? ""])));
}

// Journeys: step ids are "<file name> <number>", such as "borrow 1", "borrow 1a", "borrow P1".
const steps = {};
const journeysDir = join(root, "user-journeys");
for (const file of existsSync(journeysDir) ? readdirSync(journeysDir).filter(f => f.endsWith(".md")).sort() : []) {
  const journey = basename(file, ".md");
  let current;
  for (const line of read(join("user-journeys", file)).split("\n")) {
    const head = line.match(/^(\d+)\.\s+(.*)/) ?? line.match(/^- (\d+[a-z]+|P\d+)\.\s+(.*)/);
    if (head) {
      const [, number, text] = head;
      current = steps[`${journey} ${number}`] = {
        journey,
        number,
        when: text.match(/^When (.+?)[:：]/)?.[1].trim(),
        open: /^Open question[:：]/.test(text),
        parked: number.startsWith("P"),
        precondition: false,
        changes: false,
        events: [],
      };
      continue;
    }
    const event = line.match(/^\s+- Event[:：]\s*(.+?)(?:\s*→.*)?$/);
    if (event && current) current.events.push(event[1].trim());
    if (current && /^\s+- Precondition[:：]/.test(line)) current.precondition = true;
    if (current && /^\s+- State[:：]/.test(line)) current.changes = true;
    if (/^\s+- State[:：]/.test(line) && !/[:：].+[:：].+→/.test(line)) {
      error(`user-journeys/${file}`, `State line is not "<subject>: <from> → <to>" (use an Effect line for a change that is not a state): ${line.trim()}`);
    }
  }
}
const producer = {};
for (const [id, step] of Object.entries(steps)) for (const event of step.events) producer[event] ??= id;

// Context Map and contexts.
const contexts = {}; // name -> { external, file, designed }
const aggregates = {}; // "<context>/<name>" -> { context, name, file, rows, final }
const stepRows = {}; // step id -> { context, Command, Event }
const handlers = [];
const ports = [];
const decided = new Set(); // step ids named by a Trade-offs line
let relationships = [];

if (!existsSync(join(root, "context-map.md"))) {
  warn("context-map.md", "not written yet; only the journeys were read");
} else {
  const map = sections(read("context-map.md"));
  for (const row of table(map["Bounded Contexts"], "context-map.md", ["Context"])) {
    const external = /\(external\)\s*$/.test(row.Context);
    const name = plain(row.Context.replace(/\s*\(external\)\s*$/, ""));
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    contexts[name] = { external, slug, file: link(row.Context)?.[2] ?? `contexts/${slug}/context.md` };
  }
  relationships = table(map["Relationships"], "context-map.md", ["Upstream", "Downstream"])
    .map(row => ({ up: plain(row.Upstream), down: plain(row.Downstream) }));
}

for (const [name, context] of Object.entries(contexts)) {
  if (context.external) continue;
  const file = context.file;
  if (!existsSync(join(root, file))) {
    error(file, "context file is missing");
    continue;
  }
  const part = sections(read(file));
  for (const row of table(part["Journey Steps"], file, ["Step", "Command", "Event"])) {
    if (!steps[row.Step]) error(file, `Journey Steps names "${row.Step}", which is no journey step`);
    else if (stepRows[row.Step]) error(file, `step "${row.Step}" is also owned by ${stepRows[row.Step].context}`);
    else stepRows[row.Step] = { ...row, context: name };
  }
  const design = join(dirname(file), "design.md");
  context.designed = existsSync(join(root, design));
  if (!context.designed) continue;
  const tactical = sections(read(design));
  for (const line of tactical["Trade-offs"] ?? []) {
    const ids = line.match(/^- ([^:：]+)[:：]/)?.[1].split(",").map(id => id.trim()) ?? [];
    if (ids.every(id => steps[id])) for (const id of ids) decided.add(id);
  }
  for (const row of table(tactical["Event Handlers"], design, ["Event", "From", "Reaction"])) handlers.push({ ...row, context: name, file: design });
  for (const row of table(tactical["Application Ports"], design, ["Application Port", "Authority"])) ports.push({ ...row, context: name, file: design });
  for (const line of tactical["Aggregates"] ?? []) {
    const target = line.match(/^- \[(.+?)\]\((.+?)\)/);
    if (!target) continue;
    const aggregateFile = join(dirname(design), target[2]);
    if (!existsSync(join(root, aggregateFile))) {
      error(design, `Aggregate file ${aggregateFile} is missing`);
      continue;
    }
    const text = read(aggregateFile);
    aggregates[`${name}/${target[1]}`] = {
      context: name,
      name: target[1],
      file: aggregateFile,
      rows: table(sections(text)["State Transitions"], aggregateFile, ["From", "Command", "Guard", "To", "Domain Event"]),
      final: (text.match(/^Final:\s*(.+)$/m)?.[1] ?? "").split(",").map(s => s.trim()).filter(Boolean),
      open: (text.match(/^Open:\s*(.+)$/m)?.[1] ?? "").split(",").map(s => s.trim()).filter(Boolean),
    };
  }
}

const aggregatesOf = context => Object.values(aggregates).filter(a => a.context === context);
const portNames = context => ports.filter(p => p.context === context).map(p => p["Application Port"]);

// A reaction is "<Aggregate>: <Command>" or "<Application Port>: <what it does>".
function reaction(handler) {
  const [target, rest] = handler.Reaction.split(/[:：]/).map(s => s.trim());
  const aggregate = aggregates[`${handler.context}/${target}`];
  if (aggregate) return { aggregate, command: rest };
  if (portNames(handler.context).includes(target)) return { port: target };
  return null;
}

// The Aggregate that a journey step changes: the one whose table holds the command, and the event when two hold it.
function target(id) {
  const row = stepRows[id];
  let found = aggregatesOf(row.context).filter(a => a.rows.some(r => r.Command === row.Command));
  if (found.length > 1 && !row.Event.startsWith("(")) {
    found = found.filter(a => a.rows.some(r => r.Command === row.Command && r["Domain Event"] === row.Event));
  }
  return found.length === 1 ? found[0] : null;
}
const isCommand = row => row.Command !== "" && row.Command !== "(read)";
const refused = row => row.Event === "(refused)";

// ---------- the design against itself

for (const aggregate of Object.values(aggregates)) {
  const { file, rows, final, open } = aggregate;
  const from = new Set(rows.map(r => r.From));
  const to = new Set(rows.map(r => r.To));
  if (!from.has("(new)")) error(file, "no row starts at (new)");
  for (const state of to) {
    if (from.has(state) || final.includes(state)) continue;
    if (open.includes(state)) warn(file, `state "${state}" has no way out yet: it waits for an open question`);
    else error(file, `state "${state}" has no way out and is not in the Final line`);
  }
  for (const state of final) {
    if (from.has(state)) error(file, `Final state "${state}" has a row that leaves it`);
    if (!to.has(state)) error(file, `Final state "${state}" is never entered`);
  }
  const reached = new Set(["(new)"]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const row of rows) if (reached.has(row.From) && !reached.has(row.To)) grew = reached.add(row.To);
  }
  for (const state of from) if (!reached.has(state)) error(file, `state "${state}" cannot be reached from (new)`);

  const sameStart = {};
  for (const row of rows) (sameStart[`${row.From} | ${row.Command}`] ??= []).push(row.Guard);
  for (const [key, guards] of Object.entries(sameStart)) {
    if (guards.length > 1 && (guards.includes("") || new Set(guards).size < guards.length)) {
      error(file, `rows "${key}" need a different guard each`);
    }
  }

  const used = new Set();
  for (const id of Object.keys(stepRows)) if (isCommand(stepRows[id]) && target(id) === aggregate) used.add(stepRows[id].Command);
  for (const handler of handlers) if (reaction(handler)?.aggregate === aggregate) used.add(reaction(handler).command);
  for (const command of new Set(rows.map(r => r.Command))) {
    if (!used.has(command)) error(file, `command "${command}" serves no journey step and no Event Handler`);
  }
}

if (Object.keys(contexts).length) {
  for (const [id, step] of Object.entries(steps)) {
    if (stepRows[id] || decided.has(id)) continue;
    if (step.open) warn("user-journeys", `open question "${id}" is not answered and not in a Trade-offs section`);
    else if (step.parked) warn("user-journeys", `parked item "${id}" is in no Trade-offs section`);
    else if (step.changes) error("user-journeys", `step "${id}" changes a state and is in no Journey Steps table and no Trade-offs section`);
  }
}
for (const [id, step] of Object.entries(steps)) {
  if (step.when && !producer[step.when]) warn("user-journeys", `"${id}" waits for "${step.when}", which no journey step produces`);
}

const producedIn = {};
for (const aggregate of Object.values(aggregates)) {
  for (const row of aggregate.rows) if (row["Domain Event"]) (producedIn[row["Domain Event"]] ??= new Set()).add(aggregate.context);
}
const related = new Set(relationships.map(r => `${r.up} > ${r.down}`));
const backed = new Set();
for (const handler of handlers) {
  const where = handler.file;
  const hit = reaction(handler);
  if (!hit) error(where, `handler of "${handler.Event}" reacts with "${handler.Reaction}", which is no "<Aggregate>: <Command>" and no Application Port of this context`);
  else if (hit.aggregate && !hit.aggregate.rows.some(r => r.Command === hit.command)) error(where, `handler of "${handler.Event}" calls "${handler.Reaction}", which is no row of that table`);
  if (handler.From === "Schedule") continue;
  if (!contexts[handler.From]) {
    error(where, `handler of "${handler.Event}" is from "${handler.From}", which is no context`);
    continue;
  }
  if (handler.From !== handler.context) {
    const pair = `${handler.From} > ${handler.context}`;
    backed.add(pair);
    if (!related.has(pair)) error("context-map.md", `Relationships lacks ${pair}, which the handler of "${handler.Event}" needs`);
  }
  const source = contexts[handler.From];
  if (!source.external && source.designed && !producedIn[handler.Event]?.has(handler.From)) {
    error(where, `no state transition in ${handler.From} produces "${handler.Event}"`);
  }
}
for (const port of ports) {
  const pair = `${port.Authority} > ${port.context}`;
  backed.add(pair);
  if (!contexts[port.Authority]) error(port.file, `Application Port "${port["Application Port"]}" names "${port.Authority}", which is no context`);
  else if (!related.has(pair)) error("context-map.md", `Relationships lacks ${pair}, which Application Port "${port["Application Port"]}" needs`);
}
for (const { up, down } of relationships) {
  if (!contexts[up] || !contexts[down]) error("context-map.md", `Relationships names "${contexts[up] ? down : up}", which is no context`);
  else if (contexts[down].designed && !backed.has(`${up} > ${down}`)) {
    error("context-map.md", `relationship ${up} > ${down} has no Event Handler and no Application Port in ${down}`);
  }
}

// ---------- the journeys replayed through the design

// The step before a step: the producer of the event it waits for, else the step above it.
// An extension without such an event leaves from the state before its own step.
function before(id) {
  const step = steps[id];
  const number = parseInt(step.number, 10);
  if (step.when && producer[step.when] && producer[step.when] !== id) return producer[step.when];
  if (/[a-z]$/.test(step.number)) return before(`${step.journey} ${number}`);
  return number > 1 ? `${step.journey} ${number - 1}` : null;
}

function apply(state, aggregate, command, why, depth = 0) {
  const key = `${aggregate.context}/${aggregate.name}`;
  const now = state[key] ?? ["(new)"];
  const rows = aggregate.rows.filter(r => r.Command === command && now.includes(r.From));
  if (!rows.length) {
    error("replay", `${why}: "${aggregate.name}: ${command}" is not accepted in state ${now.join(" or ")}`);
    return state;
  }
  state = { ...state, [key]: [...new Set(rows.map(r => r.To))] };
  for (const row of rows) {
    for (const handler of handlers.filter(h => h.Event === row["Domain Event"] && h.From === aggregate.context)) {
      const hit = reaction(handler);
      if (hit?.aggregate && depth < 10) {
        state = apply(state, hit.aggregate, hit.command, `${why}, then the handler of "${handler.Event}"`, depth + 1);
        state = { ...state, fired: [...(state.fired ?? []), `${hit.aggregate.context}/${hit.aggregate.name}: ${hit.command}`] };
      }
    }
  }
  return state;
}

const after = {};
function stateAfter(id, trail = []) {
  if (id in after) return after[id];
  if (trail.includes(id)) return {};
  const previous = before(id);
  let state = previous ? stateAfter(previous, [...trail, id]) : {};
  const row = stepRows[id];
  if (row && isCommand(row) && !refused(row) && target(id)) {
    // A step that an Event Handler performs was already applied when its event fired.
    const done = `${target(id).context}/${target(id).name}: ${row.Command}`;
    const at = (state.fired ?? []).indexOf(done);
    if (at >= 0) state = { ...state, fired: state.fired.filter((_, i) => i !== at) };
    else state = apply(state, target(id), row.Command, id);
  }
  return (after[id] = state);
}

for (const [id, row] of Object.entries(stepRows)) {
  if (!isCommand(row) || !contexts[row.context].designed) continue;
  const aggregate = target(id);
  if (!aggregate) {
    error("replay", `${id}: command "${row.Command}" is a row of ${aggregatesOf(row.context).some(a => a.rows.some(r => r.Command === row.Command)) ? "more than one" : "no"} state transition table in ${row.context}`);
  } else if (refused(row)) {
    const previous = before(id);
    const now = (previous ? stateAfter(previous) : {})[`${aggregate.context}/${aggregate.name}`] ?? ["(new)"];
    const rows = aggregate.rows.filter(r => r.Command === row.Command && now.includes(r.From));
    if (rows.some(r => !r.Guard)) error("replay", `${id}: "${row.Command}" is refused here, so its row from ${now.join(" or ")} needs a guard`);
  } else {
    stateAfter(id);
    if (steps[id].precondition && aggregate.rows.filter(r => r.Command === row.Command).every(r => !r.Guard)) {
      warn(aggregate.file, `step "${id}" has a precondition, and no row of "${row.Command}" has a guard`);
    }
    if (!aggregate.rows.some(r => r.Command === row.Command && r["Domain Event"] === row.Event)) {
      error("replay", `${id}: no row "${aggregate.name}: ${row.Command}" produces "${row.Event || "no event"}"`);
    }
  }
}

for (const [name, context] of Object.entries(contexts)) {
  if (!context.external && context.designed === false) warn(context.file, `${name} is not designed yet; its steps were not replayed`);
}
for (const line of warnings) console.log(`warning  ${line}`);
for (const line of errors) console.log(`ERROR    ${line}`);
console.log(`${errors.length} errors, ${warnings.length} warnings. Guards and invariants are not evaluated.`);
process.exit(errors.length ? 1 : 0);
