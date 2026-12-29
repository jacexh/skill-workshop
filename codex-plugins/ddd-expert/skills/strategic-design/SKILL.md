---
name: strategic-design
description: Use when a written requirement (a spec, user stories, an issue) or an existing model needs its business process, Bounded Contexts, Ubiquitous Language, or Context Map decided or revised.
---

This skill turns a written requirement into the smallest model that explains it: its concepts and their names, its Bounded Contexts, and the Context Map, decided with the user so that `tactical-design` and the code can follow them. Aggregates and everything inside a context, the rule behind a single decision included, are left to `tactical-design`.

A requirement leaves most of its model implicit, and its words are its least reliable part. So show the user the business early, as a story to correct, settle with them how it runs before naming or dividing anything, and let the user decide the concepts and the boundaries. The process is the way to them: who decides, who may overrule, and who goes on with the result shows where one model ends. Go into it as far as a concept or a boundary depends on it.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Read the requirement, and what the repository already holds about it: specs, a glossary, `docs/ddd-expert/`, code. Then send the requirement to the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)) in the background, and ask for the best practice of its business model: the concepts of the business and the course of its events, each told as what the business does. Its view and your draft are formed apart.

2. Draft your proposal before asking anything: the business as a Big Picture EventStorming, and the concepts that you would propose. Follow each scenario from what a party of the business wants to every way it may end, with the events in the order of time, the Roles and external systems that act, and the hotspots where the requirement contradicts itself, is silent, or serves the scenario badly. The diagrams and the Bounded Contexts are drawn later, with the user. Make the implicit explicit: the state behind each "after", "only when", or "no longer" and who holds it, how far a course of several steps has come where it may stop between two of them, the concept that a set of states belongs to even where the requirement has no word for it, the values that its rules read, and each word that names more than one concept. Mark what you inferred. Done when every statement of the requirement has its place in the draft.

3. Once the view of the advisor is there, send it in a fresh call with the requirement, your draft, and what the user has answered since, and ask it to challenge the draft. The talk with the user waits for neither call: each departure that comes back is one more hotspot. Done when you hold every departure, at the latest before a boundary is drawn.

4. Settle with the user how the business runs, one scenario at a time and one sequence diagram at a time: the course that goes well first, then each exception that a concept or a boundary depends on. Tell each back as a story to correct, one concrete case with a person and real figures, with the product as a single participant among the people and the external systems. Ask there each hotspot that a concept or a boundary depends on and whose answer would redraw the diagram, and hold every other for the step whose decision depends on it, `tactical-design` included. Close each scenario by naming the other ways it may end. Done when every scenario has its diagrams, each confirmed by the user in a turn of its own, and every way it may end is drawn or named.

5. Settle the concepts with the user at concrete moments of the scenarios, asking there each hotspot that a concept depends on, and propose a name where the user has none. Done when every concept has a name that the user accepts, and every word of the requirement names exactly one concept or value.

6. Draw the Bounded Contexts with the user, one at a time, with the probes below: start from one context, and keep a boundary only where the user's answer separates the two sides. Show each over a scenario that crosses it, redrawn with the contexts in the place of the product. Every context decides something of this business: what the product only carries out through an external system, or only keeps from one, is part of the context that needs it. Assign every event to exactly one context; a concept whose events fall on both sides of a boundary is two concepts. What an external system decides, whether a fact that it reports or a rule that it sets, stays with that system and is no event of a context. Done when the user has confirmed every context, with the answer that keeps it apart.

7. Derive the Context Map from every course that crosses a boundary, also an ending that was only named so far, each drawn with the contexts and settled with the user in turn: which context depends on which, and what each downstream relies on, a refusal as well as a success. Every effect that leaves the product, such as money moved or a message sent, is served by a real external system: ask which one where the requirement does not say. Done when every relationship and every external system is named, or recorded as an open question.

8. Present the whole model once and revise until the user confirms. Write `docs/ddd-expert/context-map.md`, one `docs/ddd-expert/scenarios/<scenario>.md` per scenario that several contexts carry, and one `docs/ddd-expert/contexts/<context>/context.md` per context that is not external, in English with the templates below. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. Done when the user has confirmed and the checker reports no error.

## Probes

