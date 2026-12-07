---
name: ddd-golang-scaffold
description: Go multi-bounded-context House Style for project layout, package ownership, generated contracts, Fx modules, and test placement.
---

# Go Scaffold and Package Layout

## Applies When

Use this Platform Guide for the layout of the Bounded Contexts. The tree shows ownership, not a requirement to create empty packages. Conditional packages appear only when the service implements that capability.

## Multi-BC Service Layout

```text
cmd/
  <service>/
    main.go

configs/
  <service>/
    defaults.yml

proto/
  <contract-owner>/
    private/v1/                 # deployment-private RPC contracts
    public/v1/                  # externally supported RPC contracts
    integration/v1/             # Integration Messages, when present
    task/v1/                    # durable Task payload schemas, when present

gen/                            # generated; never edit by hand
  <contract-owner>/
    private/v1/
    public/v1/
    integration/v1/
    task/v1/

internal/
  business/
    <context-a>/
      domain/                    # only when this BC owns a Domain model
        <aggregate>.go
        event.go                 # when Domain Events exist
        repository.go            # when Aggregate persistence exists
        errors.go

      application/
        application.go           # Application dependencies and constructor
        assembler.go             # when whole Application DTO <-> Domain mapping exists
        <responsibility>.go       # named Application methods and input/result types
        query/                    # distinct read semantics, when needed
          <aggregate>.go         # read models and the Query Repository contract of one Root, or of a cross-Aggregate read the design lists
        eventhandler/             # Event Handlers of this context's Domain Events
          <fact>.go
        task/                     # only when background execution is required
          <task>.go               # TaskType, Definition, constructor

      transport/                 # only when inbound adapters exist; files per Transport guide
      infrastructure/            # only when outbound/persistence adapters exist; files per Infrastructure guide

      <context-a>.go              # mandatory BC Fx module

    <context-b>/                  # sibling BC; same ownership rules
      application/
        application.go
      transport/
      <context-b>.go

  pkg/
    module.go                     # shared Runtime module selection
    connectrpc/                   # ConnectRPC server, interceptors, and health
    database/                     # xorm lifecycle; transaction Manager when Within is needed
    eventbus/                     # in-memory Domain Event dispatcher; Outbox when must-run handlers exist
    messagebus/                   # Kafka publisher/consumer Runtime
    taskqueue/                    # Asynq client/worker/scheduler Runtime
    telemetry/                    # only when OpenTelemetry is used

migrations/
  001_<change>.sql
```

Create directories only for current responsibilities. Use Domain-language filenames for business code and capability names for provider directories.

## Required BC Files

Every bounded context has:

- `application/application.go`, which defines the context's `Application` entry and constructor;
- `<context>.go`, which exposes the context's Fx module and registration wiring.

Add `application/assembler.go` when the context maps whole Domain Entities to or from Application DTOs; it owns only that conversion.

A BC may have Application and Transport without a Domain or Infrastructure package. Conversely, a model-only package does not gain Transport until it has an inbound contract. Mandatory files establish a stable entry point; optional directories express real responsibilities rather than architectural ceremony.

## Package Ownership

| Path | Responsibility |
|---|---|
| `domain` | model behavior, Domain validation, Domain Events, Repository contract |
| `application` | protocol-neutral use cases, DTOs, assemblers, Event Handlers of Domain Events, internal task contracts |
| `transport` | inbound protocol/message/task decoding, mapping, delegation, disposition |
| `infrastructure` | Repository, Query Repository, and Port adapters (ACLs), mechanical conversion |
| `<context>.go` | constructors and registrations for this BC only |
| `internal/pkg` | shared technical clients, active loops, provider config and process lifecycle; an external Published Language that several contexts conform to |
| `internal/pkg/database` | xorm engine lifecycle; conditionally, the database's transaction Manager that Applications receive as `transaction.Transactor` |

One context never imports another context's `domain`, `application`, `transport`, or `infrastructure`. A same-process deployment does not erase a bounded-context boundary. Call another context only through its Application Port and ACL, and react to its Integration Messages through an Event Handler.

## Application Entry and Composition

The [Application guide](ddd-golang-application.md) owns use-case methods,
read-side entry shapes, and the constructor. `<context>.go` assembles the layers
and contributes Transport, event, and task registrations using the
[Runtime composition example](ddd-golang-runtime.md#composition-boundaries). It contains
no use-case behavior or active provider loops.

## Contracts and Generated Code

- Deployment-private RPC source lives under `proto/<context>/private/v1`; externally supported RPC source lives under `proto/<context>/public/v1`. ConnectRPC is the transport for either surface, not a directory category. Generated Go and Connect stubs mirror the selected path under `gen/`.
- Use `private`, not a path segment named `internal`, so source-relative Go generation does not trigger Go's `internal` import restriction.
- Integration Message source lives under `proto/<semantic-owner>/integration/v1`; generated code mirrors that path under `gen/`.
- A published Integration Message is producer-owned; a message sent to ask another context to act is receiver-owned.
- Durable Task payload schemas live under `proto/<semantic-owner>/task/v1`; generated code mirrors that path under `gen/`. `application/task` owns the semantic `TaskType`, `Definition`, and protobuf-backed constructor; a Task remains internal execution work, not a cross-context API.
- Domain never imports `gen`. Producing Application may import only its own generated Integration Message or Task payload contract. Transport may import generated inbound RPC/message/task contracts. Infrastructure may import generated external client contracts for an ACL.
- Generated files are regenerated by the repository's Buf command and never patched by hand.

## Shared Packages

`internal/pkg/<capability>` owns a reusable technical resource only when multiple contexts or the process composition need it. It may expose an initialized xorm engine, a transaction Manager, ConnectRPC server, event dispatcher or Outbox, message publisher/subscriber, task worker, logger, or telemetry provider. A Domain object, product DTO, ACL mapping, or persistence that one context owns stays in that context. The transaction Manager appears only once a use case or Infrastructure worker needs `Within`; do not pre-create it for ordinary one-Root commands.

`internal/pkg/<language>` implements an external Published Language that several contexts conform to, so they agree on every value. It holds values and validation without Runtime dependencies, and Domain imports it.

Avoid `common`, `shared`, `utils`, and `models`. A package name states its capability or language; a runtime package owns its configuration, constructor, lifecycle, and shutdown.

## Tests

- Put Go tests beside the package under test; do not create a parallel Java-style test tree.
- Domain tests use real Domain objects and no infrastructure mocks.
- Application tests use real Domain behavior plus focused fakes for Repository, Query Repository, and Application Port contracts.
- Transport tests exercise the real generated/message/task contract, mapping, one-call delegation, and error/disposition behavior.
- Infrastructure tests use xorm plus the real migration/database semantics when mapping, locking, transaction, or SQL behavior matters.
- Runtime tests verify Fx registration, duplicate registration failure, reachability, start/drain/shutdown, and redacted configuration behavior.
- Test helpers and generated mocks stay in `*_test.go` or test-only packages that production cannot import.

## Boundary Failures

Reject these shapes:

- generated RPC implementation in `application.go`;
- Integration Message subscriber or task processor under Application;
- `pkg/gen` instead of top-level `gen`;
- BC-level `module.go` instead of `<context>.go`;
- `converter.go` when the House Style filename is `convert.go`;
- another BC's internal package import;
- context-specific business mapping under `internal/pkg`;
- empty layer/mechanism directories added for a hypothetical future use.
