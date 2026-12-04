# Appointment

## Description

One pet holding one slot. Its life starts when an owner books and ends when the visit is completed or the appointment is cancelled.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Book | The slot has a free place | Takes one place of the slot | Appointment Booked |
| Check in | | Records the arrival | Pet Checked In |
| Cancel | | Gives the place back | Appointment Cancelled |
| Mark no-show | Thirty minutes past the slot | Gives the place back | Appointment Missed |
| Reinstate | | Takes the place again | |
| Start visit | | Records the vet | |
| Complete visit | The record is written | Closes the record | Visit Completed |
| Plan reminder | | Sets the day of the reminder | |
| Send reminder | | Records the sending | Reminder Sent |

## States

| From | Command | When | To |
|---|---|---|---|
| (new) | Book | | Booked |
| Booked | Check in | | Arrived |
| Booked | Cancel | | Cancelled |
| Booked | Mark no-show | | Missed |
| Missed | Reinstate | | Booked |
| Arrived | Start visit | | In Visit |
| In Visit | Complete visit | | Completed |

Final: Cancelled, Completed

### Reminder

| From | Command | When | To |
|---|---|---|---|
| (new) | Plan reminder | | Planned |
| Planned | Send reminder | | Sent |

Final: Sent

## Invariants

- An appointment holds at most one place of its slot.

## Inner Concepts

- Reminder (Entity): one message to the owner before the slot.
