---
name: strategic-design
description: Use when a written requirement (a spec, user stories, an issue) is to be worked out as a business, or when the scenarios, Bounded Contexts, Ubiquitous Language, or Context Map of an existing model need to be decided or revised.
---

This skill turns a written requirement into the trunk of the business: its scenarios from end to end, the smallest set of Bounded Contexts that explains them, and what each context hands to the others, by EventStorming at the Big Picture level.

A requirement often states wishes and solutions rather than the business behind them, so design the scenarios that the business needs. Scenarios and contexts are found together: who may refuse or overrule shows a boundary, and a boundary shows a handover that the scenario left out. How a context does its own part is left to `tactical-design`, one context at a time, so everything that two contexts must agree on is settled here.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Send the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)) the requirement, and ask for the best practice of how such a business runs. Let it work in the background and go on at once: its view and your proposal are formed apart, and meet in step 6.

   Lay out the trunk breadth first. From the requirement and what the repository already holds about the business, find every scenario, what a party of the business wants from the moment it sets out, and follow each through its pivotal events to where the party has what it wants. Where a solution of the requirement serves a scenario badly, propose a better one. Done when every statement of the requirement has its place in a scenario, or is set aside with a reason, and every scenario reaches its end.

2. Settle the concepts at concrete events of the scenarios. The words of the requirement are its least reliable part, so find what each stands for before naming it. Make the implicit explicit: the concept that a set of events belongs to even where the user has no word for it, the values that the rules read, and each word that names more than one concept. Propose a name where the user has none. Done when every event speaks of named concepts, and every word of the user names exactly one concept or value.

3. Draw the Bounded Contexts with the probes below: start from one context, and keep a boundary only where a probe separates the two sides. A scenario is no context: one context may carry several, and one scenario may cross several. Every context decides something of this business: what the product only carries out through an external system, or only keeps from one, is part of the context that needs it. A concept whose events fall on both sides of a boundary is two concepts. What an external system decides, whether a fact that it reports or a rule that it sets, stays with that system, and one context takes it in. Done when every context has the fact that keeps it apart.

4. Walk every scenario that crosses a boundary as a relay of legs. At each handover, ask what the side that carries the leg can answer, a refusal included, and what the side that waits does with each answer, while there is none, and when its own party changes its mind meanwhile. An answer that shows a wrong order, a wrong party, or a wrong boundary sends you back to the step that made it. What stays within one leg is left out, however much it matters there. Done when every outcome of every leg is taken up by another leg or ends the scenario, and money, goods, and promises that were on the way have a place at each end.

5. Settle what passes at each handover: what the outcome tells the side that takes it up, what one side looks up at the other, and what both may count on, such as an order in which news arrives. Then state what each context relies on: every other context and every external system that it asks for something or waits for, and what holds until the answer comes. Every effect that leaves the product, such as money moved or a message sent, is served by a real external system. Done when a reader of one `context.md` knows everyone it depends on, and each side finds in the scenario what it owes the other.

6. Take up the view of the advisor, waiting for it only now, and change what it shows to be better. Then, in a fresh call, send it the requirement, its view, the scenarios, the concepts, the contexts, and the legs, ask it to challenge them, and wait for the answer. Done when every point of its view and every challenge has changed the proposal or has its answer.

7. Present the whole as the workflow contract says, with the contexts as the parts in the diagrams: each scenario from end to end, each boundary with the fact that keeps it apart, what each context relies on, and each departure from the requirement with its reason. Ask the questions that remain, and revise until the user confirms. Then write the files with the templates below, in English, and run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. Done when the user has confirmed and the checker reports no error.

## Probes

Settle a probe from the scenarios, and ask the user only for a fact that it leaves open.

| Probe | The scenarios hint at it when | Ask | Answer -> action |
|---|---|---|---|
| Purpose | After a pivotal event, another party goes on using a concept. | What does each party need `<concept>` to tell them? | Different questions: two models, each with its own term. The same question: one model. |
| Authority | Another Role may refuse or reverse a decision. | Who decides `<rule>`, and who may overrule it? | Independent authorities: two contexts, the deciding one upstream. One authority: one context. |
| Consistency | A boundary stands, and a rule crosses it whose late arrival on the other side would do harm. | If `<B>` learns of `<A>` only later, what goes wrong, and is that acceptable? | Not acceptable: one context, and the boundary falls. Acceptable: the boundary stands, and the downstream follows. |

When two answers pull in opposite directions, first suspect a concept that is still two things. When it is one thing, choose by the scenario in which the two sides differ, and say what the choice costs.

<context-map-template>

# Context Map

## Scenarios

One row per scenario of the product. `Carried by` names each context that has a part in it. Link the name of a scenario that several contexts carry to its own file; how the one context carries any other is in the design of that context.

