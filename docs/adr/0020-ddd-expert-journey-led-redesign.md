# ADR 0020: ddd-expert Is Redesigned Around User Journeys

- Status: Accepted
- Date: 2026-12-03
- Supersedes: the workflow, skills, artifacts, validators, and writing contract in [ADR 0009](0009-sparse-current-ddd-artifacts.md), [ADR 0011](0011-ddd-artifact-writing-contract.md), [ADR 0012](0012-eventstorming-records-policies.md), [ADR 0013](0013-subdomain-scaled-design-and-assumption-sweep.md), [ADR 0014](0014-architecture-design-wireframe.md), [ADR 0015](0015-architecture-design-closed-contract-catalog.md), [ADR 0017](0017-context-map-names-contracts.md), [ADR 0018](0018-model-entries-have-owners.md), and [ADR 0019](0019-rules-are-proven-by-cited-tests.md)
- Retains: the removal of Subdomain classification in [ADR 0016](0016-remove-subdomain-classification.md), and the House Style guides from [ADR 0001](0001-ddd-expert-reference-architecture.md), which move unchanged in content

## Context

The earlier flow was EventStorming, Tactical Design, Architecture Design,
Codify, and Guard. Three problems drove this redesign.

- Discovery and design were one step. EventStorming asked for the business
  and decided the boundaries in the same conversation, and kept the discovered
  material in the conversation only. For a whole product that material comes
  from the user one Role at a time, over more than one session.
- The skills had grown long. Probe tables, conversation contracts, writing
  rules, a closed contract catalog, and validators tried to remove the model's
  latitude before code. They constrained much, and it was not clear which
  constraint still earned its cost.
- House Style, the owner's choice of libraries and conventions, was reachable
  only through Codify, so it needed a DDD design before it applied.

## Decision

### The flow

```text
walk -> map -> design -> codify -> guard
```

Skill names are verbs, so that a name reads as the verb of the user's prompt.

- `consult` is the entry. It is model-invoked, reads the request and the files
  already written, and hands the request to the step it begins at. Without
  it, nothing routes a request to `walk`, which is user-invoked, and the rule
  for where a later change enters would be read only after a step was chosen.
- `walk` collects the user journeys, each as a Cockburn use case in the
  user's own words. A journey is one thing that a Role sets out to get done,
  and it holds every participant's steps until it has a final outcome. A
  first trial wrote one file per Role with only that Role's steps: a Role
  with several purposes became one long list, the user's story was split
  across files, and a reaction to another Role's event had no step to hang
  on. It derives the state transition and event of each step and
  names no boundary or object. It replaces the discovery steps of
  EventStorming.
- `map` decides the Bounded Contexts, their Ubiquitous Language, and the
  Context Map with the user. It is the strategic design. A first version
  derived the whole model from the journeys and asked only where two splits
  were both credible. In a trial it drew one context per journey and per main
  object, because the journeys do not hold what must succeed together or who
  has the final say. So every boundary is a candidate that a probe answered by the user must
  separate, and the aim is the smallest model that explains the journeys.
  The probes follow from what a Bounded Context is, the range in which one
  model holds: Meaning, Purpose, and Authority keep two parts out of one
  model, and Consistency keeps them in it. There is one probe for each
  force. The earlier Lifecycle end probe tested Purpose a second time and is
  merged into it, Veto is widened to Authority, and Consistency moves up
  from the Aggregate probes. When the forces conflict, the user decides.
- `design` designs one context with the user. Aggregates move here from the
  strategic step, as standard DDD places them. A first version turned each
  state subject of the journeys into an Aggregate and each step into a
  command. That copies the wording of the interview into the model: it cannot
  merge two names for one concept or find a concept that has no name, and the
  checker passes it, because a copy always replays its source. So `design`
  starts from the rules, since an Aggregate exists to keep rules, and gives
  every rule an owner with probes that the user answers: Owner, Strength,
  Life, Load, and Same kind, one for each force that shapes an Aggregate.
  The first four match the Aggregate probes of the earlier EventStorming
  skill. Same kind is new and has the weakest support. An Aggregate Root is
  described by its state transition table and invariants. Application seams are held by one rule
  each instead of an enumerated catalog, and scenarios the model does not
  serve are recorded as trade-offs that the user decides.
