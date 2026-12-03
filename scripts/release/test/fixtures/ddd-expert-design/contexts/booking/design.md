# Booking Design

## Aggregates

- [Appointment](appointment.md)

## Application

### Event Handlers

| Event | From | Reaction |
|---|---|---|
| Slot Passed Thirty Minutes | Schedule | Appointment: Mark no-show |

## Trade-offs

- visit 2c: lateness threshold fixed at thirty minutes. Reason: owner undecided.
- visit P1: member discounts are not modeled. Reason: pricing is undecided.
