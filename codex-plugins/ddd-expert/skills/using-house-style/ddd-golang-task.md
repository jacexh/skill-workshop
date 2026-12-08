---
name: ddd-golang-task
description: Go House Style for the internal Task chain, from protobuf payload contract and enqueue through Asynq to the task handler and periodic triggers.
---

# Go Task

## Applies When

A Task Queue is an internal delivery mechanism for deferred Application work,
and for the Event Handlers whose source is the schedule. Use
`github.com/go-jimu/components/task`; Asynq delivers the tasks.

```text
proto/<context>/task/v1  ->  application/task + task.Enqueuer  ->  Asynq  ->  transport/taskhandler  ->  Application
```

Another context reaches this one through an Integration Message, never by
enqueueing its task.

## Responsibility and Placement

| Responsibility | Owner |
|---|---|
| Business eligibility, deadline, and terminal state | Domain |
| Versioned task payload schema | Owning context under `proto/<context>/task/v1` |
| Task kind, definition, and task construction | Application `task` package |
| Enqueue deferred work | Application through `task.Enqueuer` |
| Decode one task and delegate to one use case | Transport `taskhandler` |
| Redis, provider options, worker retry, concurrency, middleware, lifecycle | `internal/pkg/task` |
| Provider-neutral periodic task and semantic schedule | BC assembly |
| Provider schedule registration and lifecycle | `internal/pkg/task` |

## Application Task Contract

Define the durable payload schema under `proto/<context>/task/v1`, named
`<Task>TaskV1` in package `<context>.task.v1`. A Task may remain queued across
deployments, so protobuf field numbers and the repository's Buf breaking check
protect its persisted shape. The payload carries stable identifiers and
immutable facts needed to invoke the use case, never Aggregates, Data Objects,
or provider types.

Application owns the semantic `Kind`, the `Definition`, and the constructor:

```go
// internal/business/document/application/task/review_document.go
var ReviewDocument = task.Definition{Kind: "document.review.v1"}

func NewReviewDocument(documentID string) (task.Task, error) {
	return task.NewProto(ReviewDocument, &documenttaskv1.ReviewDocumentTaskV1{DocumentId: documentID})
}
```

Assign `task.WithID` only when the workflow wants one in-flight task per
identity, and treat `task.ErrDuplicate` as an expected outcome; otherwise the
provider assigns the ID. Set `Definition.Queue` only when an operational
constraint needs a named lane.

Application enqueues through `task.Enqueuer` and passes an enqueue option only
when the workflow needs that policy. These options are delivery policy, not
Domain truth; provider queue names and options stay in Runtime.

## Transport Task Handler

A handler under `transport/taskhandler` takes the generated payload and
delegates once to one Application use case:

```go
// internal/business/document/transport/taskhandler/review_document.go
type ReviewDocumentHandler struct{ app *application.Application }

func (h *ReviewDocumentHandler) Handle(
	ctx context.Context, _ task.Task, payload *documenttaskv1.ReviewDocumentTaskV1,
) error {
	return h.app.ReviewDocument(ctx, application.ReviewDocument{DocumentID: payload.GetDocumentId()})
}
```

The context module binds it with
`task.Bind(schemas, registrar, applicationtask.ReviewDocument, handler.Handle)`.
Its returned error follows "Handling" in the task package doc: a stable no-op of
the use case returns nil, and a Domain rejection that no retry can change wraps
`task.ErrPermanent`.

## Polling and Follow-up Tasks

"Not ready yet" is an expected state of the Aggregate, not a failed provider
attempt. Application enqueues the next delayed task, and the current handler
returns nil once that enqueue succeeds.

Every polling flow has a business deadline, a maximum semantic attempt, or a
terminal state. The provider retry count from `task.ExecutionInfoFromContext` is
diagnostic metadata and never drives Domain decisions. Repeated tasks converge
through Domain guards, deliberately assigned task IDs, or natural idempotence;
`WithUnique` and `WithID` are bounded provider features, not Domain rules.

## Periodic Tasks

A periodic task only enqueues a normal task; the scheduler runs no business
logic. BC assembly builds the `task.Periodic` with `task.NewPeriodic`: a stable
name such as `billing.evaluate_due_invoices.daily`, its semantic cron or
interval with the business timezone, the static task, and its enqueue policy.
Runtime owns provider registration and lifecycle, and supplies validated values
when the schedule is deployment-configurable. The Domain owns business-visible
due state, deadlines, pause and resume, and catch-up.

A periodic task repeats one static envelope on every fire, so the use case
resolves "today", current tenants, and currently due records when it runs.

## Asynq

Only `internal/pkg/task` imports `github.com/go-jimu/contrib/task/asynq` and
`github.com/hibiken/asynq`; the adapter's package doc describes its roles,
option mapping, task IDs, and lifecycle. It constructs the Client, Worker, and
Scheduler, and owns Redis addresses, credentials, queues and their weights,
concurrency, provider attempts, middleware, and timeouts. The Client is the
process's `task.Enqueuer`, wrapped with `task.PropagatingEnqueuer` so a task
carries the trace of its enqueue.

Context modules bind their task handlers and contribute `task.Periodic` values
before the Group starts. `internal/pkg/task` wraps every bound handler with
`task.Chain` in the order of the "Middleware" section of the task package doc,
with `task.Propagating`, `task.Logging`, and `task.Recover`, so the worker
continues the trace and logs each outcome. The Worker and Scheduler are entry
points that join the Group ([Shutdown](ddd-golang-runtime.md#shutdown)); the
Client stays usable until the dispatchers have drained, because handlers enqueue
through it.

## Verification

- Application task tests construct the real generated payload and assert kind,
  decoded fields, the task ID when one is assigned, and enqueue options.
- Transport handler tests execute the real handler on a task built with
  `task.NewProto` and assert one Application delegation, a retryable error, or
  `task.ErrPermanent`.
- Polling tests cover not-ready re-enqueue, deadline or exhaustion, duplicate
  execution, and terminal no-op behavior.
- Periodic tests assert the name, schedule, static task, and policy.
- Asynq integration tests use Redis for registration, envelope and codec
  preservation, enqueue options, routing, uniqueness, attempt policy, scheduler
  behavior, startup failure on unreachable Redis, and bounded shutdown.