Settle a probe from a fact that the requirement or the user stated, and ask the user where they leave it open. A hotspot that no concept and no boundary depends on is recorded as an open question, unasked.

| Probe | A scenario hints at it when | Ask | Answer -> action |
|---|---|---|---|
| Purpose | After a pivotal event, another party goes on using a concept. | What does each party need `<concept>` to tell them? | Different questions: two models, each with its own term. The same question: one model. |
| Authority | Another Role may refuse or reverse a decision. | Who decides `<rule>`, and who may overrule it? | Independent authorities: two contexts, the deciding one upstream. One authority: one context. |
| Consistency | A boundary stands, and a rule crosses it whose late arrival on the other side would do harm. | If `<B>` learns of `<A>` only later, what goes wrong, and is that acceptable? | Not acceptable: one context, and the boundary falls. Acceptable: the boundary stands, and the downstream follows. |

When two answers pull in opposite directions, first suspect a concept that is still two things. When it is one thing, the user decides: show what each side costs.

<context-map-template>

# Context Map

## Scenarios

One row per scenario of the product. `Carried by` names each context of the product that has a part in it. Link the name of a scenario that several contexts carry to its own file. How one context carries a scenario alone is left to `tactical-design`, so what the user answered about it goes to the terms of that context.

| Scenario | Who wants what, and every way it may end | Carried by |
|---|---|---|
| Borrowing a book | A member takes a book home, until it is back, or until the fine for a late return is paid or waived | Lending, Fines |
| Announcing a closing day | The city closes the library for a day, and no loan falls due on it | Lending |

## Bounded Contexts

One row per context. Link each name to its `context.md`, and mark an external system `(external)`. `Kept apart by` is the probe and the user's answer that separate the context from its neighbours.

| Context | Responsibility | Kept apart by |
|---|---|---|
| Lending | From a member asking for a book to its return | |
| Fines | From a late return to a paid fine | Authority: the finance office, not the desk, decides whether a fine is waived |
| City Calendar (external) | Decides on which days the library is closed | |
| Message Service (external) | Delivers messages to a member | |
| Payment Provider (external) | Charges the member's card | |

## Relationships

One row per upstream and downstream pair, each context under its bare name without `(external)`, with a standard context-mapping pattern. Each context keeps its own model, so a pair that would share one is two contexts with a contract between them, never a Shared Kernel. Where the user said how soon the downstream must follow, or what may happen in between, write it here, so that `tactical-design` does not ask again.

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Lending | Fines | Customer-Supplier | Knowing when a book comes back late |
| City Calendar | Lending | Conformist | The days on which the library is closed |
| Message Service | Lending | Conformist | Its messages reaching the member |
| Payment Provider | Fines | Anticorruption Layer | The answer whether the card was charged |

</context-map-template>

<scenario-template>

One file per scenario that several contexts carry, `docs/ddd-expert/scenarios/<scenario>.md`, with one `##` heading per confirmed diagram that crosses a boundary, drawn as the workflow contract says with the contexts as participants. Below the diagram stands one line for each answer that it rests on and that neither it nor another file shows, and for each departure from the requirement.

# Borrowing a book

## The book comes back late

```mermaid
sequenceDiagram
    actor M as Member
    participant L as Lending
    participant F as Fines
    participant P as Payment Provider
    M->>L: Borrow a book
    M->>L: Return it three days late
    L->>F: Book Returned<br/>three days late
    F->>P: Charge the member's card
    P->>F: Card Charged
    F-->>M: Fine Paid
```

- When the card is declined, the fine stays open until the member pays at the desk (followed).

</scenario-template>

<context-template>

# <Context>

## Responsibility

One or two sentences: what this context decides, and between which events its part of the business starts and ends.

## Ubiquitous Language

One row per concept of this context, and per value that a rule reads. A rule that the user stated about a concept goes in its Meaning, so that `tactical-design` does not ask again. The English term is the name in every design file and in code.

| Term | The user's wording | Meaning |
|---|---|---|
| Loan | 借阅 | One member holding one book until its return |

## Events

The events of this context in the order of time, names only. `tactical-design` uses these names for its Domain Events.

- Book Borrowed
- Loan Renewed
- Book Returned
- Book Set Aside
- Book Lost

## Open Questions

One line per question that waits for the user, kept as the workflow contract says.

</context-template>
