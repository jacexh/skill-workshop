---
name: tactical-design
description: Use when a Bounded Context from the strategic design needs its Aggregates, Domain Services, and Application seams decided or revised.
---

This skill does the tactical design of one Bounded Context with the user: its Aggregates, each with its states, invariants, and inner concepts, its Domain Services, and its Application seams. What lies below this design is left to implementation.

An Aggregate exists to keep rules, so find the Aggregates from the decisions that the business makes, never from the nouns of the requirement. The user owns the Aggregates: propose each Aggregate Root as a candidate, stress it with a probe that the user answers, and keep it only when the answer supports it. An Aggregate is as large as the rules it must keep at every moment require.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read the requirement, `docs/ddd-expert/context-map.md`, and `docs/ddd-expert/contexts/<context>/context.md`. When they lack what a rule needs, or the design puts a boundary in doubt, follow Moving between steps in [consult](../consult/SKILL.md). The answers that the files record are settled.

2. List the commands of this context: the intent that causes each of its events, who issues it, and the rule by which the business accepts or refuses it. An event that follows another without a new human decision is caused by a reaction, not by a Role. Settle from the requirement and the files all that they settle before the first question, and say so: ask only what is left. Drop an open question whose premise the settled facts contradict, and name the reason.

3. Find the candidate Aggregate Roots with the probes below, starting from each command that the business can accept or refuse. A thing that no command decides anything about is no candidate. Name an Aggregate Root last, by what it decides. Settle a probe from the requirement where it answers it, and ask the user where it leaves it open. That two things share a context does not make them one Aggregate: settle Strength anew for each rule, on the facts that the rule itself reads and changes, and once for a rule that several commands share. Ask it only where a breach noticed afterwards would do harm, and name the harm; where the later step only arrives late, settle it as afterwards and show it as a change. An intent that needs two Roots is a command of the one whose rule can refuse it, and the other follows by a reaction. A rule that must hold at every moment across two contexts puts their boundary in doubt.

4. Describe each Aggregate Root by its commands: for each, the rule that can refuse it and what it changes. A rule becomes `Accepted when` if it can refuse a command, and an invariant if it must hold at every moment. Add a state table only where the business treats the Aggregate differently by the stage it is in, and name the states there: they are the stages of its life that change what the business may do with it next. A fact that another context decides is passed to the command that needs it, through an Application Port; the Aggregate takes a stage for it only where a rule of its own must hold with that fact at every moment. An Event Handler is for what this context must do when the other decides. Where an Aggregate holds several things, its Description names the rules that need them together.

5. Make the inner concepts explicit: each concept inside the Aggregate that a rule reads or a command sets and the business has a word for, even where the requirement names it only in passing. Add a Domain Service only for a decision that reads several Aggregates and belongs to none: a decision that moves something from one Aggregate to another is one, and a chain of Event Handlers does not hold it. A Domain Service remembers nothing: where a course of several steps may stop between two of them, the step it has reached is the state of a concept with a life of its own, and that concept is a candidate Aggregate Root even where the requirement and the user have no word for it. Propose it, with the stop that it answers.

6. Derive the Application seams by the Seams row of the [conformance table](../../references/conformance.md): an Event Handler for each reaction, an Application Port for each authority that this context calls where the business accepts a stage in between (a call that must conclude inside one decision is a Domain-owned Port: ask whether `<command>` may rest in a stage while `<authority>` answers), and a Query Repository only where a read crosses Aggregates. An authority that the Context Map does not hold goes back to `strategic-design`, and so does a statement of the Context Map that the design has overturned: report it to the user, and leave the file to that step.

7. Walk the scenarios of the requirement through the commands and states, the failures as well as the successes. List each scenario that the model serves badly or not at all, and each gap that the design itself opens, as a trade-off with its options and your recommendation: every stage in which the design waits for another party opens one, for the answer that never comes. A question that `context.md` marks `(left open by the user)` is not asked again. Ask each other open question of `context.md` that a command, an Entity, or a seam depends on. Where the user leaves one open, design nothing on it: what depends on it waits, and the question stays under Open Questions. A candidate whose only rule is left open is no Aggregate yet.

8. Present the whole context once: each Aggregate with the answer that shaped it, its commands, its states, its invariants, and its inner concepts; then the seams, and each trade-off with your recommendation. Ask each trade-off in turn. Revise until the user confirms. When the user ends the questions early, show the trade-offs you would decide and how, and write after the user has seen them.

9. Write in English using the templates below, in `docs/ddd-expert/contexts/<context>/`: one `<aggregate-root>.md` for each Aggregate, and `design.md` for the rest. Where the design merged, added, or dropped an event, name the change to the user and register it in Events of `context.md`.

10. Run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. Correct every error, and show the user its warnings. Where an error can be removed only by bending the model, keep the model and report the error to the user.

## Probes

Every answer of a probe maps to an action on the model. Ask with a concrete command of this context, about the business and never about the design.

An Aggregate is the unit that keeps certain rules true at every change.