- A trial of `design` showed that giving rules an owner uncovers gaps in the
  journeys, and that the gaps appear only then. So a step that finds an
  earlier file lacking fills the gap where it stands, by the method of the
  step that owns the file; a step that finds an earlier decision in doubt
  stops and asks the user again; and what the user leaves undecided stays an
  open question that holds no step back. A question is asked only when its
  answer changes what the step decides. These rules live in `consult`.
- `codify` only turns a design into code and reports a gap instead of
  inventing a business concept.
- `guard` only checks code against the design, in a fresh read-only context,
  and is user-invoked so that it does not compete with general code review.
- `using-house-style` holds the House Style guides as its own skill and
  applies with or without a design.
- `setup` replaces `declare-ownership`.

The plugin covers DDD modeling and code that follows the model. It does not
ask for non-functional requirements; one that the user raises is parked and
decided as a trade-off. Delivery guarantees and retries of an Event Handler
are House Style defaults. The business outcome of a reaction that cannot
succeed is an extension of the journey step of the product itself, which
`walk` lists as a Role.

Everything that reaches a context from outside a user's own action is one
Event Handler row: a Domain Event, an Integration Message of another context,
a callback of an external system, or the schedule. A call out to another
context or an external system is one Application Port.

A later change enters at the earliest file it changes. A journey step that
the request states is recorded as stated, and the design checker keeps the
shortcut honest: a command that serves no journey step is an error.

Architecture Design is removed. Its purpose, stopping structural sprawl, is
served by the granularity rules in `design` and the check in `guard`.

### The artifacts

```text
docs/ddd-expert/
|-- roles.md
|-- user-journeys/<journey>.md
|-- context-map.md
`-- contexts/<context>/
    |-- context.md
    |-- design.md
    `-- <aggregate-root>.md
```

Each file has one step that writes it. A first layout had `map` and `design`
share one `contexts/<context>.md` beside the directory of Aggregate files; a
trial showed that the reader missed half of it and that neither step could
tell whose sections it was changing.

The journeys are persisted evidence in the user's language. Every other file
is in English. The earlier `context/<slug>/model.md`, `domain-objects.md`,
`architecture.md`, and `architecture.html` are no longer written or read.

### The writing

Each skill is a short process and an annotated template, and names the
established method it uses: Cockburn use case, Domain Storytelling sentence,
context-mapping patterns, state transition table. A skill derives what follows
from the journeys and asks only what the user must decide. The ASD-STE100
writing contract, the probe tables, and the EARS rule sentences are removed.

### What is removed

EventStorming, Architecture Design, the artifact templates, the Context Map,
Model, and Architecture validators, the architecture view renderer, the rule
coverage report, their release tests, the two behavior cases, and the forward
trials document.

The release test that forbids a Codex skill named `setup` now applies only to
hook-bearing plugins, where it guards against a fallback hook installer.

## Consequences

- A project that holds artifacts of the earlier flow keeps them, but no skill
  reads them. Its design must be walked and written again in the new files.
- A repository that ran `declare-ownership` keeps the earlier ownership line;
  `setup` leaves an existing mention unchanged.
- One script, `scripts/check-design.mjs`, replaces the earlier validators. It
  checks the design files against themselves and replays the journeys through
  the state transition tables. The state transition table is the formal
  notation; the templates only add step numbers, a `Final:` line, and fixed
  labels so that the script can read them. It takes every guard as true and
  follows one instance of each Aggregate, so it does not prove a guard, an
  invariant, or a boundary right.
- A generated overview of the whole product is wanted and not yet designed.
- The new skills have no behavior cases and have not run on a real project.
  Which template sections earn their cost is to be settled by use.

## Verification

- `test_ddd_expert_check_design.sh` seeds twelve defects into a consistent
  design and expects the checker to name each.
- `test_ddd_expert_plugin.sh` checks the skill inventory, the user-invoked
  declarations on both hosts, that every guide under `skills/` and
  `references/` is reachable from a skill, and cross-track parity.
