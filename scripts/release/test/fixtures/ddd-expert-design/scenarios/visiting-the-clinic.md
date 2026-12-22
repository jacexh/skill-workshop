# Visiting the clinic

An owner has a pet seen; it ends paid, cancelled, or missed.

## Legs

| After | Context | Leg | Outcomes |
|---|---|---|---|
| | Booking | Gives the owner a slot, and has the pet seen in it | Visit Completed, Appointment Cancelled, Appointment Missed |
| Visit Completed | Billing | Has the owner pay for the visit | Invoice Paid |

Ends: Appointment Cancelled, Appointment Missed, Invoice Paid

## Handovers

- Visit Completed: the owner, and what was done for the pet.

## Sequences

### The visit is paid

```mermaid
sequenceDiagram
    actor O as Owner
    participant K as Booking
    participant B as Billing
    O->>K: Ask for a slot
    K->>B: Visit Completed
    B-->>O: Invoice Paid
```
