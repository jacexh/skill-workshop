---
name: event-storming
description: Use when a written requirement (a spec, user stories, an issue) has not been worked out as a business process yet, or when a change alters how the business runs.
---

This skill turns a written requirement into a business process that the user is convinced of, by EventStorming at the Process Modelling level.

A requirement often states wishes and solutions rather than the business behind them, and every later step builds on how the business runs. So design the process that the business needs, as the people in it live through it, and give the user whole scenarios to judge. How the product brings it about is left to the later steps.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Settle whom the business serves, its scale, and its stage, and ask the user where the requirement does not say. Then lay out the process breadth first. From the requirement and what the repository already holds about the business, find every scenario, what a party of the business wants from the moment it sets out, and give each its happy path before going into any of them. Where a solution of the requirement serves a scenario badly, propose a better one. Done when every statement of the requirement has its place in a scenario, or is set aside with a reason, and every happy path reaches what its party wants.

2. Go into each scenario through its exceptions, and follow each to its end. An exception tests the happy path first: where it shows a wrong order, a wrong party, or a wrong premise, go back and redesign the happy path; otherwise it becomes a branch. Done when every exception has changed a happy path or become a branch, and every state is one that a party of the business can tell, and is acted on or ends its scenario.

3. Consult the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)) in two calls, so that its view is formed before it sees your proposal. First send the requirement, and ask for the best practice of how such a business runs. Then, in a fresh call, send the requirement, its view, and the scenarios, and ask it to challenge them. Done when every challenge has changed the process or has its answer.

4. Show the user the whole process in the tables of the template, in the user's language, with what you inferred and each departure from the requirement with its reason. Then ask the questions that remain. Once the user confirms, write `docs/ddd-expert/process.md` in English, and run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert --draw`, which also draws its sequence diagrams. Done when the user has confirmed and the checker reports no error.

<process-template>

# Process

## Business

One or two sentences: whom the business serves, its scale, and its stage.

The public library of one town, with two desks and about three thousand members; its first system.

## Scenarios

One heading per scenario, with one line that says who wants what and how it may end. The first table is the happy path; the table under `Otherwise` holds the branches.

- `After`: the state that the node starts from; several, any of which leads here, are separated by commas. Empty where the scenario begins.
- `Who`: the party that acts, which is a Role, an external system marked `(external)`, or `Product` where nobody has to act.
- `State`: how far the business has come, as a party of it can tell, such as "paid". It names what it is the state of, because it becomes the name of an event. Several outcomes are written `<case>: <state>`, separated by `;`.
- `Perceived by`: who needs to know the state, first of all whoever acts next; empty where only the one who acted goes on. With several outcomes, `<state>: <who>`, separated by `;`.

`Ends:` names the states that end the scenario, and `Open:` those whose next node waits for an open question.

### Borrowing a book

A member takes a book home, until it is back on the shelf or lost.

| After | Who | Behaviour | State | Perceived by |
|---|---|---|---|---|
| | Member | Borrow a book | Book Borrowed | Desk |
| Book Borrowed | Member | Hand the book in | Book Handed In | Desk |
| Book Handed In | Desk | Inspect the book | Book Returned | Member |

Otherwise:

| After | Who | Behaviour | State | Perceived by |
|---|---|---|---|---|
| | Member | Borrow a book | An overdue loan: Loan Refused | Member |
| Book Borrowed | Desk | Give up on a book thirty days overdue | Book Lost | Member, Purchasing |
| Book Handed In | Desk | Inspect the book | Damaged: Book Withdrawn | Member, Purchasing |

Ends: Loan Refused, Book Returned, Book Withdrawn, Book Lost

## Departures

One line per place where the process leaves the requirement: what it said, what holds instead, and the reason or the user's answer.

- "A returned book can be lent at once" is replaced by the inspection: the next member relies on a sound book.

## Open Questions

One line per question that waits for the user, kept as the workflow contract says.

</process-template>
