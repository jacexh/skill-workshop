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
| visit 1 | Book | Appointment Booked |
| visit 1a | Book | (refused) |
| visit 2 | Check in | Pet Checked In |
| visit 2a | Cancel | Appointment Cancelled |
| visit 2b | Mark no-show | Appointment Missed |
| visit 2d | Reinstate | |
| visit 3 | Start visit | |
| visit 4 | Complete visit | Visit Completed |
| visit 7 | (read) | |
