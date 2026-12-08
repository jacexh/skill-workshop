---
name: ddd-golang-application-service
description: Go House Style for the Application Service chain: Application entry, use cases, DTO assembly, Application Ports, transaction scope, and idempotency.
---

# Go Application Service

## Applies When

Load this guide for a use case, the Application entry or assembler, an
Application Port contract, a transaction scope, or an idempotency key.

## Boundary and Allowed Exceptions

Application owns transport-neutral use-case inputs, results, and DTOs, and
imports Domain and go-jimu contracts, with two narrow exceptions:

- when the context uses the Task Queue, `application/task` may import its own
  generated `gen/<context>/task/v1` payload schema and use
  `github.com/go-jimu/components/task` types such as `Definition` and `Enqueuer`
  to construct protobuf-backed tasks;
- when a use case requires an Application transaction scope ([Local
  Transactions](ddd-core.md#local-transactions)), an Application method calls
  `Within` on `transaction.Transactor` ([Transaction
  Scope](#transaction-scope)), and a must-run Event Handler may call
`outbox.MarkDone` inside its own `Within` ([Domain
Event](ddd-golang-domain-event.md#handler-shape)).

Publishing an Integration Message is a translation in Infrastructure
([Integration Message](ddd-golang-integration-message.md#publication)), so
Application never imports an Integration Message contract it publishes.

## Application Entry

Keep one `Application` type in `application/application.go`, following the
[shared Application shape](ddd-core.md#application-and-transport-shape). Put its
use-case methods and input/result types in files named for their cohesive
responsibility, all in package `application`.

`NewApplication` receives each dependency, such as the Repository, as a
parameter and only assigns it to an unexported field. Add a Query Repository
field when Application query methods need one, or a query object when the
[read-side placement rule](ddd-core.md#application-and-transport-shape) selects
one. The [context module](ddd-golang-bounded-context.md#context-module) owns Fx
wiring and binds Event Handlers, Message Handlers, Task Handlers, and
publications.

## Conditional `assembler.go`

When the context maps whole Domain Entities to or from Application DTOs,
`application/assembler.go` owns that pure mapping, following the [shared
assembler rule](ddd-core.md#application-and-transport-shape). The DTO type
carries the Entity's name in package `application`, such as `application.User`.
Use the house naming consistently; each function returns `nil` for a `nil`
input:

```go
func AssembleUserDTO(dto *User) *domain.User       // existing DTO state -> Entity
func AssembleUserEntity(entity *domain.User) *User // Entity -> DTO
```

The assembler maps only Domain Entities and Application DTOs, with no logging,
I/O, transaction, or business branch. DTO-to-Entity assembly restores existing
data and is followed by Domain validation before behavior; creation goes through
the Domain Factory.

## Use Cases That Run a Command

A named Application method creates or loads the Aggregate, runs its command, and
saves it.

The method takes `(ctx, cmd)` with an input type named for its intent, such as
`CreateUser`, and returns a minimal result type, such as `CreatedUser`, built
from the saved Aggregate. A use case that creates an Aggregate calls the Domain
Factory, saves through the Repository, and returns the zero result with any
error. When the Aggregate records Domain Events, the use case drains and
dispatches them as [Domain Event](ddd-golang-domain-event.md#dispatch)
describes.

Reads go through a Query Repository by the [shared read-side
rule](ddd-core.md#application-and-transport-shape), as
[Query](ddd-golang-query.md) describes.

## Application Ports

Place each Application Port beside the use cases that call it, under the name
the design gives it with a `Port` suffix, such as `CardChargingPort`; keep
provider-mechanism names on Infrastructure implementations, which follow
[Anti-Corruption Layer](ddd-golang-anti-corruption-layer.md).

## Transaction Scope

Application owns the use-case transaction scope ([Local
Transactions](ddd-core.md#local-transactions)); Infrastructure owns how, as
[Repository](ddd-golang-repository.md#transaction-participation) describes.
Application receives `transaction.Transactor`
(`github.com/go-jimu/components/transaction`) and calls `Within` once; its
`go doc` owns nesting, ctx lifetime, hooks, and error semantics.

- **Optimistic (default)**: load the Root and invoke the command first, then
  open `Within` around saving the Root through its Repository together with its
  companion writes, such as dispatching drained events to the Outbox.
- **Pessimistic (`FOR UPDATE`)**: open `Within` around the locked load, the
  in-memory command, and the writes
  ([database.md](database.md#pessimistic-locking)).

Pass the callback's ctx unchanged to every participating adapter, and return any
step's error. The callback holds database work only (plus the in-memory command
under `FOR UPDATE`); effects outside the database run after commit, through an
Event Handler. Return the successful result once `Within` commits.

A command with an idempotency key runs its writes through `idempotency.DoWithin`
(or `Guard.ExecuteWithin`), which opens the scope and binds the response record
to it; the use case then calls no `Within` of its own. The Guard is built once
in `internal/pkg` with the `github.com/go-jimu/contrib/idempotency/xorm` store,
its purge loop joins the Group ([Shutdown](ddd-golang-runtime.md#shutdown)), and
its table ships as a migration of the store's schema.

`ErrConflict` and `ErrOutcomeUnknown` follow the recovery the package documents.
Without an idempotency key, return them for Transport to map.

## Verification

Test use cases with real Domain objects and focused fakes for Repository, Query
Repository, and Application Ports. Cover orchestration and stable errors. For a
changed scope, check the `Within` boundary: under optimistic concurrency, load
and command run before `Within` and `Within` encloses only the bound writes;
under pessimistic `FOR UPDATE`, one `Within` encloses the locked load, command,
and writes.
