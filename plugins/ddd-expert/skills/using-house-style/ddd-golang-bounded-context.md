---
name: ddd-golang-bounded-context
description: Go House Style for a Bounded Context's layout, its Fx module, package boundaries, generated contracts, and test placement.
---

# Go Bounded Context

## Applies When

Load this guide when a Bounded Context is created or its layout, module, package
boundaries, or generated contracts change. The tree shows ownership, not a
requirement to create empty packages: a directory appears only when the context
implements that responsibility.

## Service Layout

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
    integration/v1/             # Integration Messages
    task/v1/                    # durable Task payload schemas

gen/                            # generated; never edit by hand
  <contract-owner>/...          # mirrors proto/

internal/
  architecture_test.go          # enforces the dependency direction between layers and contexts
  business/
    <context>/
      domain/
        <aggregate>.go
        event.go                # Domain Events
        repository.go           # Repository contract
        errors.go
      application/
        application.go          # Application entry and constructor
        assembler.go            # whole Entity <-> DTO mapping
        <responsibility>.go     # use cases with their input and result types
        query/                  # read side
          repository.go         # Query Repository contracts and their filters
          dto.go                # read models
          <reads>.go            # query object, such as users.go
        eventhandler/<fact>.go  # Event Handlers of this context's Domain Events
        task/<task>.go          # Definition and task constructor
      transport/
        connectrpc/             # handler.go, assembler.go, error.go
        http/                   # hand-written HTTP
        messagehandler/<message>.go
        taskhandler/<task>.go
      infrastructure/
        do.go                   # Data Objects
        convert.go              # DO <-> Domain and read-model mapping
        <aggregate>_repository.go
        <source>_query_repository.go
        <port>.go               # Port adapter, named after the Port
        <context>_acl.go        # Application Port adapter to another context
        publication/            # published Integration Messages
      <context>.go              # the context's Fx module
  pkg/
    module.go                   # pkg.Module: shared resources and runtimes
    lifecycle.go                # pkg.Lifecycle: the Group that runs the runtimes
    connectrpc/                 # shared server, interceptors, health
    database/                   # xorm engine; transaction Manager when Within is needed
    eventbus/                   # best-effort dispatcher; Outbox when a must-run handler exists
    messagebus/                 # Kafka client, publisher, consumer
    task/                       # Asynq client, worker, scheduler
    telemetry/                  # OpenTelemetry

migrations/
  001_<change>.sql
```

Use Domain-language filenames for business code and capability names for
provider directories. Avoid `common`, `shared`, `utils`, and `models`.

## Context Module

Every context has `application/application.go`, its `Application` entry, and
`<context>.go`, which exposes `fx.Module("business.<context>", ...)`. The module
provides the context's adapters, `application.NewApplication`, and inbound
handlers, and in `fx.Invoke` binds every Event Handler, Message Handler, Task
Handler, and publication, and registers each generated Connect handler on the
shared server. The concept guides show each binding.

A context may have Application and Transport without Domain or Infrastructure; a
model-only package gains Transport only with an inbound contract.

## Boundaries Between Contexts

One context never imports another context's `domain`, `application`,
`transport`, or `infrastructure`, even in one process. It calls another context
through an Application Port and its ACL, and reacts to another context's
Integration Messages through a Message Handler. `internal/architecture_test.go`
keeps these imports and the layer direction of the
[router](ddd-golang.md#dependency-direction) from regressing.

`internal/pkg/<capability>` owns a technical resource that several contexts or
the process composition need: the xorm engine and transaction Manager, the
shared server, the dispatchers, the message and task clients, telemetry. A
runtime package owns its configuration, constructor, lifecycle, and shutdown. A
Domain object, DTO, ACL mapping, or persistence that one context owns stays in
that context.

`internal/pkg/<language>` implements an external Published Language that several
contexts conform to, so they agree on every value. It holds values and
validation without Runtime dependencies, and Domain imports it.

## Contracts and Generated Code

- Deployment-private RPC contracts live under `proto/<context>/private/v1`, and
  externally supported ones under `proto/<context>/public/v1`. Use `private`,
  never `internal`, so generated Go escapes Go's `internal` import rule.
- Domain never imports `gen`. Application imports only its own Task payload
  contract; `infrastructure/publication` its own Integration Message contracts;
  Transport the inbound contracts it serves; an ACL the contracts it calls.
- The repository's Buf command regenerates `gen/`; never patch it by hand.

## Tests

Put Go tests beside the package under test. Test helpers and fakes stay in
`*_test.go` files or test-only packages that production cannot import.
