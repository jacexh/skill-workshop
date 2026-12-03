---
name: map
description: Use when the Bounded Contexts, Ubiquitous Language, or Context Map of a product must be decided or revised from its walked user journeys.
---

This skill derives the strategic model from the user journeys: the Bounded Contexts, their Ubiquitous Language, and the Context Map. Aggregates and Domain Events are left to `design`.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read `docs/ddd-expert/user-journeys/`. When the journeys do not cover the scope, name the missing Roles or steps and ask the user to run `walk` for them first.

2. Derive the Bounded Contexts. A boundary sits where the journeys show a word changing its meaning, the authority over a decision changing hands, or an event passing to Roles with a different purpose. Assign every journey step to exactly one context. An external system that appears as a Role is an external context under the Role's name.

3. Derive the Context Map. A journey event produced in one context and consumed in another is a dependency, with the producer upstream.

4. Present the whole model once: each context with its responsibility, its language, and its journey steps; the map; and every step that fits no context cleanly. Ask only where two splits are both credible, and recommend one. Revise until the user confirms.

5. Write the files in English using the templates below: `docs/ddd-expert/context-map.md`, and one `docs/ddd-expert/contexts/<context>.md` for each context that is not external. When a context file already holds the sections of `design`, keep them. Then run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`, and correct every error it reports.

<context-map-template>

# Context Map

## Bounded Contexts

One row per context. Link each name to its context file, and mark an external system `(external)`.

| Context | Responsibility |
|---|---|
| Lending | From a member asking for a book to its return |
| Payment Provider (external) | Charges the member's card |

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

The journey steps this context owns, each named by its journey file and its number. Every step and extension of every journey appears in exactly one context; an open question and the journey of an external system appear in none. Command is `(read)` for a step that changes nothing, and Event is `(refused)` for a step that the business refuses. `design` and the code use these names unchanged.

| Step | Command | Event |
|---|---|---|
| member 1 | Borrow | Book Borrowed |
| member 1a | Borrow | (refused) |

</context-template>
