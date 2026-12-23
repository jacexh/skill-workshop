---
name: using-house-style
description: Use when writing backend code in Go, with or without a DDD design.
---

House Style is how Go backend code is written: as a go-jimu service. The `jimu` CLI is pinned in the service's `go.mod` and holds the layout, the libraries, the rules, and their reasons at the version the service uses, so this skill repeats none of them. It leads to jimu, maps a design onto it, and adds what jimu cannot check. What the code must do comes from the request, and from the design files when `docs/ddd-expert/` covers that code; a business fact that neither states is the user's to answer.

## Process

1. Follow the project's own decisions and existing conventions first. House Style fills what they leave open.

2. Enter through jimu. In a service whose `go.mod` lists `github.com/go-jimu/jimu` as a tool, run `go tool jimu explain workflow` and work as it says. Start a new service with `go run github.com/go-jimu/jimu@latest new <module>`, which names the same next step. Its `--database` is `mysql` or `postgresql`: the choice is the project's, so ask the user when neither the request nor the project states it. A Go project that is no go-jimu service keeps its own layout, and takes from this skill the mechanisms and the database rules below.

3. Realize each item of a design by the table below. Without a design, enter the table by what the code needs.

4. Load [database.md](database.md) when the change writes SQL, designs an index, or changes a schema, and with it the leaf of the service's database: [mysql.md](mysql.md) or [postgresql.md](postgresql.md).

5. The change is done when `make verify` passes, with `make integration` and the evidence of [database.md](database.md) when SQL, the schema, or a Repository changed.

## From the design to jimu

`go tool jimu explain` lists the topics and rule groups of the pinned version; where it differs from this table, it is right, and where it lacks a command of this table, `explain workflow` says how that version does the same. In the table, `explain <name>` and `add ...` are subcommands of `go tool jimu`. A topic is one section of a document: read the whole document when the change touches its rules.

| In the design | In the service |
|---|---|
| Bounded Context | `go tool jimu add context <name>`. The context it generates is the reference shape for every layer. |
| Aggregate Root, its commands, states, invariants, and Inner Concepts; a Domain Service | The context's `domain` package: `explain aggregates`, and `explain aggregate-boundaries` when a rule spans Aggregates. A state table that warrants a state machine follows `go doc github.com/go-jimu/components/fsm`. |
| Query Repository | `explain read-models`, within `explain persistence` |
| An endpoint that serves users or another context | The context's `transport`, as generated: `explain contexts` for its contract, `explain layers` for the handler |
| Application Port, Domain-owned Port | `explain ports` |
| Policy on a Domain Event of this context | An Event Handler. `explain best-effort-vs-must-run` decides its kind; a must-run one needs `add capability outbox --context <name>`. |
| Policy on an event of another context, or a fact this context publishes to others | An Integration Message: `add capability messaging --context <name>` |
| Policy on the schedule, or work deferred past the request | A task: `add capability tasks --context <name>`, and `explain polling-deadlines` when it waits for an outcome decided elsewhere |
| A command that its caller retries under one key | `add capability idempotency --context <name>` |
| The transaction of a use case, and its locking | `explain transactions` |
| A change to a schema or a published contract | `explain expand-contract`, with [database.md](database.md) |

## Technical mechanisms

A technical mechanism meets a delivery constraint such as volume, latency, or availability without changing what the code means: caching, retry, circuit breaking, rate limiting, batching, or read replicas. Place it inside the adapter behind the seam that owns the affected access, as a wrapping adapter of the same contract.

| Mechanism | Seam | Constraint |
|---|---|---|
| Aggregate read cache | Repository adapter | `Get` reads through the cache and `Save` invalidates it; the concurrency check stays against the source of truth |
| Read model cache | Query Repository adapter | Freshness follows the delivery constraint |
| External call cache, retry, circuit breaker | Port adapter | Technical failure stays an execution outcome |
| Protocol rate limit or request deduplication | Transport middleware or the runtime | Business idempotency belongs to the design |

A mechanism that fits behind no existing seam changes the design: report it as a gap.
