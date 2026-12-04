---
name: ddd-golang-cqrs
description: Go House Style for Query Repositories and Application read models.
---

# Go Read Side

## Applies When

Load this leaf when the code contains a Query Repository or an Application read
model. Every read goes through a Query Repository: one per Aggregate Root,
shared by every client, plus each cross-Aggregate one that `design.md` lists.

## Query Repository Contract

Declare each contract under its design name in `application/query/`, beside its
read models.

Each operation takes a filter value, such as `ListUsersFilter`, and returns a
consumer-named read model, such as `UserPage` with its `Items` and
`NextCursor`.

Application query methods or cohesive query objects depend on that interface
and return read models.
Transport maps external filters/cursors to the Application filter, delegates
once, and maps the result.

## Infrastructure Adapter

Infrastructure implements the contracts per read data source: one xorm struct in
`infrastructure/query_repository.go` may implement several, asserting each at
compile time, with its methods split across files by read concern. Select
explicit columns, aliases, filters, and stable indexed order. Map query rows
directly into read models; do not reconstitute an Aggregate on this
path.

Read `Limit+1` rows to derive the next cursor, filter deleted rows,
and wrap a provider error once with `oops` and an `operation` attribute.

A projection that the design does not list is a gap: report it rather than
write one.

## Verification

Application tests use a focused typed fake and verify immutable results.
Transport tests prove filter/cursor mapping and one delegation. MySQL integration
tests apply root migrations and prove explicit columns, filters, stable order,
cursor boundaries, runtime value types, DTO mapping, and the representative
query plan/index from [database.md](database.md).
