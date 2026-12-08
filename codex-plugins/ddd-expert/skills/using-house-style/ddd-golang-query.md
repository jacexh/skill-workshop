---
name: ddd-golang-query
description: Go House Style for the read-side chain, from Query Repository contract and read models through the xorm adapter to the query use case.
---

# Go Query

## Applies When

Load this guide when the code contains a Query Repository or an Application read
model. Every read goes through a Query Repository: one per Aggregate Root,
shared by every client, plus each cross-Aggregate one that `design.md` lists.

```text
application/query (contract, read models, query object)  ->  infrastructure/<source>_query_repository.go  ->  MySQL
```

## Query Repository Contract

Declare each contract under its design name in `application/query/`, beside its
read models.

Each operation takes a filter value, such as `ListUsersFilter`, and returns a
consumer-named read model, such as `UserPage` with its `Items` and `NextCursor`.

Application query methods or cohesive query objects depend on that interface and
return read models.

## Infrastructure Adapter

Infrastructure implements the contracts per read data source: one xorm struct in
`infrastructure/<source>_query_repository.go` may implement several, asserting
each at compile time, with its methods split across files by read concern.
Select explicit columns, aliases, filters, and stable indexed order. Map query
rows directly into read models, never through an Aggregate.

Read `Limit+1` rows to derive the next cursor. The adapter resolves its session
like the write Repository on the same database
([Repository](ddd-golang-repository.md#transaction-participation)), and maps
rows with converters in `convert.go`, such as `userReadModelFromDO`.

A projection that the design does not list is a gap: report it rather than write
one.

## Verification

Application tests use a focused typed fake and verify immutable results.
Transport tests prove filter/cursor mapping and one delegation. MySQL
integration tests apply root migrations and prove explicit columns, filters,
stable order, cursor boundaries, runtime value types, DTO mapping, and the
representative query plan/index from [database.md](database.md).
