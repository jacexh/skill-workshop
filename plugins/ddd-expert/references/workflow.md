# Workflow Contract

How `walk`, `map`, and `design` ask and confirm. Read this contract once when entering one of them. The step order, and where a request begins, are in [consult](../skills/consult/SKILL.md).

## Asking and confirming

- The user's explicit instructions come first. Reuse decisions and confirmations that the conversation or the files already hold.
- Look a fact up in the repository before asking for it.
- Ask one question at a time, phrased with the concrete Roles, steps, and terms of this business.
- For a business fact, say what is missing. For a design choice, give a recommended answer, its reason, and the strongest alternative.
- Derive what follows from what the user said; ask only what the user must decide.
- `map` and `design` write their files after the user confirms the whole result of the step, and reconfirm only what changed since. `walk` writes each Role's journey as soon as it is walked, because the interview spans sessions.

## Presentation

Make the current question easy to find. Use these markers with bold labels in the user's language, and only the ones the turn needs:

| Marker | Content |
|---|---|
| ❓ **Question** | The one question the user needs to answer. |
| 💡 **Recommendation** | The recommended answer first, then its reason and the strongest alternative. |
| 🔄 **Change** | What changed from the previous view. |
| ⚠️ **Conflict** | The facts or requirements that contradict each other, with their sources. |
