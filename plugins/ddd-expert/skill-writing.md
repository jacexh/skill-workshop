# Skill Writing

The owner's requirements for writing or revising a skill of this plugin. Load `skill-creator:skill-creator` and `mattpocock-skills:writing-for-agents` first; this file adds to them.

## Write to the goal

- State the skill's positioning in one sentence: what it is for. How it works and what it leaves out belong elsewhere.
- Open with two or three sentences: the goal and why. Steps are actions, each ending in a completion criterion. Probes, tables, and templates are consulted on demand; output requirements live in the template, with a small example.
- Keep what moves the agent toward the goal. Name an established method rather than explain it, and leave out the textbook knowledge the model already has. A capability the skill needs gets the text the goal requires, and no more.
- Keep each meaning in one place.
- State the principle and stop; leave to the agent what it can infer from a named convention or a library's docs.
- Draft the lightest version first.

## Generalize, never fit an example

- Guide with general concepts. An example that the owner gives stays an example: never a checklist, a metric, or a template.
- Collect before abstracting; the owner decides when there is enough.

## Talk with the user

- An interview step asks one question at a time.

## Evaluate by the result

- Design has no standard answer. Judge a run by its result: sound on its own terms, explains its input, consistent with what the user said and with itself, and something the next step can follow. A match with the owner's preferred design, and the minutiae of the process, are not the measure.
- Answer one run's miss with a principle that the skill lacks, or leave it. A rule written for one run is overfitting.
- Rerun after a rewrite that cuts text: a sentence that carries the core method can read like a stray rule.
