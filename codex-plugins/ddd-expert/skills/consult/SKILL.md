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

1. Read the request, the requirement it names, and `docs/ddd-expert/context-map.md` where there is one. The map leads to the scenarios and the contexts that the request touches; read those, and leave the rest of the design closed.

2. Choose the earliest step in the table whose "Begin here when" holds. A change to a designed product enters at the earliest file it changes and moves forward from there. Where a designed product has no scenarios on its map, only those that the request touches are worked out.

3. Tell the user in one line which step this is and why, then open that step's skill and follow it. How the design steps ask, confirm, and move between steps is in the [workflow contract](../../references/workflow.md).

| Step | Writes | Begin here when |
|---|---|---|
| [strategic-design](../strategic-design/SKILL.md) | `context-map.md`, `scenarios/<scenario>.md`, `contexts/<context>/context.md` | Nothing is designed for the requirement yet, or the request adds a scenario, or changes a boundary, a term, or what one context hands to another. |
| [tactical-design](../tactical-design/SKILL.md) | `contexts/<context>/design.md`, `contexts/<context>/<aggregate-root>.md` | The contexts and what passes between them stand, and the request changes how one context runs its part, or needs an Aggregate, a command, a rule, or a seam that its design does not hold. |
| [codify](../codify/SKILL.md) | code and tests | The design holds everything the request needs. |
| [guard](../guard/SKILL.md) | findings only | `codify` has written the code, or the user asks whether the code still follows the design. |
