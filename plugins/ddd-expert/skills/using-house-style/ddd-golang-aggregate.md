---
name: ddd-golang-aggregate
description: Go House Style for Aggregate Roots, Entities, Value Objects, Factories, validation, Domain Services, and Domain-owned Port contracts.
---

# Go Aggregate

## Applies When

Load this guide when a Go Aggregate Root, Entity, Value Object, Factory, Domain
Service, or Domain-owned Port contract is touched. Persisting the Aggregate
continues in [Repository](ddd-golang-repository.md), its events in [Domain
Event](ddd-golang-domain-event.md), and a `components/fsm` lifecycle in
[FSM](ddd-golang-fsm.md).

## Aggregate Shape and Mapping Surface

Place an Aggregate in `internal/business/<context>/domain/<aggregate>.go`, and
other Domain code in semantic files such as `pricing.go` or `subscription.go`.

This house style permits exported Domain fields so hand-written assemblers and
converters can mechanically map existing state:

- export is a representation surface, not a business behavior API;
- Application, Transport and Infrastructure must not branch on exported fields
  to make Domain decisions or assign them to perform a state transition;
- new Aggregates are created through `domain.NewXxx` or another Domain-named
  Factory, never by copying a DTO into a struct literal;
- `application/assembler.go` and `infrastructure/convert.go` may restore
  existing state with a struct literal, then call `Validate()`;
- mutable slices, maps and pointers are copied at the mapping boundary so a
  caller cannot mutate Aggregate state through an alias;
- Domain structs may carry `validate` tags, but never protobuf, HTTP or ORM
  tags. JSON tags appear only on Domain Events the Outbox stores.

Every command of a Root, and every rule of an inner Entity, is a method on that
type's receiver. A package function is only for construction, an ownerless pure
calculation, or a private algorithm called by the owning method.

A Factory such as `NewUser` assigns a new UUIDv7 identity, normalizes its
inputs, and returns the result of `Validate()`. `Validate()` runs one
package-level `validator.New()` instance over the struct's `validate` tags and
wraps any failure with the Aggregate's sentinel error, such as `ErrInvalidUser`,
through `%w`. A behavior method such as `Rename` validates its own input and
returns that sentinel before it changes state.

`validator/v10` is the single validator for business data represented as a
Domain Entity or Value Object. Application DTOs and persistence DOs do not
duplicate its tags. Cross-field invariants, state transitions, authorization
facts and external evidence remain explicit Domain code; tags do not replace
them.

Technical audit timestamps stay in the DO. Put time in Domain only when business
behavior uses it, and pass the authoritative time into the operation when
determinism matters.

## Entity and Value Object

An Entity's exported fields follow the same mapping-only rule as the root, and
its mutations stay behind Domain methods reached through the root. A Value
Object's methods return a new value.

## Domain Service

A Domain Service has a semantic filename, reads the Roots it is given, and
returns its decision; it assigns no exported state.

## Domain-owned Port

Declare each Domain-owned Port as a narrow interface beside the Domain code that
calls it. Its adapter follows [Anti-Corruption
Layer](ddd-golang-anti-corruption-layer.md).

## Import Boundary and Verification

Domain imports the standard library and applicable Domain-focused packages such
as `validator/v10`, `google/uuid`, `components/event`, `components/fsm`, and an
external [Published Language
package](ddd-golang-bounded-context.md#boundaries-between-contexts), and nothing
else.

Test Factories, `Validate`, Aggregate invariants, state transitions, Domain
Service decisions, and no-op commands directly. Domain tests use real objects; a
Domain-owned Port may use one focused fake.
