---
name: strategic-design
description: Use when a written requirement (a spec, user stories, an issue) or an existing model needs its Bounded Contexts, Ubiquitous Language, or Context Map decided or revised.
---

This skill turns a written requirement into the smallest model that explains it: its concepts and their names, its Bounded Contexts, and the Context Map, decided with the user so that `tactical-design` and the code can follow them. Aggregates and everything inside a context are left to `tactical-design`.

A requirement leaves most of its model implicit, and its words are its least reliable part. So show the user the business early, as a story to correct, make explicit what happens before naming anything, and let the user decide the concepts and the boundaries.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Read the requirement, and what the repository already holds about it: specs, a glossary, `docs/ddd-expert/`, code.

2. Draft your proposal before asking anything: the business as a Big Picture EventStorming, with the events in the order of time, the Roles and external systems that act, and the hotspots where the requirement contradicts itself or is silent, and the concepts that you would propose. The Bounded Contexts are drawn later, with the user. Make the implicit explicit: the state behind each "after", "only when", or "no longer" and who holds it, how far a course of several steps has come where it may stop between two of them, the concept that a set of states belongs to even where the requirement has no word for it, the values that its rules read, and each word that names more than one concept. Mark what you inferred. Done when every statement of the requirement has its place in the draft.

3. Consult the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)) in two calls, so that its view is formed before it sees your draft. First send the requirement, and ask for the best practice of its business model: the concepts of the business and the course of its events, each told as what the business does. Then, in a fresh call, send its view and your draft, and ask where the draft departs from that view. Done when you hold each departure of your draft from its view.

4. Tell the business back to the user as a story to correct: one concrete case, with a person and real figures, told as what happens, with what you inferred marked where it happens. Hold each hotspot and departure for the step whose decision depends on it. Done when the user has said what in the story is wrong or missing.

5. Settle the concepts with the user at concrete moments of the story, asking there each hotspot and departure that a concept depends on, and propose a name where the user has none. Done when every concept has a name that the user accepts, and every word of the requirement names exactly one concept or value.

6. Draw the Bounded Contexts with the probes below: start from one context, and keep a boundary only where the user's answer separates the two sides. Every context decides something of this business: what the product only carries out through an external system, or only keeps from one, is part of the context that needs it. Assign every event to exactly one context; a concept whose events fall on both sides of a boundary is two concepts. What an external system decides, whether a fact that it reports or a rule that it sets, stays with that system and is no event of a context. Done when every context has the answer that keeps it apart.

7. Derive the Context Map: which context depends on which, and what each downstream relies on. Every effect that leaves the product, such as money moved or a message sent, is served by a real external system: ask which one where the requirement does not say. Done when every relationship and every external system is named, or recorded as an open question.

8. Present the whole model once and revise until the user confirms. Write `docs/ddd-expert/context-map.md` and one `docs/ddd-expert/contexts/<context>/context.md` per context that is not external, in English with the templates below; the story stays in the conversation. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. Done when the user has confirmed and the checker reports no error.

## Probes

Settle a probe from a fact that the requirement states, and ask the user where it leaves it open. A hotspot that no concept and no boundary depends on is recorded as an open question, unasked.

| Probe | The story hints at it when | Ask | Answer -> action |
|---|---|---|---|
| Purpose | After a pivotal event, another party goes on using a concept. | What does each party need `<concept>` to tell them? | Different questions: two models, each with its own term. The same question: one model. |
| Authority | Another Role may refuse or reverse a decision. | Who decides `<rule>`, and who may overrule it? | Independent authorities: two contexts, the deciding one upstream. One authority: one context. |
| Consistency | A boundary stands, and a rule crosses it whose late arrival on the other side would do harm. | If `<B>` learns of `<A>` only later, what goes wrong, and is that acceptable? | Not acceptable: one context, and the boundary falls. Acceptable: the boundary stands, and the downstream follows. |

When two answers pull in opposite directions, first suspect a concept that is still two things. When it is one thing, the user decides: show what each side costs.

<context-map-template>

# Context Map

## Bounded Contexts

One row per context. Link each name to its `context.md`, and mark an external system `(external)`. `Kept apart by` is the probe and the user's answer that separate the context from its neighbours.

| Context | Responsibility | Kept apart by |
|---|---|---|
| Lending | From a member asking for a book to its return | |
| Fines | From a late return to a paid fine | Authority: the finance office, not the desk, decides whether a fine is waived |
| Payment Provider (external) | Charges the member's card | |

## Relationships

One row per upstream and downstream pair, each context under its bare name without `(external)`, with a standard context-mapping pattern. Each context keeps its own model, so a pair that would share one is two contexts with a contract between them, never a Shared Kernel. Where the user said how soon the downstream must follow, or what may happen in between, write it here, so that `tactical-design` does not ask again.

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Lending | Fines | Customer-Supplier | Knowing when a book comes back late |

</context-map-template>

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
- Book Returned
- Book Lost

## Open Questions

One line per question that waits for the user, kept as the workflow contract says.

</context-template>
