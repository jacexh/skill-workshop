# ADR 0025: How ddd-expert Skills Are Written

- Status: Accepted
- Date: 2026-12-04, moved here from `docs/skill-writing.md` on 2026-12-07.

## Decision

The owner's requirements for writing or revising a skill of the ddd-expert plugin.

### Write to the goal

- State the skill's positioning in one sentence: what it is for. How it works and what it leaves out belong elsewhere.
- Open with two or three sentences: the goal and why. Output requirements live in the template, with a small example.
- Keep what moves the agent toward the goal. Name an established method rather than explain it.
- State the principle and stop.
- Draft the lightest version first.

### Generalize, never fit an example

- Guide with general concepts. An example that the owner gives stays an example: never a checklist, a metric, or a template.
- Collect before abstracting; the owner decides when there is enough.

### Talk with the user

- An interview step asks one question at a time.

### Evaluate by the result

- Design has no standard answer. Judge a run by its result: sound on its own terms, explains its input, consistent with what the user said and with itself, and something the next step can follow. A match with the owner's preferred design, and the minutiae of the process, are not the measure.
- Answer one run's miss with a principle that the skill lacks, or leave it. A rule written for one run is overfitting.
- Rerun after a rewrite that cuts text: a sentence that carries the core method can read like a stray rule.
