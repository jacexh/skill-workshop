---
name: design
description: Use when a mapped Bounded Context needs its Aggregates, Domain Services, and Application seams decided or revised.
---

This skill designs one Bounded Context: its Aggregates, its Domain Services, and the Application seams around them. It fixes the main Domain objects and the seams between layers and contexts. What lies inside them is left to implementation.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read `docs/ddd-expert/contexts/<context>.md` and, in the journeys, the steps this context owns with their preconditions, state transitions, extensions, and parked items.

2. Derive the Aggregates. Each state subject in the journeys is a candidate Aggregate Root, and its state transitions are its state machine. Keep in one Aggregate what must be consistent at once; split what may become consistent later, and connect the parts with an Event Handler. Steps become commands, preconditions become guards, and events become Domain Events, under the names that the Journey Steps table of the context file already gives them. A rule that spans many instances, such as a capacity or a uniqueness, belongs to the Aggregate that owns the whole set when it must hold at once; otherwise it is a guard, and the chance that two requests pass together is a trade-off. An Aggregate that grows without bound, or that many Roles change at once, is a sign to split it. Add a Domain Service only for a decision that spans Aggregates and belongs to none.

3. Derive the Application seams from the Context Map and the events of the journeys, by the Seams row of the [conformance table](../../references/conformance.md): what this context reads across Aggregates, each other context or external system it calls, and each event it reacts to.

4. Replay the journeys. Run every owned step and extension through the state transition tables. The model serves most scenarios; list each scenario it serves badly or not at all, and each parked item, as a trade-off with its options and your recommendation.

5. Present the whole context once. Ask only what the user must decide: consistency at once or later, and each trade-off. Revise until the user confirms.

6. Write in English using the templates below: one `docs/ddd-expert/contexts/<context>/<aggregate-root>.md` for each Aggregate, and the tactical sections appended to the context file.

7. Run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. It checks the files against themselves and replays every journey through the state transition tables. Correct every error, and show the user its warnings: they are the open questions and parked items still undecided.

<aggregate-template>

# <Aggregate Root>

## Description

Two or three sentences: what this Aggregate is, what identifies one instance, and where its life starts and ends.

## State Transitions

The state machine of the Aggregate Root as a state transition table. Every command is a row, and a command is the only way Application changes the Aggregate. `(new)` is the state before the Aggregate exists. Below the table, a `Final:` line names the states that end its life. A guard is decided inside the Aggregate, from its own state and from facts that Application passes to the command; the conformance table says where Application gets them.

| From | Command | Guard | To | Domain Event |
|---|---|---|---|---|
| (new) | Borrow | The member has no overdue loan | Borrowed | Book Borrowed |
| Borrowed | Return | | Returned | Book Returned |
| Borrowed | Mark lost | Thirty days overdue | Lost | Book Lost |

Final: Returned, Lost

## Invariants

What one instance guarantees by itself at every moment, one sentence each.

- A returned loan has a return date.

## Entities

Only the Entities inside the Aggregate that have state transitions of their own, each with its own table. Omit the section when there is none.

</aggregate-template>

<context-sections-template>

## Aggregates

One line per Aggregate, named by its Aggregate Root and linked to its file.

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

One line per scenario the model does not serve: the decision and its reason. A line that decides a journey step, an open question, or a parked item starts with its number.

- member 1b: a member with an unpaid fine may not borrow. Reason: the desk cannot collect a fine later.
- member P1: fines are paid in full. Reason: instalments are rare and need a payment plan.

</context-sections-template>
