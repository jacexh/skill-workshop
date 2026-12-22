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
