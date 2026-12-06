---
name: ddd-golang-transactions
description: Go House Style for Application transaction scope and Repository participation in one local transaction.
---

# Go Local Transactions

## Applies When

Load when an Application use case runs in one local transaction: a use case
that saves its Aggregate and dispatches its Domain Events to the Outbox
([ddd-golang-events.md](ddd-golang-events.md#handler-kinds)). Use the
[ordinary persistence guide](ddd-golang-persistence.md) for shared mapping
rules.

Transactions use `github.com/go-jimu/components/transaction` and, on xorm,
`github.com/go-jimu/contrib/transaction/xorm`. Their `go doc` owns nesting, ctx
lifetime, hooks, and error semantics.

## Application Scope

Application receives `transaction.Transactor`. It loads the Root and invokes the command first, then calls `Within` once, scoped by [Local Transactions](ddd-core.md#local-transactions). Inside its callback it:

1. passes the derived ctx unchanged to the Repository and to the Outbox;
2. saves the Root through its Repository, then dispatches the drained events; and
3. returns an error for a failed save or dispatch, so the whole scope rolls back.

The callback holds database work only. Effects outside the database run after commit, through the Outbox's Relay. Return the successful result once `Within` commits.

`ErrConflict` and `ErrOutcomeUnknown` follow the recovery the package documents. Without an idempotency key, return them for Transport to map.

`transaction.Transactor` is a shared technical execution contract, not an Application Port: Application depends on it directly, and provider handles such as `*xorm.Session` stay in Infrastructure.

## Repository Participation

Runtime builds one transaction Manager per database from its technology adapter and binds it as `transaction.Transactor`. Every Repository and Query Repository adapter on that database resolves its session from ctx through the adapter (`DB.Session(ctx)` on xorm), then runs the [ordinary Repository](ddd-golang-persistence.md#ordinary-one-root-repository) statements on that session.

A one-Root write of several statements, such as an Aggregate spread over several tables, runs in the adapter's `WithinOrJoin`; `Within` and `WithinOrJoin` own every transaction's lifecycle.

## Verification

For changed orchestration, use real Domain behavior and focused Repository
fakes to check that one `Within` encloses the save and the dispatch, and the load and the command run before it. For changed transaction participation, use real Repository
adapters and MySQL. A fresh observer sees the Aggregate and its Outbox record after
commit, and neither when a later step fails. Callback fakes do not prove physical enlistment.
