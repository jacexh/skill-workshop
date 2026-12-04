---
name: tactical-design
description: Use when a Bounded Context from the strategic design needs its Aggregates, Domain Services, and Application seams decided or revised.
---

This skill designs one Bounded Context with the user: the Aggregates that keep its rules, each with its commands, states, invariants, and inner concepts, its Domain Services, and its Application seams, at the level that `codify` can follow one to one. What lies below this design is left to implementation.

An Aggregate exists to keep rules, so find the Aggregates from the decisions that the business makes, and let the user's answers to the probes decide their boundaries. Aim for the smallest design that keeps every rule of the context.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read the requirement, `docs/ddd-expert/context-map.md`, and `docs/ddd-expert/contexts/<context>/context.md`. What the files record is settled. When they lack what a rule needs, or the design puts a boundary in doubt, follow Moving between steps in [consult](../consult/SKILL.md).

2. List the commands of this context: the intent that causes each of its events, who issues it, a Role or a reaction to another event, and the rule by which the business accepts or refuses it. Done when every event of the context has its command.

3. Find the Aggregates with the probes below. Every decision has one owner: an Aggregate when it reads and changes only what that Aggregate holds, a Domain Service when it reads several Aggregates. Done when every command has its owner, and every boundary the answer that shaped it.

4. Describe each Aggregate Root with the aggregate template: its commands, a state table where the business treats it differently by stage, its invariants, and its inner concepts. A fact that another context decides is passed to the command that needs it. Done when every rule of the context is a condition, a state move, or an invariant of exactly one Root, or a decision of one Domain Service.

5. Derive the Application seams by the Seams row of the [conformance table](../../references/conformance.md). Done when every reaction has its Event Handler and every authority its Port. An authority that the Context Map does not hold, or a statement of it that the design overturns, goes back to `strategic-design`: report it, and leave the file to that step.

6. Walk the scenarios of the requirement through the design, the failures as well as the successes. Each scenario that the design serves badly, and each stage in which it waits for another party, is a trade-off: give its options and your recommendation. Ask each open question that the design depends on; what the user leaves open waits, and nothing is designed on it. Done when every scenario runs through the design or is a trade-off.

7. Present the whole context once, ask each trade-off in turn, and revise until the user confirms. Write one `<aggregate-root>.md` per Aggregate and `design.md` in `docs/ddd-expert/contexts/<context>/`, in English with the templates below, and register in Events of `context.md` each event that the design merged, added, or dropped. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`, and correct every error; where an error can be removed only by bending the design, keep the design and report the error. Done when the user has confirmed and every error is corrected or reported.

## Probes

Ask with a concrete command of this context, about the business.

| Probe | The commands hint at it when | Ask | Answer -> action |
|---|---|---|---|
| Decision | A command can be accepted or refused. | When `<command>` is accepted or refused, which rule decides, and what does it read and change? | What holds the facts that the rule changes, with an identity and a life of its own, is a candidate Root; what the rule only reads from another Root is a reference by identity. |
| Strength | A rule reads or changes what two candidates hold, and a breach found later would do harm. | If `<rule>` is found broken only afterwards, what goes wrong, and is that acceptable? | Not acceptable: one Aggregate. Acceptable: two Roots, and one follows the other. |
| Life | A candidate is created inside another, or ends with it. | Does the business refer to `<B>` on its own? | Yes: its own Root. No: an inner concept of `<A>`. |
| Load | Strength has widened an Aggregate. | How many parties change `<state>` at once, and does what it holds keep growing? | Often, or without bound: keep inside only what the rule needs. Rarely and bounded: keep it. |
| Same kind | Two candidates go through the same shape of life. | Does the business treat `<A>` and `<B>` under one set of rules, or two? | One: one Root with a type. Two: separate Roots. |

When two answers pull in opposite directions, the user decides: show what each side costs.

<aggregate-template>

# <Aggregate Root>

## Description

Two or three sentences: what this Aggregate is, what identifies one instance, where its life starts and ends, and the rules that need what it holds together.

## Commands

Every command of the Aggregate Root. `Accepted when` is the rule that can refuse it, decided from what the Aggregate holds and the facts passed in. `Changes` is what it does, in the words of the business. A command that ends differently by case names each Domain Event it may leave, separated by commas. A command that only takes over a decision of another context leaves no Domain Event.

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Borrow | The member has no overdue loan | Starts the loan with its due date | Book Borrowed |
| Renew | Fewer than two renewals, and not overdue | Moves the due date | Loan Renewed |
| Return | | Ends the loan with its return date | Book Returned |
| Mark lost | Thirty days overdue | Ends the loan as lost | Book Lost |

## States

Only where the business treats the Aggregate differently by stage. One row per move; `When` tells apart two rows with the same start and command. `(new)` is the state before the Aggregate exists. Below the table, `Final:` names the states that end its life, and `Open:` each state whose way out waits for an open question.

| From | Command | When | To |
|---|---|---|---|
| (new) | Borrow | | Borrowed |
| Borrowed | Return | | Returned |
| Borrowed | Mark lost | | Lost |

Final: Returned, Lost

## Invariants

What one instance guarantees at every moment, one sentence each.

- A loan has at most two renewals.

## Inner Concepts

Each concept inside the Aggregate that a rule names, as an Entity or a Value Object, with the rule it carries; fields are left to implementation. An Entity with stages of its own gets a state table under a `### <Entity>` heading in States, with its own `Final:` line; its commands stay in Commands. Omit the section when there is none.

- Renewal (Value Object): one extension of the due date. A loan has at most two.

</aggregate-template>

<design-template>

# <Context> Design

## Aggregates

One line per Aggregate, linked to its file, with what it decides and the answer that shaped its boundary.

- Loan: whether a book may be borrowed, renewed, and returned. Decision: the desk refuses a loan by the member's overdue loans.

## Domain Services

One line per Domain Service: the decision it makes, and why no Aggregate owns it. Record a Domain-owned Port here only where the decision cannot conclude without another authority, with the answer that requires it and the trade-off for a failure in the middle.

## Application

### Query Repositories

Only those that read across Aggregates.

| Query Repository | Reads |
|---|---|
| Member Account | A member's loans and fines together |

### Application Ports

One per authority, named after it. A new use of the same authority is one more entry in `Covers`.

| Application Port | Authority | Covers |
|---|---|---|
| Card Charging | Payment Provider | Charging a fine to a member's card |

### Event Handlers

One per event that reaches this context other than by a user's own action. `From` is this context, another context, an external context, or `Schedule`. `Reaction` is `<Aggregate>: <Command>` or `<Application Port>: <what it does>`, several separated by `;`.

| Event | From | Reaction |
|---|---|---|
| Loan Overdue For Thirty Days | Schedule | Loan: Mark lost |

## Trade-offs

One line per scenario that the design does not serve: the decision and its reason. An undecided matter stays under Open Questions in `context.md`.

- A member with an unpaid fine may not borrow. Reason: the desk cannot collect a fine later.

</design-template>
