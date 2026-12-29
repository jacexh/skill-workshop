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
$ddd-expert:strategic-design  -> business process, Bounded Contexts, Ubiquitous Language, Context Map
$ddd-expert:tactical-design   -> Aggregates, Domain Services, Application seams, and trade-offs of one context
$ddd-expert:codify          -> code and tests that follow the design
$ddd-expert:guard           -> findings where the code left the design
$ddd-expert:wish            -> a wish for the code and the model
```

The plugin starts from a written requirement: a spec, user stories, an issue. Gathering requirements is outside it, and it keeps no copy of the requirement or of its business rules: the design names who decides a rule, and the code holds the rule.

Each step reads what the earlier steps wrote and writes only its own files. The skills are short: a few process steps, a probe table, and an annotated template. They settle from the requirement what it answers and ask the user, one question at a time and each with a recommendation, what the user must decide. How the business runs comes first, talked through over one sequence diagram at a time; then each Bounded Context and each Aggregate Root is confirmed on its own. The wording of a requirement only proposes a candidate.

- `$ddd-expert:consult` is the entry. It reads the request and what `docs/ddd-expert/` already holds, chooses the earliest step whose decisions the request changes or lacks, and hands over to it. It starts on a requirement to model, and on a change to a product that has `docs/ddd-expert/`, so that modeling is not skipped and a later change enters at the right step.
- `$ddd-expert:strategic-design` decides the Bounded Contexts, their Ubiquitous Language, and the Context Map with the user, from how the business runs. It works as a Big Picture EventStorming held in one conversation: it collects the scenarios and their events from the requirement and makes explicit what the requirement leaves implicit: the state behind each "after" or "no longer" and whose state it is, the concept that those states belong to, named last, and the values that its rules read. It holds the words of the requirement against the concepts, because a word may cover two things or a thing may have no word. It tells each scenario to the user as the story of one concrete case, one sequence diagram at a time with the product as a single participant, marks what it inferred, asks at its moments what a concept or a boundary depends on, and redraws it with each answer. A rule or an ending that stays inside one context waits for `tactical-design`. The user owns the concepts and the boundaries: the skill starts from one context, proposes each boundary as a candidate, and keeps it only when the user's answer to a probe separates the two sides (Consistency, Purpose, Authority). It assigns every event to exactly one context and aims for the smallest model that explains the requirement. Aggregates and commands are outside it.
- `$ddd-expert:tactical-design` is the tactical design of one context. It first settles with the user how the context runs its part: it draws each course from what is settled, one diagram at a time, and asks for the commands behind it, who issues each, and what can refuse it. An Aggregate exists to keep rules, so the skill finds the Aggregates from the decisions that the business makes, never from the nouns of the requirement: a candidate Root is the concept with an identity and a life of its own that a command's rule changes, named last. Aggregates start small and grow only where a rule must hold at every moment. Probes that the user answers shape them (Decision, Memory, Strength, Life, Load, Same kind). One transaction changes one Aggregate, and another follows by its Domain Event. One Aggregate Root at a time, the skill settles with the user and writes each Root: its commands (who issues each, what can refuse it, what it changes, and the Domain Event it leaves), a state table where the business treats it differently by stage, its invariants, and the inner concepts that its rules name. Once every Root is written, it adds a Domain Service only for a decision that spans Aggregates, keeps the Application seams from multiplying with one rule each, walks the scenarios through the tables, and lists what the model serves badly as trade-offs for the user to decide.
- `$ddd-expert:codify` turns that design into code: one Domain type per Aggregate Root, one command per command row, and one test per command row, state move, and invariant. What the design does not hold is decided by the principles of DDD and reported; a core concept that the model lacks, such as a Bounded Context or an Aggregate Root, goes to the user and into the design before the code follows it.
- `$ddd-expert:guard` hands the check to the [auditor](agents/auditor.md), a subagent that sees only the scope, the diff base, the file paths, and the decisions `codify` reported, and checks in both directions that the code follows the design and that the design lives in the code, by default only for what the change touches. It is not a code review: bugs, style, and House Style are outside it. In a go-jimu service it runs `make verify` first, and gives the failures in place of the check. After a pass the auditor still holds the code to every row of the conformance table, since `jimu lint` reads only some of the forms in which code breaks one. `codify` hands each change to it once the code is written.
- `$ddd-expert:wish` holds only a wish: extreme goals for the code and the model, whose result stays a correct DDD model, though not necessarily the current one.

The [advisor](agents/advisor.md) gives the best practice of the field independently of the user and of the skill. Both design steps consult it twice, first without their proposal, in the background while they go on, and then in a fresh call with its view and the proposal, so that the two are formed apart. Its advice is pragmatic, fit for the scale and the stage of the business rather than for the most complete product of the field, and it names what the proposal can do without. Each departure that changes the design is a question for the user; advice enters the model only through the user's choice or delegation. The Codex plugin manifest declares skills only, so the skills run `agents/advisor.md` and `agents/auditor.md` in a fresh Codex subagent; Claude loads them as the `ddd-expert:advisor` and `ddd-expert:auditor` subagents.

A sequence diagram first shows the process, with the product as a single participant among the people and the systems outside, and then the design: the contexts take the place of the product, and the Aggregates, in one group, that of their context. What several parts carry together is kept: a course that crosses contexts in the file of its scenario, and one that crosses Aggregates in the `design.md` of its context. Of a scenario that one context carries alone, `strategic-design` keeps its row on the map and the user's answers in the `context.md`, and `tactical-design` draws it. The tables hold the rules that `codify` and `guard` read.

The [conformance table](references/conformance.md) is the single statement of what code must satisfy to follow a design: `codify` writes to it and `guard` checks it.

The plugin covers DDD modeling and code that follows the model. Delivery guarantees, retries, and other engineering defaults belong to House Style. A later change enters at the earliest step whose decisions it changes. A step that finds an earlier file lacking fills the gap where it stands, by the method of the step that owns the file; a step that finds an earlier decision in doubt stops and asks the user again. A question that waits for the user is asked by the step that needs its answer; what the user leaves undecided stays an open question of its context and holds no step back.

`scripts/preview.mjs <file.md>` serves one Markdown file with its Mermaid diagrams drawn, on `127.0.0.1` only. The design steps show the diagram under discussion with it, from a temporary file until the user confirms; afterwards it opens any design file that holds diagrams. The page loads marked and Mermaid from cdn.jsdelivr.net, so it needs a network; the file itself is sent nowhere.

`scripts/check-design.mjs` checks the design files against themselves by script: every event belongs to exactly one context, the Domain Events of the commands are the events of their context, every command says who issues it, in agreement with the Policies, every state table uses commands of its Aggregate, every Policy and Application Port matches the Aggregates, the Query Repositories, and the Context Map, and every state can be reached and has a way out, is final, or is marked as waiting for an open question. Every participant of a sequence diagram exists in the design, and so does each command of an Aggregate and each event that passes between two contexts or Aggregates; each arrow from an event to a command is a Policy. Every scenario on the map names the contexts that carry it, and has a file where they are several; what one context hands to another there is an event that a command of the one leaves behind and a Policy of the other takes in. What needs a person's judgment is a warning: an open question, an event that no command leaves behind yet, a context that is not designed yet or carries no scenario, a course across contexts or Aggregates without a diagram, a scenario whose diagrams show other contexts than the map names, an event of an external system that no Policy takes in. Both design steps run it. Run by hand with `--draw`, it also writes `diagrams.md`: how events and commands follow one another in each context, and each state table, as Mermaid diagrams; no step needs it. It does not evaluate a guard, an invariant, an Aggregate, or a boundary, so a clean run means only that the design is consistent.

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

- `context-map.md`: every scenario with the contexts that carry it, the Bounded Contexts, and each upstream and downstream pair with its context-mapping pattern and what the downstream relies on.
- `scenarios/<scenario>.md`: the courses of a scenario that cross contexts, as the sequence diagrams that the user confirmed, with the answers that they rest on.
- `contexts/<context>/context.md`: Responsibility, Ubiquitous Language, Events (names only, each in exactly one context), and Open Questions.
- `contexts/<context>/design.md`: Aggregates, Domain Services, Application (Query Repositories, Application Ports, Policies), the sequence diagrams of what several Aggregates carry together, and Trade-offs.
- `contexts/<context>/<aggregate-root>.md`: Description, Commands, States, Invariants, and the Inner Concepts that its rules name (Entities and Value Objects, without their fields).

Every file is written in English, and the Ubiquitous Language table keeps the user's wording beside each English term.

## House Style

`$ddd-expert:using-house-style` is how Go backend code is written: as a go-jimu service. The `jimu` CLI, pinned in the service's `go.mod`, holds the layout, the libraries, the rules, and their reasons, so the skill repeats none of them. It leads to `jimu new` and `go tool jimu explain workflow`, maps each item of a design to `jimu add` and the `explain` topics, places technical mechanisms such as caching and retry behind their seams, and holds in `database.md` the database rules that only a query and its plan can show, with the MySQL and PostgreSQL parts in `mysql.md` and `postgresql.md`. It applies whenever Go backend code is written, with or without a DDD design, and the project's own conventions come first. `codify` counts a change in a go-jimu service as done when `make verify` passes.

Upgrade with `codex plugin marketplace upgrade skill-workshop-codex`.
