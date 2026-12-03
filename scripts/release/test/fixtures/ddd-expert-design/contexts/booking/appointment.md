# Appointment

## State Transitions

| From | Command | Guard | To | Domain Event |
|---|---|---|---|---|
| (new) | Book | The slot has a free place | Booked | Appointment Booked |
| Booked | Check in | | Arrived | Pet Checked In |
| Booked | Cancel | | Cancelled | Appointment Cancelled |
| Booked | Mark no-show | Thirty minutes past the slot | Missed | Appointment Missed |
| Missed | Reinstate | | Booked | |
| Arrived | Start visit | | In Visit | |
| In Visit | Complete visit | The record is written | Completed | Visit Completed |

Final: Cancelled, Completed

## Invariants

- A completed appointment has a visit record.
