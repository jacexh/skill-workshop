---
name: ddd-golang-anti-corruption-layer
description: Go House Style for outbound adapters: Domain-owned and Application Port adapters and the ACLs that translate to another context or external system.
---

# Go Anti-Corruption Layer

## Applies When

Load this guide when an adapter of a Domain-owned Port or Application Port
changes, including a call to another context or an external system.

```text
domain or application Port  ->  infrastructure/<port>.go or <context>_acl.go  ->  external contract
```

## Placement

A Port's contract lives beside the code that calls it
([Aggregate](ddd-golang-aggregate.md#domain-owned-port), [Application
Service](ddd-golang-application-service.md#application-ports)). Its adapter
lives in the context's `infrastructure/`: `<port>.go`, named after the Port, or
`<context>_acl.go` when the authority is another context. It asserts the Port at
compile time and is provided by the context module.

## Translation

The adapter translates in both directions: the Port's Domain or Application
language into the authority's contract, and the result back. Generated clients,
credentials, serialization, and fulfillment policy stay in the adapter; the
authority's types never cross the Port. Shared engines and provider clients
arrive from `internal/pkg`.

A message that asks another context to act is built in the receiver's contract
and published as [Integration
Message](ddd-golang-integration-message.md#sending-to-another-context)
describes.

Caching, retry, or circuit breaking of the external call wraps the adapter,
behind the same Port ([ddd-core.md](ddd-core.md)).

## Verification

Verify the Port result, the contract translation in both directions, and the
affected fulfillment policy at the provider boundary, with a protocol-faithful
fake of the authority.
