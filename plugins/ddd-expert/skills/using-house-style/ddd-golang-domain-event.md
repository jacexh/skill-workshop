---
name: ddd-golang-domain-event
description: Go House Style for the Domain Event chain, from recording in the Aggregate through dispatch and the Outbox to best-effort and must-run handlers.
---

# Go Domain Event

## Applies When

Load this guide when an Aggregate records a Domain Event, this context handles
one, or the Outbox changes. Use `github.com/go-jimu/components/event`,
`event/inmem` for best-effort handlers, and `event/outbox` for must-run
handlers.

```text
Aggregate.Events.Add -> use case drains and dispatches -> inmem or Outbox -> Event Handler
```

## Event Shape

Place event types in the producing Domain, in `domain/event.go`, and handlers
under the same context's `application/eventhandler/`. An event is a Domain value
type with an `OccurredAt` field and a value-receiver `Kind()` that returns a
package constant such as `EventKindUserCreated event.Kind = "user.created"`. An
event whose best-effort handlers need per-Aggregate order also implements
`event.Keyed`, returning the Aggregate identity.

The Aggregate holds an `event.Events` field, changes state, then calls `Add`
with the event. Reconstitution records no creation event.

An event that a must-run handler listens to is stored as JSON until the handler
succeeds, so its `json` tags are a stored contract that evolves by the "Events"
rules of `go doc github.com/go-jimu/components/event/outbox`. Keep it thin:
identities, plus the occurrence facts the handler cannot read from current
state.

## Handler Kinds

An Event Handler is best-effort unless the project or the user requires its
reaction to survive a process stop
([ddd-collaboration.md](ddd-collaboration.md#domain-event-shape)). Publishing an
Integration Message follows the same rule ([Integration
Message](ddd-golang-integration-message.md#publication)).

- **Best-effort**, the default: a reaction lost on a process stop stays lost.
  The handler binds with `event.Bind` to the `event.Subscriber` of the
  `inmem.Dispatcher`.
- **Must-run**: the reaction must survive a process stop. The handler binds with
  `outbox.Bind` under a stable name, which keys its records. The Relay runs it
  after commit until it succeeds, at least once.

## Dispatch

A request-scoped Aggregate dispatches once, after successful persistence:

```text
best-effort only:  Repository.Save -> Aggregate.Events.Drain -> Dispatcher.DispatchAll
with an Outbox:    Within( Repository.Save -> Aggregate.Events.Drain -> Outbox.DispatchAll )
```

Without an Outbox, the Aggregate is already saved when `DispatchAll` runs. A
dispatch error then means only that the follow-ups will not run: `inmem` logs
each rejected event, and the Application method returns the saved outcome.

Once an Outbox exists, it is the `event.Dispatcher` of the use cases on its
database, and it hands committed events to the best-effort dispatcher too. A use
case that raises events saves and dispatches in one `Within` ([Transaction
Scope](ddd-golang-application-service.md#transaction-scope)), and a dispatch
error rolls the transaction back and is returned.

A handler that changes state enters a fresh Application use case and
transaction.

## Handler Shape

A handler takes its concrete event, which `Bind` decodes for it, and delegates
to one Application method. A best-effort handler logs the result it suppresses:

```go
// internal/business/user/application/eventhandler/user_created.go
type UserCreatedHandler struct{ app *application.Application }

func (h *UserCreatedHandler) Handle(ctx context.Context, created domain.UserCreated) {
	if err := h.app.PrepareProfile(ctx, application.PrepareProfile{UserID: created.UserID}); err != nil {
		logging.FromContext(ctx).WarnContext(ctx, "prepare profile failed", logging.Error(err))
	}
}
```

The context module binds it with `event.Bind(subscriber, handler.Handle)`.

A must-run handler returns its error to the Relay and follows the "Handlers"
contract of the outbox package; a failure every retry repeats wraps
`outbox.ErrPermanent`. Handle may run more than once, so its effect is the same
on every attempt: either a reconciler that reads the Aggregate's current state
and applies it with a version check, or, for a write on the Outbox's database
that is not idempotent, such as a projection, a handler that owns the
transaction. It holds the `Transactor` and a write Port declared beside it in
`application/eventhandler`, and in one `Within` writes through the Port and
calls `outbox.MarkDone(ctx)`, so the effect and the record's progress commit
together. The Port's adapter lives in `infrastructure/<port>.go` and resolves
its session like a
[Repository](ddd-golang-repository.md#transaction-participation); its table
ships as a migration.

## Dispatchers

`internal/pkg/eventbus` builds the best-effort `inmem.Dispatcher`, and once a
must-run handler exists, the Outbox on the business database with the
`github.com/go-jimu/contrib/event/outbox/xorm` store and `outbox.WithBestEffort`
pointing at the best-effort dispatcher. Each takes its logger, its handler
timeout or Relay policy from validated configuration, and the process propagator
and observer, so a handler, however much later it runs, stays on the trace of
the request that raised the event under a span of its own
([Runtime](ddd-golang-runtime.md#observability)). Both join the Group that runs
the process's runtimes ([Shutdown](ddd-golang-runtime.md#shutdown)).

The Outbox table ships as a migration of the store's schema
([database.md](database.md)).

## Verification

Test state change and event recording with real Aggregates, then test dispatch
and handler mapping with the real event value. With an Outbox, show that the use
case saves and dispatches in one committed transaction and rolls back on a
dispatch error. On a real database, show that the record commits and rolls back
with the Aggregate, and that a must-run handler's effect is the same on every
attempt. Composition evidence proves that every Event Handler is bound and
reachable.
