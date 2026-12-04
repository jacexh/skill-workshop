---
name: ddd-typescript-events-messages
description: TypeScript House Style for Domain Events, Integration Messages, and Kafka adapters.
---

# TypeScript Events and Integration Messages

## Applies When

Load this leaf only when an Aggregate records a Domain Event or the code
publishes, sends, or receives an Integration Message. Load
[ddd-collaboration.md](ddd-collaboration.md) for the cross-language ownership
and mapping contract.

## Domain Event Shape

Domain Events are readonly Domain values and remain inside their producing
context. An event carries the affected identities, the established facts, and
its occurrence time. The command records the event. For a request-scoped Aggregate, Application
drains the events after the save and dispatches them, best-effort.

Place same-context handlers under `application/event-handlers/`. A publishing
handler may import its own producer-owned generated type and maps fields
explicitly. Name a handler `<Reaction>On<Event>`, such as
`PrepareProfileOnUserRegistered`.

Composition registers the handler against the concrete event type. Provider
envelopes remain outside this local handler.

## Integration Contract Shape

- Source contracts live under `proto/<owner>/`; generated Protobuf-ES output
  lives under root `gen/`.
- A published Integration Message uses the producer namespace.
- A message to another context uses the receiver namespace and goes through
  the Application Port named after it, plus Infrastructure mapping.
- A subscriber decodes one generated payload and delegates to one Application
  use case.

Use a stable message key for the ordering scope. Propagate message ID,
contract kind/version, occurrence time, correlation identity, and W3C
trace context in the envelope or headers. Payloads contain the promised facts.

## Kafka Adapter

Use the `@confluentinc/kafka-javascript` promisified API. Platform owns
connection, producer/consumer registration, polling, provider disposition,
group configuration, and shutdown.

The adopted Node 24/pnpm combination requires an explicit compatibility check
in the target image before Kafka code is merged: locked install, real
producer/consumer smoke, and clean worker shutdown. Record that evidence with
the change.

## Verification

Test event recording, Application mapping with real generated types,
subscriber one-call delegation, and contract compatibility. Use the real Kafka
boundary when serialization, registration, keying, disposition, or lifecycle is
touched.
