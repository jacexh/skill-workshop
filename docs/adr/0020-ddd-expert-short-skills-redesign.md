# ADR 0020: ddd-expert Is Redesigned As Short Skills That Start From A Written Requirement

- Status: Accepted
- Date: 2026-12-03
- Supersedes: the workflow, skills, artifacts, validators, and writing contract in [ADR 0009](0009-sparse-current-ddd-artifacts.md), [ADR 0011](0011-ddd-artifact-writing-contract.md), [ADR 0012](0012-eventstorming-records-policies.md), [ADR 0013](0013-subdomain-scaled-design-and-assumption-sweep.md), [ADR 0014](0014-architecture-design-wireframe.md), [ADR 0015](0015-architecture-design-closed-contract-catalog.md), [ADR 0017](0017-context-map-names-contracts.md), [ADR 0018](0018-model-entries-have-owners.md), and [ADR 0019](0019-rules-are-proven-by-cited-tests.md)
- Retains: the removal of Subdomain classification in [ADR 0016](0016-remove-subdomain-classification.md), and the House Style guides from [ADR 0001](0001-ddd-expert-reference-architecture.md), which move unchanged in content

## Context

The earlier flow was EventStorming, Tactical Design, Architecture Design,
Codify, and Guard. Its modelling was sound. Two problems drove this redesign.

- The skills had grown long. Conversation contracts, writing rules, a closed
  contract catalog, and validators tried to remove the model's latitude before
  code. They constrained much, and it was not clear which constraint still
  earned its cost.
- House Style, the owner's choice of libraries and conventions, was reachable
  only through Codify, so it needed a DDD design before it applied.

A first redesign was led by user journeys: `walk` interviewed the user and
recorded each journey as a Cockburn use case, `map` drew the Bounded Contexts
from the journeys, and `tactical-design` found the Aggregates. Trials on one product
rejected it.

- Three times a step built its model from the wording of the step before it:
  contexts from journey names, and Aggregates from nouns, twice. The journey
  file carried the interview's wording into the model, and the checker, which
  replayed the journeys through the design, then required the model to copy
  them. One context came out with twelve Aggregates.
- The questions that found real gaps in the business came from the modelling
  probes, not from the journey interview.
- The journey interview gathers requirements. Other skills do that, and a
  copy of the requirement under `docs/ddd-expert/` is a second place for
  rules that the code already holds.

What the trials confirmed was the form: short skills, annotated templates,
one probe question at a time, and one owner per file.

## Decision

### The flow

```text
written requirement -> strategic-design -> tactical-design -> codify -> guard
```

- The plugin starts from a written requirement: a spec, user stories, an
  issue. It gathers no requirements and keeps no catalog of requirements or
  business rules. A fact that the user supplies during modelling is recorded
  beside what it decides; the requirement and the code hold the rest.
- `consult` is the entry. It reads the request and the files already
  written, and hands the request to the step it begins at.
- `strategic-design` decides the Bounded Contexts, their Ubiquitous
  Language, and the Context Map. It works as a Big Picture EventStorming
  held as one conversation: it collects the events from the requirement,
  makes explicit the states, concepts, and values that it leaves implicit,
  and names each concept last, because the words of a requirement are its
  least reliable part: a
  trial that took the words as the concepts sorted them into contexts and
  missed a concept that the requirement had no word for. It tells the result
  to the user as the story of one concrete case, and the user's correction
  is how a concept is found. Every boundary is a candidate that a probe
  answered by the user must separate, and the aim is the smallest model that
  explains the requirement. The probes follow from what a Bounded Context
  is, the range in which one model holds: Purpose and Authority keep two
  parts out of one model, and Consistency keeps them in it. It assigns every event to exactly one context and
  records the event names, which is the hand-off to `tactical-design`.
- A draft of this step ran all three levels of EventStorming at once: it
  listed commands, Policies, and read models from the start, found the
  Aggregate Roots, and let the Application seams follow from its tables.
  That is the Process and Software Design levels inside the strategic step.
  Standard practice finds Bounded Contexts at the Big Picture level and
  Aggregates afterwards, inside one context; so the step stops at the
  contexts.
