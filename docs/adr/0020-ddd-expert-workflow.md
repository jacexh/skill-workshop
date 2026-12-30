# ADR 0020: The ddd-expert Workflow

- Status: Accepted
- Date: 2026-12-03, consolidated 2026-12-07 from ADR 0016, 0020, and 0021,
  amended 2026-12-21, 2026-12-22, 2026-12-29, and 2026-12-30.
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
- Each design step settles the process with the user before it draws the model:
  `strategic-design` how the whole business runs, with the product as a single
  participant, and `tactical-design` how one context runs its part, by asking for
  the commands behind the diagrams that are already settled. The talk is one on
  one: one sequence diagram at a time, one question at a time, and each question
  with its recommendation. The next diagram is drawn once this one is confirmed,
  because the answers carry over.
- The process is the way to the model: who may refuse or overrule shows a
  boundary, and what is decided shows an Aggregate. So a step goes into it only as
  far as its own decisions depend on it. `strategic-design` is there for the
  boundaries: it asks and draws what a concept or a boundary depends on, an ending
  that crosses a boundary included, and names the other ways a scenario may end.
  Those, and the rule behind a single decision, wait for `tactical-design`.
  v1.25.0 asked every question whose answer would redraw a diagram, which nearly
  every rule does, and settled every ending, so the process became a goal of its
  own. In the trial before it, under a criterion as wide, five of twelve business
  questions were about rules of one context. The cost: the user meets some rules
  one step later.
- Each diagram, each Bounded Context, and each Aggregate Root is confirmed by the
  user on its own. The agent leads with a recommendation that it has walked
  through the scenarios, so the user is spared guiding the design, not the
  conversation.
- The steps are those of v1.22.5 with the process added. v1.23.0 had the agent
  work out process and model whole, answer its own questions from the scenarios
  that it had just written, and confirm everything at the end; the owner, trying
  the release out, was shown a diagram and asked only whether it was right. A
  first repair patched that text; the owner had it rebuilt from v1.22 instead,
  where the user corrects a story and answers the probes.
- What v1.23 and v1.24 had written in tables about a scenario, its legs, their
  handovers, and what each context relies on, is gone: the diagrams show it, and
  the Context Map names in one line what a downstream relies on. Two rules that
  came with those versions stay: a refusal is an outcome that others may wait
  for, and one transaction changes one Aggregate.
- The Context Map lists every scenario with the contexts that carry it. One that
  several contexts carry has a file of its own with the diagrams of its courses
  across them, and the diagrams inside a context stand in its `design.md`. So a
  request opens the map and the files that it touches, and no other. Two forms
  with one file failed: the `process.md` of a draft of 2026-12-22, which every
  later step went back to change, and the `scenarios.md` of v1.25.0, meant to have
  few files. In the trial of v1.25.1 five scenarios of a single context took 235
  lines of it, more than half of the design; every later requirement would have
  added to it, and `consult` read it whole. The owner had the form of v1.24
  restored, without its tables. The cost: of a scenario that one context carries
  alone, the strategic design keeps the answers of the user and not the diagrams,
  and `tactical-design` draws them again.
- Concepts are named last. The words of a requirement are its least reliable
  part: a trial that took them as the concepts missed a concept the requirement
  had no word for.
- Every boundary is a candidate that a probe answered by the user must separate.
  The aim is the smallest model that explains the requirement.
- `tactical-design` finds Aggregates from the decisions the business makes,
  never from nouns. A state table describes a Root only where the business
  treats it differently by stage: a state-table-only template turned a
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
- Each fact stands in one file. What the user answers before there is a Root waits
  in the terms of `context.md` and moves with its mark to the Root that keeps it,
  and what stays in a term stays true when a rule changes. The workflow contract
  asks for one file per fact, but a talk reaches its Roots some twenty rounds after
  the contract was read: in all four designs of Booking that were compared, three
  of v1.22.2 and one of v1.25.2, most limits of the Roots still stood in the terms
  as well, where a later change finds one and misses the other. So
  `tactical-design` names the move where it writes a Root. The cost: whoever reads
  a term follows a link to its rules.
- The user judges sequence diagrams, in which the contexts or the Aggregates
  stand among the people and the systems outside, and the parts of one context in
  one group. In a trial of 2026-12-22 the user was shown the Aggregates and their
  reasons, never saw the process, and could not judge the design. Until the
  confirmation they are served from a temporary file by `preview.mjs`, on the
  user's machine only, because a terminal draws none.
- The Markdown files are the design, and the confirmed diagrams are part of them.
  A diagram shows how the parts work together, and no condition, invariant, or
  full state table, so the tables stay the source for `codify` and `guard`. The
  checker holds against the tables every participant, each command of an
  Aggregate, and each event that passes between two contexts or Aggregates, with
  the command that leaves it and the Policy that takes it in. What a person sees
  is free text and stays unchecked. The cost: a change of a course changes its
  diagram too.
- Architecture Design is removed; the granularity rules of `tactical-design` and
  the check in `guard` serve its purpose.
- Bounded Contexts carry no Core/Supporting/Generic classification. The agent
  decided it without the user and it changed no design; a context with no object
  decision already skips tactical design by the entry condition.

### Independent views

- Both design steps hold their own proposal against the `advisor` subagent: first
  with the requirement alone, in the background while they go on, then in a fresh
  call with its view and the proposal, so the view forms before it sees the
  proposal. Each departure that changes the design becomes a question for the
  user; advice enters the model only through the user's choice. `strategic-design`
  talks with the user meanwhile: in a trial each of the two calls took over nine
  minutes, and a challenge that comes back late reopens one moment of a diagram.
  `tactical-design` waits for the challenge of its candidate Aggregates before it
  brings the first one.
  Reason: a user who cannot recall an answer can often recognize one among the
  practices of the field, and a view formed apart from the modelling agent
  catches premises the agent made up. A prompt the skill pasted into a subagent
  did not hold, because the running agent framed each matter itself.
- The advisor is pragmatic: it fits its advice to the scale and the stage of the
  business as far as it can read them, and names what a proposal can do without.
  Nearly every challenge had added a rule, a record, or a step, as for the most
  complete product of the field. No step asks the user for the scale.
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
- The checker still accepts a design written with an earlier version: v1.22 has
  no scenarios, v1.23 and v1.24 name the events of a context in the legs of its
  scenarios, and v1.25.0 and v1.25.1 have every scenario in one file. A change
  works out only the scenarios that it touches.
- More rounds with the user than v1.22 needed: a course is settled with the
  product as one participant, again with the contexts where it crosses a
  boundary, and again with the Aggregates where several carry it.
- The form of 2026-12-29 has been tried on studio alone, with a stand-in for the
  user: the strategic design once from end to end with v1.25.1, by a user who
  followed every recommendation, and its last step twice from a written record of
  the talk with the scenario files as they are now; and the tactical design of
  Booking three times from end to end, once with v1.25.2 and twice while the move
  of the rules was worded. The Runs table of that trial has the outcomes.
- Several agents on one board, whose differences become questions for the
  user, is wanted and not designed.
