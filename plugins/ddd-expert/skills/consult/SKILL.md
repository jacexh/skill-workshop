---
name: consult
description: Use when a written requirement is to be modeled with Domain-Driven Design, or when a request changes a product that has `docs/ddd-expert/`. It is the entry to DDD Expert and finds the step to begin at.
---

This skill is the entry to DDD Expert. It finds the step that a request begins at and hands the request to that step.

```text
written requirement -> strategic-design -> tactical-design -> codify -> guard
```

DDD Expert starts from a written requirement: a spec, user stories, an issue, or the request itself when it states what the business wants. Gathering requirements is outside this plugin. When the request is only an idea, say so and ask for the requirement.

## Process

1. Read the request, the requirement it names, and what `docs/ddd-expert/` already holds.

2. Choose the earliest step in the table whose "Begin here when" holds. A change to a designed product enters at the earliest file it changes and moves forward from there.

3. Tell the user in one line which step this is and why, then open that step's skill and follow it.

| Step | Writes | Begin here when |
|---|---|---|
| [strategic-design](../strategic-design/SKILL.md) | `context-map.md`, `contexts/<context>/context.md` | The requirement is not modelled yet, or it changes a boundary, a term, or the events of a context. |
| [tactical-design](../tactical-design/SKILL.md) | `contexts/<context>/design.md`, `contexts/<context>/<aggregate-root>.md` | The contexts are decided, and the request needs an Aggregate, a command, a rule, or a seam that the design does not hold. |
| [codify](../codify/SKILL.md) | code and tests | The design holds everything the request needs. |
| [guard](../guard/SKILL.md) | findings only | The user asks whether the code still follows the design. |

## Moving between steps

- Each step reads what the earlier steps wrote and writes its own files.
- A step that lacks a business fact asks for it, and records the answer beside what it decides: in the command row, the invariant, or the trade-off that depends on it. The design keeps no list of requirements or rules of its own; the requirement and the code hold them.
- A step that must change what an earlier step concluded first tells which kind of change it is. One that only registers what the user has confirmed, such as a new term or a name, is named to the user and made. One that puts an earlier decision in doubt, such as a boundary, an Aggregate, or what a concept means, stops the step: show the user the evidence and ask again with the probes of the step that made the decision.
- A question that waits for the user is recorded under Open Questions in `context.md`, and the step that needs its answer asks it. One that the user leaves undecided is marked so: it holds no step back, nothing is designed on it, and no file states it as decided.
- `guard` starts only when the user runs it.
- A step that changes its files names every later file and code area that no longer matches, and the step to run for each.
