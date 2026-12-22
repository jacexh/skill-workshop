---
name: guard
description: Use after code of a Bounded Context that has a design under `docs/ddd-expert/contexts/` is written or changed, and when the user asks whether the code still follows its design.
---

This skill has an independent reviewer check that the code of a Bounded Context is the code of its design: what only a reader of both can tell. Bugs, style, and libraries belong to code review, and the rules that hold for any design belong to `jimu lint`.

In a go-jimu service, run `make verify` first, and give the user its failures in place of the check: a finding of `jimu lint` is cheaper and surer than the same finding from a reviewer.

Hand the check to the `ddd-expert:auditor` agent ([auditor](../../agents/auditor.md)) with the scope, the diff base, the file paths, the absolute path of the [conformance table](../../references/conformance.md), the decisions that `codify` reported, and whether `make verify` passed, and no conclusions. The scope is the design items and the code that the change touches, unless the user asks for the whole context. Give the user its findings.
