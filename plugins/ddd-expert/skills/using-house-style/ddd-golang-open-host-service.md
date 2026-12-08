---
name: ddd-golang-open-host-service
description: Go House Style for the Open Host Service chain, from public and private RPC contracts through ConnectRPC handlers and error mapping to the shared server.
---

# Go Open Host Service

## Applies When

Load this guide when an RPC or HTTP endpoint, its public error mapping, the
shared server, health reporting, or the access log changes.

```text
proto/<context>/{private,public}/v1  ->  transport/connectrpc  ->  Application  ->  internal/pkg/connectrpc
```

A handler checks only what decoding its envelope needs. Command data is
validated in Domain; a read filter is normalized, authorized, and validated by
the Application query, without a fake Domain Entity.

## ConnectRPC Handler

An RPC API uses ConnectRPC, with its handler in `transport/connectrpc`. The
`Handler` type holds `*application.Application`, asserts the generated interface
at compile time with `var _ userv1connect.UserServiceHandler = (*Handler)(nil)`,
and `NewHandler` returns that interface. Each RPC method maps the request
message to one Application input, delegates once, maps errors through `mapError`
in `error.go`, and returns the mapped response message. A sibling `assembler.go`
may map generated RPC messages and Application results; Domain Entities map only
in `application/assembler.go`.

The context module registers the handler with
`userv1connect.RegisterUserServiceHandler` on the shared server's
`connect.Server`.

A hand-written HTTP endpoint lives under `transport/http` and mounts on the
shared listener's `http.ServeMux` with method and path patterns.

## Errors

Transport maps stable errors to ConnectRPC or HTTP status. Outcomes the client
can act on carry the error's message; every other error becomes `internal` with
a fixed message. The original error stays the unsent cause for `errors.Is` and
the single execution logger. A transaction conflict is retryable (`aborted`); an
unknown transaction outcome (`unknown`) tells the client the write may have
happened.

## Shared Server

`internal/pkg/connectrpc` owns one listener and one `connect.Server` for every
contract the process serves. Public and private name a contract's audience and
compatibility promise through its proto package; the gateway's route allowlist
decides which procedures leave the deployment, and the platform owns caller
identity between services.

Its `Option` carries the listen `Addr` and a `ShutdownDelay`. Bounded contexts
depend on a narrow `Server` interface that exposes the `connect.Server` for the
generated `Register*Handler` calls and the bound `Address()`. The shared
interceptor chain is set once when that `connect.Server` is built.

Route with the standard library `http.ServeMux` and serve HTTP/1.1 plus
unencrypted HTTP/2, so Connect, gRPC, and gRPC-Web clients and gRPC probes reach
the same port. Give the `http.Server` header-read, idle, and header-size limits.

The shared Connect interceptor wraps every unary and streaming RPC except health
checks. It stores the process logger with `logging.NewContext`, recovers a
handler panic as `internal`, and records one `request complete` entry with
`operation` (the procedure), `elapsed_ms`, `outcome`, and `connect_code`. The
level follows what the code means for the service: client-caused outcomes at
Info, transient service or dependency failures at Warn, server faults at Error.
A failure entry logs the cause behind the `*connect.Error`, not the message sent
to the client.

With OpenTelemetry, the `connectrpc.com/otelconnect` server interceptor is
outermost in the shared `connect.Server` chain, so the access log is written
inside the RPC's span. It continues the caller's `traceparent` and skips health
checks; the gateway owns the trust boundary for external traffic.

## Health

Register `grpc.health.v1.Health` on the shared `connect.Server`. A named
liveness service reports SERVING for as long as the process runs. The empty
service name reports readiness: SERVING once the listener is bound, NOT_SERVING
from the moment shutdown begins. Health checks bypass the execution log.

## Lifecycle

The server is an entry point: a `lifecycle.Service` and `lifecycle.Exiter` that
`pkg.Lifecycle` adds to its Group (see
[Shutdown](ddd-golang-runtime.md#shutdown)). Start mounts every registered
procedure, binds the listener synchronously so address errors fail startup, and
serves in an owned goroutine. `http.ErrServerClosed` is a normal stop; any other
Serve error is the server's exit, which the Group turns into a process shutdown.

Shutdown reports readiness NOT_SERVING, keeps serving for `ShutdownDelay` so
load balancers stop routing, then calls `http.Server.Shutdown`. Its ctx bounds
the delay and the drain together, so both count against the Fx stop timeout.

## Verification

Test the real handler with a focused fake of its Application contract: mapping,
one-call delegation, and public error and outcome mapping, without retesting
Domain rules. For the shared server, exercise what changed: registration and
reachability, readiness and liveness status, the access log's outcome, level,
and error mapping, synchronous listener failure, unexpected Serve exit, or the
delayed and bounded drain.
