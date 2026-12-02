---
name: event-storming
description: Use when a backend story, business scenario, specification, or existing domain model needs strategic discovery, review, challenge, or recording of Bounded Contexts, Aggregate Roots, and the Context Map.
---

# Event Storming

Discover the smallest strategic model that explains the business. The user owns domain decisions; the facilitator supplies repository evidence, counterexamples, and a recommended answer for each design fork. The facilitator names candidate contexts and aggregates from the timeline and stresses each with a probe; the user supplies missing business facts and falsifies or accepts the candidates.

Read the [workflow contract](../../references/workflow.md) for scope, existing authorization, and instruction conflicts.

```text
business purpose
-> causal discussion
-> probed Bounded Contexts, Aggregate Roots, and Policies
-> integrated confirmation
-> current strategic artifacts
```

## Start with the user

Infer the requested outcome when it is explicit. Otherwise ask what the user wants to understand or decide before evaluating the model.

Choose the shortest useful entry:

- **discovery** builds a model from a story or scenario;
- **thesis review** tests an existing proposed model at its weakest assumption;
- **model challenge** revisits a strategic conclusion contradicted by later concrete evidence.
- **recording** writes a complete already-confirmed strategic model using the artifact steps below.

An explanation request remains an explanation request. A local change inside an accepted model does not require repository-wide discovery.

For **recording**, use the accepted integrated proposal and proceed directly to
the artifact steps below. Read affected current artifacts to preserve unrelated
meaning. Ask only if missing or contradictory business meaning prevents an
accurate write; formatting differences are resolved through the templates.

## Conversation contract

