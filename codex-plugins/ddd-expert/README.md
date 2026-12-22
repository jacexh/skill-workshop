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
$ddd-expert:event-storming    -> the business process, scenario by scenario
$ddd-expert:strategic-design  -> Bounded Contexts, Ubiquitous Language, Context Map
$ddd-expert:tactical-design   -> Aggregates, Domain Services, Application seams, and trade-offs of one context
$ddd-expert:codify          -> code and tests that follow the design
$ddd-expert:guard           -> findings where the code left the design
$ddd-expert:wish            -> a wish for the code and the model
```

The plugin starts from a written requirement: a spec, user stories, an issue. Gathering requirements is outside it, and it keeps no copy of the requirement or of its business rules: the design names who decides a rule, and the code holds the rule.

Each step reads what the earlier steps wrote and writes only its own files. The skills are short: a few process steps, a probe table, and an annotated template. They settle from the requirement what it answers and ask the user, one question at a time, only what the user must decide. The process and the model are the skills' to propose whole and to defend with a reason; the user holds the facts of the business, and confirms or rejects what each step presents.

- `$ddd-expert:consult` is the entry. It reads the request and what `docs/ddd-expert/` already holds, chooses the earliest step whose files the request changes or lacks, and hands over to it. It starts on a requirement to model, and on a change to a product that has `docs/ddd-expert/`, so that modeling is not skipped and a later change enters at the right step.
- `$ddd-expert:event-storming` is EventStorming at the Process Modelling level. It turns the requirement into the business process that the user is convinced of, as the people of the business live through it: every scenario with its happy path first, then its exceptions, which either become branches or show that the happy path itself has to change. Each node of a scenario is who acts, what they do, the state that the business reaches, and who needs to know it. Where a solution that the requirement states serves a scenario badly, it proposes a better one and records the departure with its reason. It settles whom the business serves, its scale, and its stage, and the later steps design for these.
- `$ddd-expert:strategic-design` divides that process into Bounded Contexts, with their Ubiquitous Language and the Context Map. It makes explicit the concepts, the values that the rules read, and the words that name more than one thing. It starts from one context, keeps a boundary only where a probe separates the two sides (Purpose, Authority, Consistency), and assigns every state of the process, as an event, to exactly one context, aiming for the smallest model that explains the business. Aggregates and commands are outside it.
- `$ddd-expert:tactical-design` is the tactical design of one context. It says what each concept is before deciding where it lives, and where it lives before deciding how it stays consistent. Probes find the carrier of each act (Carrier, Identity, Place, Same kind, Strength, Load): an Aggregate keeps rules, and a Domain Service carries an act or a decision that belongs to no one Aggregate. Aggregates work together by their Domain Events, a refusal as well as a success; several change together only where the design names the loss that a delay would do. The skill writes one Aggregate Root at a time: its commands (what can refuse each, what it changes, and the Domain Event it leaves), a state table where the business treats it differently by stage, its invariants, and its inner concepts. Then it designs the Domain Services and the Application seams, walks every scenario of the process to each of its ends, and records what the model serves badly as trade-offs. Once the user has confirmed, it clears from the process each node that no party of the business can tell and that the design now carries.
- `$ddd-expert:codify` turns that design into code: one Domain type per Aggregate Root, one command per command row, and one test per command row, state move, and invariant. What the design does not hold is decided by the principles of DDD and reported; a core concept that the model lacks, such as a Bounded Context or an Aggregate Root, goes to the user and into the design before the code follows it.
- `$ddd-expert:guard` hands the check to the [auditor](agents/auditor.md), a subagent that sees only the scope, the diff base, the file paths, and the decisions `codify` reported, and checks in both directions that the code follows the design and that the design lives in the code, by default only for what the change touches. It is not a code review: bugs, style, and House Style are outside it. In a go-jimu service it runs `make verify` first and takes what `jimu lint` proves for any design as given, so the auditor checks only what this design decides. `codify` hands each change to it once the code is written.
- `$ddd-expert:wish` holds only a wish: extreme goals for the code and the model, whose result stays a correct DDD model, though not necessarily the current one.

The [advisor](agents/advisor.md) gives the best practice of the field independently of the user and of the skill. `event-storming` and `tactical-design` consult it twice, first without their proposal and then in a fresh call with its view and the proposal, so that its view is formed before it sees the proposal; `strategic-design` has it challenge the contexts once. It advises for the scale and the stage of the business, and names what the proposal can do without. The skill answers each challenge by the scenario that it names, and asks the user where a fact of the business decides; the user confirms the whole of each step. The Codex plugin manifest declares skills only, so the skills run `agents/advisor.md` and `agents/auditor.md` in a fresh Codex subagent; Claude loads them as the `ddd-expert:advisor` and `ddd-expert:auditor` subagents.

The [conformance table](references/conformance.md) is the single statement of what code must satisfy to follow a design: `codify` writes to it and `guard` checks it.

The plugin covers DDD modeling and code that follows the model. Delivery guarantees, retries, and other engineering defaults belong to House Style. A later change enters at the earliest file it changes. A step that finds an earlier file lacking fills the gap where it stands, by the method of the step that owns the file; a step that finds an earlier decision in doubt stops and asks the user again. A question that waits for the user is asked by the step that needs its answer; what the user leaves undecided stays an open question of its context and holds no step back.

`scripts/check-design.mjs` checks the design files against themselves by script: every state of the process is acted on or ends its scenario, whoever acts next perceives it, and it is an event of one context, every event belongs to exactly one context, the Domain Events of the commands are the events of their context, every state table uses commands of its Aggregate, every Policy and Application Port matches the Aggregates, the Query Repositories, and the Context Map, and every state can be reached and has a way out, is final, or is marked as waiting for an open question. What needs a person's judgment is a warning: an open question, an event that no command leaves behind yet, a context that is not designed yet, a report of an external system that no Policy takes in. The three design steps run it, and with `--draw` it writes the sequence diagrams. It does not evaluate a guard, an invariant, an Aggregate, or a boundary, so a clean run means only that the design is consistent.

`setup` and `wish` run by explicit invocation only (`agents/openai.yaml` `allow_implicit_invocation: false`). The others also start when the request matches their description.

## Artifacts

```text
docs/ddd-expert/
|-- process.md                          # event-storming
|-- process-diagrams.md                 # drawn from process.md by the checker
|-- context-map.md                      # strategic-design
`-- contexts/
    `-- <context>/
        |-- context.md                  # strategic-design
        |-- design.md                   # tactical-design
        `-- <aggregate-root>.md         # tactical-design
```

