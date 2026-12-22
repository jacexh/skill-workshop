# ADR 0020: The ddd-expert Workflow

- Status: Accepted
- Date: 2026-12-03, consolidated 2026-12-07 from ADR 0016, 0020, and 0021,
  amended 2026-12-21 and 2026-12-22.
  Earlier ddd-expert ADRs (0001, 0003-0019) are superseded; read them in git
  history.

## Context

The earlier flow (EventStorming, Tactical Design, Architecture Design, Codify,
Guard) modelled soundly, but its skills grew long: conversation contracts,
writing rules, a closed contract catalog, and validators tried to remove the
model's latitude, and no one could tell which constraint still earned its cost.
House Style was reachable only through Codify, so it needed a design first.

A redesign led by user journeys failed in trials. Each step built its model from
the wording of the step before: contexts from journey names, Aggregates from
nouns, and one context with twelve Aggregates. The questions that found real
gaps came from the modelling probes, not from the journey interview. What the
trials confirmed was the form: short skills, annotated templates, one probe
question at a time, and one owner per file.

## Decision

### Flow

```text
written requirement -> strategic-design -> tactical-design -> codify -> guard
```

- The plugin starts from a written requirement and gathers none itself. It keeps
  no copy of the requirement or its business rules; the requirement and the code
  hold them. `consult` is the entry and picks the step a request begins at.
- Both design steps are EventStorming, at different levels: `strategic-design` at
  the Big Picture level for the whole product, `tactical-design` at the Process
  Modelling and Software Design levels for one context at a time. The probes
  still decide what is divided and what carries it: a design derived from user
  journeys alone took its contexts from journey names and its Aggregates from
  nouns.
- Scenarios and boundaries are found together. A draft of 2026-12-22 had a step
  of its own, `event-storming`, that wrote one `process.md` for the whole product
  before it was divided. Every later step went back to change that file, it grew
  with the product, and it could only name the system "Product", so no one could
  read from it which context depends on which.
- A scenario that crosses contexts is a relay of legs. `strategic-design` settles
  every outcome that a leg may hand on, a refusal included, and what passes at
  the handover, because no single context owns that. An exception that changes
  what is handed over belongs here; any other belongs to the context.
- Each `context.md` states what the context relies on: whom it asks, which events
  it waits for, and what holds until then. A step on one context reads that and
  its scenarios, not the design of its neighbours.
- The process of a context is worked out and shown, and gets no file of its own. Once the
  commands and Policies stood, it told the same course a third time, and neither
  `codify` nor `guard` read it. What only it held moved: who issues a command to
  the command table, departures to `design.md`. The courses
  that several Aggregates carry are kept as sequence diagrams in `design.md`.
- A limit, a period, or a list of conditions is told once, in the meaning of the
  term that it defines.
- Concepts are named last. The words of a requirement are its least reliable
  part: a trial that took them as the concepts missed a concept the requirement
  had no word for.
- Every boundary is a candidate that a probe must separate. The probes are
  settled from the scenarios, and the user is asked for the facts that it leaves
  open and confirms the whole. The aim is the smallest model that explains the
  business.
- `tactical-design` says what each concept is, then finds what carries each act.
  Nouns alone make no Aggregate. A state table describes a Root only where the
  business treats it differently by stage: a state-table-only template turned a
  balance into three states and hid what its commands do.
