# Workflow Contract

How `strategic-design` and `tactical-design` ask, confirm, and move between steps. Read this contract once when entering one of them. The step order and where a request begins are in [consult](../skills/consult/SKILL.md).

## Asking and confirming

- The user's explicit instructions come first. Reuse decisions and confirmations that the conversation or the files already hold.
- Settle from the requirement and the repository the facts that they state before the first question, and say so. A model that the requirement already sketches, such as its modules, is a hypothesis: the probes test it, and the advisor is sent the requirement without it, so that its view stays its own.
- Ask one question at a time, phrased with the concrete Roles, events, and terms of this business.
- For a business fact, ask openly what happens at a concrete moment, so that the user can answer what you did not think of, and give the practices of the field with a recommended one, so that a user who does not know can choose. An answer that leaves the asked moment open is not yet the fact: ask again at that moment. For a design choice, name the options, and give a recommended answer, its reason, and the strongest alternative. A user who is no modeller follows a recommendation, so it decides. Hold each recommendation, and each departure of the advisor, against what the user and the files have said, and where one departs from an answer, quote that answer and ask which stands.
- Ask a question only when its answer changes what this step decides and neither the user nor the files have answered it. Record the rest as open questions.
- Write an answer of the user beside the decision that it carries, in the file that the next step reads. Mark a recommendation that the user followed as followed, apart from a fact that the user gave. The design keeps no list of requirements or rules of its own; the requirement and the code hold them.
- Keep each fact in one file. A later step that writes a fact into its own file moves it there, and the earlier file keeps a link in its place.
- Derive what follows from what the user said. Show a conclusion that you drew from an answer as a 🔄 Change of its own, worded as a consequence for the model and not as a fact of the business, so that the user can reject it.
- Write a file once the user confirms what it holds, and reconfirm only what changed since.

## Moving between steps

- Each step reads what the earlier steps wrote and writes its own files. What the files record is settled.
- A question that waits for the user is recorded under Open Questions in the `context.md` of the context that it concerns, and the step that needs its answer asks it. An answered question leaves the list. One that the user leaves undecided is marked `(left open by the user)`: it holds no step back, nothing is designed on it, no file states it as decided, and what waits for it says so.
- A step that must change what an earlier step concluded first tells which kind of change it is. One that only registers what the user has confirmed, such as a new term or a name, is named to the user and made. One that puts an earlier decision in doubt, such as a boundary, an Aggregate, or what a concept means, stops the step: show the user the evidence and ask again with the probes of the step that made the decision. Once the user confirms a change, bring every file that still states the old decision, earlier or later, in line with the new one, and name each code area that no longer matches.

## Presentation

Make the current question easy to find. Use these markers with bold labels in the user's language. A question always comes with its recommendation; use the other markers only when the turn needs them:

| Marker | Content |
|---|---|
| ❓ **Question** | The one question the user needs to answer. |
| 💡 **Recommendation** | The recommended answer first, then its reason and the strongest alternative. |
| 🔄 **Change** | What changed from the previous view. |
| ⚠️ **Conflict** | The facts or requirements that contradict each other, with their sources. |
