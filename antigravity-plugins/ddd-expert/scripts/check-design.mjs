#!/usr/bin/env node
// Checks the files under docs/ddd-expert/ against themselves.
//
//   node check-design.mjs [docs/ddd-expert] [--draw]
//
// --draw also writes diagrams.md once the design holds no error: how events and
// commands follow one another in each context, and each state table.
//
// An error is a contradiction between the files. A matter that needs a person's
// judgment is a warning. "0 errors" means the design is consistent; it does not
// prove a condition, an invariant, an Aggregate, or a boundary right.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const draw = args.includes("--draw");
const root = args.find(arg => !arg.startsWith("--")) ?? "docs/ddd-expert";
const errors = [];
const warnings = [];
const error = (where, message) => errors.push(`${where}: ${message}`);
const warn = (where, message) => warnings.push(`${where}: ${message}`);
const read = file => readFileSync(join(root, file), "utf8");

const diagrams = [];
function report() {
  if (draw && !errors.length) writeFileSync(join(root, "diagrams.md"), `# Diagrams\n\nDrawn by \`check-design.mjs --draw\` from the design files; change those.\n\n${diagrams.join("\n")}`);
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

const id = who => who.replace(/[^\p{L}\p{N}]/gu, "_");
const say = words => words.replace(/;/g, ",").replace(/#/g, "no. ");
const items = lines => (lines ?? []).filter(line => /^- \S/.test(line)).map(line => line.slice(2).trim());
const list = cell => (cell ?? "").split(",").map(s => s.trim()).filter(Boolean);

// The sequence diagrams of a file: who takes part, and what one sends to another.
function sequences(text) {
  return [...text.matchAll(/^```mermaid\s*\n\s*sequenceDiagram([\s\S]*?)^```/gm)].map(([, body]) => {
    const parts = {};
    const messages = [];
    for (const line of body.split("\n").map(l => l.trim())) {
      const part = line.match(/^(?:create\s+)?(participant|actor)\s+(\S+)(?:\s+as\s+(.+))?$/);
      const message = line.match(/^([^\s:]+?)\s*(--?)(?:>>|>|x|\))[+-]?\s*([^\s:]+)\s*:\s*(.*)$/);
      if (part) parts[part[2]] = { name: (part[3] ?? part[2]).split(/<br\s*\/?>/)[0].trim(), actor: part[1] === "actor" };
      else if (message) messages.push({ from: message[1], to: message[3], dashed: message[2] === "--", names: message[4].split(/<br\s*\/?>/)[0].split(/→|->/).map(s => s.trim()), text: message[4] });
    }
    return { parts, messages };
  });
}
// Checks each message between two declared participants, and returns the diagrams; `known` says whether the design has a participant.
function walk(where, text, known, check) {
  const drawn = sequences(text);
  for (const { parts, messages } of drawn) {
    for (const { name, actor } of Object.values(parts)) if (!actor && !known(name)) error(where, `a diagram shows "${name}", which the design does not have`);
    for (const message of messages) {
      const missing = [message.from, message.to].find(p => !parts[p]);
      if (missing) error(where, `a diagram uses "${missing}" without declaring it`);
      else check({ ...message, from: parts[message.from], to: parts[message.to] });
    }
  }
  return drawn;
}

// ---------- the strategic design: context-map.md, each context.md, and the file of each scenario that several contexts carry

if (!existsSync(join(root, "context-map.md"))) {
  error("context-map.md", "is missing");
  report();
}
const contexts = {}; // name -> { external, file, dir, events, listed, designed, aggregates, ports, policies }
const map = sections(read("context-map.md"));
for (const row of table(map["Bounded Contexts"], "context-map.md", ["Context"])) {
  const external = /\(external\)\s*$/.test(row.Context);
  const name = plain(row.Context.replace(/\s*\(external\)\s*$/, ""));
  const file = link(row.Context)?.[2] ?? `contexts/${slug(name)}/context.md`;
  contexts[name] = { external, file, dir: dirname(file), events: [], aggregates: [], ports: [], policies: [] };
}
const own = Object.entries(contexts).filter(([, c]) => !c.external);
const relationships = table(map["Relationships"], "context-map.md", ["Upstream", "Downstream"])
  .map(row => ({ up: plain(row.Upstream), down: plain(row.Downstream) }));
for (const { up, down } of relationships) {
  if (!contexts[up] || !contexts[down]) error("context-map.md", `Relationships names "${contexts[up] ? down : up}", which is no context`);
}
const related = (a, b) => relationships.some(r => (r.up === a && r.down === b) || (r.up === b && r.down === a));
const owner = {}; // event -> context
const owns = (name, event, where) => {
  if (owner[event] && owner[event] !== name) error(where, `event "${event}" is also in ${owner[event]}: an event belongs to exactly one context`);
  else owner[event] = name;
  if (!contexts[name].events.includes(event)) contexts[name].events.push(event);
};

for (const [name, context] of own) {
  const file = context.file;
  if (!existsSync(join(root, file))) {
    error(file, "context file is missing");
    continue;
  }
  const part = sections(read(file));
  context.listed = part["Events"] && items(part["Events"]);
  // A design written with v1.23 or v1.24 has the section "Relies on" and names its events in the legs of its scenarios.
  if (!context.listed && !part["Relies on"]) error(file, "section \"Events\" is missing");
  for (const event of context.listed ?? []) owns(name, event, file);
  for (const question of items(part["Open Questions"])) warn(file, `open question: ${question}`);
}

// A design written with v1.22 has no scenarios, and one written with v1.25.0 or v1.25.1 has them all in scenarios.md and none on its map.
const index = table(map["Scenarios"], "context-map.md", ["Scenario", "Carried by"]).map(row => {
  const [name, carriers] = [plain(row.Scenario), list(row["Carried by"]).map(plain)];
  return { name, carriers, file: link(row.Scenario)?.[2] ?? (carriers.length > 1 ? `scenarios/${slug(name)}.md` : undefined) };
});
for (const { name, carriers, file } of index) {
  if (!carriers.length) error("context-map.md", `scenario "${name}" is carried by no context`);
  for (const carrier of carriers) if (contexts[carrier]?.external !== false) error("context-map.md", `scenario "${name}" is carried by "${carrier}", which is no context of the product`);
  if (file && !existsSync(join(root, file))) error("context-map.md", `scenario "${name}" has no file ${file}`);
}
if (index.length) for (const [name] of own) if (!index.some(s => s.carriers.includes(name))) warn("context-map.md", `no scenario is carried by ${name}`);

const written = existsSync(join(root, "scenarios")) ? readdirSync(join(root, "scenarios")).filter(f => f.endsWith(".md")).map(f => `scenarios/${f}`) : [];
const scenarios = ["scenarios.md", ...written].filter(file => existsSync(join(root, file))).map(file => ({ file, text: read(file) }));
// v1.23 and v1.24 name the events of a context in the legs of its scenarios.
for (const { file, text } of scenarios) for (const leg of table(sections(text)["Legs"], file, ["Context", "Outcomes"])) {
  if (contexts[plain(leg.Context)]) for (const event of list(leg.Outcomes)) owns(plain(leg.Context), event, file);
}

const handed = []; // what a scenario has one context, or an external system, hand to a context: { event, from, to, file }
for (const { file, text } of scenarios) {
  const drawn = walk(file, text, part => part in contexts || part === "Schedule", ({ from, to, dashed, names: [event] }) => {
    const [source, target] = [from, to].map(p => (p.actor ? undefined : contexts[p.name]));
    if (!source || !target || source === target) return;
    const needs = source.external || target.external ? related(from.name, to.name) : relationships.some(r => r.up === from.name && r.down === to.name);
    if (!needs) error("context-map.md", `Relationships lacks ${from.name} > ${to.name}, which a diagram in ${file} shows`);
    if (dashed || target.external) return;
    if (!source.external && !source.events.includes(event)) error(file, `a diagram has ${from.name} hand "${event}" to ${to.name}, which is no event of ${from.name}`);
    if (!handed.some(h => h.event === event && h.from === from.name && h.to === to.name)) handed.push({ event, from: from.name, to: to.name, file });
  });
  if (!index.length || file === "scenarios.md") continue;
  const scenario = index.find(s => s.file === file);
  if (!scenario) {
    error("context-map.md", `Scenarios does not link ${file}`);
    continue;
  }
  if (!drawn.length) warn(file, "no sequence diagram shows how the contexts work together");
  const shown = new Set(drawn.flatMap(d => Object.values(d.parts).map(p => p.name)));
  for (const [name] of own) {
    if (shown.has(name) && !scenario.carriers.includes(name)) warn(file, `a diagram shows ${name}, which the map does not name for this scenario`);
    if (drawn.length && !shown.has(name) && scenario.carriers.includes(name)) warn(file, `no diagram shows ${name}, which the map names for this scenario`);
  }
}

// ---------- the tactical design of each context: design.md and its Aggregate files

for (const [name, context] of own) {
  const file = join(context.dir, "design.md");
  if (!existsSync(join(root, file))) {
    if (existsSync(join(root, context.file))) warn(context.file, "this context is not designed yet");
    continue;
  }
  context.designed = true;
  const part = sections(read(file));
  context.ports = table(part["Application Ports"], file, ["Application Port", "Authority"]);
  const queries = table(part["Query Repositories"], file, ["Query Repository"]).map(row => row["Query Repository"]);
  const services = items(part["Domain Services"]).map(item => plain(item.split(/[:：]/)[0].replace(/\*\*/g, "")));
  if (part["Event Handlers"]) error(file, "rename the heading \"Event Handlers\" to \"Policies\"");
  Object.assign(context, { queries, services, designFile: file });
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
    for (const row of commands) if (row["Issued by"] === "") error(aggregateFile, `Commands does not say who issues "${row.Command}"`);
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

  const left = new Set();
  for (const aggregate of context.aggregates) {
    // A command that ends differently by case leaves one of several events.
    for (const event of aggregate.commands.flatMap(row => row["Domain Event"].split(",")).map(s => s.trim()).filter(Boolean)) {
      left.add(event);
      if (context.listed && !context.events.includes(event)) error(aggregate.file, `Domain Event "${event}" is not in Events of ${name}`);
      owns(name, event, aggregate.file);
    }
  }
  for (const event of context.events) {
    if (left.has(event)) continue;
    const handover = handed.find(h => h.from === name && h.event === event);
    if (handover) error(file, `no command of ${name} leaves "${event}" behind, which ${handover.file} hands to ${handover.to}`);
    // Whether such an event waits for an open question or was forgotten needs a person's judgment.
    else warn(file, `no command of ${name} leaves "${event}" behind yet`);
  }
}

// ---------- the seams, once the events of every context are known

for (const [name, context] of own.filter(([, c]) => c.designed)) {
  const { designFile: file, queries, services } = context;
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
      error(file, `${policy.From} brings about no event "${policy.Event}"`);
    }
    if (policy.From !== name && !source.external && scenarios.length && !handed.some(h => h.from === policy.From && h.to === name && h.event === policy.Event)) {
      warn(file, `a Policy reacts to "${policy.Event}" of ${policy.From}, and no scenario shows it reach ${name}`);
    }
  }

  for (const { event, from, file: scenario } of handed.filter(h => h.to === name)) {
    if (context.policies.some(p => p.Event === event && p.From === from)) continue;
    // An answer that a Port gives at once needs no Policy, so for an external system this is for a person to judge.
    (contexts[from].external ? warn : error)(file, `no Policy takes in "${event}", which ${from} hands to ${name} in ${scenario}`);
  }

  // Who issues a command, against the Policies.
  for (const { name: root, file: aggregateFile, commands } of context.aggregates) for (const row of commands) {
    const called = context.policies.some(p => p.Reaction.split(";").some(r => r.trim().split(/\s*[:：]\s*/).join(": ") === `${root}: ${row.Command}`));
    const says = list(row["Issued by"]).includes("Policy");
    if (row["Issued by"] && says !== called) error(aggregateFile, says ? `"${row.Command}" is issued by a Policy, and none in ${file} calls it` : `a Policy in ${file} calls "${row.Command}", and Issued by does not say so`);
  }

  // The sequence diagrams, against the commands, the events, and the Policies.
  const root = target => context.aggregates.find(a => a.name === target);
  const leaves = (aggregate, event) => aggregate.commands.some(row => list(row["Domain Event"]).includes(event));
  const reacts = (event, target, command) => context.policies.some(p => p.Event === event && p.Reaction.split(";").some(r => {
    const [who, what] = r.split(/[:：]/).map(s => s.trim());
    return who === target && (command === undefined || what === command);
  }));
  const part = target => root(target) || services.includes(target) || queries.includes(target) || target in contexts || target === "Schedule" || context.ports.some(p => p["Application Port"] === target);
  const drawn = walk(file, read(file), part, ({ from, to, dashed, names, text }) => {
    const command = names.at(-1);
    const event = names.length > 1 ? names[0] : undefined;
    const sender = root(from.name);
    if (!dashed && root(to.name) && from.name !== to.name) {
      const row = root(to.name).commands.find(r => r.Command === command);
      if (!row) error(file, `a diagram sends "${text}" to ${to.name}, which has no command "${command}"`);
      else if (from.actor && !list(row["Issued by"]).includes(from.name)) error(file, `a diagram has ${from.name} issue "${command}" of ${to.name}, and Issued by does not say so`);
      else if (event === undefined && (sender || from.name === "Schedule" || contexts[from.name]?.external === false)) error(file, `a diagram sends "${command}" from ${from.name} to ${to.name} without the event that leads to it`);
      else if (event !== undefined && !reacts(event, to.name, command)) error(file, `a diagram shows "${event}" lead to ${to.name}: ${command}, and no Policy does so`);
    }
    if (!sender || dashed || to.actor || from.name === to.name) return;
    // A Port that answers at once is asked by the command alone.
    if (event === undefined && !leaves(sender, command) && context.ports.some(p => [p["Application Port"], p.Authority].includes(to.name))) return;
    if (!leaves(sender, names[0])) error(file, `a diagram has ${from.name} send "${names[0]}", which none of its commands leaves behind`);
    else if (!root(to.name) && !reacts(names[0], to.name) && !handed.some(h => h.from === name && h.to === to.name && h.event === names[0]) && !contexts[to.name]?.policies.some(p => p.From === name && p.Event === names[0])) error(file, `a diagram shows "${names[0]}" reach ${to.name}, and nothing there takes it up`);
  });
  const relayed = context.policies.some(p => p.From !== "Schedule" && context.aggregates.some(a => reacts(p.Event, a.name) && !leaves(a, p.Event)));
  if (scenarios.length && relayed && !drawn.length) warn(file, "no sequence diagram shows how its Aggregates work together");

  const quote = words => `"${words.replace(/"/g, "'")}"`;
  const nodes = {};
  const node = words => (nodes[words] ??= `n${Object.keys(nodes).length}`);
  const event = words => `${node(words)}([${quote(words)}])`;
  const act = words => `${node(words)}[${quote(words)}]`;
  const flow = [
    ...context.policies.flatMap(p => p.Reaction.split(";").map(r => r.trim()).filter(Boolean).map(r => `    ${event(p.Event)} --> ${act(r)}`)),
    ...context.aggregates.flatMap(a => a.commands.flatMap(row => list(row["Domain Event"]).map(e => `    ${act(`${a.name}: ${row.Command}`)} --> ${event(e)}`))),
  ];
  if (flow.length) diagrams.push([`## ${name}`, "", "```mermaid", "flowchart LR", ...flow, "```", ""].join("\n"));
  for (const { where, rows } of context.aggregates.flatMap(a => a.machines)) {
    const state = words => (words === "(new)" ? "[*]" : id(words));
    if (rows.length) diagrams.push([`## ${where.split("/").at(-1).replace(".md", "")}`, "", "```mermaid", "stateDiagram-v2", ...rows.map(r => `    ${state(r.From)} --> ${state(r.To)}: ${say(r.Command)}${r.When ? ` (${say(r.When)})` : ""}`), "```", ""].join("\n"));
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

report();
