---
name: ddd-python-domain
description: Python House Style for Aggregate Roots, Entities, Value Objects, Domain Services, Domain-owned Ports, and Repository contracts.
---

# Python Domain Layer

## Applies When

Load this leaf when Python Domain objects or their Repository contracts
are touched.

## Placement

Place Domain code under `src/<service>/business/<context>/domain/`. Use semantic
filenames such as `subscription.py` or `pricing.py`; put one Root's write
Repository `Protocol` beside that Root. Domain modules import the standard
library and Domain-focused packages only.

## Aggregate and Value Shape

- Mutable Aggregates and Entities use normal classes with leading-underscore
  state and read-only mapping properties.
- Factories establish valid new state. `reconstitute()` restores valid existing
  state and records no creation behavior.
- Each command is a named method; outer layers read properties only for
  mapping, identity, and safe result construction.
- Value Objects use frozen slotted dataclasses, normalize in `__post_init__`,
  and have value equality.
- Business datetimes are timezone-aware and normalized to UTC.
- Aggregates declare `__slots__`, take keyword-only constructor arguments, and
  validate in the constructor, so Factories and `reconstitute()` both validate.
  A Factory assigns new identity with `uuid7()`.
- Closed Domain values use plain `Enum`, translated via `.value` at mapping
  boundaries; `IntEnum` or `StrEnum` only when primitive substitutability is
  part of the Ubiquitous Language.

Pydantic and SQLAlchemy types remain outside Domain.

## Lifecycle Realization

For the default request-scoped optimistic lifecycle, a new Root has version
`0`, Infrastructure inserts stored version `1`, and `save()` leaves the loaded
instance stale. Reload before a later mutation.

When the project keeps an Aggregate live in memory, the live instance remains authoritative and
persistence receives an immutable snapshot/checkpoint. Serialize live behavior
through a single-owner mechanism; a checkpoint token is a persistence
detail.

## Domain Service

Domain Services are synchronous.

## Domain-owned Port

Declare each Domain-owned Port as a narrow `Protocol` beside the Domain code
that calls it.

## Repository

The Repository `Protocol` exposes `get(root_id) -> Root` and
`save(root) -> None`.

## Verification

Test factories, reconstitution, invariants, transitions, Value Object equality,
Domain Service decisions, and event recording with real Domain
objects. A focused fake is reserved for a Domain-owned Port.
