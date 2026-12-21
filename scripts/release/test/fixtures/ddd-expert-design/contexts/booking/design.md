# Booking Design

## Aggregates

- [Appointment](appointment.md): whether a slot can be taken, and how a visit moves to its end. Decision: the clinic refuses a booking by the places left in the slot.

## Domain Services

None.

## Application

### Query Repositories

| Query Repository | Reads |
|---|---|
| Vaccination Record | A pet's vaccinations, as the Vaccine Registry last reported them |

### Policies

| Event | From | Reaction |
|---|---|---|
| Slot Passed Thirty Minutes | Schedule | Appointment: Mark no-show |
| Day Before Slot | Schedule | Appointment: Send reminder |
| Vaccination Reported | Vaccine Registry | Vaccination Record: keep the vaccination |

## Trade-offs

- The lateness threshold is fixed at thirty minutes. Reason: the owner has not decided.
