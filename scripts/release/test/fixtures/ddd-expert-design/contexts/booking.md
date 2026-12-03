# Booking

## Responsibility

Decides whether a slot can be taken and tracks the visit until it ends.

## Ubiquitous Language

| Term | In the journeys | Meaning |
|---|---|---|
| Appointment | 预约 | One pet holding one slot |

## Journey Steps

| Step | Command | Event |
|---|---|---|
| pet-owner 1 | Book | Appointment Booked |
| pet-owner 1a | Book | (refused) |
| pet-owner 2 | Check in | Pet Checked In |
| pet-owner 2a | Cancel | Appointment Cancelled |
| vet 1 | Start visit | |
| vet 2 | Complete visit | Visit Completed |
| schedule 1 | Mark no-show | Appointment Missed |

## Aggregates

- [Appointment](booking/appointment.md)

## Application

### Event Handlers

| Event | From | Reaction |
|---|---|---|
| Slot Passed Thirty Minutes | Schedule | Appointment: Mark no-show |

## Trade-offs

- pet-owner 2b: lateness threshold fixed at thirty minutes. Reason: owner undecided.
- pet-owner P1: member discounts are not modeled. Reason: pricing is undecided.
