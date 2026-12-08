# Skill Workshop

Skill Workshop is a marketplace for agent workflow plugins that are published for both Claude Code and Codex CLI.

## Language

**Claude track**:
The primary supported distribution track for Claude Code plugin variants.
_Avoid_: Claude version, legacy track

**Codex track**:
The experimental distribution track for Codex CLI plugin variants.
_Avoid_: Codex version, secondary copy

**Plugin marketplace**:
The repository-level catalog that lets users discover and install Skill Workshop plugins.
_Avoid_: plugin registry, package index

**Release pipeline**:
The automated process that versions changed plugins and publishes repository releases after pull requests merge.
_Avoid_: deployment pipeline, publish script

### DDD Expert Workflow

**Story**:
The Big Picture EventStorming working view of one requirement, told as one concrete case: events in the order of time, with the states and concepts that the requirement leaves implicit, pivotal events, Roles, external systems, and hotspots. `strategic-design` tells it in the conversation and writes only the accepted concepts and contexts.
_Avoid_: user journey, requirements document, persisted artifact

**Command Table**:
The commands of an Aggregate Root as rows of command, the condition that can refuse it, what it changes, and its Domain Event. Every command is a row, and a command is the only way Application changes the Aggregate.
_Avoid_: method list, use case list

**State Table**:
The moves between the stages of an Aggregate Root or of an inner Entity, written only where the business treats it differently by stage.
_Avoid_: lifecycle diagram, a table for every Aggregate

**Application Seam**:
A Query Repository, Application Port, or Policy of one Bounded Context. One rule each keeps them from multiplying: one Query Repository per Aggregate Root, one Application Port per authority, one Policy per event.
_Avoid_: use case list, interface catalog

**Policy**:
The design-level reaction to an event that reaches a Bounded Context other than by a user's own action, whatever carries it: "whenever this event, then that command or Port call", as in EventStorming. The House Style realizes it by what carries the event.
_Avoid_: Event Handler (in a design), process manager, saga

**Trade-off**:
A scenario that the design of a context decided not to serve, or to serve another way, with its reason. The user decides each one.
_Avoid_: subdomain classification, silent omission

**Gap**:
A business concept, command, or seam that code needs and the design does not hold. `codify` leaves it unwritten and reports it for the step that owns it.
_Avoid_: implementation assumption, invented Domain concept

### DDD Expert References

**House Style**:
The libraries, layering, and conventions for backend code, held by the `using-house-style` skill. It decides how code is written, with or without a DDD design, and never selects business concepts, object ownership, or boundaries.
_Avoid_: universal architecture, modeling authority

**Conditional House Rule**:
A House Style rule with an explicit applicability condition. It is not applied outside that condition; once applicable, its prescribed library and implementation shape are mandatory rather than one option among alternatives.
_Avoid_: preferred default, optional recommendation

**Implementation Upgrade**:
An LLM-selected move to a prescribed House Style mechanism when observed complexity warrants it and the move does not change accepted business meaning, boundaries, consistency, durability, or runtime commitments.
_Avoid_: automatic threshold rule, tactical redesign

**Aggregate Capability**:
An intention-revealing business operation owned by one Aggregate Root. It states the authoritative facts, successful guarantee, and stable rejection without prescribing a signature or exact method count.
_Avoid_: state-qualified scenario branch, CRUD operation, method signature, application workflow

**Business Role**:
A participant whose business decision rights are defined in one Bounded Context. `strategic-design` places the Role in the story without equating it to an IAM identity.
_Avoid_: generic Actor, IAM principal, transport identity

**Event-triggered Command**:
A Bounded Context-local business intent required by an established Domain Event or Published Fact Contract. Dispatch and delivery mechanisms are not part of this meaning.
_Avoid_: event handler wiring, automatic callback, transport subscription

**Aggregate Root**:
The externally addressed owner of one immediate consistency boundary. It composes owned Entities and protects the state and rules that must remain valid together.
_Avoid_: service class, table group, feature folder

**Lifecycle State**:
The named states of the state machine of an Aggregate Root or of an inner Entity, recorded with their moves in its state table.
_Avoid_: unnamed lifecycle flag, ordinary fact change, inferred state machine

**Domain-owned Port**:
A narrow Domain-language external-data contract directly invoked by its owning Root or Entity Behavior. Its name expresses that Domain role with a `Port` suffix, and it groups sparse Methods that name their invoking Behavior, business decision point, and Domain result; Infrastructure fulfills the contract and outer composition supplies its implementation.
_Avoid_: Application-owned port, Domain Service, provider client

**Persistence House Style**:
The part of House Style governing storage representation and operations across Aggregate persistence, read models, integration state, SQL, and schema evolution. It is an Infrastructure concern related to, but not owned by, the Domain Repository abstraction.
_Avoid_: Repository table design, generic database guidance

**Reference authority**:
The kind of claim made by a `ddd-expert` reference statement: a DDD Principle, a House Rule, or a Verified Technology Fact/API Example. Authority is independent of which document contains the statement.
_Avoid_: reference category, file type

**Knowledge leaf**:
A focused reference document that owns reusable DDD knowledge, House Rules, or verified implementation guidance for one cohesive concern.
_Avoid_: checklist fixture, routing prompt