- `process.md`: whom the business serves, the scenarios as tables of nodes, the departures from the requirement, and Open Questions. `process-diagrams.md` shows the happy path of each scenario as a Mermaid sequence diagram.
- `context-map.md`: the Bounded Contexts, and each upstream and downstream pair with its context-mapping pattern and what the downstream relies on.
- `contexts/<context>/context.md`: Responsibility, Ubiquitous Language, Events (names only, each in exactly one context), and Open Questions.
- `contexts/<context>/design.md`: Aggregates, Domain Services, Application (Query Repositories, Application Ports, Policies), and Trade-offs.
- `contexts/<context>/<aggregate-root>.md`: Description, Commands, States, Invariants, and the Inner Concepts that its rules name (Entities and Value Objects, without their fields).

Every file is written in English, and the Ubiquitous Language table keeps the user's wording beside each English term.

## House Style

`$ddd-expert:using-house-style` is how Go backend code is written: as a go-jimu service. The `jimu` CLI, pinned in the service's `go.mod`, holds the layout, the libraries, the rules, and their reasons, so the skill repeats none of them. It leads to `jimu new` and `go tool jimu explain workflow`, maps each item of a design to `jimu add` and the `explain` topics, places technical mechanisms such as caching and retry behind their seams, and holds in `database.md` the database rules that only a query and its plan can show, with the MySQL and PostgreSQL parts in `mysql.md` and `postgresql.md`. It applies whenever Go backend code is written, with or without a DDD design, and the project's own conventions come first. `codify` counts a change in a go-jimu service as done when `make verify` passes.

Upgrade with `codex plugin marketplace upgrade skill-workshop-codex`.
