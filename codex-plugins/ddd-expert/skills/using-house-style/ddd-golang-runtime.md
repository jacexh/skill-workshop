---
name: ddd-golang-runtime
description: Go House Style for what every chain shares: config loading, Fx composition, the lifecycle Group and shutdown order, execution logging, and OpenTelemetry setup.
---

# Go Runtime

## Applies When

Load this guide for configuration, Fx composition, the start and shutdown of the
process's runtimes, execution logging, or OpenTelemetry setup.

## Configuration

Each runtime component owns an Option type and `Validate() error` beside its
constructor. The process's `Option` embeds `fx.Out` and holds one
`json`/`yaml`/`toml`-tagged field per component Option, so `fx.Supply(option)`
provides each one.

Each `cmd/<service>` loads only its own `configs/<service>` directory with
`loader.WithConfigurationDirectory("./configs/<service>", "defaults")`. When
profiles are supported, it also passes `loader.WithConfigFilePrefix("app")`, and
`loader.WithEnvVarsPrefix("APP")` when `${NAME:default}` placeholders should
read only `APP_`-prefixed variables. A load failure is logged and exits
non-zero. The startup summary is allow-listed: profile and source, enabled
modules, non-secret listen addresses, counts, and a non-reversible config hash,
never the Option or a resolved config map.

## Composition

`cmd/<service>/main.go` only loads configuration, selects modules, sets process
timeouts, and runs `fx.New` with the Option, `logging.New`, an `fx.WithLogger`
that writes Fx's events through the process logger at Debug, `pkg.Module`, the
selected context modules, `pkg.Lifecycle`, `fx.StartTimeout(15*time.Second)`,
and `fx.StopTimeout(30*time.Second)`. `internal/pkg/module.go` exposes
`pkg.Module`, which provides the shared resources and runtimes. Each [context
module](ddd-golang-bounded-context.md#context-module) owns its providers and
bindings.

A multi-service repository exposes named `internal/pkg` modules rather than
copying provider lists across `cmd/<service>`. A wiring test runs
`fx.ValidateApp` to prove the graph complete without starting providers.

## Execution Logs

The [router's logging rule](ddd-golang.md#logs-and-errors) decides who logs an
execution. Runtime passes the process logger to every go-jimu component and
provider adapter, and logs each lifecycle operation it executes itself. The
shared server writes the RPC access log ([Open Host
Service](ddd-golang-open-host-service.md#shared-server)).

## Shutdown

Shutdown drains the process's execution entry points so every running execution
reaches its end: committed or rolled back, acknowledged or left for redelivery.
Running work finishes on a context the stop does not cancel, bounded by its own
timeout; only the end of the Fx stop timeout abandons it.

1. Entry points stop taking work and finish what is running: the RPC/HTTP server
   after readiness turns NOT_SERVING, message consumers, task workers and
   schedulers. They hand no work to one another in-process, so their relative
   order is free.
2. The Domain Event dispatchers stop last, the Relay before the best-effort
   dispatcher: every entry point may raise Domain Events, and each drains their
   follow-ups. Records the Relay does not finish stay pending in the database.
   Best-effort handlers are the only work lost when time runs out.
3. The process exits. Connection pools such as MySQL and Redis stay open. A
   client closes only when closing completes work, such as flushing telemetry or
   leaving a consumer group, and only after every user of it has stopped.

A shared resource, such as the MySQL pool, a provider client, or the
TracerProvider, opens and closes in its constructor's Fx hooks. A runtime, a
component that runs work, is a `lifecycle.Service` or `lifecycle.Runner` whose
package owns its goroutines, exit, and bounded drain. Runtimes have no
constructor edge to carry their order, so `internal/pkg/lifecycle.go` exposes
`pkg.Lifecycle`, listed after every context module so their handlers are bound
first. It adds the runtimes to one `lifecycle.Group` in start order, the
best-effort dispatcher, the Relay, the purge loops of an Inbox or idempotency
Guard, then the entry points, and appends one Fx hook that starts the Group
after the shared resources and shuts it down before them, in reverse order.
`lifecycle.WithGroupOnFatal` turns a runtime that stops serving on its own into
a process shutdown with exit code 1 through `fx.Shutdowner`.

Fx runs stop hooks one after another on one deadline, so the readiness delay,
request drain, handler timeouts, and dispatcher drain add up within the Fx stop
timeout, which stays below the deployment's termination grace.

## Observability

With OpenTelemetry, `internal/pkg/telemetry` owns the Resource, the
`TracerProvider`, and W3C propagation, configured by the standard `OTEL_*`
environment, and shuts the provider down in its Fx stop hook. Spans export over
OTLP only when an endpoint is configured, so trace IDs correlate logs without a
collector. Instrumented servers and clients take the provider as a dependency,
so it is built before them and shuts down after them, flushing their spans.

`github.com/go-jimu/contrib/observe/otel` bridges the go-jimu runtimes to
OpenTelemetry: Runtime builds one `observe.Propagator` and one
`observe.Observer` from it for every go-jimu runtime that takes them, and `main`
applies `otelobs.LogAttrs` to the process log handler, which then adds
`trace_id` and `span_id` from a record's ctx. Code correlates by logging with
the ctx of its work; business code starts no spans. Each chain guide states how
trace context crosses its boundary.

## Verification

| Changed behavior | Evidence |
|---|---|
| Option validation, loading, or profiles | Validation and defaults or profile cases |
| Startup logging | Allow-listed output and secret redaction |
| Fx providers or wiring | `fx.ValidateApp`; registration and reachability when those change |
| A runtime or shutdown | Running work finishing on a graceful stop, and a bounded stop |
| OpenTelemetry | Provider construction, trace and log correlation, flush, bounded shutdown, and propagation across every touched boundary, against the configured collector or a protocol-faithful test receiver |
