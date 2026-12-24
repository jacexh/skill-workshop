# ddd-expert

Model a user's requirement rigorously with Domain-Driven Design, and make sure the code faithfully follows the business model.

## Install

```bash
codex plugin add ddd-expert@skill-workshop-codex
```

## Workflow

```text
$ddd-expert:setup           -> ownership line in AGENTS.md or CLAUDE.md, once per repository
$ddd-expert:consult         -> the entry: finds the step a request begins at
$ddd-expert:strategic-design  -> scenarios, Bounded Contexts, and what each hands to the others
$ddd-expert:tactical-design   -> Aggregates, Domain Services, Application seams of one context
$ddd-expert:codify          -> code and tests that follow the design
$ddd-expert:guard           -> findings where the code left the design
$ddd-expert:wish            -> a wish for the code and the model
```

The plugin starts from a written requirement: a spec, user stories, an issue. Gathering requirements is outside it, and it keeps no copy of the requirement or of its business rules: the design names who decides a rule, and the code holds the rule.

Each step reads what the earlier steps wrote and writes only its own files. The skills are short: a few process steps, a probe table, and an annotated template. They settle from the requirement what it answers and ask the user, one question at a time, only what the user must decide. The process and the model are the skills' to propose whole and to defend with a reason; the user holds the facts of the business, and confirms or rejects what each step presents.

- `$ddd-expert:consult` is the entry. It reads the request and what `docs/ddd-expert/` already holds, chooses the earliest step whose files the request changes or lacks, and hands over to it. It starts on a requirement to model, and on a change to a product that has `docs/ddd-expert/`, so that modeling is not skipped and a later change enters at the right step.
- `$ddd-expert:strategic-design` turns a written requirement into the trunk of the business, by EventStorming at the Big Picture level: its scenarios from end to end, the smallest set of Bounded Contexts that explains them, and what each context hands to the others. It makes explicit the concepts, the values that the rules read, and the words that name more than one thing. It starts from one context and keeps a boundary only where a probe separates the two sides (Purpose, Authority, Consistency). A scenario that crosses a boundary is walked as a relay of legs, with every answer that a leg may end with, a refusal included, and what the waiting side does with it. Each context states what it relies on: whom it asks, which events it waits for, and what holds until then. Where a solution that the requirement states serves a scenario badly, it proposes a better one and records the departure with its reason. How a context does its own part is outside it.
- `$ddd-expert:tactical-design` designs one context, by EventStorming at the Process Modelling and then the Software Design level, and reads only that context and the scenarios it has a part in. It unfolds the part of the context into who acts, what they do, the state that the business reaches, and who needs to know it, happy paths before exceptions, which either become branches or show that the happy path itself has to change. The process is a means to the design and gets no file of its own. Then it says what each concept is before deciding where it lives, and where it lives before deciding how it stays consistent. Probes find the carrier of each act (Carrier, Identity, Place, Same kind, Strength, Load): an Aggregate keeps rules, and a Domain Service carries a decision that belongs to no one Aggregate, and changes none. One transaction changes one Aggregate, and Aggregates work together by their Domain Events, a refusal as well as a success. The skill writes one Aggregate Root at a time: its commands (who issues each, what can refuse it, what it changes, and the Domain Event it leaves), a state table where the business treats it differently by stage, its invariants, and its inner concepts. Then it designs the Domain Services and the Application seams, walks every part of the process to each of its ends, and records what the model serves badly as trade-offs.
- `$ddd-expert:codify` turns that design into code: one Domain type per Aggregate Root, one command per command row, and one test per command row, state move, and invariant. What the design does not hold is decided by the principles of DDD and reported; a core concept that the model lacks, such as a Bounded Context or an Aggregate Root, goes to the user and into the design before the code follows it.
- `$ddd-expert:guard` hands the check to the [auditor](agents/auditor.md), a subagent that sees only the scope, the diff base, the file paths, and the decisions `codify` reported, and checks in both directions that the code follows the design and that the design lives in the code, by default only for what the change touches. It is not a code review: bugs, style, and House Style are outside it. In a go-jimu service it runs `make verify` first, and gives the failures in place of the check. After a pass the auditor still holds the code to every row of the conformance table, since `jimu lint` reads only some of the forms in which code breaks one. `codify` hands each change to it once the code is written.
- `$ddd-expert:wish` holds only a wish: extreme goals for the code and the model, whose result stays a correct DDD model, though not necessarily the current one.

