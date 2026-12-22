---
name: tactical-design
description: Use when a Bounded Context from the strategic design needs its Aggregates, Domain Services, and Application seams decided or revised.
---

This skill designs one Bounded Context with the user: the Aggregates that keep its rules, each with its commands, states, invariants, and inner concepts, its Domain Services, and its Application seams, at the level that `codify` can follow one to one. What lies below this design is left to implementation.

A requirement names things, acts, and values with the same nouns, so say what each concept is before deciding where it lives, and decide where it lives before deciding how it stays consistent. An Aggregate exists to keep rules. A Domain Service carries a decision that means something to the business and belongs to no one Aggregate; it reads Aggregates and changes none. What another authority decides is no decision of this business: its facts are passed to the commands that read them, and a copy that the context keeps of them is a read model that no rule guards. Keep Aggregates small: each holds only what its rules need, and refers to others by identity.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Read `docs/ddd-expert/process.md`, `docs/ddd-expert/context-map.md`, `docs/ddd-expert/contexts/<context>/context.md`, and what its neighbours on the map have written. When they lack what a rule needs, or the design puts an earlier decision in doubt, follow the workflow contract.

2. Take the nodes of the process whose states this context decides or takes in from an external system, and refine them into its commands: the intent, who issues it, a Role or a reaction to another event, the rule by which the business accepts or refuses it, and what changes when the state is reached. What everyone who perceives a state relies on is an invariant that the model must keep. Done when every event of the context has its command, every state from outside the command that takes it in, and every state its invariant where someone relies on one.

3. Say what each concept of this context is, in one sentence that the business would say and that names no element of the design: whether it is a thing, an act, or a value, and for an act, every thing that it changes. Concepts with the same sentence are one concept. Look behind each act for the thing that remains when it is done and that the business still points to. Done when every concept has its sentence; one that you cannot say is a question for the user.

4. Give each act its carrier with the Carrier, Identity, and Place probes, and then settle with the Strength probe how each course that spans several Aggregates goes from one to the next. One transaction changes one Aggregate, and Aggregates work together by their Domain Events: each says what became of a command that another waits for, a refusal as well as a success, and the other goes on by its own command. Done when every command has one carrier, every command whose outcome another Aggregate waits for leaves an event, and every Aggregate Root, Domain Service, and Entity still is what its sentence says.

5. Consult the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)) in two calls, so that its view is formed before it sees your proposal. First send the scenarios of the process that this context has a part in and its responsibility, and ask for the best practice of its design. Then, in a fresh call, send the same scenarios, its view, the sentences, and the carriers of every command, and ask it to challenge them. Done when every challenge has changed the model or has its answer.

6. Settle the Aggregate Roots one at a time. For each, settle the probes that its boundary depends on, and describe it with the aggregate template: its commands, a state table where the business treats it differently by stage, its invariants, and its inner concepts. Every fact that a rule needs at the moment it decides is held by the Root or passed to the command, and a fact that another context decides is passed. Tell, Don't Ask: a decision that a caller would make by reading the Root is a command of the Root. Walk the scenarios of the process that reach it. Each scenario that it serves badly, and each stage in which it waits for another party, is a trade-off: decide it, and record what it costs. Ask each open question that it depends on. Done when every concept is a Root, part of one, an act that one carries, a decision that a Domain Service carries, or no decision of this business, and every rule is a condition, a state move, or an invariant of exactly one Root, or belongs to a Domain Service.

7. Design the seams of the context: its Domain Services, and the Application seams by the Seams row of the [conformance table](../../references/conformance.md). Walk every scenario of the process that enters this context through the whole of it, to each of its ends. Done when every scenario reaches its ends, everyone who perceives a state is told or finds it in a view that the design names, every course across Roots goes on or is ended when a step cannot be done, every reaction its Policy, and every authority its Port.

