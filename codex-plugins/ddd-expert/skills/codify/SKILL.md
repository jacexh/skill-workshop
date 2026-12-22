---
name: codify
description: Use whenever code is written or changed inside a Bounded Context that has a design under `docs/ddd-expert/contexts/`, including a bug fix or a small feature whose request does not mention the design.
---

- Implement the code of the Bounded Context in scope so that it follows its design: the `context.md`, the `design.md`, and the Aggregate Root files, to every row of the [conformance table](../../references/conformance.md).
- Write the code in [House Style](../using-house-style/SKILL.md); in a go-jimu service the code is done when `make verify` passes. `jimu lint` is the authority there: what it refuses in the design goes back to the design step that owns it.
- Keep comments brief, and keep business logic out of them.
- Decide what the design does not hold yourself, by the principles of DDD, and name each decision in your report. Where the code needs a core concept that the model lacks, such as a Bounded Context or an Aggregate Root, finish the rest and ask the user; the answer goes into the design through the design step that owns it, and the code follows it.
- Once the code is written, check it against its design with [guard](../guard/SKILL.md), and report its findings with yours.