The [advisor](agents/advisor.md) gives the best practice of the field independently of the user and of the skill. Both design steps consult it twice, first without their proposal and then in a fresh call with its view and the proposal, so that the two are formed apart. The first call runs in the background while the skill goes on designing; the second is waited for. Its advice is pragmatic, fit for the scale and the stage of the business rather than for the most complete product of the field, and it names what the proposal can do without. The skill answers each challenge by the scenario that it names, and asks the user where a fact of the business decides; the user confirms the whole of each step. The skill presents it as sequence diagrams, with the contexts or the Aggregates among the people and the systems outside, for what several of them carry together. The confirmed diagrams are kept in the design files; the tables beside them hold the rules that `codify` and `guard` read. The Codex plugin manifest declares skills only, so the skills run `agents/advisor.md` and `agents/auditor.md` in a fresh Codex subagent; Claude loads them as the `ddd-expert:advisor` and `ddd-expert:auditor` subagents.

The [conformance table](references/conformance.md) is the single statement of what code must satisfy to follow a design: `codify` writes to it and `guard` checks it.

The plugin covers DDD modeling and code that follows the model. Delivery guarantees, retries, and other engineering defaults belong to House Style. A later change enters at the earliest file it changes. A step that finds an earlier file lacking fills the gap where it stands, by the method of the step that owns the file; a step that finds an earlier decision in doubt stops and asks the user again. A question that waits for the user is asked by the step that needs its answer; what the user leaves undecided stays an open question of its context and holds no step back.

`scripts/preview.mjs <file.md>` serves one Markdown file with its Mermaid diagrams drawn, on `127.0.0.1` only. The design steps present their result with it, from a temporary file until the user confirms; afterwards it opens any design file that holds diagrams. The page loads marked and Mermaid from cdn.jsdelivr.net, so it needs a network; the file itself is sent nowhere.

`scripts/check-design.mjs` checks the design files against themselves by script. Between contexts: every outcome of a leg is taken up by another leg or ends its scenario, and whatever is handed to a context stands in what it relies on. Inside a context: a command leaves every outcome of its legs, a Policy takes in every event of another context, and every command says who issues it, in agreement with the Policies. Every event belongs to exactly one context, every state table uses commands of its Aggregate, every Policy and Application Port matches the Aggregates, the Query Repositories, and the Context Map, and every state can be reached and has a way out, is final, or is marked as waiting for an open question. Every participant, event, and command in a sequence diagram exists in the tables, and each arrow from an event to a command is a Policy. What needs a person's judgment is a warning: an open question, a course across Aggregates or contexts without a diagram, a context that is not designed yet, an event of an external system that no Policy takes in. Both design steps run it. Run by hand with `--draw`, it also writes `diagrams.md`: each scenario that crosses contexts, how events and commands follow one another in each context, and each state table, as Mermaid diagrams; no step needs it. It does not evaluate a guard, an invariant, an Aggregate, or a boundary, so a clean run means only that the design is consistent.

`setup` and `wish` run by explicit invocation only (`agents/openai.yaml` `allow_implicit_invocation: false`). The others also start when the request matches their description.

## Artifacts

```text
docs/ddd-expert/
|-- context-map.md                      # strategic-design
|-- scenarios/
|   `-- <scenario>.md                   # strategic-design, where several contexts carry it
`-- contexts/
    `-- <context>/
        |-- context.md                  # strategic-design
        |-- design.md                   # tactical-design
        `-- <aggregate-root>.md         # tactical-design
```

- `context-map.md`: the index of the scenarios with the contexts that carry each, the Bounded Contexts, and each upstream and downstream pair with its context-mapping pattern.
- `scenarios/<scenario>.md`: the legs of a scenario that crosses contexts, each with every outcome that it may hand on, what passes at each handover, the sequence diagrams, and the departures from the requirement.
- `contexts/<context>/context.md`: Responsibility, what the context relies on (whom it asks, which events it waits for, what holds until then), Ubiquitous Language, and Open Questions.
- `contexts/<context>/design.md`: Aggregates, Domain Services, Application (Query Repositories, Application Ports, Policies), the sequence diagrams of what several Aggregates carry together, Trade-offs, and the departures from the requirement that concern this context alone.
- `contexts/<context>/<aggregate-root>.md`: Description, Commands, States, Invariants, and the Inner Concepts that its rules name (Entities and Value Objects, without their fields).

Every file is written in English, and the Ubiquitous Language table keeps the user's wording beside each English term.

## House Style

`$ddd-expert:using-house-style` is how Go backend code is written: as a go-jimu service. The `jimu` CLI, pinned in the service's `go.mod`, holds the layout, the libraries, the rules, and their reasons, so the skill repeats none of them. It leads to `jimu new` and `go tool jimu explain workflow`, maps each item of a design to `jimu add` and the `explain` topics, places technical mechanisms such as caching and retry behind their seams, and holds in `database.md` the database rules that only a query and its plan can show, with the MySQL and PostgreSQL parts in `mysql.md` and `postgresql.md`. It applies whenever Go backend code is written, with or without a DDD design, and the project's own conventions come first. `codify` counts a change in a go-jimu service as done when `make verify` passes.

Upgrade with `codex plugin marketplace upgrade skill-workshop-codex`.
