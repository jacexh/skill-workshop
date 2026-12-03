# Workflow Contract

How `walk`, `map`, and `design` ask and confirm. Read this contract once when entering one of them. The step order, where a request begins, and what to do when a step finds an earlier file lacking or wrong are in [consult](../skills/consult/SKILL.md).

## Asking and confirming

- The user's explicit instructions come first. Reuse decisions and confirmations that the conversation or the files already hold.
- Look a fact up in the repository and the journeys before asking for it.
- Ask one question at a time, phrased with the concrete Roles, steps, and terms of this business. One question may cover one stretch of a journey and name the cases you expect.
- For a business fact, say what is missing. For a design choice, give a recommended answer, its reason, and the strongest alternative.
- Ask a question only when its answer changes what this step decides and the user has not already decided or deferred it. Record the rest as open questions.
- Derive what follows from what the user said. Show a conclusion that you drew from an answer as a 🔄 Change of its own, worded as a consequence for the model and not as a fact of the business, so that the user can reject it. The boundaries of contexts and Aggregates are the user's to decide: a journey's wording proposes a candidate, and the user's answer to a probe settles it.
- `map` and `design` write their files after the user confirms the whole result of the step, and reconfirm only what changed since. `walk` writes each journey as soon as it is walked, because the interview spans sessions.

## Presentation

Make the current question easy to find. Use these markers with bold labels in the user's language, and only the ones the turn needs:

| Marker | Content |
|---|---|
| ❓ **Question** | The one question the user needs to answer. |
| 💡 **Recommendation** | The recommended answer first, then its reason and the strongest alternative. |
| 🔄 **Change** | What changed from the previous view. |
| ⚠️ **Conflict** | The facts or requirements that contradict each other, with their sources. |
