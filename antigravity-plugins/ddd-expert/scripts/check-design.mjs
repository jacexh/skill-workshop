#!/usr/bin/env node
// Checks the files under docs/ddd-expert/ against themselves.
//
//   node check-design.mjs [docs/ddd-expert] [--draw]
//
// --draw also writes diagrams.md once the design holds no error: each scenario that
// several contexts carry, how events and commands follow one another in each
// context, and each state table.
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
const labelled = (lines, label) => list((lines ?? []).join("\n").match(new RegExp(`^${label}:\\s*(.+)$`, "m"))?.[1]);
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
// Each message between two declared participants; `known` says whether the design has a participant.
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
  return drawn.length;
}

// Legs that name what they come after and what they bring about, against each other. `known` are the states from elsewhere.
function follow(where, nodes, { ends, open, known, handedOn }) {
  const states = new Set(nodes.flatMap(n => n.states));
  const followed = new Set(nodes.flatMap(n => n.after));
  for (const node of nodes) {
    if (!node.states.length) error(where, `"${node.name}" brings about no state`);
    for (const state of node.after) if (!states.has(state) && !known(state)) error(where, `"${node.name}" comes after "${state}", which nothing brings about`);
  }
  for (const state of [...ends, ...open]) if (!states.has(state)) error(where, `Ends or Open names "${state}", which nothing brings about`);
  for (const state of open) warn(where, `what follows "${state}" waits for an open question`);
  for (const state of states) if (!followed.has(state) && !ends.includes(state) && !open.includes(state) && !handedOn(state)) error(where, `"${state}" is a dead end: nothing comes after it, and it ends nothing`);
  // A node is reached from the beginning, or from a state from elsewhere.
  const reached = new Set();
  const begins = node => !node.after.length || node.after.some(s => reached.has(s) || (known(s) && !states.has(s)));
  for (let size = -1; size < reached.size; ) {
    size = reached.size;
    for (const node of nodes) if (begins(node)) for (const state of node.states) reached.add(state);
  }
  for (const node of nodes) if (!begins(node) && node.after.every(s => states.has(s) || known(s))) error(where, `"${node.name}" after "${node.after.join(", ")}" cannot be reached from the beginning`);
}

// ---------- the strategic design: context-map.md, each scenario, and each context.md

