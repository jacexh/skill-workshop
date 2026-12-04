---
name: guard
description: Check that the code of a Bounded Context still follows its design under `docs/ddd-expert/contexts/`.
disable-model-invocation: true
---

This skill checks one thing: does the code still follow the design? It reports, and changes nothing. Bugs, style, and libraries belong to code review, which is a separate task.

## Process

1. Review in a context that did not write the code. When this conversation wrote it, hand the review to a fresh agent with the scope and the file paths only, and no conclusions.

2. Run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`. A design that fails it goes back to the step that writes the failing file before any code is checked. Then read the `context.md`, the `design.md`, and the Aggregate files of the context in scope, and the code that realizes them.

3. Check each row of the [conformance table](../../references/conformance.md) against the code.

4. Report each finding with the design line it breaks, the code location, the consequence, and the side to change: `codify` when the code left the design, `strategic-design` or `tactical-design` when the design is missing or wrong.

5. Say there are no findings only after every Aggregate Root, command, state move, invariant, inner concept, Domain Service, and seam in scope has been located in the code.
