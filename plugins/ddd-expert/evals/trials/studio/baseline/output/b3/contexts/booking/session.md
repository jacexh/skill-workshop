# Session

## Description

Booking's own view of one Session from [Scheduling](../scheduling/context.md), identified by the Session ID that Scheduling gave it. It starts when Session Scheduled arrives and ends when the Session is stopped, or once it has closed and the day of the Session is over. It holds the Session's start time, Capacity and Credit Cost together with every Booking of the Session, because Capacity, one active Booking per Member, voiding on a stop and recording No-shows all need every Booking of the Session at once.

## Commands

Book receives these facts from outside the Session: the Member's Member Tier as this context holds it at that moment, whether the Member is under a Booking Suspension, and whether the chosen Class Pack covers the Credit Cost on the day of the Session, as the Class Pack answers. The Member or the front desk may issue Book and Cancel under the same rules; the Booking records who acted (the user).

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Open | | Starts the Session from Session Scheduled with its start time, Capacity and Credit Cost | |
| Change Capacity | The Session is Open, and the new Capacity is not below the seats taken | Sets the Capacity | Session Capacity Changed |
| Book | The Session is Open and has not started; the Booking Window is open for the Member's tier: from 7×24 hours before the start, 8×24 hours for Gold (the user: rolling, closing at the start); the Member is not under a Booking Suspension; the Member holds no active Booking in this Session (the user: overlapping Sessions are not checked); a seat is free; the chosen Class Pack covers the Credit Cost on the day of the Session | Takes a seat as a Pending Booking of the Member, paid from the chosen Class Pack at the Session's Credit Cost, recording who acted | Seat Reserved |
| Confirm Booking | The Booking is Pending | The Booking is Booked; if the Session has been stopped meanwhile, the Booking is voided instead and its Credits are due back | Session Booked, Booking Voided |
| Release Booking | The Booking is Pending | Frees the seat: the Class Pack refused the Credits | Booking Released |
| Cancel | The Booking is Booked, and the Session has not started | Cancels the Booking; the Credits are due back when it is two hours or more before the start | Booking Cancelled |
| Stop | The Session is Open | Stops the Session and voids every Booked Booking; their Credits are due back | Booking Voided |
| Check In | The Booking is Booked, from 30 minutes before the start until before 10 minutes after the start | Checks the Member in | Member Checked In |
| Close | The Session is Open, and 10 minutes have passed since the start | Closes the Session and records every Booked Booking not checked in as a No-show | No-show Recorded |
| Check In Late | From 10 minutes after the start until 24:00 of the day of the Session (the user); the Booking is Booked or a No-show; the front desk gives a reason | Checks the Member in; a No-show is revoked (the user: kept, so that a missed check-in by the front desk does not count against the Member) | Member Checked In Late, No-show Revoked |

## States

| From | Command | When | To |
|---|---|---|---|
| (new) | Open | | Open |
| Open | Stop | | Stopped |
| Open | Close | | Closed |

Final: Stopped, Closed

### Booking

| From | Command | When | To |
|---|---|---|---|
| (new) | Book | | Pending |
| Pending | Confirm Booking | The Session is Open | Booked |
| Pending | Confirm Booking | The Session is Stopped | Voided |
| Pending | Release Booking | | Released |
| Booked | Cancel | | Cancelled |
| Booked | Stop | | Voided |
| Booked | Check In | | Checked In |
| Booked | Close | | No-show |
| Booked | Check In Late | | Checked In |
| No-show | Check In Late | | Checked In |

Final: Released, Cancelled, Voided, Checked In

A No-show stays a No-show once the day of the Session is over.

## Invariants

- The seats taken, which are the Bookings that are Pending, Booked, Checked In or a No-show, never exceed the Capacity.
- A Member holds at most one active Booking in a Session: Pending, Booked, Checked In or a No-show. A Member may book again after a Cancellation, a release or a void (the user).
- A Booking keeps the Class Pack and the Credit Cost it was booked with, so that a refund returns exactly the Credits deducted.

## Inner Concepts

- Booking (Entity): one Member holding one seat, paid from one chosen Class Pack at the Credit Cost of the moment of booking, with who acted. Its stages are in States.
- Check-in Reason (Value Object): the front desk's reason for a Late Check-in; required.
