---
name: tactical-design
description: Use when a Bounded Context from the strategic design needs its Aggregates, Domain Services, and Application seams decided or revised.
---

This skill designs one Bounded Context with the user: how it runs its part of the business, the Aggregates that keep its rules, each with its commands, states, invariants, and inner concepts, its Domain Services, and its Application seams, at the level that `codify` can follow one to one. What lies below this design is left to implementation.

An Aggregate exists to keep rules, so find the Aggregates from the decisions that the business makes, and let the user's answers to the probes decide their boundaries. What another authority decides is no decision of this business: its facts are passed to the commands that read them, and a copy that the context keeps of them is a read model that no rule guards. Keep Aggregates small: each starts from one decision, refers to others by identity, and grows only where the Strength probe requires it. One transaction changes one Aggregate: where another has to follow, it follows the Domain Event of the first, a refusal as well as a success.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Read the requirement, `docs/ddd-expert/context-map.md`, the file of each scenario that this context carries with others, and `docs/ddd-expert/contexts/<context>/context.md`. When they lack what a rule needs, or the design puts an earlier decision in doubt, follow the workflow contract. Then send the requirement, the responsibility of this context, and its scenarios to the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)) in the background, and ask for the best practice of its design: the Aggregates that keep its rules, its Domain Services, and its seams with other contexts and external systems, each told as the decision of the business that it carries. Its view and your proposal are formed apart.

2. Settle with the user how this context runs its part of each scenario that the map says it carries. What the files say is settled, so draw each course from them, one diagram at a time, also an ending that the map only names, and ask for the commands behind it: the intent that causes each event of this context, who issues it, a Role or a reaction to another event, the rule by which the business accepts or refuses it, and what else may interrupt the course. Redraw a diagram where an answer changes it. An event that no decision of this business causes goes back to `strategic-design` by the workflow contract. Done when every event of the context has its command, and the user has confirmed, diagram by diagram, who issues it and what can refuse it.

3. Find the candidate Aggregates with the Decision and Memory probes. Every decision has one owner: an Aggregate when it reads and changes only what that Aggregate holds, a Domain Service when it reads several Aggregates, which then changes none of them. Done when every command has its candidate owner.

4. Send the view of the advisor in a fresh call with what it was sent before, the commands, and the candidate Aggregates, and ask it to challenge them. Each departure is a question for the user in the steps that follow. Done when you hold each departure.

5. Settle the Aggregate Roots with the user, one at a time. For each, ask the probes that its boundary depends on, and describe it with the aggregate template: its commands, a state table where the business treats it differently by stage, its invariants, and its inner concepts. Every fact that a rule needs at the moment it decides is held by the Root or passed to the command, and a fact that another context decides is passed. Tell, Don't Ask: a decision that a caller would make by reading the Root is a command of the Root. Walk the user through the scenarios that reach it, one diagram at a time, redrawn with the Aggregates in the place of the context, the failures as well as the successes. Each scenario that it serves badly, and each stage in which it waits for another party, is a trade-off: give its options and your recommendation. Ask each open question that it depends on. Present the Root, ask each trade-off in turn, revise until the user confirms, and write `docs/ddd-expert/contexts/<context>/<aggregate-root>.md` in English with the template below. Move its rules there from the terms of `context.md`, marks included, and leave in each term a link to the Root and what the word means, worded so that it stays true when a rule changes. A later Root that moves the boundary of a written one reopens that one with the user. Done when every candidate is a written Root, part of one, or no decision of this business, and every rule is a condition, a state move, or an invariant of exactly one Root, or a decision that reads several.

6. Design the seams of the context: a Domain Service for each decision that reads several Roots, and the Application seams by the Seams row of the [conformance table](../../references/conformance.md). Walk the scenarios through the whole context as in step 5, and settle each diagram that the seams change. Present the seams, ask each trade-off in turn, revise until the user confirms, write `design.md` beside the Roots with the template below, register in Events of `context.md` each event that the design merged, added, or dropped, and correct the scenario files that show it. Done when the user has confirmed, every decision across Roots has its Domain Service, every reaction its Policy, and every authority its Port.

7. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`, and correct every error; where an error can be removed only by bending the design, keep the design and report the error. Done when every error is corrected or reported.

## Probes

Ask with a concrete command of this context, about the business.

| Probe | The commands hint at it when | Ask | Answer -> action |
|---|---|---|---|
| Decision | A command can be accepted or refused. | When `<command>` is accepted or refused, which rule decides, and what does it read and change? | What holds the facts that the rule changes, with an identity and a life of its own, is a candidate Root; what the rule only reads from another Root is a reference by identity. |
| Memory | A course of several steps may stop between two of them. | When `<course>` stops after `<step>`, what must the business remember to go on or to undo it? | Its progress: a candidate Root that holds it, with a state per stage. Nothing: each step reacts to the event before it. |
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

Every command of the Aggregate Root. `Issued by` is each Role that gives it, and `Policy` where it follows an event or the schedule, separated by commas. `Accepted when` is the rule that can refuse it, decided from what the Aggregate holds and the facts passed in. `Changes` is what it does, in the words of the business. A command that ends differently by case names each Domain Event it may leave, separated by commas. A command that only takes over what another context or an external system decided leaves one only where another Aggregate waits for it.

| Command | Issued by | Accepted when | Changes | Domain Event |
|---|---|---|---|---|
| Borrow | Member | The member has no overdue loan | Starts the loan with its due date | Book Borrowed |
| Renew | Member | Fewer than two renewals, and not overdue | Moves the due date | Loan Renewed |
| Return | Member | | Ends the loan with its return date | Book Returned |
| Mark lost | Policy | Thirty days overdue | Ends the loan as lost | Book Lost |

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
- Reservation: which member a returned book is kept for. Life: a member waits for a book before there is a loan.

## Domain Services

One line per Domain Service, `- <Name>: ...`: the decision it makes, the command that takes its answer, and why no Aggregate owns it. Record a Domain-owned Port here only where the decision cannot conclude without another authority, with the answer that requires it and the trade-off for a failure in the middle.

## Application

### Query Repositories

Only those that read across Aggregates or keep a copy of what another authority decides, and that of an Aggregate Root where a party looks for a state in it.

| Query Repository | Reads |
|---|---|
| Member Account | A member's loans and reservations together |
| Closing Days | The days the library is closed, as the City Calendar last announced them |

### Application Ports

One per authority, named after it. A new use of the same authority is one more entry in `Covers`.

| Application Port | Authority | Covers |
|---|---|---|
| Message Service | Message Service | Telling a member that a reserved book is waiting |

### Policies

A Policy reacts to a Domain Event, of this context or another, or to a moment on the schedule: one per event. `From` is this context, another context, an external context, or `Schedule`. `Reaction` is `<Aggregate>: <Command>`, `<Domain Service>: <what it decides>`, `<Application Port>: <what it does>`, or `<Query Repository>: <what it keeps>`, several separated by `;`.

| Event | From | Reaction |
|---|---|---|
| Book Returned | Lending | Reservation: Set aside |
| Book Set Aside | Lending | Message Service: tell the member |
| Loan Overdue For Thirty Days | Schedule | Loan: Mark lost |
| Closing Days Announced | City Calendar | Closing Days: keep the announced days |

## Sequences

One `###` heading per confirmed diagram of a course that several Aggregates carry together, or that waits for an answer from outside, drawn as the workflow contract says with the Aggregates as participants. Every arrow stands in the tables above and in the Aggregate files, which alone hold the rules.

### A returned book is kept for the next member

```mermaid
sequenceDiagram
    actor M as Member
    actor N as Waiting Member
    box rgba(128,128,128,0.15) Lending
        participant L as Loan<br/>Aggregate
        participant R as Reservation<br/>Aggregate
    end
    participant S as Message Service
    M->>L: Return
    L->>R: Book Returned → Set aside<br/>for the first who waits
    R->>S: Book Set Aside → tell the member
    S-->>N: The book is waiting
```

## Trade-offs

One line per scenario that the design does not serve: the decision and its reason.

- A member with an unpaid fine may not borrow. Reason: the desk cannot collect a fine later.

</design-template>