if (!existsSync(join(root, "context-map.md"))) {
  error("context-map.md", "is missing");
  report();
}
const contexts = {}; // name -> { external, file, dir, events, outcomes, takesUp, relies, designed, aggregates, ports, policies }
const map = sections(read("context-map.md"));
for (const row of table(map["Bounded Contexts"], "context-map.md", ["Context"])) {
  const external = /\(external\)\s*$/.test(row.Context);
  const name = plain(row.Context.replace(/\s*\(external\)\s*$/, ""));
  const file = link(row.Context)?.[2] ?? `contexts/${slug(name)}/context.md`;
  contexts[name] = { external, file, dir: dirname(file), events: [], outcomes: new Set(), takesUp: new Map(), relies: null, aggregates: [], ports: [], policies: [] };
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

// Each scenario that several contexts carry, leg by leg. A design written before 2026-12-22 has none.
const index = table(map["Scenarios"], "context-map.md", ["Scenario", "Carried by"]);
const relays = [];
for (const row of index) {
  const name = plain(row.Scenario);
  const carriers = list(row["Carried by"]).map(plain);
  for (const carrier of carriers) if (!contexts[carrier] || contexts[carrier].external) error("context-map.md", `scenario "${name}" is carried by "${carrier}", which is no context of the product`);
  if (!carriers.length) error("context-map.md", `scenario "${name}" is carried by no context`);
  const file = link(row.Scenario)?.[2] ?? (carriers.length > 1 ? `scenarios/${slug(name)}.md` : undefined);
  if (!file) continue;
  if (!existsSync(join(root, file))) {
    error("context-map.md", `scenario "${name}" has no file ${file}`);
    continue;
  }
  const part = sections(read(file));
  const lines = part["Legs"];
  const told = new Set(items(part["Handovers"]).flatMap(item => list(item.split(/[:：]/)[0].replace(/\*\*/g, ""))));
  const legs = table(lines, file, ["After", "Context", "Leg", "Outcomes"])
    .map(leg => ({ name: leg.Leg, context: plain(leg.Context), after: list(leg.After), states: list(leg.Outcomes.replace(/;/g, ",")) }));
  if (!legs.length) error(file, "Legs holds no table");
  for (const { context } of legs) if (!carriers.includes(context)) error(file, `a leg is carried by "${context}", which the map does not name for this scenario`);
  for (const carrier of carriers) if (!legs.some(leg => leg.context === carrier)) error(file, `the map says that ${carrier} carries this scenario, and no leg does`);
  relays.push({ name, file, told, legs: legs.filter(leg => contexts[leg.context]), ends: labelled(lines, "Ends"), open: labelled(lines, "Open") });
}
for (const { file, legs } of relays) for (const leg of legs) for (const state of leg.states) {
  owns(leg.context, state, file);
  contexts[leg.context].outcomes.add(state);
}
const told = new Set(relays.flatMap(r => [...r.told]));
for (const { name, file, legs, ends, open } of relays) {
  const elsewhere = other => relays.some(r => r.file !== file && r.legs.some(other));
  follow(file, legs, { ends, open, known: s => elsewhere(l => l.states.includes(s)), handedOn: s => elsewhere(l => l.after.includes(s)) });
  if (!ends.length) error(file, "no outcome ends the scenario");
  for (const leg of legs) for (const event of leg.after) if (owner[event] && owner[event] !== leg.context) {
    contexts[leg.context].takesUp.set(event, file);
    if (!told.has(event)) error(file, `Handovers does not say what "${event}" tells ${leg.context}`);
  }
  const drawn = walk(file, read(file), part => part in contexts, ({ from, to, dashed, names: [event] }) => {
    if (dashed || [from, to].some(p => p.actor || contexts[p.name]?.external !== false)) return;
    if (!legs.some(l => l.context === from.name && l.states.includes(event))) error(file, `a diagram has ${from.name} send "${event}", with which none of its legs ends`);
    else if (!legs.some(l => l.context === to.name && l.after.includes(event))) error(file, `a diagram has ${to.name} take up "${event}", which none of its legs comes after`);
  });
  if (!drawn && new Set(legs.map(l => l.context)).size > 1) warn(file, "no sequence diagram shows how the contexts work together");
  diagrams.push([`## ${name}`, "", "```mermaid", "sequenceDiagram", ...[...new Set(legs.map(l => l.context))].map(c => `    participant ${id(c)} as ${say(c)}`),
    ...legs.flatMap(leg => [`    Note over ${id(leg.context)}: ${say(leg.name)}`, ...leg.states.map(state => {
      const next = [...new Set(legs.filter(l => l.after.includes(state)).map(l => l.context))];
      return (next.length ? next : [leg.context]).map(to => `    ${id(leg.context)}-)${id(to)}: ${say(state)}`).join("\n");
    })]), "```", ""].join("\n"));
}

for (const [name, context] of own) {
  const file = context.file;
  if (!existsSync(join(root, file))) {
    error(file, "context file is missing");
    continue;
  }
  const part = sections(read(file));
  context.listed = part["Events"] && items(part["Events"]); // only a design written before 2026-12-22 lists its events
  for (const event of context.listed ?? []) owns(name, event, file);
  for (const question of items(part["Open Questions"])) warn(file, `open question: ${question}`);
  if (!part["Relies on"]) {
    if (index.length) error(file, "section \"Relies on\" is missing");
    continue;
  }
  context.relies = table(part["Relies on"], file, ["On", "Asks it for", "Waits for", "Until then"])
    .map(row => ({ on: plain(row.On.replace(/\s*\(external\)\s*$/, "")), waits: list(row["Waits for"]), until: row["Until then"] }));
  for (const { on, waits, until } of context.relies) {
    if (!contexts[on] || on === name) error(file, `Relies on names "${on}", which is no other context`);
    else if (!relationships.some(r => r.up === on && r.down === name)) error("context-map.md", `Relationships lacks ${on} > ${name}, which Relies on of ${name} names`);
    if (waits.length && !until) error(file, `Relies on waits for ${on} and does not say what holds until then`);
    if (contexts[on] && !contexts[on].external) for (const event of waits) if (owner[event] !== on) error(file, `waits for "${event}", which no leg of ${on} brings about`);
  }
  for (const { up, down } of relationships) if (down === name && !context.relies.some(r => r.on === up)) error(file, `Relies on lacks ${up}, which the map names upstream`);
  for (const [event, scenario] of context.takesUp) if (!context.relies.some(r => r.on === owner[event] && r.waits.includes(event))) error(file, `Relies on lacks "${event}" of ${owner[event]}, which ${scenario} hands to ${name}`);
}
const waitsFor = context => (context.relies ?? []).flatMap(r => r.waits.map(event => ({ event, on: r.on })));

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
    if (context.relies) for (const row of commands) if (!row["Issued by"]) error(aggregateFile, `Commands does not say who issues "${row.Command}"`);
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
  if (context.relies) for (const event of context.outcomes) if (!left.has(event)) error(file, `no command of ${name} leaves "${event}" behind, with which one of its legs ends`);
  // Whether such an event waits for an open question or was forgotten needs a person's judgment.
  for (const event of context.listed ?? []) {
    if (!left.has(event)) warn(file, `no command of ${name} leaves "${event}" behind yet`);
  }

}

