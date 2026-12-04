---
name: ddd-typescript-application
description: TypeScript House Style for the Application entry, use cases, assemblers, and queries.
---

# TypeScript Application Layer

## Applies When

Load this leaf when a TypeScript use case, entry, assembler, Application DTO,
Query Repository, or Application Port is touched.

## Application Entry and Assembler

Use one `Application` class in `application/application.ts`, following the
[shared Application shape](ddd-core.md#application-and-transport-shape).
Its named methods implement use cases directly. Extract cohesive collaborators
into responsibility-named files when they isolate substantial coordination.

When the [shared assembler rule](ddd-core.md#application-and-transport-shape)
applies, `application/assembler.ts` maps existing Application DTO and Domain
state. DTOs are `Readonly` values; new objects enter through the Domain Factory.
Name the functions `assemble<Object>DTO()` (DTO to Domain) and
`assemble<Object>Entity()` (Domain to DTO).

## Use Case Shape

Use-case inputs and results use readonly structural types. A use case that runs
a command loads the Aggregate, runs the command, and saves it. Domain remains
transaction-unaware.

Event flows use
[ddd-typescript-events-messages.md](ddd-typescript-events-messages.md). Tasks
use [ddd-typescript-taskqueue.md](ddd-typescript-taskqueue.md).

## Query Shape

Expose reads as Application methods, or a query object chosen by the
[shared read-side rule](ddd-core.md#application-and-transport-shape), returning
readonly read models through an asynchronous Application-owned Query
Repository.

## Verification

Use real use cases and Domain objects with focused typed fakes. Prove mapping,
semantic call order, and immutable results.
