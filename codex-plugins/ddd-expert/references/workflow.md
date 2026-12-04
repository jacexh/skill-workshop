# Workflow Contract

How `strategic-design` and `tactical-design` ask and confirm. Read this contract once when entering one of them. The step order, where a request begins, and what to do when a step finds an earlier file lacking or wrong are in [consult](../skills/consult/SKILL.md).

## Asking and confirming

- The user's explicit instructions come first. Reuse decisions and confirmations that the conversation or the files already hold.
- Look a fact up in the requirement and the repository before asking for it.
- Ask one question at a time, phrased with the concrete Roles, events, and terms of this business.
- For a business fact, ask openly what happens at a concrete moment, so that the user can answer what you did not think of. For a design choice, name the options, and give a recommended answer, its reason, and the strongest alternative. A user who is no modeller follows a recommendation, so it decides: hold it against what the user and the files have said before you give it, and where it departs from one of those answers, quote the answer and ask which stands.
- Ask a question only when its answer changes what this step decides and neither the user nor the files have answered it. Record the rest as open questions, for the step that needs them.
- Write an answer of the user beside the decision that it carries, in the file that the next step reads.
- Derive what follows from what the user said. Show a conclusion that you drew from an answer as a 🔄 Change of its own, worded as a consequence for the model and not as a fact of the business, so that the user can reject it. The boundaries of contexts and Aggregates are the user's to decide: the wording of a requirement proposes a candidate, and the user's answer to a probe settles it.
- Write the files of a step after the user confirms its whole result, and reconfirm only what changed since.

## Presentation

Make the current question easy to find. Use these markers with bold labels in the user's language, and only the ones the turn needs:

| Marker | Content |
|---|---|
| ❓ **Question** | The one question the user needs to answer. |
| 💡 **Recommendation** | The recommended answer first, then its reason and the strongest alternative. |
| 🔄 **Change** | What changed from the previous view. |
| ⚠️ **Conflict** | The facts or requirements that contradict each other, with their sources. |
