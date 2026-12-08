---
name: ddd-golang
description: Go DDD House Style baseline and navigation index for dependency boundaries, adopted components, and the DDD concept guide to load.
---

# Go DDD House Style Baseline

## Applies When

Load this router when the code is Go. Read this baseline, then load the guide of
each DDD concept the change implements. Each guide follows its concept's chain
end to end, from contract to provider and composition; Runtime holds what every
chain shares.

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
| Transport | ConnectRPC/HTTP handlers, Integration Message subscribers, task handlers | Repositories, transactions, Aggregate mutation, provider runtimes |
| Infrastructure | Repository and Query Repository adapters, DO conversion, ACLs, Port adapters, Integration Message publication | Domain decisions, inbound protocol handling, process lifecycle |
| Runtime | Fx composition, configuration, shared clients, servers, consumers, workers, schedulers, telemetry, shutdown | business rules and bounded-context language |

Application's narrow provider-neutral exceptions are listed in the [Application
Service
guide](ddd-golang-application-service.md#boundary-and-allowed-exceptions).

## Reference Map

| Implementing | Load |
|---|---|
| A Bounded Context: layout, its `<context>.go` module, package boundaries, generated contracts, test placement | [Bounded Context](ddd-golang-bounded-context.md) |
| Aggregate Root, Entity, Value Object, Factory, Domain Service, Domain-owned Port contract | [Aggregate](ddd-golang-aggregate.md); [FSM](ddd-golang-fsm.md) when the lifecycle uses `components/fsm` |
| Repository: contract, Data Object, xorm adapter, transaction participation | [Repository](ddd-golang-repository.md) and affected [Database](database.md) rules |
| Use case, Application entry or assembler, Application Port contract, transaction scope, idempotency key | [Application Service](ddd-golang-application-service.md) |
| Read model or Query Repository | [Query](ddd-golang-query.md) and affected Database rules |
| Domain Event, its handler (including a projection it writes), or the Outbox | [Domain Event](ddd-golang-domain-event.md) |
| Integration Message published, sent, or received, and Kafka | [Integration Message](ddd-golang-integration-message.md) |
| Internal task, polling, periodic work, and Asynq | [Task](ddd-golang-task.md) |
| RPC or HTTP endpoint, public error mapping, shared server, health | [Open Host Service](ddd-golang-open-host-service.md) |
| Domain-owned or Application Port adapter toward another context or external system | [Anti-Corruption Layer](ddd-golang-anti-corruption-layer.md) |
| Configuration, Fx composition, startup and shutdown order, logging, OpenTelemetry setup | [Runtime](ddd-golang-runtime.md) |
| MySQL schema, SQL, indexes, locking, or migrations | Affected [Database](database.md) rules |

A change that implements several concepts loads each of their guides.

## Adopted Technical Contracts

Three go-jimu contracts are used directly, never wrapped in a same-shape
project-local port. Runtime composes their adapters.

| Contract | Caller | Adapter |
|---|---|---|
| `transaction.Transactor` | Application, and workers that own a transaction | the database's transaction Manager in `internal/pkg/database` ([Application Service](ddd-golang-application-service.md#transaction-scope)) |
| `message.Publisher` | `infrastructure/publication` and sending ACLs | the Kafka publisher in `internal/pkg/messagebus` ([Integration Message](ddd-golang-integration-message.md)) |
| `task.Enqueuer` | Application | the Asynq client in `internal/pkg/task` ([Task](ddd-golang-task.md)) |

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
| Domain Events | `github.com/go-jimu/components/event`, `event/inmem` for best-effort handlers | Aggregate records same-context facts |
| Outbox | `github.com/go-jimu/components/event/outbox`, `github.com/go-jimu/contrib/event/outbox/xorm` | A must-run handler exists: a reaction, or a published Integration Message, that the project or the user requires to survive a process stop |
| Local transactions | `github.com/go-jimu/components/transaction`, `github.com/go-jimu/contrib/transaction/xorm` | A use case or Infrastructure worker owns a top-level `Within` scope |
| Integration Messages | `github.com/go-jimu/components/message`; `event/outbox/publish` for a must-run publication | Contexts collaborate asynchronously |
| Consumer deduplication | `github.com/go-jimu/components/message/inbox`, `github.com/go-jimu/contrib/message/inbox/xorm` | A subscriber's effect must apply once per message |
| Idempotent commands | `github.com/go-jimu/components/idempotency`, `github.com/go-jimu/contrib/idempotency/xorm` | A command takes an idempotency key |
| Message broker | `github.com/go-jimu/contrib/message/kafka` on `github.com/twmb/franz-go` | Contexts collaborate asynchronously |
| Task Queue | `github.com/go-jimu/components/task`; `github.com/go-jimu/contrib/task/asynq` on `github.com/hibiken/asynq` | Internal deferred work exists |
| State machine | `github.com/go-jimu/components/fsm` | Lifecycle behavior warrants FSM |
| Runtime lifecycle | `github.com/go-jimu/components/lifecycle` | Every Go service Runtime |
| Logging | `log/slog` and `github.com/go-jimu/components/logging` | Every Go service |
| Error enrichment | `github.com/samber/oops` | Errors cross a controlled boundary |
| Configuration | `github.com/go-jimu/components/config/loader` | Go service Runtime |
| Distributed tracing | OpenTelemetry Go, OTLP, `connectrpc.com/otelconnect`, `github.com/go-jimu/contrib/observe/otel` | The project traces requests |

The guides are written for go-jimu components v1. Library APIs and behavior,
including error identity and failure outcomes, follow the documentation of the
version pinned in `go.mod`, read through `go doc`; each go-jimu package doc
opens with a "Read by task" index into its sections. The guides state house
choices: placement, ownership, and when to use an API.

## Logs and Errors

- Each execution is logged once, by what runs it: the server's access log for a
  request; for asynchronous work, the dispatcher, consumer, or worker that runs
  the handler, through its built-in log or logging middleware. A handler logs
  only a result it suppresses. A level states business meaning: Error marks a
  business failure that nothing recovers. Application emits a separate
  business-semantic log only when it adds independent value or owns a
  terminal/suppressed outcome.
- At the first controlled boundary, enrich and wrap a provider error once with
  `oops.With(...).Wrap(providerErr)`, or `oops.Wrap(providerErr)` when there is
  no owned context. Later layers add context only for new semantics and preserve
  `errors.Is/As`. A function that returns an error leaves logging to the
  execution owner.
- Expected rejection is not an internal failure.
- Errors and logs carry IDs and outcomes, never secrets, credentials, DSNs, full
  payloads, unbounded SQL values, or personal data.
