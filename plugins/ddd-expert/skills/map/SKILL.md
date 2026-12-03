---
name: map
description: Use when the Bounded Contexts, Ubiquitous Language, or Context Map of a product must be decided or revised from its walked user journeys.
---

This skill decides the strategic model with the user: the Bounded Contexts, their Ubiquitous Language, and the Context Map. Aggregates and Domain Events are left to `design`.

The user owns the boundaries. The journeys show how the business runs. They do not show what must hold together or who has the final say, and a boundary depends on both. So propose each boundary as a candidate, stress it with a probe that the user answers, and keep it only when the answer separates it. Aim for the smallest model that explains the journeys.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read `docs/ddd-expert/roles.md` and `docs/ddd-expert/user-journeys/`. When the journeys lack what a boundary depends on, follow Moving between steps in [consult](../consult/SKILL.md).

2. Treat the product as one context until a probe separates a part of it. Find the candidate boundaries from the hints in the probe table. A journey is cut by what a Role wants to get done, and a context by what a model means, so a journey's name is not a boundary.

3. Stress each candidate with the probes below, each asked with a concrete step from the journeys. Ask about the business, never about the architecture. Ask Consistency first, because a boundary cannot cut what must succeed together.

4. Assign every step that changes a state to exactly one context. A step that fits no context cleanly is evidence against a boundary: return to step 3 for it. A context needs walked steps of its own.

5. Derive the Context Map. A context that others build on, while it depends on none of them, is their upstream. A journey event produced in one context and consumed in another is a dependency, with the producer upstream. An external system is an external context under its Role's name.

6. Present the whole model once: each context with its responsibility, the answer that keeps it apart, its language, and its steps; then the map. Revise until the user confirms.

7. Write the files in English using the templates below: `docs/ddd-expert/context-map.md`, and one `docs/ddd-expert/contexts/<context>/context.md` for each context that is not external. Then run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`, and correct every error it reports.

## Probes

A context is the range in which one model holds: every term has one meaning, the model serves one purpose, and one authority owns its rules. Three forces keep two parts out of one model, and one force keeps them in it. Each probe tests one force, where the journeys hint at it, and every answer maps to an action on the model.

| Probe | The journeys hint at it when | Ask | Answer -> action |
|---|---|---|---|
| Consistency | One step changes the state of two subjects. | Must `<A>` and `<B>` succeed together, or may one follow the other? | Together: one context. One may follow: a boundary is possible. |
| Meaning | One term appears in two journeys, or two Roles use it. | Does `<term>` name the same thing in both places? | A different thing: separate models, and name how the two correspond. The same thing under other rules: one model. |
| Purpose | After an event, another party goes on using an object. | What does each party need `<object>` to tell them? | Different questions: separate models. The same question: one model. |
| Authority | Another Role makes the decision of a step. | Who decides `<rule>`, and who may overrule that decision? | Authorities independent of each other: separate contexts, with the deciding one upstream. One authority: one context. |

Draw a boundary only when Meaning, Purpose, or Authority separates the two sides and Consistency does not bind them. When they conflict, the user decides: show what each side costs, a rule that no single context can keep, or a model that carries two meanings, purposes, or authorities.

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

One row per upstream and downstream pair: the relationship as a standard context-mapping pattern (Customer-Supplier, Conformist, Anticorruption Layer, Open Host Service, Published Language, Shared Kernel, Partnership), and what the downstream relies on.

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Lending | Fines | Customer-Supplier | Knowing when a book comes back late |

</context-map-template>

<context-template>

# <Context>

## Responsibility

One or two sentences: what this context decides, and where its part of the business starts and ends.

## Ubiquitous Language

The English term is the name used in every design file and in code. Keep the user's own wording from the journeys beside it.

| Term | In the journeys | Meaning |
|---|---|---|
| Loan | 借阅 | One member holding one book until its return |

## Journey Steps

The journey steps this context owns, each named by its journey file and its number. Every step and extension that changes a state appears in exactly one context. Also list each step that the business refuses, with Event `(refused)`, and each step that only reads, with Command `(read)`. `design` and the code use these names unchanged.

| Step | Command | Event |
|---|---|---|
| borrow 1 | Borrow | Book Borrowed |
| borrow 1a | Borrow | (refused) |

</context-template>
