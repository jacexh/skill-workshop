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
| [walk](../walk/SKILL.md) | `user-journeys/<role>.md` | How the business runs is not written down yet, or the request needs Roles or journeys that are missing. |
| [map](../map/SKILL.md) | `context-map.md`, and the strategic sections of `contexts/<context>.md` | The journeys cover the request, and a journey step has no context, or a boundary or a term must change. |
| [design](../design/SKILL.md) | `contexts/<context>/<aggregate-root>.md`, and the tactical sections of `contexts/<context>.md` | The context is mapped, and the request needs an Aggregate, a state transition, a Domain Service, or a seam that the design does not hold. |
| [codify](../codify/SKILL.md) | code and tests | The design holds everything the request needs. |
| [guard](../guard/SKILL.md) | findings only | The user asks whether the code still follows the design. |

## Moving between steps

- Each step reads what the earlier steps wrote and writes only its own files.
- A step that finds an earlier file missing or wrong sends the correction back to the step that owns it. Inside a step, `walk` and `guard` start only when the user runs them, so name what is missing and ask the user to run them.
- When the request itself states the new or changed journey step, `map` or `design` records it in the journey in the user's words and continues; the user has said it, so no interview is needed. What the request leaves open about that step is asked, or recorded as an open question.
- A step that changes its files names every later file and code area that no longer matches, and the step to run for each.
