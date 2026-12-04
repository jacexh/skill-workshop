---
name: codify
description: Use whenever code is written or changed inside a Bounded Context that has a design under `docs/ddd-expert/contexts/`, including a bug fix or a small feature whose request does not mention the design.
---

This skill turns the design of one Bounded Context into working code, and keeps later changes inside it. The design files are read-only: the code follows them, and a gap in them goes back to the step that writes the file, `strategic-design` or `tactical-design`. Code drifts from a design one small change at a time, so the design is read before every change.

## Process

1. Run the design checker, `node <this skill's directory>/../../scripts/check-design.mjs docs/ddd-expert`; a design that fails it goes back to the step that writes the failing file. Read the `context.md`, the `design.md`, and the Aggregate files of the context in scope, the [conformance table](../../references/conformance.md), and the code and tests that already realize the design.

2. Write the Domain, then the Application around it, so that every row of the conformance table holds.

3. Use [House Style](../using-house-style/SKILL.md) for everything the design does not fix: libraries, layering, naming, persistence.

4. When the code needs a business concept, command, Domain Service, or seam that the design does not hold, leave that part unwritten, finish the rest, and report it as a gap for the step that owns it.

5. Write the tests that the conformance table asks for, and run the project's tests.

6. Report what was built, the test results, each gap, and each decision of your own that the design leaves open and House Style does not settle.