- `tactical-design` is the tactical design of one context. It finds the Aggregates
  as the earlier EventStorming skill did: from each command that the
  business can accept or refuse, as the concept with an identity and a life
  of its own that the deciding rule changes, named last. The probes are
  Decision, Strength, Life, Load, and Same kind; an Aggregate is widened
  only for a rule that must hold at every moment, and such a rule across two
  contexts reopens their boundary. An Aggregate Root is described by its
  commands (what can refuse each and what it changes), invariants, and
  inner concepts, and by a state table only where the business treats it
  differently by stage. A first template made the state transition table
  the whole description: an Aggregate whose business is quantities, such as
  a balance, then showed three states and none of what its commands do.
  States are named here and nowhere earlier. Application seams are held by one rule each
  instead of an enumerated catalog, and scenarios the model does not serve
  are recorded as trade-offs that the user decides. When answers conflict,
  the user decides.
- A step that finds an earlier file lacking fills the gap where it stands,
  by the method of the step that owns the file; a step that finds an earlier
  decision in doubt stops and asks the user again; and what the user leaves
  undecided stays an open question that holds no step back. These rules
  live in `consult`.
- `codify` only turns a design into code. It decides what the design leaves
  open by the principles of DDD, and takes a core concept that the model lacks
  to the user and into the design instead of inventing it.
- `guard` only checks code against the design, in a fresh read-only context,
  and is user-invoked so that it does not compete with general code review.
- `using-house-style` holds the House Style guides as its own skill and
  applies with or without a design.
- `setup` replaces `declare-ownership`.

Architecture Design is removed. Its purpose, stopping structural sprawl, is
served by the granularity rules in `tactical-design` and the check in `guard`.

### The artifacts

```text
docs/ddd-expert/
|-- context-map.md                  # strategic-design
`-- contexts/<context>/
    |-- context.md                  # strategic-design
    |-- design.md                   # design
    `-- <aggregate-root>.md         # design
```

Each file has one step that writes it. Every file is in English, and the
Ubiquitous Language table keeps the user's wording beside each term. The
story stays in the conversation. The earlier `context/<slug>/model.md`,
`domain-objects.md`, `architecture.md`, and `architecture.html` are no longer
written or read.

### The writing

Each skill is a short process, a probe table where the user decides, and an
annotated template. The ASD-STE100 writing contract, the conversation
contract of each skill, and the EARS rule sentences are removed.

### What is removed

EventStorming, Tactical Design, and Architecture Design as skills, the artifact templates,
the Context Map, Model, and Architecture validators, the architecture view
renderer, the rule coverage report, their release tests, the two behavior
cases, and the forward trials document.

The release test that forbids a Codex skill named `setup` now applies only to
hook-bearing plugins, where it guards against a fallback hook installer.

## Consequences

- A project that holds artifacts of the earlier flow keeps them, but no skill
  reads them. Its design must be written again in the new files.
- A repository that ran `declare-ownership` keeps the earlier ownership line;
  `setup` leaves an existing mention unchanged.
- One script, `scripts/check-design.mjs`, replaces the earlier validators. It
  checks the design files against themselves: every event belongs to one
  context, the Domain Events of the commands are the events
  of their context, the seams match the Aggregates and the Context Map, and
  each state table is consistent with itself and uses commands of its
  Aggregate. It reports as an error
  only a contradiction between the files; a matter of judgment is a warning,
  so that a design is never bent to pass it. It does not prove a guard, an
  invariant, an Aggregate, or a boundary right.
- Running several agents on one board, for independent models whose
  differences become questions for the user, is wanted and not designed.
- The skills have no behavior cases, and this shape has not run on a real
  requirement.

## Verification

- `test_ddd_expert_check_design.sh` seeds twelve defects into a consistent
  design and expects the checker to name each.
- `test_ddd_expert_plugin.sh` checks the skill inventory, the user-invoked
  declarations on both hosts, that every guide under `skills/` and
  `references/` is reachable from a skill, and cross-track parity.
