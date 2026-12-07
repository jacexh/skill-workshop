---
name: ddd-golang-transactions
description: Go House Style for local transaction scope and Repository participation.
---

# Go Local Transactions

## Applies When

Load when a use case or Infrastructure worker owns a local transaction
([Local Transactions](ddd-core.md#local-transactions)), or a Repository
participates in one. Use the
[ordinary persistence guide](ddd-golang-persistence.md) for shared mapping
rules.

Transactions use `github.com/go-jimu/components/transaction` and, on xorm,
`github.com/go-jimu/contrib/transaction/xorm`. Their `go doc` owns nesting, ctx
lifetime, hooks, and error semantics.

## Application Scope

Application receives `transaction.Transactor` and calls `Within` once, scoped by [Local Transactions](ddd-core.md#local-transactions):

- **Optimistic (default)**: load the Root and invoke the command first, then open `Within` around saving the Root through its Repository together with its companion writes (such as dispatching drained events to the Outbox per [ddd-golang-events.md](ddd-golang-events.md#handler-kinds)).
- **Pessimistic (`FOR UPDATE`)**: open `Within` around the locked load, the in-memory command, and the writes ([database.md](database.md#pessimistic-locking)).

Pass the callback's ctx unchanged to every participating adapter, and return any step's error.

The callback holds database work (plus the in-memory command under `FOR UPDATE`). Effects outside the database run after commit, through the Outbox's Relay. Return the successful result once `Within` commits.

`ErrConflict` and `ErrOutcomeUnknown` follow the recovery the package documents. Without an idempotency key, return them for Transport to map.

## Repository Participation

Runtime builds one transaction Manager per database from its technology adapter and binds it as `transaction.Transactor`. Every Repository and Query Repository adapter on that database resolves its session from ctx through the adapter (`DB.Session(ctx)` on xorm), then runs the [ordinary Repository](ddd-golang-persistence.md#ordinary-one-root-repository) statements on that session.

A multi-statement one-Root save or load (such as an Aggregate spread over several tables) runs in the Manager's `WithinOrJoin`, so writes stay atomic and multi-`SELECT` loads read one snapshot. A standalone Infrastructure or Runtime operation that owns its own transaction (such as an Outbox `Claim`) calls `Within` directly. `Within` and `WithinOrJoin` own every transaction's lifecycle.

## Verification

For changed orchestration, use real Domain behavior and focused Repository
fakes to check the `Within` boundary: under optimistic concurrency, load and
command run before `Within` and `Within` encloses only the bound writes; under
pessimistic `FOR UPDATE`, one `Within` encloses locked load, command, and
writes. For changed transaction participation, use real Repository adapters
and MySQL: a fresh observer sees all bound writes after commit and none when
a later step fails, and multi-statement multi-table loads read one snapshot.
Callback fakes do not prove physical enlistment.