8. Present the context once: what each element is, why it stands, what it costs, one scenario walked through it, and each node to clear from `process.md`: one whose state no party of the business can tell and which this design now carries. What a party can tell stays, also where one Aggregate carries it alone. Revise until the user confirms. Then write `docs/ddd-expert/contexts/<context>/<aggregate-root>.md` for each Root and `design.md` beside them, in English with the templates below, add to Events of `context.md` each event that only the inside of the context needs, and clear `process.md`, joining the nodes around what goes. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`, correct every error, and look into every warning; where an error can be removed only by bending the design, keep the design and report the error. Done when the user has confirmed and every error is corrected or reported.

## Probes

Settle a probe from the process and the files. Where they leave open a fact that changes the answer, ask the user for the fact, with a concrete command of this context.

| Probe | Use it on | Settle | Answer -> action |
|---|---|---|---|
| Carrier | Each act | In the words of the business, whose act or decision is `<act>`? | That of one thing: a command of that thing, and what it only reads is passed to it. One that means something of its own and belongs to no one thing: a Domain Service, which decides from what it reads of them and passes its answer to the command of one. Neither, it only has several things do their own: each does it by its own command. |
| Identity | Each act | When `<act>` is done or has stopped half way, does the business still point to this one, to ask after it, to go on, or to undo it? | Yes: a thing remains, an Entity with a state per stage. No: the act leaves nothing but the changes that it made. |
| Place | Each Entity | Put inside `<Aggregate>`, would the Aggregate still be what its sentence says, and does a rule need the two together? | Both yes: an inner concept. Otherwise: its own Root. |
| Same kind | Entities with like sentences | Do they differ in what they are, or in what is done with them? | In what they are: separate Roots. In what is done: one Root with a type. |
| Strength | A course or a rule that spans several Aggregates | In which order does a delay between them cost only waiting, and what becomes of the course when the next step cannot be done? | Such an order exists, with the steps that can be refused first: each changes on its own, and the next follows from its event. What must be remembered on the way has an Entity: the course itself, or what one side holds for it. A step that completes or undoes the course is accepted in every state. No order achieves it: a rule binds them at every moment, and what it reads and writes belongs to the one Aggregate that keeps it, which need not be the present ones merged. |
| Load | An Aggregate that Strength has widened | How many parties change `<state>` at once, and does what it holds keep growing? | Often, or without bound: keep inside only what the rule needs. Rarely and bounded: keep it. |

When two answers pull in opposite directions, compare both designs on the scenario where they differ, choose one, and record what it costs.

<aggregate-template>

# <Aggregate Root>

## Description

Two or three sentences: first what this Aggregate is, as the business says it, then what identifies one instance, where its life starts and ends, and the rules that need what it holds together.

## Commands

Every command of the Aggregate Root. `Accepted when` is the rule that can refuse it, decided from what the Aggregate holds and the facts passed in. `Changes` is what it does, in the words of the business. A command that ends differently by case names each Domain Event it may leave, separated by commas. A command that only takes over what another context or an external system decided leaves one only where another Aggregate waits for it.

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Borrow | The member has no overdue loan | Starts the loan with its due date, or refuses it | Book Borrowed, Loan Refused |
| Renew | Fewer than two renewals, and not overdue | Moves the due date | Loan Renewed |
| Hand in | | Keeps the day on which the book came back | Book Handed In |
| Inspect | Handed in | Ends the loan, and takes a damaged book out of lending | Book Returned, Book Withdrawn |
| Mark lost | Thirty days overdue | Ends the loan as lost | Book Lost |

## States

Only where the business treats the Aggregate differently by stage. One row per move; `When` tells apart two rows with the same start and command. `(new)` is the state before the Aggregate exists. Below the table, `Final:` names the states that end its life, and `Open:` each state whose way out waits for an open question.

| From | Command | When | To |
|---|---|---|---|
| (new) | Borrow | | Borrowed |
| Borrowed | Renew | | Borrowed |
| Borrowed | Hand in | | Handed In |
| Handed In | Inspect | Sound | Returned |
| Handed In | Inspect | Damaged | Withdrawn |
| Borrowed | Mark lost | | Lost |

Final: Returned, Withdrawn, Lost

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

One line per Aggregate, linked to its file, with what it decides and why nothing else in the model could carry it.

- Loan: whether a book may be borrowed, renewed, and returned. Decision: the desk refuses a loan by the member's overdue loans.

## Domain Services

One line per Domain Service, `- <Name>: ...`: the decision that it carries, the Aggregates that it reads, the command that takes its answer, and why no one Aggregate owns it. Record a Domain-owned Port here only where the decision cannot conclude without another authority, with the answer that requires it and the trade-off for a failure in the middle.

## Application

### Query Repositories

Those that read across Aggregates or keep a copy of what another authority decides, and that of an Aggregate Root where a party looks for a state in it.

| Query Repository | Reads |
|---|---|
| Member Account | A member's loans and fines together |
| Closing Days | The days the library is closed, as the City Calendar last announced them |

### Application Ports

One per authority, named after it. A new use of the same authority is one more entry in `Covers`.

| Application Port | Authority | Covers |
|---|---|---|
| Payment Provider | Payment Provider | Charging a fine to a member's card |

### Policies

A Policy reacts to a Domain Event, of this context or another, or to a moment on the schedule: one per event. `From` is this context, another context, an external context, or `Schedule`. `Reaction` is `<Aggregate>: <Command>`, `<Domain Service>: <what it decides>`, `<Application Port>: <what it does>`, or `<Query Repository>: <what it keeps>`, several separated by `;`.

| Event | From | Reaction |
|---|---|---|
| Loan Overdue For Thirty Days | Schedule | Loan: Mark lost |
| Closing Days Announced | City Calendar | Closing Days: keep the announced days |

## Trade-offs

One line per scenario that the design does not serve: the decision and its reason.

- A member with an unpaid fine may not borrow. Reason: the desk cannot collect a fine later.

</design-template>
