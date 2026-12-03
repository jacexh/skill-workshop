# ddd-expert

Domain-Driven Design for a whole product in Codex: walk the user journeys, map the Bounded Contexts, design each context, codify it, and guard the code against the design.

## Install

```bash
codex plugin add ddd-expert@skill-workshop-codex
```

## Workflow

```text
$ddd-expert:setup    -> ownership line in AGENTS.md or CLAUDE.md, once per repository
$ddd-expert:consult  -> the entry: finds the step a request begins at
$ddd-expert:walk     -> user journeys, one Cockburn use case per Role
$ddd-expert:map      -> Bounded Contexts, Ubiquitous Language, Context Map
$ddd-expert:design   -> Aggregates, Domain Services, Application seams, and trade-offs of one context
$ddd-expert:codify   -> code and tests that follow the design
$ddd-expert:guard    -> findings where the code left the design
```

Each step reads what the earlier steps wrote and writes only its own files. The skills are short: a few process steps and an annotated template. They derive what follows from the journeys and ask the user only what the user must decide.

- `$ddd-expert:consult` is the entry. It reads the request and what `docs/ddd-expert/` already holds, chooses the earliest step whose files the request changes or lacks, and hands over to it. It starts on a request to model a product or a feature, and on a change to a product that has `docs/ddd-expert/`, so that modeling is not skipped and a later change enters at the right step.
- `$ddd-expert:walk` collects how the business runs. It walks each Role's journey with the user, the main success scenario first and then the preconditions and extensions of each step, and records it in the user's own words. It derives the state transition and the event of each step. Journeys link to each other through event names only, and matters outside the main journeys are parked for later trade-offs. For an existing product it first recovers the journeys from code entry points.
- `$ddd-expert:map` derives the Bounded Contexts, their Ubiquitous Language, and the Context Map from the journeys, assigns every journey step to exactly one context, presents the whole model once, and asks only where two splits are both credible.
- `$ddd-expert:design` designs one context. Each state subject of the journeys is a candidate Aggregate Root whose state machine is a state transition table (from, command, guard, to, Domain Event). It adds a Domain Service only for a decision that spans Aggregates, keeps the Application seams from multiplying with one rule each, replays the journeys through the tables, and lists what the model serves badly as trade-offs for the user to decide.
- `$ddd-expert:codify` turns that design into code: one Domain type per Aggregate Root, one command per state transition row, one test per row and per invariant. A business concept or seam that the design does not hold is left unwritten and reported as a gap for `design`.
- `$ddd-expert:guard` checks in a fresh read-only context that the code still follows the design. It is not a code review: bugs, style, and House Style are outside it.

The [conformance table](references/conformance.md) is the single statement of what code must satisfy to follow a design: `codify` writes to it and `guard` checks it.

The plugin covers DDD modeling and code that follows the model. Delivery guarantees, retries, and other engineering defaults belong to House Style, and the skills do not ask for non-functional requirements: one that the user raises is parked and decided as a trade-off. A later change enters at the earliest file it changes; a journey step that the request states is recorded as stated, with no new interview.

`scripts/check-design.mjs` checks the design files by script: every state can be reached and has a way out or is final, every journey step belongs to exactly one context, every Event Handler and Application Port matches the Context Map, and every journey replays through the state transition tables. It warns when a journey step has a precondition and its command has no guard. `map`, `design`, and `guard` run it. It does not evaluate a guard or an invariant, so a clean run means the design is consistent and accepts the journeys.

`walk`, `guard`, and `setup` run by explicit invocation only (`agents/openai.yaml` `allow_implicit_invocation: false`). The others also start when the request matches their description.

## Artifacts

```text
docs/ddd-expert/
|-- user-journeys/<role>.md             # walk: in the user's own words
|-- context-map.md                      # map
`-- contexts/
    |-- <context>.md                    # map, then design appends its sections
    `-- <context>/<aggregate-root>.md   # design
```

- `user-journeys/<role>.md`: Main Success Scenario, Extensions, and Parked items of one Role.
- `context-map.md`: the Bounded Contexts, and each upstream and downstream pair with its context-mapping pattern and what the downstream relies on.
- `contexts/<context>.md`: Responsibility, Ubiquitous Language, and Journey Steps (each step by its journey number) from `map`; Aggregates, Domain Services, Application (Query Repositories, Application Ports, Event Handlers), and Trade-offs from `design`.
- `contexts/<context>/<aggregate-root>.md`: Description, State Transitions, Invariants, and inner Entities that have state transitions of their own.

The journeys keep the user's language. Every other file is written in English, and its Ubiquitous Language table keeps the user's wording beside each English term.

## House Style

`$ddd-expert:using-house-style` holds the libraries, layering, and conventions for backend code in Go, Python, and TypeScript. It applies whenever backend code is written, with or without a DDD design, and the project's own conventions come first. A router per language (`ddd-golang.md`, `ddd-python.md`, `ddd-typescript.md`) points to the smallest set of guides for the code touched; `ddd-core.md`, `ddd-collaboration.md`, and `database.md` are shared by every language. All of them live in `skills/using-house-style/`.

Upgrade with `codex plugin marketplace upgrade skill-workshop-codex`.
