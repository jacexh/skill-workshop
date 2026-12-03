---
name: consult
description: Use when a product, a feature, or a business change is to be modeled with Domain-Driven Design, or when a request changes a product that has `docs/ddd-expert/`. It is the entry to DDD Expert and finds the step to begin at.
---

This skill is the entry to DDD Expert. It finds the step that a request begins at and hands the request to that step.

```text
walk -> map -> design -> codify -> guard
```

## Process

1. Read the request and what `docs/ddd-expert/` already holds.

2. Choose the earliest step in the table whose "Begin here when" holds. A change to a designed product enters at the earliest file it changes and moves forward from there.

3. Tell the user in one line which step this is and why, then open that step's skill and follow it. The request to model the business is the user's go-ahead for `walk`.

| Step | Writes | Begin here when |
|---|---|---|
| [walk](../walk/SKILL.md) | `roles.md`, `user-journeys/<journey>.md` | How the business runs is not written down yet, or the request needs Roles or journeys that are missing. |
| [map](../map/SKILL.md) | `context-map.md`, `contexts/<context>/context.md` | The journeys cover the request, and a journey step has no context, or a boundary or a term must change. |
| [design](../design/SKILL.md) | `contexts/<context>/design.md`, `contexts/<context>/<aggregate-root>.md` | The context is mapped, and the request needs an Aggregate, a state transition, a Domain Service, or a seam that the design does not hold. |
| [codify](../codify/SKILL.md) | code and tests | The design holds everything the request needs. |
| [guard](../guard/SKILL.md) | findings only | The user asks whether the code still follows the design. |

## Moving between steps

- Each step reads what the earlier steps wrote and writes its own files.
- A step that finds an earlier file lacking what it needs fills the gap where it stands, by the method of the step that owns the file, and goes on. For a journey that is the method of `walk`: ask for the missing fact or walk the missing stretch, record it in the user's words, and turn every conclusion of your own into a question. What the request itself states is recorded as stated.
- A step that must change what an earlier step concluded first tells which kind of change it is. One that only registers what the user has confirmed, such as a new term, the context of a new step, or a name, is named to the user and made. One that puts an earlier decision in doubt, such as a boundary or what a concept means, stops the step: show the user the evidence and ask again with the probes of the step that made the decision.
- What the user leaves undecided is recorded as an open question under the journey step it belongs to. It does not hold a step back, and no file states it as decided.
- `walk` and `guard` as whole steps start only when the user runs them.
- A step that changes its files names every later file and code area that no longer matches, and the step to run for each.
