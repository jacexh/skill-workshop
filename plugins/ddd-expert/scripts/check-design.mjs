#!/usr/bin/env node
// Checks the files under docs/ddd-expert/ against themselves.
//
//   node check-design.mjs [docs/ddd-expert] [--draw]
//
// --draw also writes process-diagrams.md, a sequence diagram of the happy path of
// each scenario in process.md, once the process holds no error.
//
// An error is a contradiction between the files. A matter that needs a person's
// judgment is a warning. "0 errors" means the design is consistent; it does not
// prove a condition, an invariant, an Aggregate, or a boundary right.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const draw = args.includes("--draw");
const root = args.find(arg => !arg.startsWith("--")) ?? "docs/ddd-expert";
const errors = [];
const warnings = [];
const error = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);
const read = file => readFileSync(join(root, file), "utf8");

function report() {
  for (const line of warnings) console.log(`warning  ${line}`);
  for (const line of errors) console.log(`ERROR    ${line}`);
  console.log(`${errors.length} errors, ${warnings.length} warnings. States, conditions, invariants, Aggregates, and boundaries are not evaluated.`);
  process.exit(errors.length ? 1 : 0);
}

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
const slug = name => name.toLowerCase().replace(/\s+/g, "-");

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

const items = lines => (lines ?? []).filter(line => /^- \S/.test(line)).map(line => line.slice(2).trim());
const list = cell => (cell ?? "").split(",").map(s => s.trim()).filter(Boolean);

// ---------- the process: process.md