- Aggregates follow one another by their Domain Events, and each says what became
  of a command that another waits for, a refusal included. One transaction changes
  one Aggregate, without exception: a course that can stop half way is remembered
  by an Aggregate, and a rule that binds several at every moment belongs to one.
  A Domain Service carries a decision that belongs to no one Aggregate, and
  changes none. Reason: before the event rule two remit runs gave the wallet nine
  and eleven Domain Services, most of which only changed several Aggregates at
  once. A draft that allowed a joint change for a named loss used it once on remit
  and four times on studio, and in each case an order existed in which a delay
  costs only waiting or a hold. In a go-jimu service `jimu lint` refuses such a
  design as well (go-jimu/jimu#76). The cost is a stage in between that the design
  has to carry.
- A context, an event, and an Aggregate each stand for a decision of this
  business. What another authority decides stays with it: no context, event, or
  Root is made of it, its facts are passed to the commands that read them, and a
  copy that the context keeps is a read model fed by a Policy, which a go-jimu
  service holds as a projection. Reason: on the studio trial of 2026-12-21 every
  `strategic-design` run made a context of a provider's sending limit, and
  `tactical-design` then gave it a Root with stages and limits that no fact
  stated. Where another party's record stayed inside a context with decisions of
  its own, two of three runs kept it out of the Domain and one made it a Root so
  that it would enter like everything else.
- A recommendation that the user followed is marked apart from a fact that the
  user gave. In the same trial most answers followed a recommendation, and the
  files recorded them as the user's.
- `codify` turns a design into code and takes a missing core concept to the user
  and into the design rather than inventing it. `guard` only checks code against
  the design, and runs by explicit invocation so it does not compete with code
  review.
- `using-house-style` is its own skill and applies with or without a design.
- A file under `docs/ddd-expert/` holds only what the user has confirmed and
  carries no status of its own, so whoever reads it can rely on it.
- Each file under `docs/ddd-expert/` has one step that writes it. The files are
  for the agents that follow them.
- The user judges sequence diagrams, in which the contexts or the Aggregates
  stand among the people and the systems outside. In a trial of 2026-12-22 the
  user was shown the Aggregates and their reasons, never saw the process, and
  could not judge the design. Until the confirmation they are served from a
  temporary file by `preview.mjs`, on the user's machine only, because a terminal
  draws none.
- The Markdown files are the design, and the confirmed diagrams are part of them:
  in the scenario file for what crosses contexts, in `design.md` for what several
  Aggregates carry. A diagram shows how the parts work together, and no
  condition, invariant, or full state table, so the tables stay the source for
  `codify` and `guard`. The checker holds every participant, event, and command
  of a diagram against the tables, and each arrow between Aggregates against a
  Policy. The cost: a change of a course changes its diagram too.
- Architecture Design is removed; the granularity rules of `tactical-design` and
  the check in `guard` serve its purpose.
- Bounded Contexts carry no Core/Supporting/Generic classification. The agent
  decided it without the user and it changed no design; a context with no object
  decision already skips tactical design by the entry condition.

### Independent views

- Both design steps hold their own proposal against the `advisor` subagent. They
  ask it first without the proposal, in the background while they go on
  designing, then in a fresh call with its view and the proposal, and wait for
  that answer. So the two views are formed apart. The step settles each challenge
  by the scenario that it names and asks the user only for a fact of the
  business; the user confirms the whole of each step.
- The advisor is pragmatic: it fits its advice to the scale and the stage of the
  business as far as it can read them, and names what a proposal can do without.
  Nearly every challenge had added a rule, a record, or a step, as for the most
  complete product of the field. No step asks the user for the scale.
  Reason: a user who cannot recall an answer can often recognize one among the
  practices of the field, and a view formed apart from the modelling agent
  catches premises the agent made up. A prompt the skill pasted into a subagent
  did not hold, because the running agent framed each matter itself.
- `guard` hands its check to the `auditor` subagent, so code is always reviewed
  in a context that did not write it. The auditor receives scope, diff base,
  paths, and the decisions `codify` reported, never conclusions.
- Claude loads both as plugin subagents with tool limits. The Codex manifest
  declares skills only, so Codex skills run the same files in a fresh Codex
  subagent. This is a deliberate track difference; skills and workflow stay
  identical.

## Consequences

- Artifacts of the earlier flow stay in projects but no skill reads them; those
  designs are written again.
- `scripts/check-design.mjs` checks design files against each other. It reports
  only contradictions as errors and matters of judgment as warnings, so a design
  is never bent to pass it; it proves no guard, invariant, or boundary right.
- A strategic design costs two advisor calls, and a tactical design two per
  context.
- A design written before 2026-12-22 has no scenarios. The checker still accepts
  it, and a change works out only the scenarios that it touches.
- The evidence for two steps in place of three is a few runs on remit and on
  other requirements, with nobody to answer questions. The structure held and
  the dependencies became readable, while the quality of the remit model was
  about that of the three steps. Dropping the process file, the issuer of a
  command, and the sequence diagrams were not run in this form.
- Several agents on one board, whose differences become questions for the
  user, is wanted and not designed.
