# ddd-expert (Antigravity)

Model a user's requirement rigorously with Domain-Driven Design, and make sure the code faithfully follows the business model.

## Install

### Direct install from GitHub

```bash
agy plugin install https://github.com/jacexh/skill-workshop/tree/main/antigravity-plugins/ddd-expert
```

To pin a specific release tag:

```bash
agy plugin install https://github.com/jacexh/skill-workshop/tree/vX.Y.Z/antigravity-plugins/ddd-expert
```

### Release archive & local install

Each tagged release also attaches a checksum-verified `ddd-expert-vX.Y.Z.zip` archive to the GitHub Release and records its `url` and `sha256` in `.antigravity-plugin/marketplace.json`. To install from a local clone or an extracted archive directory:

```bash
agy plugin install ./antigravity-plugins/ddd-expert
```

## Workflow

```text
/ddd-expert:setup             -> ownership line in AGENTS.md, CLAUDE.md, or GEMINI.md, once per repository
/ddd-expert:consult           -> the entry: finds the step a request begins at
/ddd-expert:strategic-design  -> business process, Bounded Contexts, Ubiquitous Language, Context Map
/ddd-expert:tactical-design   -> Aggregates, Domain Services, Application seams, and trade-offs of one context
/ddd-expert:codify            -> code and tests that follow the design
/ddd-expert:guard             -> findings where the code left the design
/ddd-expert:wish              -> a wish for the code and the model
```

The plugin starts from a written requirement: a spec, user stories, an issue. Gathering requirements is outside it, and it keeps no copy of the requirement or of its business rules: the design names who decides a rule, and the code holds the rule.

Each step reads what the earlier steps wrote and writes only its own files. The skills are short: a few process steps, a probe table, and an annotated template. They settle from the requirement what it answers and ask the user, one question at a time and each with a recommendation, what the user must decide. How the business runs comes first, talked through over one sequence diagram at a time; then each Bounded Context and each Aggregate Root is confirmed on its own. The wording of a requirement only proposes a candidate.

- `/ddd-expert:consult` is the entry. It reads the request and what `docs/ddd-expert/` already holds, chooses the earliest step whose decisions the request changes or lacks, and hands over to it. It starts on a requirement to model, and on a change to a product that has `docs/ddd-expert/`, so that modeling is not skipped and a later change enters at the right step.
- `/ddd-expert:strategic-design` decides the Bounded Contexts, their Ubiquitous Language, and the Context Map with the user, from how the business runs. It works as a Big Picture EventStorming held in one conversation: it collects the scenarios and their events from the requirement and makes explicit what the requirement leaves implicit: the state behind each "after" or "no longer" and whose state it is, the concept that those states belong to, named last, and the values that its rules read. It holds the words of the requirement against the concepts, because a word may cover two things or a thing may have no word. It tells each scenario to the user as the story of one concrete case, one sequence diagram at a time with the product as a single participant, marks what it inferred, asks at its moments what a concept or a boundary depends on, and redraws it with each answer. A rule or an ending that stays inside one context waits for `tactical-design`. The user owns the concepts and the boundaries: the skill starts from one context, proposes each boundary as a candidate, and keeps it only when the user's answer to a probe separates the two sides (Consistency, Purpose, Authority). It assigns every event to exactly one context and aims for the smallest model that explains the requirement. Aggregates and commands are outside it.
- `/ddd-expert:tactical-design` is the tactical design of one context. It first settles with the user how the context runs its part: it draws each course from what is settled, one diagram at a time, and asks for the commands behind it, who issues each, and what can refuse it. An Aggregate exists to keep rules, so the skill finds the Aggregates from the decisions that the business makes, never from the nouns of the requirement: a candidate Root is the concept with an identity and a life of its own that a command's rule changes, named last. Aggregates start small and grow only where a rule must hold at every moment. Probes that the user answers shape them (Decision, Memory, Strength, Life, Load, Same kind). One transaction changes one Aggregate, and another follows by its Domain Event. One Aggregate Root at a time, the skill settles with the user and writes each Root: its commands (who issues each, what can refuse it, what it changes, and the Domain Event it leaves), a state table where the business treats it differently by stage, its invariants, and the inner concepts that its rules name. Once every Root is written, it adds a Domain Service only for a decision that spans Aggregates, keeps the Application seams from multiplying with one rule each, walks the scenarios through the tables, and lists what the model serves badly as trade-offs for the user to decide.
- `/ddd-expert:codify` turns that design into code: one Domain type per Aggregate Root, one command per command row, and one test per command row, state move, and invariant. What the design does not hold is decided by the principles of DDD and reported; a core concept that the model lacks, such as a Bounded Context or an Aggregate Root, goes to the user and into the design before the code follows it.
- `/ddd-expert:guard` hands the check to the [auditor](agents/auditor.md), a subagent that sees only the scope, the diff base, the file paths, and the decisions `codify` reported, and checks in both directions that the code follows the design and that the design lives in the code, by default only for what the change touches. It is not a code review: bugs, style, and House Style are outside it. In a go-jimu service it runs `make verify` first, and gives the failures in place of the check. After a pass the auditor still holds the code to every row of the conformance table, since `jimu lint` reads only some of the forms in which code breaks one. `codify` hands each change to it once the code is written.
- `/ddd-expert:wish` holds only a wish: extreme goals for the code and the model, whose result stays a correct DDD model, though not necessarily the current one.

The [advisor](agents/advisor.md) is a native Antigravity subagent with an explicit `tools` allowlist (`send_message` only, `excludeDefaultComponents: true`) so it reads no code and sees nothing but what it is sent. The [auditor](agents/auditor.md) is a native Antigravity subagent restricted to read/search/sandboxed-command tools (`read_file`, `grep_search`, `find_by_name`, `list_dir`, `run_command`, `send_message`) with no file-editing or subagent-spawning tools. Both design steps consult the advisor twice, first without their proposal, in the background while they go on, and then in a fresh call with its view and the proposal, so that the two are formed apart. The advisor's advice is pragmatic, fit for the scale and the stage of the business rather than for the most complete product of the field, and the advisor names what the proposal can do without. Each departure that changes the design is a question for the user; advice enters the model only through the user's choice or delegation.

A sequence diagram first shows the process, with the product as a single participant among the people and the systems outside, and then the design: the contexts take the place of the product, and the Aggregates, in one group, that of their context. What several parts carry together is kept: a course that crosses contexts in the file of its scenario, and one that crosses Aggregates in the `design.md` of its context. Of a scenario that one context carries alone, `strategic-design` keeps its row on the map and the user's answers in the `context.md`, and `tactical-design` draws it. The tables hold the rules that `codify` and `guard` read.

The [conformance table](references/conformance.md) is the single statement of what code must satisfy to follow a design: `codify` writes to it and `guard` checks it.

`scripts/preview.mjs <file.md>` serves one Markdown file with its Mermaid diagrams drawn, on `127.0.0.1` only. `scripts/check-design.mjs` checks the design files against themselves by script.

`setup` and `wish` run by explicit invocation only (`disable-model-invocation: true`). The others also start when the request matches their description.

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

Every file is written in English, and the Ubiquitous Language table keeps the user's wording beside each English term.

## House Style

`/ddd-expert:using-house-style` is how Go backend code is written: as a go-jimu service. The `jimu` CLI, pinned in the service's `go.mod`, holds the layout, the libraries, the rules, and their reasons, so the skill repeats none of them. It applies whenever Go backend code is written, with or without a DDD design, and the project's own conventions come first. `codify` counts a change in a go-jimu service as done when `make verify` passes.