const reported = new Set(); // the states that an external system brings about and somebody perceives
const processed = new Set(); // the states of the process that the business decides; each is an event of one context
if (existsSync(join(root, "process.md"))) {
  const file = "process.md";
  const part = sections(read(file));
  // "<case>: <state>; <case>: <state>", or one state alone
  const cases = cell => (cell ?? "").split(";").map(s => s.trim()).filter(Boolean).map(s => s.split(/[:：]/).map(x => x.trim()));
  const party = cell => cell.replace(/\s*\(external\)\s*$/, "").trim();
  const scenarios = Object.entries(part)
    .filter(([, lines]) => lines.some(l => /^\|.*\|\s*Behaviour\s*\|/.test(l.trim())))
    .map(([name, lines]) => {
      const where = `${file} (${name})`;
      const line = label => list(lines.join("\n").match(new RegExp(`^${label}:\\s*(.+)$`, "m"))?.[1]);
      // The happy path and the branches are tables of their own.
      const tables = lines.join("\n").split(/\n(?!\s*\|)/).map(block => block.split("\n")).filter(block => block.some(l => l.trim().startsWith("|")));
      const paths = tables.map(t => table(t, where, ["After", "Who", "Behaviour", "State", "Perceived by"]).map(row => {
        const perceived = cases(row["Perceived by"]);
        // Those who perceive one state of the node: named for it, or for every state.
        const told = state => perceived.flatMap(([first, who]) => (who === undefined ? list(first) : first === state ? list(who) : [])).map(party);
        return { ...row, who: party(row.Who), after: list(row.After), states: cases(row.State).map(c => c.at(-1)), perceived, told };
      }));
      const nodes = paths.flat();
      return { name, where, happy: paths[0] ?? [], nodes, states: new Set(nodes.flatMap(n => n.states)), ends: line("Ends"), open: line("Open") };
    });
  if (!scenarios.length) error(file, "Scenarios holds no table");
  const every = new Set(scenarios.flatMap(s => [...s.states]));
  const followed = new Set(scenarios.flatMap(s => s.nodes.flatMap(n => n.after)));
  // Whoever acts after a state brought it about or perceives it.
  const knows = (who, state) => scenarios.some(s => s.nodes.some(n => n.states.includes(state) && (n.who === who || n.told(state).includes(who))));
  for (const { where, nodes, states, ends, open } of scenarios) {
    for (const node of nodes) {
      if (!node.states.length) error(where, `"${node.Behaviour}" brings about no state`);
      for (const [state, who] of node.perceived) if (who !== undefined && !node.states.includes(state)) error(where, `Perceived by names "${state}", which "${node.Behaviour}" does not bring about`);
      for (const state of node.after) if (!every.has(state)) error(where, `"${node.Behaviour}" comes after "${state}", which no node brings about`);
        else if (!knows(node.who, state)) error(where, `${node.who} acts after "${state}", but does not perceive it`);
      const external = /\(external\)\s*$/.test(node.Who);
      for (const state of node.states) if (!external) processed.add(state);
        else if (node.told(state).some(who => who !== node.who)) reported.add(state);
    }
    for (const state of [...ends, ...open]) if (!states.has(state)) error(where, `Ends or Open names "${state}", which no node brings about`);
    for (const state of open) warn(where, `what follows "${state}" waits for an open question`);
    if (!ends.length) error(where, "no state ends the scenario");
    for (const state of states) if (!followed.has(state) && !ends.includes(state) && !open.includes(state)) error(where, `"${state}" is a dead end: no node comes after it, and it ends no scenario`);
    // A node is reached from the beginning, or from a state of another scenario.
    const reached = new Set();
    const begins = node => !node.after.length || node.after.some(s => reached.has(s) || (every.has(s) && !states.has(s)));
    for (let size = -1; size < reached.size; ) {
      size = reached.size;
      for (const node of nodes) if (begins(node)) for (const state of node.states) reached.add(state);
    }
    for (const node of nodes) if (!begins(node) && node.after.every(s => every.has(s))) error(where, `"${node.Behaviour}" after "${node.After}" cannot be reached from the beginning`);
  }
  for (const question of items(part["Open Questions"])) warn(file, `open question: ${question}`);

  if (draw && !errors.length) {
    const id = who => who.replace(/[^\p{L}\p{N}]/gu, "_");
    const say = words => words.replace(/;/g, ",").replace(/#/g, "no. ");
    const diagrams = scenarios.map(({ name, happy }) => {
      const parties = [...new Set(happy.flatMap(n => [n.who, ...n.states.flatMap(n.told)]))];
      const steps = happy.flatMap(n => [
        `    Note over ${id(n.who)}: ${say(n.Behaviour)}`,
        ...n.states.flatMap(state => {
          const others = n.told(state).filter(who => who !== n.who);
          return (others.length ? others : [n.who]).map(who => `    ${id(n.who)}-)${id(who)}: ${say(state)}`);
        }),
      ]);
      return [`## ${name}`, "", "```mermaid", "sequenceDiagram", ...parties.map(who => `    participant ${id(who)} as ${say(who)}`), ...steps, "```", ""].join("\n");
    });
    writeFileSync(join(root, "process-diagrams.md"), `# Process Diagrams\n\nDrawn from [process.md](process.md) by \`check-design.mjs --draw\`; change the process there. Only the happy path of each scenario is drawn.\n\n${diagrams.join("\n")}`);
  }
}

// ---------- the strategic design: context-map.md and each context.md

if (!existsSync(join(root, "context-map.md"))) {
  warn("context-map.md", "not written yet; only the process is checked");
  report();
}
const contexts = {}; // name -> { external, file, events, designed, aggregates, ports, policies }
const map = sections(read("context-map.md"));
for (const row of table(map["Bounded Contexts"], "context-map.md", ["Context"])) {
  const external = /\(external\)\s*$/.test(row.Context);
  const name = plain(row.Context.replace(/\s*\(external\)\s*$/, ""));
  contexts[name] = { external, file: link(row.Context)?.[2] ?? `contexts/${slug(name)}/context.md`, events: [], aggregates: [], ports: [], policies: [] };
}
const relationships = table(map["Relationships"], "context-map.md", ["Upstream", "Downstream"])
  .map(row => ({ up: plain(row.Upstream), down: plain(row.Downstream) }));
for (const { up, down } of relationships) {
  if (!contexts[up] || !contexts[down]) error("context-map.md", `Relationships names "${contexts[up] ? down : up}", which is no context`);
}
const related = (a, b) => relationships.some(r => (r.up === a && r.down === b) || (r.up === b && r.down === a));
const owner = {}; // event -> context
for (const [name, context] of Object.entries(contexts)) {
  if (context.external) continue;
  const file = context.file;
  if (!existsSync(join(root, file))) {
    error(file, "context file is missing");
    continue;
  }
  const part = sections(read(file));
  context.events = items(part["Events"]);
  for (const event of context.events) {
    if (owner[event]) error(file, `event "${event}" is also in ${owner[event]}: an event belongs to exactly one context`);
    else owner[event] = name;
  }
  for (const question of items(part["Open Questions"])) warn(file, `open question: ${question}`);
}

// Every state of the process is an event of one context. A context may have events of its own besides.
if (processed.size) {
  for (const event of processed) if (!owner[event]) error("process.md", `state "${event}" is an event of no context`);
}

// ---------- the tactical design of each context: design.md and its Aggregate files

for (const [name, context] of Object.entries(contexts)) {
  if (context.external) continue;
  const file = join(dirname(context.file), "design.md");
  if (!existsSync(join(root, file))) {
    if (existsSync(join(root, context.file))) warn(context.file, "this context is not designed yet");
    continue;
  }
  const part = sections(read(file));
  context.ports = table(part["Application Ports"], file, ["Application Port", "Authority"]);
  const queries = table(part["Query Repositories"], file, ["Query Repository"]).map(row => row["Query Repository"]);
  const services = items(part["Domain Services"]).map(item => plain(item.split(/[:：]/)[0].replace(/\*\*/g, "")));
  if (part["Event Handlers"]) error(file, "rename the heading \"Event Handlers\" to \"Policies\"");
  context.policies = table(part["Policies"], file, ["Event", "From", "Reaction"]);

  for (const item of items(part["Aggregates"])) {
    const aggregateName = plain(item);
    const aggregateFile = join(dirname(file), link(item)?.[2] ?? `${slug(aggregateName)}.md`);
    if (!existsSync(join(root, aggregateFile))) {
      error(file, `Aggregate "${aggregateName}" has no file ${aggregateFile}`);
      continue;
    }
    // The command table, then the state table of the Aggregate Root and of each inner Entity that has stages.
    const parts = sections(read(aggregateFile));
    const commands = table(parts["Commands"], aggregateFile, ["Command", "Accepted when", "Changes", "Domain Event"]);
    if (!commands.length) error(aggregateFile, "Commands lists no command");
    const machines = [];
    for (const [heading, lines] of Object.entries(parts)) {
      const header = lines.find(l => l.trim().startsWith("|")) ?? "";
      if (!/\|\s*From\s*\|/.test(header) || !/\|\s*To\s*\|/.test(header)) continue;
      const line = label => (lines.join("\n").match(new RegExp(`^${label}:\\s*(.+)$`, "m"))?.[1] ?? "").split(",").map(s => s.trim()).filter(Boolean);
      const where = heading === "States" ? aggregateFile : `${aggregateFile} (${heading})`;
      const rows = table(lines, aggregateFile, ["From", "Command", "When", "To"]);
      for (const command of new Set(rows.map(r => r.Command))) {
        if (!commands.some(c => c.Command === command)) error(where, `States uses command "${command}", which is not in Commands`);
      }
      machines.push({ where, rows, final: line("Final"), open: line("Open") });
    }
    context.aggregates.push({ name: aggregateName, file: aggregateFile, commands, machines });
  }

  // The Domain Events of the commands are the events of context.md.
  const left = new Set();
  for (const aggregate of context.aggregates) {
    // A command that ends differently by case leaves one of several events.
    for (const event of aggregate.commands.flatMap(row => row["Domain Event"].split(",")).map(s => s.trim()).filter(Boolean)) {
      left.add(event);
      if (!context.events.includes(event)) error(aggregate.file, `Domain Event "${event}" is not in Events of ${name}`);
    }
  }
  // Whether such an event waits for an open question or was forgotten needs a person's judgment.
  for (const event of context.events) {
    if (!left.has(event)) warn(file, `no command leaves "${event}" behind yet, which Events of ${name} lists`);
  }

  for (const port of context.ports) {
    const authority = port.Authority;
    if (!contexts[authority] || authority === name) error(file, `Application Port "${port["Application Port"]}" names "${authority}", which is no other context`);
    else if (!related(authority, name)) error("context-map.md", `Relationships lacks ${authority} and ${name}, which Application Port "${port["Application Port"]}" needs`);
  }

  for (const policy of context.policies) {
    // One Policy may react in several ways, separated by ";".
    for (const reaction of policy.Reaction.split(";").map(s => s.trim()).filter(Boolean)) {
      const [target, rest] = reaction.split(/[:：]/).map(s => s.trim());
      const aggregate = context.aggregates.find(a => a.name === target);
      if (aggregate) {
        if (!aggregate.commands.some(r => r.Command === rest)) error(file, `Policy of "${policy.Event}" calls "${reaction}", which is no command of ${target}`);
      } else if (!context.ports.some(p => p["Application Port"] === target) && !queries.includes(target) && !services.includes(target)) {
        error(file, `Policy of "${policy.Event}" reacts with "${reaction}", which names no Aggregate, no Domain Service, no Application Port, and no Query Repository of this context`);
      }
    }
    if (policy.From === "Schedule") continue;
    const source = contexts[policy.From];
    if (!source) {
      error(file, `Policy of "${policy.Event}" is from "${policy.From}", which is no context`);
      continue;
    }
    if (policy.From !== name && !relationships.some(r => r.up === policy.From && r.down === name)) {
      error("context-map.md", `Relationships lacks ${policy.From} > ${name}, which the Policy of "${policy.Event}" needs`);
    }
    if (!source.external && !source.events.includes(policy.Event)) {
      error(file, `${policy.From} lists no event "${policy.Event}"`);
    }
  }

  // Each state table against itself.
  for (const { where: aggregateFile, rows, final, open } of context.aggregates.flatMap(a => a.machines)) {
    const from = new Set(rows.map(r => r.From));
    const to = new Set(rows.map(r => r.To));
    if (rows.length && !from.has("(new)")) error(aggregateFile, "no row starts at (new)");
    for (const state of to) {
      if (from.has(state) || final.includes(state)) continue;
      if (open.includes(state)) warn(aggregateFile, `state "${state}" has no way out yet: it waits for an open question`);
      else error(aggregateFile, `state "${state}" has no way out and is not in the Final line`);
    }
    for (const state of final) {
      if (from.has(state)) error(aggregateFile, `Final state "${state}" has a row that leaves it`);
      if (!to.has(state)) error(aggregateFile, `Final state "${state}" is never entered`);
    }
    const reached = new Set(["(new)"]);
    for (let grew = true; grew; ) {
      grew = false;
      for (const row of rows) if (reached.has(row.From) && !reached.has(row.To)) grew = reached.add(row.To);
    }
    for (const state of from) if (!reached.has(state)) error(aggregateFile, `state "${state}" cannot be reached from (new)`);

    const sameStart = {};
    for (const row of rows) (sameStart[`${row.From} | ${row.Command}`] ??= []).push(row.When);
    for (const [key, guards] of Object.entries(sameStart)) {
      if (guards.length > 1 && (guards.includes("") || new Set(guards).size < guards.length)) {
        error(aggregateFile, `rows "${key}" need a different When each`);
      }
    }
  }
}

// What an external system reports has to come in somewhere. An answer that a Port gives at once needs no Policy, so this is for a person to judge.
const own = Object.values(contexts).filter(c => !c.external);
if (own.every(c => existsSync(join(root, dirname(c.file), "design.md")))) {
  for (const state of reported) if (!own.some(c => c.policies.some(p => p.Event === state))) warn("process.md", `no Policy of any context takes in "${state}", which an external system reports`);
}

report();
