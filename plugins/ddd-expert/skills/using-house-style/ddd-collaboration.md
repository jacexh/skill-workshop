---
name: ddd-collaboration
description: Language-neutral House Style for published APIs, Domain Events, and Integration Messages.
---

# Collaboration Code Realization

## Applies When

Load this leaf when the code publishes a synchronous API, records or handles a
Domain Event, or sends or receives an Integration Message. The design decides
which Policies and Application Ports exist; this leaf fixes where each part
lives in code.

## Placement

| Concern | Code owner |
|---|---|
| Published request/response contract | Owning context's contract source; generated types end in Transport |
| Record a Domain Event | The command that establishes it |
| Dispatch a Domain Event | Producing Application, after the save |
| Event Handler of a Domain Event of this context | Application |
| Publish an Integration Message to other contexts | The producing context, translated from its Domain Event and sent through the Message Publisher |
| Call another context or an external system | Its Application Port, with an Infrastructure adapter (an ACL for another context) |
| Message Handler of an Integration Message | Receiving Transport |
| Broker clients, polling, acknowledgement, registration, and lifecycle | Infrastructure / Runtime |

Domain Event types stay inside their Bounded Context. Provider envelopes and
metadata stay outside Domain and Application contracts.

## Published Synchronous API

Transport maps generated request values and trusted actor context into one
Application use case, then maps stable outcomes to the public response. Each
consuming context translates the published language at its boundary; generated
service types never enter its Domain.

## Domain Event Shape

- A past-tense name from the Events of `context.md`, and an immutable payload
  holding the facts its Event Handlers need.
- Topics, provider headers, offsets, trace identifiers, and retry state stay
  outside the event.
- An Event Handler delegates to one use case. A published Integration Message is
  translated from a Domain Event in the background, where the active-language
  message leaf places it, and sent through the Message Publisher.
- Handling a Domain Event, publishing it included, is best-effort by default: a
  reaction lost when the process stops stays lost, a risk that most projects
  accept for a simpler design. It is must-run, through the Outbox of the
  active-language leaf, only when the project or the user requires the reaction
  to survive a process stop; the Outbox record then commits with the Aggregate.
  Where that leaf has no Outbox, report the requirement as a decision for the
  project.

## Integration Message Shape

- A message that a context publishes about itself uses a schema that the
  producer owns. Its payload holds stable identities and the occurrence-time
  facts promised to consumers, not an Aggregate snapshot.
- A message that a context sends to ask another context to act goes through the
  Application Port named after the receiver, and uses a schema that the receiver
  owns; the Port's ACL maps the call to it.
- A Message Handler decodes the envelope and generated payload in Transport,
  maps it to one Application use case, delegates once, and returns the result so
  that Runtime applies its acknowledgement policy.

The active-language message leaf defines envelope construction, registry,
provider API, and disposition.
