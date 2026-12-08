---
name: ddd-core
description: Language-neutral House Style for the layers of backend code and the shape of Domain objects, Application, and Transport.
---

# DDD Code Realization

## Applies When

Load this leaf when Domain objects, layer boundaries, or technical mechanisms
are being implemented or reviewed. What the code must realize from a design is
the [conformance table](../../references/conformance.md); this leaf fixes its
software shape, and the active-language router fixes syntax, libraries,
filenames, and verification commands.

## Layer Placement

| Responsibility | Code owner |
|---|---|
| Business state, behavior, invariants, lifecycle, Domain Events, Repository contract, Domain-owned Port contract | Domain |
| Use-case coordination, transaction scope, Application DTO, Query Repository, Application Port | Application |
| Endpoints, Integration Message subscribers, task handlers: decoding, actor extraction, one Application delegation, result/error mapping | Transport |
| Persistence mapping, generated clients, adapters of Repositories, Query Repositories, and Ports (an ACL when the authority is another context), broker and framework mechanisms | Infrastructure |
| Composition, configuration, listeners, workers, shared clients, telemetry, startup and shutdown | Runtime |

Source dependencies point inward:

```text
Transport -> Application -> Domain
Infrastructure -> Application and Domain contracts
Runtime -> composition of all concrete implementations
```

Organize business code by Bounded Context before technical layer; one context
imports nothing internal to another. Generated contracts, persistence rows,
provider responses, Application DTOs, and Domain objects remain distinct types
at their owning boundaries.

## Domain Object Shape

- A Factory realizes the command from `(new)`: it creates new state and records
  its Domain Event. Reconstitution restores existing state, validates it, and
  records no event.
- Read access exists for mapping only: outer layers never decide or change state
  through it.
- Mutable inputs and outputs are copied at the Domain boundary.
- Technical timestamps, protocol metadata, logging, transactions, and runtime
  lifecycle stay outside the Domain.

### Domain-owned Port

A Domain contract under the name the design gives it with a `Port` suffix,
invoked by the Domain Service that needs it. An Infrastructure adapter
implements it, possibly from several external sources, and Runtime supplies it;
Application neither prefetches its result nor duplicates its contract. A
technical failure of the adapter is an execution outcome, not a Domain result.

### Repository

One Repository contract beside its Aggregate Root, with `Get` and `Save`,
persisting owned children through the Root. It returns stable not-found and
concurrency outcomes in inner-layer language. SQL, sessions, transactions, cache
keys, and provider options stay in its adapter.

## Application and Transport Shape

Use one `Application` entry object per Bounded Context. Use cases are named
methods that coordinate directly; related methods share dependencies and files.
Extract a collaborator only when it isolates substantial coordination or
independently varying dependencies, never a Handler and registration per use
case. Constructors receive dependencies; request state stays local to each call.

An **Application DTO** is any immutable, transport-neutral value crossing the
Application boundary: a use-case input, a result, or a read model. Its role
decides only its name and direction.

An Application assembler holds pure mapping between whole Domain objects and
Application DTOs. Create it only when the context has such a mapping; a minimal
result built from a few fields inside one use case stays in that use case.

- A use case that runs a command returns a minimal immutable result.
- A query is a method on the `Application` entry and reads through a Query
  Repository, never through a reconstituted Aggregate; it needs no per-query
  Handler, bus, or separate read store. Move reads into a cohesive query object
  when several share dependencies that no command uses.
- An endpoint decodes one external request, delegates once to an Application use
  case, and maps the result or error. Generated types end at that boundary.
- Each Event Handler of the design is realized by the path of its source, and
  delegates to one Application use case or publishes one Integration Message: a
  Domain Event of this context through an Event Handler of this context, placed
  by the active-language leaf; an Integration Message through a Transport
  subscriber; a callback of an external system through a Transport endpoint; the
  schedule through a periodic task and its Transport task handler.

## Technical Mechanisms

A technical mechanism meets a delivery constraint such as volume, latency, or
availability without changing what the code means: caching, retry, circuit
breaking, rate limiting, batching, or read replicas. Place it inside the adapter
behind the seam that owns the affected access, and compose it in Runtime, for
example as a wrapping adapter of the same contract.

| Mechanism | Seam | Constraint |
|---|---|---|
| Aggregate read cache | Write Repository adapter | `Get` reads through the cache and `Save` invalidates it; the concurrency check stays against the source of truth |
| Read model cache | Query Repository adapter | Freshness follows the delivery constraint |
| External call cache, retry, circuit breaker | Port adapter or ACL | Technical failure stays an execution outcome |
| Protocol rate limit or request deduplication | Transport middleware or Runtime | Business idempotency belongs to the design |

A mechanism that fits behind no existing seam changes the design: report it as a
gap rather than implement it.

## Local Transactions

A transaction holds only what must commit, roll back, or hold a lock together. A
Repository owns the local transaction of its own Root and restores the Root as a
state that existed, whatever transaction its caller is in. Application defines a
wider scope only to bind a Root's save with companion records (such as Outbox
events, [ddd-collaboration.md](ddd-collaboration.md#domain-event-shape), or a
same-database idempotency record) or to hold a pessimistic lock across a command
and its save ([database.md](database.md#pessimistic-locking)). Under optimistic
concurrency, loads and reads run before that scope, and the version check
rejects a save made from a stale load. Infrastructure owns begin, enlistment,
commit, and rollback, and Domain code stays transaction-unaware. The
active-language leaf defines the participation mechanism.

## Errors and Logs

- Infrastructure translates a provider error once into a stable inner outcome
  while preserving its cause.
- The outer execution owner emits the completion log; inner layers log only an
  independently useful semantic event.

## Related Leaves

- [ddd-collaboration.md](ddd-collaboration.md) for published APIs, Domain
  Events, and Integration Messages.
- [database.md](database.md) for MySQL schema, SQL, migration, and persistence.
