---
name: ddd-golang-application
description: Go House Style for the bounded-context Application entry, use cases, DTO assembly, transactions, and Application Ports.
---

# Go Application Layer

## Applies When

Application implements use cases. It coordinates Domain behavior and ports without knowing whether a caller is ConnectRPC, HTTP, an Integration Message or a task processor.

## Boundary and Allowed Exceptions

Application owns transport-neutral use-case inputs, results, and DTOs. It must not import ConnectRPC, RPC generated types, xorm sessions, Kafka, Asynq, Redis, Fx or server lifecycle APIs.

Three narrow exceptions do not collapse the layer boundary:

- a producer-side `application/eventhandler` may map its own Domain Event to the same bounded context's generated Integration Message contract under `gen/<context>/integration/...` and publish it through `github.com/go-jimu/components/ddd/message.Publisher`;
- when the context uses the Task Queue, `application/task` may import its own generated `gen/<context>/task/v1` payload schema and use `github.com/go-jimu/components/taskqueue` types such as `Definition` and `Enqueuer` to construct protobuf-backed tasks;
- when a use case requires an Application transaction scope ([Local Transactions](ddd-core.md#local-transactions)), an Application method calls `Within` on `transaction.Transactor` ([ddd-golang-transactions.md](ddd-golang-transactions.md)).

Generated RPC types remain Transport. Kafka and Asynq types remain Runtime. A call to another context goes through its Application Port; the Infrastructure ACL maps it to that context's generated contract.

## Application Entry

Keep one `Application` type in `application/application.go`, following the
[shared Application shape](ddd-core.md#application-and-transport-shape).
Put its use-case methods and input/result types in files named for their cohesive
responsibility, all in package `application`.

`NewApplication` receives each dependency, such as the Repository, as a
parameter and only assigns it to an unexported field. Add a Query Repository
field when Application query methods need one, or a query object when the
[read-side placement rule](ddd-core.md#application-and-transport-shape) selects
one. Runtime owns Fx wiring and separate event-handler, message-subscriber, and
task-processor registration.

## Conditional `assembler.go`

When the context maps whole Domain Entities to or from Application DTOs, `application/assembler.go` owns that pure mapping, following the [shared assembler rule](ddd-core.md#application-and-transport-shape). The DTO type carries the Entity's name in package `application`, such as `application.User`. Use the house naming consistently; each function returns `nil` for a `nil` input:

```go
func AssembleUserDTO(dto *User) *domain.User       // existing DTO state -> Entity
func AssembleUserEntity(entity *domain.User) *User // Entity -> DTO
```

The assembler has no logging, I/O, transaction or business branch. It does not map protobuf or DO types. DTO-to-Entity assembly is for existing data and is followed by Domain validation before behavior. A create-user use case calls `domain.NewUser(...)`; it never calls `AssembleUserDTO` to bypass Factory rules or creation events.

Persistence mapping belongs in `infrastructure/convert.go` and follows the analogous `DO <-> Domain Entity` shape.

## Use Cases That Run a Command

A named Application method creates or loads the Aggregate, runs its command, and saves it. Domain owns validation of command-side business values.

The method takes `(ctx, cmd)` with an input type named for its intent, such as
`CreateUser`, and returns a minimal result type, such as `CreatedUser`, built
from the saved Aggregate. A use case that creates an Aggregate calls the Domain
Factory, saves through the Repository, and returns the zero
result with any error.

When the Aggregate records Domain Events, add
[`ddd-golang-events.md`](ddd-golang-events.md); when the use case requires a
local transaction scope, add
[`ddd-golang-transactions.md`](ddd-golang-transactions.md). Integration
Messages use [`ddd-golang-messages.md`](ddd-golang-messages.md).

## Read Models

Place reads by the [shared read-side rule](ddd-core.md#application-and-transport-shape), through a Query Repository; the [read-side guide](ddd-golang-cqrs.md) owns their shapes.

Transport never calls a Repository or Query Repository directly.

## Application Ports and Transactions

Place each Application Port beside the use cases that call it, under the name the design gives it with a `Port` suffix, such as `CardChargingPort`; keep provider-mechanism names on Infrastructure implementations. Do not wrap an adopted go-jimu port with a same-shape local interface.

Application owns the use-case transaction scope ([Local Transactions](ddd-core.md#local-transactions)); Infrastructure owns how. A single-Aggregate Repository may hide its storage transaction only when no Application scope is active; under an active scope it joins the current transaction. Raw `xorm.Session` never enters Application.

## Tests

Test use cases with real Domain objects and focused fakes for Repository,
Query Repository, and Application Ports. Cover orchestration and stable errors.
Outbox behavior follows the transaction guide. Event behavior follows the event
leaf.

## File Shape

```text
application/
  application.go
  assembler.go                 # when whole Entity <-> DTO mapping exists
  <responsibility>.go          # Application methods and input/result types
  query/                      # distinct read models/contracts or cohesive queries, when needed
  eventhandler/<event>.go      # Event Handlers of this context's Domain Events
  task/<task>.go               # TaskType, Definition, protobuf-backed constructor
```

ConnectRPC handlers, Integration Message subscribers and task processors belong to Transport, not Application.
