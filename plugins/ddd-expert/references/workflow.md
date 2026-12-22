# Workflow Contract

How `strategic-design` and `tactical-design` ask, confirm, and move between steps. Read this contract once when entering one of them. The step order and where a request begins are in [consult](../skills/consult/SKILL.md).

## Who decides

The process and the model are yours to propose whole, to defend with a reason, and to change when a case speaks against them. The user holds the facts of the business, and confirms or rejects what each step presents: how the business runs, how it is divided, and what carries it.

Settle each challenge of the advisor by the scenario that it names: change the proposal where the scenario goes better without what you proposed, and ask the user only where a fact of the business decides.

## Asking and confirming

- The user's explicit instructions come first. Reuse decisions and confirmations that the conversation or the files already hold.
- Settle from the requirement and the repository the facts that they state before the first question, and say so. What the requirement gives as a solution is a hypothesis for the scenarios and the probes to test. A model that it sketches, such as its modules, is left out of what the advisor is first sent, so that its view stays its own.
- Ask one question at a time, phrased with the concrete Roles, events, and terms of this business.
- Ask openly what happens at a concrete moment, so that the user can answer what you did not think of, and give the practices of the field with a recommended one, so that a user who does not know can choose. An answer that leaves the asked moment open is not yet the fact: ask again at that moment.
- Derive an answer from the scenarios before asking for it. Ask only for a fact that they leave open, at a moment that the business can reach, and whose answer changes what this step decides. Record the rest as open questions.
- Ask first the question whose answer would remove or change the most of the work.
- Write an answer of the user beside the decision that it carries, in the file that the next step reads. Mark a recommendation that the user followed as followed, apart from a fact that the user gave.
- Write each fact once, and let every other file use its name. What two contexts must agree on stands in the scenario, what one context relies on and what its terms mean in its `context.md`, and how it runs its part in its `design.md` and Aggregate files. A limit, a period, or a list of conditions belongs to the term that it defines: once `context.md` says what a long overdue loan is, a command, a Policy, or a trade-off says "long overdue". Where a rule has no term yet, add one.
- Derive what follows from what the user said. Show a conclusion that you drew from an answer as a 🔄 Change of its own, worded as a consequence for the model and not as a fact of the business, so that the user can reject it.
- A file holds only what the user has confirmed: write it once the user confirms, and not before. What it holds is settled; a later change to it, also one that the checker calls for, is confirmed first when it changes what the user confirmed.

## Moving between steps

- `strategic-design` settles the whole product, `tactical-design` one context at a time. Each step reads what the earlier ones wrote about its part, and writes its own files. What the user confirmed in them is settled. A step that is done goes on to the next one in the order of `consult`.
- The steps are joined by what they hand over. Every outcome of a leg is left by a command of its context, and everything that a context waits for has a Policy or a Port that takes it in. What finds no place in the next step shows a fault in one of the two.
- A question that waits for the user is recorded under Open Questions in the `context.md` of the context that it concerns, and the step that needs its answer asks it. An answered question leaves the list. One that the user leaves undecided is marked `(left open by the user)`: it holds no step back, nothing is designed on it, no file states it as decided, and what waits for it says so.
- A step that must change what an earlier step concluded first tells which kind of change it is. One that only registers what the user has confirmed, such as a new term or a name, is named to the user and made. One that puts an earlier decision in doubt, such as a scenario, an outcome that another context waits for, a boundary, an Aggregate, or what a concept means, stops the step: show the user the evidence and ask again with the probes of the step that made the decision. Once the user confirms a change, bring every file that still states the old decision, earlier or later, in line with the new one, and name each code area that no longer matches.

## Presentation

The files are written for the agents that follow them; the user judges what you show. When a step presents its result, give one page that reads on its own: how the business is divided and runs, what each part decides, and where it leaves the requirement. Put first what would change the model if the user disagreed, and leave the details to the files.

Make the current question easy to find. Use these markers with bold labels in the user's language. A question always comes with its recommendation; use the other markers only when the turn needs them:

| Marker | Content |
|---|---|
| ❓ **Question** | The one question the user needs to answer. |
| 💡 **Recommendation** | The recommended answer first, then its reason and the strongest alternative. |
| 🔄 **Change** | What changed from the previous view. |
| ⚠️ **Conflict** | The facts or requirements that contradict each other, with their sources. |