| Probe | The commands hint at it when | Ask | Answer -> action |
|---|---|---|---|
| Decision | Always: settle it for every command that the business can accept or refuse. | When `<command>` is accepted or refused, which rule decides, and what does that rule read and change? | The concept with an identity and a life of its own that holds what the rule changes is a candidate Root. What the rule only reads from another Root stays a reference by identity. |
| Strength | A rule reads or changes what two candidates hold. | Must `<rule>` hold at every moment, or may the business notice a breach and correct it afterwards, at the price of a waiting state and the correction? | Every moment: one Aggregate. Widen a candidate, or there is a concept without a name that holds those facts together: ask what the business calls it. Afterwards: separate Roots and a Policy. |
| Life | A candidate is created inside another, or ends with it. | Does the business refer to `<B>` on its own, with a life of its own? | Yes: its own Root, referenced by identity, even when its life is bound to that of `<A>`. No: a part of `<A>`, an inner concept. |
| Load | Strength has widened an Aggregate. | How many independent parties change `<state>` at once? Does what it holds keep growing over its life? | Often, or growing without bound: keep inside only the facts that the every-moment rule needs, and make the rest a Root of its own. Rarely, and bounded: keep it. |
| Same kind | Two candidates go through the same shape of life. | Does the business treat `<A>` and `<B>` as one kind of thing under one set of rules, or as two? | One kind: one Root with a type. Two: separate, even when they look alike. |

Widen an Aggregate only for an every-moment answer, and merge two only for a one-kind answer. When two answers pull in opposite directions, the user decides: show what each side costs.

<aggregate-template>

# <Aggregate Root>

## Description

Two or three sentences: what this Aggregate is, what identifies one instance, and where its life starts and ends.

## Commands

Every command of the Aggregate Root. A command is the only way Application changes the Aggregate. `Accepted when` is the rule that can refuse it, decided inside the Aggregate from what it holds and from facts that Application passes in; a stage in which the command is not allowed is named here. `Changes` is what the command does to what the Aggregate holds, in the words of the business. A command that ends differently by case names each Domain Event it may leave, separated by commas; the state table tells the cases apart. A command that only takes over a decision of another context leaves no Domain Event of its own.

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Borrow | The member has no overdue loan | Starts the loan with its due date | Book Borrowed |
| Renew | Fewer than two renewals, and not overdue | Moves the due date | Loan Renewed |
| Return | | Ends the loan with its return date | Book Returned |
| Mark lost | Thirty days overdue | Ends the loan as lost | Book Lost |

## States

Only when the business treats the Aggregate differently by the stage it is in. Each row is one move between stages; `When` is needed only to tell two rows with the same start and command apart. `(new)` is the state before the Aggregate exists. Below the table, a `Final:` line names the states that end its life, and an `Open:` line names each state of which a way out waits for an open question, by the names of the states only.

| From | Command | When | To |
|---|---|---|---|
| (new) | Borrow | | Borrowed |
| Borrowed | Return | | Returned |
| Borrowed | Mark lost | | Lost |

Final: Returned, Lost

## Invariants

What one instance guarantees by itself at every moment, one sentence each.

- A loan has at most two renewals.

## Inner Concepts

Each concept inside the Aggregate that a rule or an invariant names and the business has a word for: one line with what it is and the rule it carries. It is an Entity when the business follows one of them over time, and a Value Object when only its value matters. Its fields are left to implementation. Give an Entity that has stages of its own a state table of its own, under a `### <Entity>` heading in States with its own `Final:` line. Its commands stay in Commands, because every command is a command of the Aggregate Root; one command may have rows in several state tables. Omit the section when there is none.

- Renewal (Value Object): one extension of the due date. A loan has at most two.

</aggregate-template>

<design-template>

# <Context> Design

## Aggregates

One line per Aggregate, named by its Aggregate Root and linked to its file, with what it decides and the answer that shaped its boundary.

- Loan: whether a book may be borrowed, renewed, and returned. Decision: the desk refuses a loan by the member's overdue loans.

## Domain Services

One line per Domain Service: the decision it makes, and why no Aggregate owns it. Record a Domain-owned Port here only when a behavior of the Domain cannot conclude without another authority: it needs a fact that only the decision itself can choose, or an effect that the business accepts no stage before or after. Give the answer that requires it, and the trade-off for a failure in the middle.

## Application

The seams of this context. One rule each keeps them from multiplying; the rules are in the conformance table.

### Query Repositories

Each Aggregate Root has its Query Repository by rule. List only one that reads across Aggregates.

| Query Repository | Reads |
|---|---|
| Member Account | A member's loans and fines together |

### Application Ports

One per authority: another context or an external system, and named after it. A Port covers everything that this context asks of that authority; a new use of the same authority is one more entry in `Covers`, never a new Port.

| Application Port | Authority | Covers |
|---|---|---|
| Card Charging | Payment Provider | Charging a fine to a member's card |

### Event Handlers

One per event. Everything that reaches this context from outside a user's own action is recorded here: a Domain Event of this context, an event of another context, a callback of an external system, and the schedule. `From` is this context, another context, an external context, or `Schedule`. How the event is delivered is left to implementation. `Reaction` is `<Aggregate>: <Command>` or `<Application Port>: <what it does>`. Several reactions to one event are separated by `;`.

| Event | From | Reaction |
|---|---|---|
| Loan Overdue For Thirty Days | Schedule | Loan: Mark lost |

## Trade-offs

One line per scenario that the model does not serve: the decision and its reason. An undecided matter stays under Open Questions in `context.md` and has no line here.

- A member with an unpaid fine may not borrow. Reason: the desk cannot collect a fine later.
- Fines are paid in full. Reason: instalments are rare and need a payment plan.

</design-template>