Use the shared [design interview presentation](../../references/workflow.md#design-interview-presentation) for questions, recommendations, changes, and conflicts.

- Inspect relevant Specs, PRDs, ADRs, glossary entries, current DDD artifacts, code, and tests first. If a fact is available there, look it up instead of asking the user. For changes to existing behavior, compare the accepted model, observed implementation, and requested outcome; focus discussion on affected differences and conflicts.
- Ask one material unresolved question at a time. A question is material when its answer can change a Bounded Context, Aggregate Root, Business Rule, Policy, or semantic dependency, or blocks the current step's conclusion; otherwise state the assumption on the board and continue; the [assumption sweep](#assumption-sweep) revisits it before the integrated proposal. Factual questions and design decisions alike are asked one per turn. Wait for the answer before settling conclusions that depend on it.
- For a business fact, explain what evidence is missing. For a design choice, give a recommended answer, its reason, and the strongest credible alternative.
- Treat disagreement and examples as evidence. Revise the model when they defeat the current explanation.
- Move to the integrated proposal when the scoped goals, key success and failure scenarios, business rules, and affected strategic boundaries are supported by evidence, and remaining uncertainty does not block the proposal.

Keep unresolved material uncertainty visible. Never manufacture business authority from existing code or DDD terminology.

## Conversational board

During discovery, maintain the lightest useful EventStorming board in the conversation: the current Workshop Event timeline with its pivotal events and Role swimlanes, causing Commands, constraints and Hotspots, candidate Policies, probe results, and candidate Aggregate and Bounded Context clusters. Show the working scenario or timeline as it develops so the user can correct missing or misunderstood meaning before the integrated proposal. When an answer changes it, show the affected part. Re-render the whole board with the integrated proposal and whenever the earlier board is no longer in context.

Use a compact text timeline, table, or arrow chain only when it makes a causal gap or boundary decision materially easier to inspect. These working views and alternatives remain in the conversation; never write them to the repository or treat their notation as separate approval. Before showing the first board or probe turn of a discovery, thesis review, or model challenge, read the [worked example](../../references/event-storming-example.md) for the shape of a board, a probe turn, and an integrated proposal.

## The ten EventStorming steps

Use all ten steps in causal order during discovery. Advance through explicit interviews where material knowledge is missing, reusing established evidence where it already answers a step. Steps may span or share turns; advance when the step's conclusions have evidence and its blocking questions are answered. Revisit affected earlier conclusions when later answers change them. A thesis review may acknowledge evidence already established and resume at the first step capable of changing the thesis.

1. **Scope**: establish the business outcome, affected parties and authorities, time horizon, included success scenarios, and exclusions.
2. **Workshop Events**: identify material past-tense business occurrences without assuming they become production events.
3. **Timeline**: arrange the occurrences into replayable business-time sequences. Mark the pivotal events where the business changes phase, responsibility, or authority, and group the occurrences into Role swimlanes; the resulting segments and lanes are the first boundary candidates.
4. **Commands**: identify the business intent that causes each material change.
5. **Roles and external authorities**: identify who may decide or initiate the intent in business terms; record each accepted permission as a Business Rule that names the Role.
6. **Constraints and required next intents**: expose authoritative facts, rules, and any occurrence that requires or enables another business action; clarify whether the occurrence stands as a successful business fact independently of that action. A required next intent follows without a new human decision; an action the occurrence only enables stays a Command that a Role chooses. Stress each required next intent with the [policy probes](#policy-probes) and keep the resulting Policy candidates on the board; step 10 assigns each one to its deciding context.
7. **Problems and ambiguity**: make contradictions, assumptions, missing facts, and material Hotspots explicit.
8. **Aggregates and core business objects**: derive candidate Aggregate Roots from the Commands with the [aggregate probes](#aggregate-probes), and show each candidate's lifecycle on the board as its business states and the Commands that move it. Start each candidate as its own small Root that references other Roots by identity, and widen a boundary only for a true invariant. Compare the no-split candidate with the strongest split, merge, or deletion under the same probe answers before recommending one.
9. **Bounded Contexts**: separate language, authority, policy, lifecycle, and model purpose where they diverge. Start from the timeline segments and swimlanes, stress each candidate with the [boundary probes](#boundary-probes), and keep a context only when at least one probe separates it from its neighbours.
10. **Context collaboration**: identify semantic dependencies, named published contracts, translation, and downstream reliance. Use a published synchronous command/query when the caller needs an immediate authoritative answer, a producer-owned Published Fact Contract when another context relies on what occurred, and a receiver-owned Asynchronous Intent Contract when one context asks another authority to act later. Record each downstream reaction as a Policy of the downstream context: the consumer of a Published Fact Contract, or the sender that decides to use an Asynchronous Intent Contract. Record each dependency once as `Upstream -> Downstream` in the [Context Map shape](../../templates/artifact-layout.md#context-map-writing); the upstream owns the named meaning, and the accepted map remains acyclic. When two contexts depend on each other, break the cycle by naming one authority for the shared meaning, replacing the reverse call with a Published Fact Contract, or splitting the shared concern into its own context.

Workshop Events stay in the conversation as analytical evidence. A proposed production Domain Event remains a candidate until the Actual Domain Event rules select it; Tactical Design owns the object-level recording of any selected event. A Policy names its same-context trigger as the business occurrence; an accepted Policy is the reason Tactical Design selects the Domain Event that realizes it.

Derive strategic boundaries from business language, authority, policy, lifecycle, and model purpose. Admit a concern only when it changes a business right, obligation, value, authority, decision, outcome, or required next action. Treat implementation observations as evidence about that business meaning; later design owns the realization.

Derive Business Rules precise enough for a concrete scenario to contradict and for Tactical Design to derive essential business pressures. When drafting or revising them, apply the [business rule writing guidance](../../templates/artifact-layout.md#business-rule-writing), and to Policies the [policy writing guidance](../../templates/artifact-layout.md#policy-writing). Give each Business Rule the Aggregate Root that decides or protects it, under [Model writing](../../templates/artifact-layout.md#model-writing). A statement that no Root decides is another kind of statement, or it shows a missing Root; resolve which before the integrated proposal.

## Probes

A probe is a question whose every answer maps to a modeling action. Ask it in the user's business language with a concrete scenario from the timeline. Record each result on the board: the action as a 🔄 Change, or an unanswerable probe as a Hotspot.

### Boundary probes

| Probe | Ask | Answer -> action |
|---|---|---|
| Same word | Does `<term>` mean the same thing to `<Role A>` and `<Role B>`? | Different: separate models; split the context and name the translation. Same: one model. |
| Veto | Who may refuse or reverse `<command>`? | Independent authorities: separate contexts, the refusing authority upstream. One authority: one context. |
| Lifecycle end | After `<pivotal event>`, who still cares about `<object>` and for what? | A different party with a new purpose: the object crosses a boundary and the downstream consumes a Published Fact Contract. The same party: same context. |
| Model purpose | What question does each party need `<object>` to answer? | Different questions: different contexts. The same question: one context. |

### Aggregate probes

| Probe | Ask | Answer -> action |
|---|---|---|
| Decision | When `<command>` is accepted or rejected, which Business Rule decides, and which state does it read and change? | The concept with its own identity and lifecycle that owns that state handles the command as a candidate Root; state of another Root that the decision only reads stays an identity reference. |
| True invariant | `<rule>` spans `<A>` and `<B>`; must it hold every time either changes, or may the business notice and correct a violation afterwards? | Every time: one consistency boundary. Afterwards: separate Roots; step 6 decides whether the correction is a Policy or a Command a Role chooses. |
| Lifecycle dependency | `<B>` is created within `<A>` or ends when `<A>` ends; which true invariant needs them in one boundary? | A named true invariant: one boundary. None: `<B>` references `<A>` by identity, and a Policy ends `<B>` after `<A>` ends. |
| Contention | A true invariant widens `<Root>` over `<state>`; how often do independent Roles change that state at once, and how far does it grow? | Rarely and bounded: keep the boundary. Often or unbounded: ask whether the business accepts correcting the invariant afterwards; if so, apply the True invariant probe's Afterwards action. |

### Policy probes

| Probe | Ask | Answer -> action |
|---|---|---|
| Reaction | After `<fact>`, which intent must follow, and which authority performs it? | A named intent: a Policy candidate on the board. None: no Policy. |
| Together or later | Must `<fact>` and `<intent>` succeed together? | Together: return to the aggregate probes for one consistency boundary. Later: a Policy. |
| Memory | To react, must `<authority>` remember earlier progress? | Yes: a Process; make it an Aggregate Root candidate. No: a Policy. |
| Failed reaction | If `<intent>` cannot complete, does `<fact>` still stand, and what follows? | Stands: the Policy's If sentence names the outcome. Does not stand: return to Together or later. |

## Current strategic artifacts

Persist only accepted current knowledge:

- `docs/ddd-expert/context-map.md` owns the Bounded Context inventory and semantic dependencies.
- `docs/ddd-expert/context/<context-slug>/model.md` owns one context's purpose, essential language, Aggregate Roots, the Business Rules of each Root, Policies, Read Needs, and Delivery Constraints.

`model.md` remains strategic. Tactical Design records object definition, Facts, Lifecycle State, behavior, Domain-owned Ports where present, and actual Domain Events in `domain-objects.md`; conversational working state remains transient.

## Assumption sweep

Before the integrated proposal, revisit every assumption stated on the board, plus each of these delivery dimensions that the scoped scenarios touch:

- the information a Role needs before issuing a Command;
- the acceptance scenarios that would show the scope is done;
- volume, latency, availability, audit, retention, or compliance expectations;
- existing data, published APIs, or clients that must keep working.

An answer that changes a business right, obligation, value, authority, decision, outcome, or required next action becomes a Business Rule or reopens the affected step. Every other answer is a Read Need or a **delivery constraint**. One that holds for as long as the model holds enters the integrated proposal and `model.md`, under [Model writing](../../templates/artifact-layout.md#model-writing). One that only this change has, such as an acceptance scenario, goes in the project's spec or issue when one exists, otherwise in the conversation as Architecture Design and Codify input. The sweep is complete when every board assumption and touched delivery dimension has become a Business Rule, a Read Need, a delivery constraint, or a non-blocking Hotspot handed on as an [open decision](../../references/workflow.md#progressive-refinement).

## Confirmation and writing

The integrated proposal is ready when the assumption sweep is complete; every Bounded Context passed at least one boundary probe; every Aggregate Root owns the decision of at least one Command, showed its lifecycle on the board, and states the true invariants of its consistency boundary; every Business Rule names the Root that decides it; the no-split alternative was compared for each Root; every required next intent is a Policy, a Process Aggregate Root, or part of one consistency boundary; each dependency is recorded once and the map is acyclic; and every remaining Hotspot is non-blocking. Until then, the next probe or missing fact is the current question.

Present one compact integrated proposal:

- scope and exclusions;
- Bounded Contexts, their purpose, and the probe that separates each;
- Aggregate Roots and their consistency boundary;
- Business Rules, under the Root that decides each;
- Policies and their deciding context;
- semantic dependencies and named contracts;
- Read Needs and delivery constraints from the assumption sweep;
- open decisions, each with its default and the step that settles it.

Reuse an already-confirmed integrated proposal. Otherwise obtain its confirmation under the workflow contract before writing.

Before writing, read the [artifact layout and write checks](../../templates/artifact-layout.md), [Context Map template](../../templates/context-map.md), and [Model template](../../templates/model.md). Update only accepted current meaning that changed. Run the write checks for changed artifacts before declaring the write complete.

## Completion

End with the strategic result, supporting evidence, changed artifacts, and write-check results. If a material decision remains, ask the decisive question with the current proposal. Then continue by the [step order](../../references/workflow.md#step-order).
