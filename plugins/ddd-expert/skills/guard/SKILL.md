---
name: guard
description: Check that the code of a Bounded Context still follows its design under `docs/ddd-expert/contexts/`.
disable-model-invocation: true
---

This skill has an independent reviewer check that the code of a Bounded Context follows its design. Bugs, style, and libraries belong to code review, which is a separate task.

Hand the check to the `ddd-expert:auditor` agent ([auditor](../../agents/auditor.md)) with the scope, the diff base, the file paths, and the decisions that `codify` reported, and no conclusions. The scope is the design items and the code that the change touches, unless the user asks for the whole context. Give the user its findings.
