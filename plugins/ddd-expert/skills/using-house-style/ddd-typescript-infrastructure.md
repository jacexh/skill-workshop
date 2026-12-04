---
name: ddd-typescript-infrastructure
description: TypeScript House Style for Kysely persistence, Query Repositories, and Port adapters.
---

# TypeScript Infrastructure Layer

## Applies When

Load this leaf when TypeScript persistence, a Query Repository adapter, or a
Port adapter or ACL is touched. Load
[database.md](database.md) for MySQL schema and SQL shape.

## Placement and Conversion

Use `src/business/<context>/infrastructure/persistence/` for Kysely database
types, conversion, Repository, and Query Repository adapters. Runtime creates one
Kysely/mysql2 pool per database and injects it.

Kysely table interfaces describe adapter types; ordered `migrations/*.sql` are
the schema authority. DECIMAL and unsafe BIGINT values remain strings until an
explicit boundary conversion.

Conversion performs explicit mechanical mapping, copies mutable values, and
calls Domain reconstitution for existing state. The row type `<Object>DO` is a
`Pick` of the selected `Selectable` columns; `convert<Object>DO()` maps a row to
Domain and `convert<Object>Entity()` maps Domain to writable columns.

## Repository

For the request-scoped optimistic lifecycle, `save()` inserts when the
in-memory version is `0`; otherwise it runs a version-guarded update that
increments the stored version and raises the stable concurrency error unless
exactly one row changed. Column values follow the [database.md](database.md)
version and timestamp rules, with timestamps from an injected clock.

Query Repositories select explicit columns, apply stable indexed order, and
return readonly Application DTOs. Port adapters, ACLs when the authority is
another context, fulfill Domain-owned Ports and Application Ports through one
or more provider or generated contracts. The adapter owns source composition
and fulfillment policy; Platform
owns credentials, client lifecycle, and policy configuration. Preserve the
first external error in `cause` while translating to a stable inner error.

## Verification

For changed MySQL persistence or query behavior, apply root migrations and use
Testcontainers MySQL to cover the affected mapping, version/conflict,
transaction, filtering, runtime-type, ordering/cursor, or error-translation
behavior.

For a changed outbound adapter, verify its Domain result, contract translation,
and affected fulfillment policy at that provider boundary. An outbound-only
change does not require MySQL evidence.
