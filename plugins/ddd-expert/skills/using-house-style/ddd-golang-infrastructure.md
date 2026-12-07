---
name: ddd-golang-infrastructure
description: Go adapter boundaries and routing for persistence, transactions, Domain-owned and Application Ports, and provider errors.
---

# Go Infrastructure Layer

## Applies When

Infrastructure implements Domain-owned Ports and Application Ports and owns external mechanisms. For MySQL persistence in this House Style, use `xorm.io/xorm` with `github.com/go-sql-driver/mysql`.

## Responsibility And File Shape

```text
internal/business/<context>/infrastructure/
  do.go                    # private xorm Data Objects
  convert.go               # pure DO <-> exported Domain/read-model mapping
  <aggregate>_repository.go
  query_repository.go      # one struct per read data source, implementing its Query Repository contracts
  <port>_adapter.go        # Domain-owned Port or outbound provider adapter
  <context>_acl.go         # Application Port adapter to another context
```

- Data Objects describe persistence, not Domain behavior. Mandatory columns and physical types follow [database.md](database.md); the persistence guide owns their Go mapping.
- `convert.go` performs pure mechanical mapping. It does no I/O, logging, transaction control, authorization, or business decisions.
- A Repository adapter persists one Aggregate Root and its owned state.
- A Query Repository adapter implements its Application contract and returns Application read models.
- A Domain-owned Port adapter fulfills its Domain contract from one or more external sources; an Application Port adapter, an ACL when the authority is another context, translates to that authority's contract.
- Compile-time assertions make the implemented inward contract visible.
- Shared engines and provider clients arrive from `internal/pkg`; a bounded-context adapter does not load config or open process-wide clients.

## Select the Adapter Guidance

- For xorm Data Objects, persistence conversion, or write Repositories, read
  [ordinary persistence](ddd-golang-persistence.md) and the affected
  [database rules](database.md).
- For Query Repository SQL and read mapping, read [CQRS](ddd-golang-cqrs.md)
  and the affected database rules; load persistence conversion only if touched.
- When a use case or Infrastructure worker uses a transaction Manager, read
  [transaction participation](ddd-golang-transactions.md).
- For Port adapters or ACLs, use the adapter rules below.

## Outbound Adapters

Infrastructure fulfills Domain-owned Ports and Application Ports through external APIs, Kafka, cache, taskqueue, or other providers. Keep source composition, generated clients, credentials, topics, serialization, and fulfillment policy here.

## Verification

For changed persistence or query behavior, use MySQL-backed integration evidence
for the affected lifecycle, conversion, filtering, ordering, transaction, or
error behavior. Under request-scoped optimistic persistence, exercise affected
version/conflict and stale-Save semantics; under resident checkpoints, exercise
affected snapshot/token and continued-live-authority semantics.

For a changed outbound adapter, verify its Domain result, contract translation,
and affected fulfillment policy at that provider boundary. An outbound-only
change does not require MySQL evidence.
