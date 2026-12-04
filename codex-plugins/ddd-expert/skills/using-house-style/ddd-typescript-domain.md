---
name: ddd-typescript-domain
description: TypeScript House Style for Aggregate Roots, Entities, Value Objects, Domain Services, Domain-owned Ports, and Repository contracts.
---

# TypeScript Domain Layer

## Applies When

Load this leaf when TypeScript Domain objects or their Repository
contracts are touched.

## Placement and Shape

Place Domain code under `src/business/<context>/domain/`. Aggregates and
Entities use classes with ECMAScript private state and a named method per
command. Read accessors exist for mapping, identity, and safe result creation.
Copy mutable inputs and outputs.

Factories establish valid new state. `reconstitute()` restores and validates
existing state without creation behavior. Application supplies an explicit UTC
instant when a business operation needs time.

Every state runs one validation: the private constructor validates for
Factories and `reconstitute()`, and a behavior validates its next state before
replacing `#state`, so a rejected change leaves the object unchanged. A Factory
assigns new identity with UUIDv7 and version `0`; `reconstitute()` rejects a
version below `1`.

Value Objects are immutable values with valid-at-construction factories and
explicit value equality. Protocol decoding and persistence conversion remain at
outer boundaries.

## Lifecycle Shape

For the default request-scoped optimistic lifecycle, a new Root uses version
`0`, Infrastructure stores version `1`, and `save()` leaves the loaded instance
stale. When the project keeps an Aggregate live in memory, the live object remains authoritative
and persistence accepts an immutable snapshot/checkpoint.

## Domain-owned Port

Declare each Domain-owned Port as a narrow interface beside the Domain code
that calls it.

## Repository Contract

Place one write interface beside each Aggregate Root, with `get(id)` resolving
`null` for a missing Root, `save(root)`, and its concurrency error. Reads use
an Application Query Repository.

## Verification

Test creation, reconstitution, invariants, transitions, Value Object equality,
Domain Services, Domain-owned Ports with focused fakes, and
event recording with real objects. Type-level assertions supplement rather than
replace runtime behavior evidence.
