---
name: ddd-python-fsm
description: Python House Style for a python-statemachine Domain lifecycle.
---

# Python Domain FSM

## Applies When

Load this leaf only when a Python Aggregate's state table is realized with an
FSM; each machine event is one command of the state table.

## Canonical Shape

Use synchronous `python-statemachine` 3.2 inside Domain. The Aggregate owns the
state field, guards, and public business methods. Outer layers call methods such
as `pay()` or `cancel()` and do not call the library dispatcher directly.

- Set `allow_event_without_transition = False`.
- Set `catch_errors_as_events = False`.
- For enum-backed state, use `States.from_enum(..., use_enum_instance=True)`.
- Construct the external-model API as
  `OrderLifecycle(model=order, state_field="_status")` inside the Aggregate
  business method.
- Translate `TransitionNotAllowed` into a stable Domain error at that boundary.
- Persist the business state value, not an opaque machine snapshot.
- Keep callbacks synchronous and I/O-free.
- Check business preconditions before sending the event, and change state
  outside the lifecycle field only after the transition succeeds.

## Verification

Test the real machine through Aggregate business methods. Cover every state move,
guards, rejected commands, state preservation on rejection, reconstitution, and
the persisted state representation.
