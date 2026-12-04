---
name: strategic-design
description: Use when a written requirement (a spec, user stories, an issue) or an existing model needs its Bounded Contexts, Ubiquitous Language, or Context Map decided or revised.
---

This skill does the strategic design of a written requirement with the user: the concepts of the business and their names, the Bounded Contexts, and the Context Map. It works as a Big Picture EventStorming held in one conversation: you tell the business back to the user as a story of events, and the user corrects it. Gathering requirements is outside this plugin. Aggregates, commands, and everything inside a context are left to `tactical-design`.

A requirement leaves most of its model implicit: a state hides in an "after" or a "no longer", a thing in the states it goes through, a value in a rule that reads it. Its words are its least reliable part: one word may cover two things, two words one thing, and a thing may have no word at all. So make explicit what happens, and name last. Your model is a proposal that is expected to be wrong in places. The user's correction is how a concept is found, so show the model early and concrete rather than late and complete, and ask in a way that lets the user say what you did not think of. The user owns the concepts and the boundaries. Aim for the smallest model that explains the requirement.

Read the [workflow contract](../../references/workflow.md) for how to ask and confirm.

## Process

1. Read the requirement, and what the repository already holds about it: specs, a glossary, `docs/ddd-expert/`, code.

2. Collect the events: what has happened, in the past tense and in the order of time, each marked as stated by the requirement or inferred by you. A contradiction is a hotspot. Mark the pivotal events, where the business changes phase or changes hands, and the Role or external system that acts or decides along each stretch.

3. Make the implicit explicit. Each finding is a candidate to ask about, not yet a fact.
   - States: every "after", "before", "only when", and "no longer" of the requirement implies a state. Name it, and say whose state it is. A state that none of the named things can hold, such as how far a course of several steps has come, belongs to a concept that the requirement left unnamed: the user may not think of it, so propose it. Ask of every state where its holder may go next: a way that the requirement implies is an inferred event, and one that it does not give is a hotspot.
   - Concepts: the states of one holder, with the events that move it between them, are one concept. Name it last, by that life.
   - Values: what a rule reads or an event sets, without a life of its own, is a value of the concept that holds it. A value that changes apart from the states of the concept it was written under belongs to another concept, which may have no name yet.
   - Words: hold the words of the requirement against the concepts. A word that lies over two concepts is two terms, two words over one concept are one term, and a concept without a word is one that the requirement left unnamed.

4. Tell the story to the user: the timeline as one concrete case, with a person and real figures, through every concept, with what you inferred and the hotspots marked. Ask what is wrong or missing. Then settle each finding of step 3 about a concept or a word by asking what happens at a concrete moment of the story; where a state may go next is asked only where a concept or a boundary depends on it. Where the user has no word for a concept, propose one. The step is done when every concept has a name that the user accepts, and every word of the requirement names exactly one concept or one of its values.

5. Draw the Bounded Contexts. A context is a group of concepts. Start with all of them in one context, and look for a candidate boundary where the story hints at one: at a pivotal event, where the timeline changes hands, or where another Role may overrule a decision. Stress each candidate with Purpose and Authority, and keep it only when an answer separates the two sides. Then stress each boundary that stands with Consistency, on each rule across it whose late arrival on the other side would do harm, and name that harm in the question; a rule that only orders two events is settled as one following the other, unasked. A concept that no rule decides anything about gets no probe: it goes with the concept that uses it. Every concept lies wholly on one side of every boundary: one whose events fall on both sides is two concepts, so split it as in step 3 and ask.

6. Assign every event to exactly one context, with its concept. What an external system reports is its own event: it enters the map as what the downstream relies on, and no context lists it. Name each context by what it decides, and say between which events its part of the business starts and ends.

7. Derive the Context Map. A context that others build on, while it depends on none of them, is their upstream. A context that reacts to an event of another depends on it. Where two contexts each wait for the other, the one whose decisions the other cannot overrule is upstream, and the other hands its cases to it. An external system is an external context: one real system under its own name, however many uses the requirement makes of it. Every effect that leaves the product, such as a message sent or money moved, is a use of some system. Where the requirement names only a use and not the system, ask which system serves it; a system that you inferred stays a hotspot until the user names it.

8. Present the whole model once: the contexts with the answer that keeps each apart, the map, and each context with its responsibility, its language, and its events. Revise until the user confirms.

9. Write the files in English using the templates below: `docs/ddd-expert/context-map.md`, and one `docs/ddd-expert/contexts/<context>/context.md` for each context that is not external. The story stays in the conversation. Then run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`, and correct every error it reports.

## Probes

Every answer of a probe maps to an action on the model. Settle a probe from the requirement where it answers it, and ask the user where it leaves it open, at a concrete moment of the story. Ask about the business, never about the design. A hotspot that no concept and no boundary depends on waits for `tactical-design`: record it as an open question, unasked. Compare each candidate with leaving it out before you recommend it.

A context is the range in which one model holds: every term has one meaning, the model serves one purpose, and one authority owns its rules. Two concepts with rules of their own, under one language and one authority, are one context: how they are kept consistent is decided in `tactical-design`.

| Boundary probe | The story hints at it when | Ask | Answer -> action |
|---|---|---|---|
| Purpose | After a pivotal event, another party goes on using a concept. | What does each party need `<concept>` to tell them? | Different questions: separate models, each with its own entry for the term. The same question: one model. |
| Authority | Another Role may refuse or reverse a command. | Who decides `<rule>`, and who may overrule that decision? | Authorities independent of each other: separate contexts, with the deciding one upstream. One authority: one context. |
| Consistency | Purpose or Authority has drawn a boundary, and a rule of the requirement crosses it. | Must `<A>` and `<B>` hold together at every moment, or is it enough that one follows the other? | Every moment: one context, and the boundary falls. One follows the other: the boundary stands, with a Policy across it. |

Draw a boundary only when Purpose or Authority separates the two sides, and never through what Consistency holds together. When two answers pull in opposite directions, first suspect a concept that is still two things, and ask what each answer was about. When it is one thing, the user decides: show what each side costs.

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

One row per upstream and downstream pair, each context under its bare name without `(external)`: the relationship as a standard context-mapping pattern (Customer-Supplier, Conformist, Anticorruption Layer, Open Host Service, Published Language, Shared Kernel, Partnership), and what the downstream relies on. Where the user said how soon the downstream must follow, or what may happen in between, the answer is written here: `tactical-design` reads it and does not ask again.

| Upstream | Downstream | Relationship | The downstream relies on |
|---|---|---|---|
| Lending | Fines | Customer-Supplier | Knowing when a book comes back late |

</context-map-template>

<context-template>

# <Context>

## Responsibility

One or two sentences: what this context decides, and between which events its part of the business starts and ends.

## Ubiquitous Language

One row per concept of this context, and per value that a rule reads. A rule that the user stated about a concept is written in its Meaning, so that `tactical-design` reads it and does not ask again. The English term is the name used in every design file and in code. Keep the user's own wording beside it.

| Term | The user's wording | Meaning |
|---|---|---|
| Loan | 借阅 | One member holding one book until its return |

## Events

The events that belong to this context, in the order of time. Names only: their conditions and rules stay in the requirement and in the code. Every event of the story belongs to exactly one context, and `tactical-design` uses these names for its Domain Events.

- Book Borrowed
- Book Returned
- Book Lost

## Open Questions

One line per question that waits for the user. The step that needs the answer asks it. Mark a question `(left open by the user)` once the user has answered that it is undecided: nothing is designed on it until the user decides.

</context-template>