**Navigation index**:
A lightweight reference document that selects relevant Knowledge Leaves without defining phase workflow or duplicating their rules.
_Avoid_: workflow contract, aggregate reference

**House Style Baseline**:
A compact, always-loaded reference that owns cross-guide dependency rules and mandatory technology selection while routing detailed API usage to the responsible Knowledge Leaf.
_Avoid_: pure navigation index, API manual

**Layer Guide**:
A Go House Style Knowledge Leaf that owns one stable layer's responsibilities, dependency direction, placement rules, and local code shapes.
_Avoid_: end-to-end mechanism guide

**Flow Guide**:
A Go House Style Knowledge Leaf that owns an end-to-end flow spanning layers, including the prescribed component APIs and examples, without redefining each layer's general contract.
_Avoid_: layer reference, workflow prompt

**Platform Guide**:
A Go House Style Knowledge Leaf that owns physical layout, composition, configuration, runtime lifecycle, or shutdown concerns without redefining Domain or collaboration semantics.
_Avoid_: infrastructure layer guide, business workflow

**Reference Implementation**:
A codebase that demonstrates the intended architectural direction and supplies realistic examples without making its current file-level details normative. Details become House Style only after explicit confirmation.
_Avoid_: canonical specification, incidental implementation

**Published Fact Contract**:
A versioned Integration Message contract owned by the Bounded Context authoritative for the fact. The producing context translates an internal Domain Event into its own generated Published Fact Contract and sends it through the Message Publisher.
_Avoid_: shared Domain Event, broker event type

**Asynchronous Intent Contract**:
A versioned Integration Message contract owned by the Bounded Context that receives and decides whether to admit the requested action. A sender reaches it through a local semantic port and Infrastructure translation rather than importing the receiver's internal model.
_Avoid_: sender-owned command, remote Application command

**Best-effort Domain Event Dispatch**:
The conditional Go House Style flow for a same-context, post-commit follow-up whose loss has been accepted: Application persists the Aggregate, drains its `event.Collection`, and submits the batch to the in-memory `event.Dispatcher`. Submission cannot change the already committed command result.
_Avoid_: reliable event delivery, universal Domain Event lifecycle

**Focused Aggregate Read**:
A read-only Application use case that loads exactly one Aggregate through its Domain Repository and maps a result without introducing a distinct read shape, source, freshness, authorization, composition, or performance model.
_Avoid_: product read model, universal non-CQRS shortcut

**Application Assembler**:
Pure Application mapping code that converts existing Application DTO state to and from a Domain Entity. It does not create a new Aggregate in place of a Domain Factory or map protocol and persistence types.
_Avoid_: Domain Factory, protocol mapper, persistence converter

**Infrastructure Converter**:
Pure Infrastructure mapping code that converts persistence representations to and from Domain Entities. It performs no business decisions, I/O, logging, or transaction control.
_Avoid_: Application Assembler, ORM Entity

**Stale Aggregate Instance**:
In the request-scoped optimistic lifecycle only, an Aggregate instance after successful Repository `Save`: its existing state may be read and already-recorded Domain Events may be drained, but it cannot perform another business mutation or be saved again. A resident Aggregate with checkpoint persistence is outside this term.
_Avoid_: universal post-save rule, unusable result, automatically refreshed Aggregate

**Application Use-case Registry**:
A protocol-neutral grouped use-case registry for one Bounded Context. It exposes Command Handlers through a Commands group and Query Handlers through a Queries group without implementing protocol adapters or duplicating handler methods.
_Avoid_: service locator, generated RPC service

**Internal Task Contract**:
A versioned, provider-neutral task type and payload owned by one Bounded Context's Application layer. It describes internal deferred Application work and is never a cross-context collaboration contract.
_Avoid_: Integration Message, Asynq job type

**Event Handler**:
The House Style handler of a Domain Event of its own Bounded Context.
_Avoid_: a Policy in a design, Integration Message subscriber

**Message Handler**:
The inbound Transport adapter that receives one Integration Message and delegates to one Application use case.
_Avoid_: Event Handler, subscriber

**Message Publisher**:
The provider-neutral sender of an Integration Message. The translation of a Domain Event into a published message is background wiring that uses it, not a separate concept.
_Avoid_: publication handler, broker client

**Task Handler**:
The inbound Transport adapter that decodes one Internal Task Contract, maps it to one Application Command, and maps its outcome to the task provider's completion, retry, or skip contract.
_Avoid_: Application use case, scheduler callback

**Execution Completion Log**:
The single structured operational record owned by the outer Transport or Runtime execution boundary for one request, message, task, event-handler run, or lifecycle operation.
_Avoid_: per-layer completion log, business audit record

**Business Semantic Log**:
An optional Application-owned record of a business-significant decision or fact that has independent operational value. It does not replace a Domain Event, durable audit record, metric, or trace.
_Avoid_: duplicate request completion, durable business fact

**Domain Validation**:
The single validation authority for business data represented as a Domain Entity or Value Object. Application DTOs and persistence Data Objects are converted to Domain state and validated there rather than carrying duplicate validator rules in outer layers.
_Avoid_: per-layer validation schema, transport validation model
