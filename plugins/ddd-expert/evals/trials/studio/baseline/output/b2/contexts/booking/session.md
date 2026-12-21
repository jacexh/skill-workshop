# Session

## Description

A Session as Booking holds it, identified by the Session ID from Scheduling. Its life starts when Session Scheduled arrives and ends when it is stopped or held. It holds the Capacity and every Booking of the Session together, because the Capacity, one seat per Member, Cancellation, Check-in, No-show and the voiding by a Session Stop all read the whole list of the Session.

Taking the seat and deducting the Credits succeed or fail together through two steps: the seat is first held as Pending, then confirmed once the Class Pack has deducted the Credits, or released once it has refused (the user: seat first, then Credits; a Pending Booking cannot be cancelled).

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Open | | Takes the start time, Capacity and Credit Cost of the scheduled Session | |
| Change Capacity | Before the start; not stopped; not below the seats taken | Sets the Capacity | Session Capacity Changed |
| Book | Not stopped; from 7 days before the start (8 days for a Gold Member, by the Member Tier passed at this moment) until the start; the Member is not suspended (passed); the seats taken are fewer than the Capacity; the Member holds no live Booking in this Session | Holds a seat as a Pending Booking, with the chosen Class Pack and the Credit Cost | Seat Held |
| Confirm | The Booking is Pending | The Booking is booked | Session Booked |
| Release | The Booking is Pending | Frees the seat | Booking Released |
| Cancel | The Booking is Booked; before the start | Ends the Booking as cancelled; refund due when two hours or more before the start | Booking Cancelled |
| Stop | | Stops the Session and voids every Pending, Booked and Checked In Booking | Booking Voided |
| Check In | The Booking is Booked; from 30 minutes before the start until 10 minutes after it | Ticks the Member off | Member Checked In |
| Record No-shows | 10 minutes after the start has passed; not stopped | Every Booking still Booked becomes a No-show | No-show Recorded |

Book and Cancel are issued by the Member or by the front desk for the Member, under the same rules (the user: the front desk may book and cancel for a Member, with no exception to the rules).

The Booking Window rolls: it opens exactly 7×24 hours before the start, 8×24 hours for Gold, and closes at the start (the user). The Member Tier is read only at Book; a later downgrade keeps the Booking (the user). There is no waitlist: a seat freed by a Cancellation or a Release is open again to whoever books first (the user).

## States

| From | Command | When | To |
|---|---|---|---|
| (new) | Open | | Open |
| Open | Stop | | Stopped |

Final: Stopped

### Booking

| From | Command | When | To |
|---|---|---|---|
| (new) | Book | | Pending |
| Pending | Confirm | | Booked |
| Pending | Release | | Released |
| Pending | Stop | | Voided |
| Booked | Cancel | | Cancelled |
| Booked | Stop | | Voided |
| Booked | Check In | | Checked In |
| Booked | Record No-shows | | No-show |
| Checked In | Stop | | Voided |

Final: Released, Cancelled, Voided
Open: No-show

No-show waits for the open question on Late Check-in in [context.md](context.md). Stop never meets a No-show: a Session Stop is made only before the start and arrives at most a few minutes late (the user).

## Invariants

- The seats taken (Pending, Booked, Checked In, No-show) never exceed the Capacity.
- A Member holds at most one live Booking (Pending, Booked, Checked In, No-show) in a Session; a Member whose Booking was cancelled, released or voided may book again while a seat is free (the user: one seat per Member in a Session; overlapping Sessions are not checked).
- Every Booking keeps the Class Pack it is paid from and the Credit Cost deducted, so that a refund returns exactly that.
- A stopped Session holds no Pending, Booked or Checked In Booking.

## Inner Concepts

- Booking (Entity): one Member holding one seat, paid from one Class Pack; it has stages of its own.
- Credit Cost (Value Object): the Credits one Booking costs, kept on each Booking at Book.
