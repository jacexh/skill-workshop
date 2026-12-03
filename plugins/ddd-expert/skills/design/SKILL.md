---
name: design
description: Use when a mapped Bounded Context needs its Aggregates, Domain Services, and Application seams decided or revised.
---

This skill designs one Bounded Context with the user: its Aggregates, its Domain Services, and the Application seams around them. It fixes the main Domain objects and the seams between layers and contexts. What lies inside them is left to implementation.

The user owns the model. An Aggregate exists to keep rules, so design from the rules: the nouns of the journeys are only the first candidates. Propose each Aggregate as a candidate, stress it with a probe that the user answers, and let the answer shape it. Keep Aggregates small.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read `docs/ddd-expert/contexts/<context>/context.md` and, in the journeys, the steps this context owns with their preconditions, state transitions, extensions, rules, and parked items. When the journeys lack what a rule needs, or the design must change what `map` wrote, follow Moving between steps in [consult](../consult/SKILL.md).

2. List the rules of this context: every precondition, every step that the business refuses, every line under Rules, and what each state transition forbids. Take the state subjects of the journeys as the first candidate Aggregate Roots. A state subject that belongs to another context is no candidate here: this context needs a concept of its own for what it records about that subject, so ask what the business calls it.

3. Give every rule an owner with the probes below. Settle each probe from the journeys where they answer it, and ask where they leave it open, with a concrete step from the journeys. Ask about the business, never about the design. Compare each candidate with the simpler one before you recommend it.

4. Fill in each Aggregate. Its owned steps become commands, the rules it owns become guards and invariants, each concept inside it that a rule names becomes an inner concept, and the events become Domain Events, under the names that the Journey Steps table of `context.md` already gives them. Add a Domain Service only for a decision that reads several Aggregates and belongs to none.

5. Derive the Application seams from the Context Map and the events of the journeys, by the Seams row of the [conformance table](../../references/conformance.md): what this context reads across Aggregates, each other context or external system it calls, and each event it reacts to.

6. Replay the journeys. Run every owned step and extension through the state transition tables. List each scenario the model serves badly or not at all, and each parked item, as a trade-off with its options and your recommendation.

7. Present the whole context once: each Aggregate with the rules it keeps and the answer that shaped it, then the seams. Ask each trade-off in turn. Revise until the user confirms.

8. Write in English using the templates below, in `docs/ddd-expert/contexts/<context>/`: one `<aggregate-root>.md` for each Aggregate, and `design.md` for the rest. `context.md` belongs to `map`.

9. Run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. It checks the files against themselves and replays every journey through the state transition tables. Correct every error, and show the user its warnings: they are the open questions and parked items still undecided. A clean run shows that the design follows the journeys; whether the model is right was decided in step 3.

## Probes

An Aggregate is the unit that keeps certain rules true at every change. Five forces shape it, and each probe tests one of them where the material hints at it. Every answer maps to an action on the model.

| Probe | The material hints at it when | Ask | Answer -> action |
|---|---|---|---|
| Owner | Always: settle it for every rule. | To judge `<rule>`, what must be known, and on whom is each of those facts recorded? | All on one candidate: it keeps the rule. Spread over several: go on to Strength. |
| Strength | A rule reads the state of two candidates. | Must `<rule>` hold at every moment, or may the business notice a breach and correct it afterwards? | Every moment: one Aggregate must keep it. Widen a candidate, or there is a concept without a name that holds those facts together: ask what the business calls it. Afterwards: keep them apart, and record the correction as a trade-off. |
| Life | A candidate is created inside another, or ends with it. | Does the business refer to `<B>` on its own, with a state of its own? | Yes: its own Aggregate, referenced by identity, even when its life is bound to that of `<A>`. No: a part of `<A>`. |
| Load | Strength has widened an Aggregate. | How many independent parties change `<state>` at once, and does it keep growing? | Often, or without bound: ask whether the business accepts a correction afterwards, and split if it does. Rarely, and bounded: keep it. |
| Same kind | Two candidates go through the same shape of life. | Does the business treat `<A>` and `<B>` as one kind of thing under one set of rules, or as two? | One kind: one Aggregate with a type. Two: separate, even when they look alike. |

A rule without an owner is a sign: the boundary is too small, a concept is missing, or the business accepts a later correction. Widen an Aggregate only for an every-moment answer, and merge two only for a one-kind answer. When two answers pull in opposite directions, the user decides: show what each side costs.

<aggregate-template>

# <Aggregate Root>

## Description

Two or three sentences: what this Aggregate is, what identifies one instance, and where its life starts and ends.

## State Transitions

The state machine of the Aggregate Root as a state transition table. Every command is a row, and a command is the only way Application changes the Aggregate. `(new)` is the state before the Aggregate exists. Below the table, a `Final:` line names the states that end its life, and an `Open:` line names each state whose way out waits for an open question. A guard is decided inside the Aggregate, from its own state and from facts that Application passes to the command; the conformance table says where Application gets them.

| From | Command | Guard | To | Domain Event |
|---|---|---|---|---|
| (new) | Borrow | The member has no overdue loan | Borrowed | Book Borrowed |
| Borrowed | Return | | Returned | Book Returned |
| Borrowed | Mark lost | Thirty days overdue | Lost | Book Lost |

Final: Returned, Lost

## Invariants

What one instance guarantees by itself at every moment, one sentence each.

- A returned loan has a return date.

## Inner Concepts

Each concept inside the Aggregate that a rule or an invariant names and the business has a word for: one line with what it is and the rule it carries. It is an Entity when the business follows one of them over time, and a Value Object when only its value matters. Its fields are left to implementation. Give an Entity that has state transitions of its own a table of its own. Omit the section when there is none.

- Renewal (Value Object): one extension of the due date. A loan has at most two.

</aggregate-template>

<design-template>

# <Context> Design

## Aggregates

One line per Aggregate, named by its Aggregate Root and linked to its file, with the answer that shaped its boundary.

## Domain Services

One line per Domain Service: the decision it makes, and why no Aggregate owns it. Record a Domain-owned Port here only when the Domain must look a fact up in the middle of a decision, with the reason Application cannot supply that fact.

## Application

The seams of this context. One rule each keeps them from multiplying; the rules are in the conformance table.

### Query Repositories

Each Aggregate Root has its Query Repository by rule. List only one that reads across Aggregates.

| Query Repository | Reads |
|---|---|
| Member Account | A member's loans and fines together |

### Application Ports

One per authority: another context or an external system.

| Application Port | Authority | Covers |
|---|---|---|
| Card Charging | Payment Provider | Charging a fine to a member's card |

### Event Handlers

One per event. Everything that reaches this context from outside a user's own action is recorded here: a Domain Event of this context, an Integration Message of another context, a callback of an external system, and the schedule. `From` is this context, another context, an external context, or `Schedule`. How the event is delivered is left to implementation. `Reaction` is `<Aggregate>: <Command>` or `<Application Port>: <what it does>`.

| Event | From | Reaction |
|---|---|---|
| Loan Overdue For Thirty Days | Schedule | Loan: Mark lost |

## Trade-offs

One line per scenario the model does not serve: the decision and its reason. A line that decides a journey step, an open question, or a parked item starts with its number. An undecided matter stays an open question in its journey and has no line here.

- borrow 1b: a member with an unpaid fine may not borrow. Reason: the desk cannot collect a fine later.
- borrow P1: fines are paid in full. Reason: instalments are rare and need a payment plan.

</design-template>
