---
name: ddd-golang
description: Go DDD House Style baseline and navigation index for dependency boundaries, mandatory components, and the focused layer, flow, or platform guide to load.
---

# Go DDD House Style Baseline

## Applies When

Load this router when the code is Go. Read this baseline, then
load the smallest complete set of leaves covering the touched code surfaces.

## Dependency Direction

```text
Transport -> Application -> Domain
Infrastructure -> Application and Domain contracts
<context>.go and internal/pkg -> composition and Runtime
```

| Layer | Owns | Must not own |
|---|---|---|
| Domain | Aggregates, Entities, Value Objects, Domain Services, Domain Events, business sequencing, Repository and Domain-owned Port contracts | protocol, persistence, logging, task/message provider mechanics, Runtime |
| Application | Use cases, Query Repository contracts, Application Ports, `Application` entry, DTO assemblers, Event Handlers of Domain Events, internal task contracts | ConnectRPC/HTTP handlers, xorm, Kafka/Asynq clients, process lifecycle |
| Transport | ConnectRPC/HTTP handlers, Integration Message subscribers, task processors | Repositories, transactions, Aggregate mutation, provider runtimes |
| Infrastructure | Repository and Query Repository adapters, DO conversion, ACLs, Port adapters | Domain decisions, inbound protocol handling, process lifecycle |
| Runtime | Fx composition, configuration, shared clients, servers, consumers, workers, schedulers, telemetry, shutdown | business rules and bounded-context language |

