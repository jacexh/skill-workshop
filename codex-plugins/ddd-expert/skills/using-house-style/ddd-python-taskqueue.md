---
name: ddd-python-taskqueue
description: Python House Style for Celery task contracts, processors, scheduling, and Runtime wiring.
---

# Python Task Queue

## Applies When

Load this leaf only when the code runs distributed deferred or scheduled work,
including the Event Handlers whose source is the schedule, with Celery.

## Placement and Contract

- Application owns a frozen provider-neutral task name/payload and semantic
  enqueue `Protocol` under `application/task/`; the enqueue `Protocol` is a
  shared technical contract, not an Application Port.
- Infrastructure maps that contract to Celery 5.6 and RabbitMQ.
- Transport owns a task processor that decodes one payload and delegates to one
  Application use case.
- Runtime owns the Celery app, registration, routes, workers, Beat, health, and
  shutdown.

Payloads use JSON or Protobuf bytes and contain stable identities and
the minimum immutable facts required by the use case. They contain no Domain
objects, SQLAlchemy rows, request objects, clients, or credentials.

```python
from dataclasses import dataclass
from typing import Protocol
from uuid import UUID


@dataclass(frozen=True, slots=True)
class SendWelcomeTask:
    user_id: UUID


class TaskEnqueuer(Protocol):
    def enqueue(self, task: SendWelcomeTask) -> None: ...
```

Infrastructure converts `SendWelcomeTask` to the Celery payload. Transport
decodes that payload back to this local value before calling the processor.

## Execution Shape

Provider retry settings represent transient execution attempts. Accepted
business waiting is represented by a bounded delayed follow-up task. Beat
enqueues the same ordinary task contract used elsewhere; scheduler callbacks do
not execute Domain behavior directly.

Define task timeout, attempts, routing lane, and terminal visibility in Runtime
configuration. Keep Celery request/retry metadata at the Transport/Runtime
boundary.

## Verification

Test payload construction and processor delegation without importing a Celery
worker. Use RabbitMQ/Celery integration evidence when registration, routing,
serialization, provider retry, Beat scheduling, or worker shutdown is changed.
