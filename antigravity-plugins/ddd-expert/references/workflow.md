# Workflow Contract

How `strategic-design` and `tactical-design` ask, confirm, and move between steps. Read this contract once when entering one of them. The step order and where a request begins are in [consult](../skills/consult/SKILL.md).

## Asking and confirming

- The user's explicit instructions come first. Reuse decisions and confirmations that the conversation or the files already hold.
- Settle from the requirement and the repository the facts that they state before the first question, and say so. A model that the requirement already sketches, such as its modules, is a hypothesis: the probes test it, and the advisor is sent the requirement without it, so that its view stays its own.
- Ask one question at a time, phrased with the concrete Roles, events, and terms of this business.
- Show one sequence diagram at a time: a turn holds one that is not settled yet, and the next is drawn once the user has confirmed it. Its answers carry over, and a user who is shown several at once, or one only to approve, never learns what you assumed. Ask each question at the moment of the diagram where it arises, and redraw the diagram with the answer. Ask last what it still has wrong or lacks, and name what you inferred in it and did not ask about.
- The user confirms each diagram, each Bounded Context, and each Aggregate Root on its own, before the next decision rests on it. The whole at the end of a step shows how they fit together, and nothing in it is new to the user.
- For a business fact, ask openly what happens at a concrete moment, so that the user can answer what you did not think of, and give the practices of the field with a recommended one, so that a user who does not know can choose. An answer that leaves the asked moment open is not yet the fact: ask again at that moment. For a design choice, name the options, and give a recommended answer, its reason, and the strongest alternative. A user who is no modeller follows a recommendation, so it decides: walk it through every scenario that it touches before you give it. Hold each recommendation, and each departure of the advisor, against what the user and the files have said, and where one departs from an answer, quote that answer and ask which stands.
- Ask a question only when its answer changes what this step decides and neither the user nor the files have answered it. Record the rest as open questions.
- Write an answer of the user beside the decision that it carries, in the file that the next step reads. Mark a recommendation that the user followed as followed, apart from a fact that the user gave. The design keeps no list of requirements or rules of its own; the requirement and the code hold them.
- Keep each fact in one file. A later step that writes a fact into its own file moves it there, and the earlier file keeps a link in its place.
- Derive what follows from what the user said. Show a conclusion that you drew from an answer as a 🔄 Change of its own, worded as a consequence for the model and not as a fact of the business, so that the user can reject it.
- A file holds only what the user has confirmed: write it once they confirm, and not before. Reconfirm only what changed since, also where the checker calls for the change.

## Moving between steps

- Each step reads what the earlier steps wrote and writes its own files. What the files record is settled.
- A question that waits for the user is recorded under Open Questions in the `context.md` of the context that it concerns, and the step that needs its answer asks it. An answered question leaves the list. One that the user leaves undecided is marked `(left open by the user)`: it holds no step back, nothing is designed on it, no file states it as decided, and what waits for it says so.
- A step that must change what an earlier step concluded first tells which kind of change it is. One that only registers what the user has confirmed, such as a new term or a name, is named to the user and made. One that puts an earlier decision in doubt, such as a scenario, a boundary, an Aggregate, or what a concept means, stops the step: show the user the evidence and ask again with the probes of the step that made the decision. Once the user confirms a change, bring every file that still states the old decision, earlier or later, in line with the new one, and name each code area that no longer matches.

## Presentation

The user judges a design by watching the business run through it, so talk over sequence diagrams.

While a process is being settled, the messages say in the user's words what someone does or learns, and what you inferred is marked where it happens. Once it stands, the same scenarios are drawn through the design, with the contexts in the place of the product and later the Aggregates in the place of their context, and a diagram names what the design names:

- **Participants**: the contexts, or the Aggregates and Domain Services of one context, among the Roles as `actor`, the external systems, and `Schedule`. The name comes first, and what it is may follow after `<br/>`. The parts of one Bounded Context stand in one group, from `box rgba(128,128,128,0.15) <Context>` to `end`: the grey shows on a light and on a dark page.
- **A solid arrow** is an event and the command that it leads to, `<Domain Event> → <Command>`, which is the Policy between them; the command alone where a Role gives it, or where a Domain Service or a Port answers at once; the event alone where another context takes it up. Its meaning for the business may follow after `<br/>`.
- **A dashed arrow** is what someone sees or reads, from where it stands to who reads it.

A message that has no name shows what the design still lacks. Draw a scenario from its start to its end, and an exception that ends it differently in a diagram of its own. The rules of a single part are not in a diagram: tell beside it those that would change the model if the user disagreed.

The diagrams are Markdown in a temporary file outside the project, which holds the one being settled on top, the confirmed ones below it, and no other. From the first one on, keep [the preview server](../scripts/preview.mjs) running on it in the background with `node <plugin directory>/scripts/preview.mjs <file>`, and give the user the address that it prints. Each answer changes the file, and the user reloads the page; the conversation tells the moment that the question is about, so that it can be answered without the page. Once the confirmed diagrams are in the design files, stop the server.

Make the current question easy to find. Use these markers with bold labels in the user's language. A question always comes with its recommendation; use the other markers only when the turn needs them:

| Marker | Content |
|---|---|
| ❓ **Question** | The one question the user needs to answer. |
| 💡 **Recommendation** | The recommended answer first, then its reason and the strongest alternative. |
| 🔄 **Change** | What changed from the previous view. |
| ⚠️ **Conflict** | The facts or requirements that contradict each other, with their sources. |