// ---------- the seams, once the events of every context are known

for (const [name, context] of own.filter(([, c]) => c.designed)) {
  const { designFile: file, queries, services } = context;
  for (const port of context.ports) {
    const authority = port.Authority;
    if (!contexts[authority] || authority === name) error(file, `Application Port "${port["Application Port"]}" names "${authority}", which is no other context`);
    else if (!related(authority, name)) error("context-map.md", `Relationships lacks ${authority} and ${name}, which Application Port "${port["Application Port"]}" needs`);
    else if (context.relies && !context.relies.some(r => r.on === authority)) error(context.file, `Relies on lacks ${authority}, which Application Port "${port["Application Port"]}" needs`);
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
    if (policy.From !== name && context.relies && !waitsFor(context).some(w => w.on === policy.From && w.event === policy.Event)) {
      error(context.file, `Relies on lacks "${policy.Event}" of ${policy.From}, to which a Policy reacts`);
    }
  }

  for (const { event, on } of waitsFor(context)) {
    if (context.policies.some(p => p.Event === event && p.From === on)) continue;
    // An answer that a Port gives at once needs no Policy, so for an external system this is for a person to judge.
    if (contexts[on]?.external) warn(file, `no Policy takes in "${event}", for which ${name} waits on ${on}`);
    else error(file, `no Policy takes in "${event}", for which ${name} waits on ${on}`);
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
    if (root(to.name) && from.name !== to.name) {
      const row = root(to.name).commands.find(r => r.Command === command);
      if (!row) error(file, `a diagram sends "${text}" to ${to.name}, which has no command "${command}"`);
      else if (from.actor && !list(row["Issued by"]).includes(from.name)) error(file, `a diagram has ${from.name} issue "${command}" of ${to.name}, and Issued by does not say so`);
      else if (event === undefined && (sender || from.name === "Schedule" || contexts[from.name]?.external === false)) error(file, `a diagram sends "${command}" from ${from.name} to ${to.name} without the event that leads to it`);
      else if (event !== undefined && !reacts(event, to.name, command)) error(file, `a diagram shows "${event}" lead to ${to.name}: ${command}, and no Policy does so`);
    }
    if (!sender || dashed || to.actor || from.name === to.name) return;
    if (!leaves(sender, names[0])) error(file, `a diagram has ${from.name} send "${names[0]}", which none of its commands leaves behind`);
    else if (!root(to.name) && !reacts(names[0], to.name) && !waitsFor(contexts[to.name] ?? {}).some(w => w.on === name && w.event === names[0])) error(file, `a diagram shows "${names[0]}" reach ${to.name}, and nothing there takes it up`);
  });
  const relayed = context.policies.some(p => p.From !== "Schedule" && context.aggregates.some(a => reacts(p.Event, a.name) && !leaves(a, p.Event)));
  if (context.relies && relayed && !drawn) warn(file, "no sequence diagram shows how its Aggregates work together");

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
