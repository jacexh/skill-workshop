---
name: ddd-golang-repository
description: Go House Style for the Repository chain, from Domain contract through Data Object, conversion, and xorm adapter to transaction participation.
---

# Go Repository

## Applies When

Load this guide when an Aggregate's Repository contract, Data Object,
conversion, or xorm adapter changes. The schema and SQL follow
[database.md](database.md); the read side follows [Query](ddd-golang-query.md).

```text
domain/repository.go  ->  infrastructure/do.go + convert.go  ->  infrastructure/<aggregate>_repository.go  ->  MySQL
```

## Contract

Place the Repository contract in `domain/repository.go`. It represents a
collection of Aggregate Roots, not a table API:

```go
type Repository interface {
	Get(context.Context, string) (*User, error)
	Save(context.Context, *User) error
}
```

It returns stable not-found and concurrency errors that outer layers classify
with `errors.Is/As`.

An Aggregate is request-scoped unless the project keeps it live in memory;
persistence technology does not select the branch.

- **Request-scoped**: a loaded Aggregate follows the [optimistic
  lifecycle](database.md#request-scoped-optimistic-aggregate-lifecycle), so a
  successful `Save` makes that instance stale.
- **Resident with checkpoints**: the long-lived in-memory Aggregate stays the
  live authority across checkpoints. Its commands are serialized by a mailbox,
  lock, or single owner. The Repository receives an immutable snapshot and
  checkpoint token, and writing it never replaces the resident instance.

## Data Object and Conversion

Keep xorm tags and storage-only fields private to Infrastructure. Name the Data
Object `<aggregate>DO`, unexported, in `do.go`. Tag each field with its column,
such as `xorm:"id pk"`; carry `version`, and `created_at`, `updated_at`, and
`deleted_at` as `database.Timestamp`; return the table name from `TableName()`.
The timestamp representation follows [database.md](database.md), and its
converter lives in the shared database package; Domain never imports a storage
timestamp type.

Name the converters in `convert.go` `userToDO` and `userFromDO`. They copy
slices, such as a hashed password, in both directions. `userFromDO` rejects a
stored `Version < 1` by wrapping the Domain sentinel error with `oops` context,
then returns the result of `Validate()` on the restored Aggregate. Conversion
restores existing state; creation calls the Domain Factory. Mapping is explicit,
without reflection or unsafe setters, and does no I/O, logging, transaction
control, or business decision.

## Adapter

The unexported `userRepository` in `user_repository.go` asserts
`domain.Repository` at compile time, and `NewUserRepository` returns that
interface. It runs one statement per operation, binds external values, selects
intentional columns, filters deleted rows, and wraps provider errors once. Each
wrapped error carries an `operation` attribute named `<aggregate>.<operation>`,
such as `user.get`, and the Aggregate identity.

`Get` and `Save` follow the version, active-row, and affected-row rules of
[database.md](database.md): a new Aggregate (`Version == 0`) inserts with
`deleted_at` at `database.UnixEpoch`, a missing row wraps the Domain not-found
error, and an update that matches no row wraps the Domain concurrency-conflict
error. `Save` rejects a `nil` Aggregate, and `Get` wraps a conversion failure
under its own operation.

## Transaction Participation

A Repository owns the local transaction of its own Root ([Local
Transactions](ddd-core.md#local-transactions)). Without a transaction Manager,
the adapter uses the initialized `*xorm.Engine`, and a multi-statement save or
load of one Aggregate opens its own session and transaction.

Once the database has a transaction Manager, Runtime binds it as
`transaction.Transactor` and every Repository and Query Repository on that
database takes its `*jimuxorm.DB` and resolves its session from ctx with
`DB.Session(ctx)`, so it writes in the caller's transaction when there is one. A
multi-statement save or load, such as an Aggregate spread over several tables,
runs in the Manager's `WithinOrJoin`, so writes stay atomic and loads read one
snapshot.

## Verification

Persistence evidence follows the Verification table of
[database.md](database.md), with real adapters and MySQL; under resident
checkpoints, also the snapshot, token, and continued live authority. For changed
participation, a fresh observer sees every write of the caller's transaction
after commit and none when a later step fails, and multi-table loads read one
snapshot; callback fakes do not prove physical enlistment.