Application's narrow provider-neutral exceptions are listed in the
[Application guide](ddd-golang-application.md#boundary-and-allowed-exceptions).

## Reference Map

Load each guide only for the code surface it covers. A cross-layer change needs
all affected guides; a conditional mechanism needs its guide only when the code uses it.

| Touched code surface | Load |
|---|---|
| Aggregate, Entity, Value Object, Domain Service, lifecycle, Repository or Domain-owned Port contract | [Domain](ddd-golang-domain.md) |
| Use case, Application entry or assembler | [Application](ddd-golang-application.md); [CQRS](ddd-golang-cqrs.md) for reads |
| RPC/HTTP endpoint, message subscriber, task processor, public error mapping | [Transport](ddd-golang-transport.md) plus the affected event/message/task flow below |
| Domain-owned Port implementation or outbound ACL | [Infrastructure](ddd-golang-infrastructure.md); Domain for contract changes and Runtime for composition changes |
| xorm Repository, Data Object, persistence conversion | [Infrastructure](ddd-golang-infrastructure.md), [Persistence](ddd-golang-persistence.md), and affected [Database](database.md) rules |
| Query Repository | [CQRS](ddd-golang-cqrs.md); Infrastructure and Database for SQL/read mapping changes |
| Resident Aggregate snapshots or checkpoints | Domain, Application, Persistence, and Runtime as actually affected |
| Local transaction scope (Outbox dispatch, pessimistic `FOR UPDATE`, idempotency record, or worker `Within`) | [Transactions](ddd-golang-transactions.md) plus every affected layer; Database for persistence and Runtime for composition |
| Domain Event or its Event Handler | [Events](ddd-golang-events.md) plus every affected layer |
| Integration Message, published or sent to another context | [Messages](ddd-golang-messages.md) plus every affected layer; [Kafka](ddd-golang-kafka.md) only for that provider |
| Internal task, processor, polling, or periodic work | [Task Queue](ddd-golang-taskqueue.md) plus every affected layer; [Asynq](ddd-golang-asynq.md) only for that provider |
| components/fsm lifecycle | Domain and [FSM](ddd-golang-fsm.md) |
| Multi-BC layout, package/module structure, generated contracts, test placement | [Scaffold](ddd-golang-scaffold.md) |
| Fx wiring, configuration, logging, active loops, startup or shutdown | [Runtime](ddd-golang-runtime.md); Scaffold when package/module structure changes |
| Shared ConnectRPC listener, health, or server lifecycle | Runtime and [Server](ddd-golang-server.md) |
| OpenTelemetry | [Observability](ddd-golang-observability.md) plus affected Transport/provider guides |
| MySQL schema, SQL, indexes, locking, or migrations | Affected [Database](database.md) rules |

## Adopted Technical Contracts

Three shared technical contracts are go-jimu contracts, not Application Ports:
Application depends on them directly, and Runtime composes their adapters from
the provider leaf.

| Contract | Go realization |
|---|---|
| Local transaction | `transaction.Transactor` |
| Its adapter | the database's transaction Manager in `internal/pkg/database`; [Transactions](ddd-golang-transactions.md) when a scope is required |
| Publisher | `message.Publisher` |
| Its adapter | the provider publisher in `internal/pkg/messagebus`; [Kafka](ddd-golang-kafka.md) when Kafka applies |
| Task enqueue | `taskqueue.Enqueuer` |
| Its adapter | the provider client in `internal/pkg/taskqueue`; [Asynq](ddd-golang-asynq.md) when Asynq applies |

## Adopted Stack Defaults

| Concern | Default implementation | Applicability |
|---|---|---|
| Dependency injection and lifecycle | `go.uber.org/fx` | Go service Runtime |
| RPC | `connectrpc.com/connect/v2` | RPC API exists |
| RPC health checks | `connectrpc.com/grpchealth/v2` | RPC API exists |
| HTTP routing | standard library `http.ServeMux` | ConnectRPC mounting or hand-written HTTP exists |
| Contract toolchain | Buf, Protobuf, `google.golang.org/protobuf` | RPC, Integration Message, or durable Task payload contract exists; output is `gen/` |
| Business-data validation | `github.com/go-playground/validator/v10` | Domain Entity or Value Object validation |
| ORM | `xorm.io/xorm` | MySQL persistence or Query Repository exists |
| MySQL driver | `github.com/go-sql-driver/mysql` | MySQL Runtime exists |
| UUID identity | `github.com/google/uuid`, UUIDv7 | A new UUID identity is required |
| Domain Events | `github.com/go-jimu/components/ddd/event` | Aggregate records same-context facts |
| Must-run Domain Event handlers | `github.com/go-jimu/components/ddd/event/outbox`, `github.com/go-jimu/contrib/event/outbox/xorm` | The project or the user requires a reaction to survive a process stop |
| Local transactions | `github.com/go-jimu/components/transaction`, `github.com/go-jimu/contrib/transaction/xorm` | A use case or Infrastructure worker owns a top-level `Within` scope |
| Integration Messages | `github.com/go-jimu/components/ddd/message` | Contexts collaborate asynchronously |
| Kafka | `github.com/go-jimu/contrib/message/kafka` | Kafka delivers the messages |
| Kafka Runtime | `github.com/twmb/franz-go` | Kafka exists; import only from Runtime/provider code |
| Task Queue | `github.com/go-jimu/components/taskqueue` | Internal deferred work exists |
| Asynq adapter | `github.com/go-jimu/contrib/taskqueue/asynq` | Asynq delivers the tasks |
| Asynq Runtime | `github.com/hibiken/asynq` | Asynq exists; import only from Runtime/provider code |
| State machine | `github.com/go-jimu/components/fsm` | Lifecycle behavior warrants FSM |
| Logging | `log/slog` and `github.com/go-jimu/components/sloghelper` | Every Go service |
| Error enrichment | `github.com/samber/oops` | Errors cross a controlled boundary |
| Configuration | `github.com/go-jimu/components/config/loader` | Go service Runtime |
| Distributed tracing | OpenTelemetry Go, OTLP, `connectrpc.com/otelconnect` | The project traces requests |

Library APIs and behavior, including error identity and failure outcomes,
follow the documentation of the version pinned in `go.mod`, read through
`go doc` or the module source. The leaves state house choices that hold across
library versions: placement, ownership, and when to use an API.

The table supplies defaults for what the project's own decisions leave open. A
language choice alone is not a stack migration.

## Logs and Errors

- The caller of an Application use case logs that call once: Transport middleware for a synchronous request; the Domain Event handler, message subscriber, or task processor for asynchronous work. go-jimu components and provider adapters log delivery. A level states business meaning: Error marks a business failure that nothing recovers. Application emits a separate business-semantic log only when it adds independent value or owns a terminal/suppressed outcome.
- At the first controlled boundary, enrich and wrap a provider error once with `oops.With(...).Wrap(providerErr)`, or `oops.Wrap(providerErr)` when there is no owned context. Later layers add context only for new semantics and preserve `errors.Is/As`. A function that returns an error leaves logging to the execution owner.
- Expected rejection is not an internal failure.
- Errors and logs carry no secret configuration, credentials, DSNs, full payloads, unbounded SQL values, or sensitive personal data.
