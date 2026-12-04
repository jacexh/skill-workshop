---
name: guard
description: Check that the code of a Bounded Context still follows its design under `docs/ddd-expert/contexts/`.
disable-model-invocation: true
---

This skill checks one thing, in both directions: does the code follow the design, and does the design live in the code? It reports, and changes nothing. Bugs, style, and libraries belong to code review, which is a separate task.

## Process

1. Review in a context that did not write the code. When this conversation wrote it, hand the review to a fresh agent with the scope, the diff base, the file paths, and the decisions that `codify` reported, and no conclusions.

2. Read the `context.md`, the `design.md`, and the Aggregate Root files of the context in scope, and the [conformance table](../../references/conformance.md). The scope is the design items and the code that the change touches, unless the user asks for the whole context.

3. Design to code: locate each design item in scope in the code, reading only the code that answers it, and check it against its row of the conformance table. Done when every item is located or reported as missing.

4. Code to design: trace the code in scope back to the design, or to a decision that `codify` reported. Done when all of it is traced or reported.

5. Report each finding with the design line it breaks, the code location, the consequence, and the side to change: `codify` when the code left the design, `strategic-design` or `tactical-design` when the design is missing or wrong.