| Scenario | Who wants what, and how it may end | Carried by |
|---|---|---|
| Borrowing a book | A member takes a book home, until it is back on the shelf, or paid for | Lending, Fines |
| Announcing a closing day | The city closes the library for a day, and no loan falls due on it | Lending |

## Bounded Contexts

One row per context. Link each name to its `context.md`, and mark an external system `(external)`. `Kept apart by` is the probe and the fact that separate the context from its neighbours.

| Context | Responsibility | Kept apart by |
|---|---|---|
| Lending | From a member asking for a book to its return or loss | |
| Fines | From a book that is not coming back whole to a settled fine | Authority: the finance office, not the desk, decides whether a fine is waived |
| City Calendar (external) | Decides on which days the library is closed | |
| Payment Provider (external) | Charges the member's card | |
| Message Service (external) | Delivers messages to a member | |

## Relationships

One row per upstream and downstream pair, each context under its bare name without `(external)`, with a standard context-mapping pattern. Each context keeps its own model, so a pair that would share one is two contexts with a contract between them, never a Shared Kernel. What the downstream relies on is in its `context.md`.

| Upstream | Downstream | Relationship |
|---|---|---|
| Lending | Fines | Customer-Supplier |
| City Calendar | Lending | Conformist |
| Message Service | Lending | Conformist |
| Payment Provider | Fines | Anticorruption Layer |

</context-map-template>

<scenario-template>

One file per scenario that several contexts carry, `docs/ddd-expert/scenarios/<scenario>.md`.

# <Scenario>

One or two sentences: who wants what, and how it may end.

## Legs

One row per leg: what one context carries, from the event that it takes up to the outcomes that it may hand on.

- `After`: the outcomes of other legs that the leg takes up, any of which leads here; empty where the scenario begins.
- `Leg`: what the context does with it, in one line, and on whose wish. How it does so is in its own design.
- `Outcomes`: every event with which the leg may end, as another context or a party would learn it, the one hoped for first. It belongs to this one context, and has the same name wherever it is used.

`Ends:` names the outcomes that end the scenario, and `Open:` those whose next leg waits for an open question.

| After | Context | Leg | Outcomes |
|---|---|---|---|
| | Lending | Lends the book to the member, and takes it back or gives it up | Book Returned, Loan Refused, Book Withdrawn, Book Lost |
| Book Withdrawn, Book Lost | Fines | Has the member pay for the book, unless the finance office waives it | Fine Paid, Fine Waived |

Ends: Book Returned, Loan Refused, Fine Paid, Fine Waived

## Handovers

One line per outcome that another context takes up, and per fact that one context looks up at another: what it tells, and what both sides may count on. This is the one place that both read.

- Book Withdrawn, Book Lost: the member, the book, and what it costs to replace.

## Sequences

The sequence diagrams that the user confirmed, one `###` heading each, drawn as the workflow contract says with the contexts as participants.

### A lost book is paid for

```mermaid
sequenceDiagram
    actor M as Member
    participant L as Lending
    participant F as Fines
    participant P as Payment Provider
    M->>L: Borrow a book
    L->>F: Book Lost<br/>the book is not coming back
    F->>P: Charge the member's card
    P->>F: Card Charged
    F-->>M: Fine Paid
```

## Departures

One line per place where the scenario leaves the requirement: what it said, what holds instead, and the reason or the user's answer. Omit the section when there is none; a departure that concerns one context alone belongs to its `design.md`.

</scenario-template>

<context-template>

# <Context>

## Responsibility

One or two sentences: what this context decides, and between which events its part of the business starts and ends.

## Relies on

One row per other context and external system that this context depends on.

- `Asks it for`: the facts that it looks up there, and the effects that it has carried out there. What passes between two contexts of the product is told in the scenario, and only named here.
- `Waits for`: the events, by name, separated by commas, after which this context goes on. Those of an external system get their names here.
- `Until then`: what holds in this context while the answer is missing, and what happens if it never comes. Where the user said how soon it must come, write it here, so that `tactical-design` does not ask again.

| On | Asks it for | Waits for | Until then |
|---|---|---|---|
| Lending | | Book Withdrawn, Book Lost | Nothing is owed |
| Payment Provider | Charging the member's card | Card Charged, Card Declined | The fine stays open, and the charge is asked for again under the same reference |

## Ubiquitous Language

One row per concept of this context, and per value that a rule reads. A rule about a concept goes in its Meaning, with its limits, periods, and conditions: this is their one place, and every other file uses the term. The English term is the name in every design file and in code.

| Term | The user's wording | Meaning |
|---|---|---|
| Fine | 罚款 | What one member owes for one book |
| Overdue Fine | 逾期罚款 | A Fine not settled thirty days after it was issued |

## Open Questions

One line per question that waits for the user, kept as the workflow contract says.

</context-template>
