# Booking Design

## Aggregates

- [Appointment](appointment.md): whether a slot can be taken, and how a visit moves to its end. Decision: the clinic refuses a booking by the places left in the slot.

## Domain Services

None.

## Application

### Event Handlers

| Event | From | Reaction |
|---|---|---|
| Slot Passed Thirty Minutes | Schedule | Appointment: Mark no-show |
| Day Before Slot | Schedule | Appointment: Send reminder |

## Trade-offs

- The lateness threshold is fixed at thirty minutes. Reason: the owner has not decided.
