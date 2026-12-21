# ADR 0020: The ddd-expert Workflow

- Status: Accepted
- Date: 2026-12-03, consolidated 2026-12-07 from ADR 0016, 0020, and 0021,
  amended 2026-12-21.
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
- `strategic-design` is a Big Picture EventStorming and stops at the Bounded
  Contexts. A draft that also found commands, Policies, and Aggregates ran three
  EventStorming levels at once; standard practice finds Aggregates afterwards,
  inside one context.
- Concepts are named last. The words of a requirement are its least reliable
  part: a trial that took them as the concepts missed a concept the requirement
  had no word for.
- Every boundary is a candidate that a probe answered by the user must separate.
  The aim is the smallest model that explains the requirement.
- `tactical-design` finds Aggregates from the decisions the business makes,
  never from nouns. A state table describes a Root only where the business
  treats it differently by stage: a state-table-only template turned a
  balance into three states and hid what its commands do.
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
- Each file under `docs/ddd-expert/` has one step that writes it.
- Architecture Design is removed; the granularity rules of `tactical-design` and
  the check in `guard` serve its purpose.
- Bounded Contexts carry no Core/Supporting/Generic classification. The agent
  decided it without the user and it changed no design; a context with no object
  decision already skips tactical design by the entry condition.

### Independent views

- `strategic-design` and `tactical-design` hold their own proposal against the
  `advisor` subagent before they ask the user: first with the requirement alone,
  then in a fresh call with its view and the proposal, so the view forms before
  it sees the proposal. Each departure becomes a question for the user; advice
  enters the model only through the user's choice.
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
- Each strategic design costs two advisor calls, and each tactical design two
  per context. One consultation per step does not cover what later answers
  change.
- Several agents on one board, whose differences become questions for the
  user, is wanted and not designed.
