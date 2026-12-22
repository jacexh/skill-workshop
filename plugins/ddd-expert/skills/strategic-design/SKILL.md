---
name: strategic-design
description: Use when a business process worked out in `docs/ddd-expert/process.md`, or an existing model, needs its Bounded Contexts, Ubiquitous Language, or Context Map decided or revised.
---

This skill divides the business that `event-storming` designed into the smallest model that explains it: its concepts and their names, its Bounded Contexts, and the Context Map, so that `tactical-design` and the code can follow them. Aggregates and everything inside a context are left to `tactical-design`.

The process says how the business runs, and its nodes are not its parts: one context may carry several scenarios, and one scenario may cross several contexts. The words of the requirement are its least reliable part, so find what each word stands for in the process before naming it.

Read the [workflow contract](../../references/workflow.md) for how to ask, confirm, and move between steps.

## Process

1. Read `docs/ddd-expert/process.md`, the requirement for the user's wording, and what the repository already holds about the business. The process is settled; where it cannot be divided soundly, follow the workflow contract.

2. Settle the concepts at concrete nodes of the scenarios. Make the implicit explicit: the concept that a set of states belongs to even where the user has no word for it, the values that the rules read, and each word that names more than one concept. Propose a name where the user has none. Done when every node of the process speaks of named concepts, and every word of the user names exactly one concept or value.

3. Draw the Bounded Contexts with the probes below: start from one context, and keep a boundary only where a probe separates the two sides. Every context decides something of this business: what the product only carries out through an external system, or only keeps from one, is part of the context that needs it. Assign every state of the process, as an event, to exactly one context; a concept whose events fall on both sides of a boundary is two concepts. What an external system decides, whether a fact that it reports or a rule that it sets, stays with that system and is no event of a context. Done when every context has the fact that keeps it apart.

4. Derive the Context Map: which context depends on which, and what each downstream relies on. A party that perceives a state of another context is such a dependency, and so is a state that an external system reports, for the one context that takes it in. Every effect that leaves the product, such as money moved or a message sent, is served by a real external system. Done when every relationship and every external system is named, or recorded as an open question.

5. Send the process, the concepts, and the contexts to the `ddd-expert:advisor` agent ([advisor](../../agents/advisor.md)), and ask it to challenge them. Done when every challenge has changed the model or has its answer.

6. Present the whole model once, each boundary with the fact that keeps it apart, and revise until the user confirms. Write `docs/ddd-expert/context-map.md` and one `docs/ddd-expert/contexts/<context>/context.md` per context that is not external, in English with the templates below, and move each open question of the process to the context that it concerns. Run `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert --draw`. Done when the user has confirmed and the checker reports no error.

## Probes

Settle a probe from the process, and ask the user only for a fact that it leaves open.

| Probe | The process hints at it when | Ask | Answer -> action |
|---|---|---|---|
| Purpose | After a pivotal event, another party goes on using a concept. | What does each party need `<concept>` to tell them? | Different questions: two models, each with its own term. The same question: one model. |
| Authority | Another Role may refuse or reverse a decision. | Who decides `<rule>`, and who may overrule it? | Independent authorities: two contexts, the deciding one upstream. One authority: one context. |
| Consistency | A boundary stands, and a rule crosses it whose late arrival on the other side would do harm. | If `<B>` learns of `<A>` only later, what goes wrong, and is that acceptable? | Not acceptable: one context, and the boundary falls. Acceptable: the boundary stands, and the downstream follows. |

When two answers pull in opposite directions, first suspect a concept that is still two things. When it is one thing, choose by the scenario in which the two sides differ, and say what the choice costs.

<context-map-template>

# Context Map

## Bounded Contexts

One row per context. Link each name to its `context.md`, and mark an external system `(external)`. `Kept apart by` is the probe and the fact that separate the context from its neighbours.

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

The states of `process.md` that this context decides, as events, names only, in the order of time. `tactical-design` uses these names for its Domain Events, and adds those that only the inside of the context needs.

- Book Borrowed
- Loan Refused
- Loan Renewed
- Book Handed In
- Book Returned
- Book Withdrawn
- Book Lost

## Open Questions

One line per question that waits for the user, kept as the workflow contract says.

</context-template>
