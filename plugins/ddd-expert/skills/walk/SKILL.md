---
name: walk
description: Collect how the business runs by walking each Role's user journey with the user, before domain modeling starts.
disable-model-invocation: true
---

This skill walks each Role's user journey with the user and records it as a Cockburn use case. It collects how the business runs. Bounded Contexts are left to `map`, and Aggregates to `design`.

Read the [workflow contract](../../references/workflow.md) for how to ask and when to look a fact up instead.

## Process

1. Explore the specs, docs, and code to learn what is already known. For an existing product, recover each Role's journey from its entry points (screens, endpoints, scheduled jobs), then ask the user only about what the evidence leaves open or contradicts.

2. List the Roles: people, scheduled triggers, external systems, and the product itself for what it does on its own when an event happens. Check with the user that none is missing.

3. Walk each Role's journey with the user: the main success scenario first, then the precondition and the extensions of each step, until every step has both, answered or recorded as an open question. Ask about what the business does, and turn each conclusion of your own about it into the next question: a journey that you fill in yourself reads like a textbook and hides what this business does differently. The state transitions and events follow from the user's answers, so derive and name them yourself.

4. Write a Role's journey to `docs/ddd-expert/user-journeys/<role>.md` as soon as it is walked, using the template below. The interview often spans sessions, and an unwritten journey is lost.

5. When every Role is walked, show the user the open questions and parked items. The user decides whether to keep collecting or to start `map`.

<journey-template>

# <Role>

## Main Success Scenario

A numbered list of steps in the user's own words, one sentence each: who does what to what. Under a step, add the lines that apply. Keep the labels `Precondition:`, `State:`, `Event:`, `When <event>:`, and `Open question:` in English whatever the language of the sentences, because the design checker reads them.

- Precondition: what must hold before the step.
- State: the state transition the step causes, as `<subject>: <from> → <to>`, one line for each subject that changes. A step without a State line only reads.
- Event: the fact that the transition produces, and the Roles that react to it. The reacting Role's journey picks it up with a step that begins `When <event>:`. Journeys link to each other through event names only.

<step-example>
1. The member borrows a book at the desk.
   - Precondition: the member has no overdue book.
   - State: book: available → on loan
   - Event: Book Borrowed → Librarian
</step-example>

## Extensions

Every way a step leaves the main success scenario, numbered by the step it leaves, with State and Event lines as above:

<extension-example>
- 1a. The book is reserved by another member: the desk refuses the loan.
- 1b. Open question: may a member borrow while a fine is unpaid?
</extension-example>

## Parked

Things that surfaced but belong to no main journey, such as a pricing rule, a compliance policy, or a speed or audit requirement. One line each, numbered `P1`, `P2`. They are the material for later trade-offs, so leave them unresolved.

<parked-example>
- P1. Whether a fine can be paid in instalments.
</parked-example>

</journey-template>
