# Session

## Description

A Session of [Scheduling](../scheduling/context.md) as Booking holds it, identified by the Scheduling Session ID. It starts when Session Scheduled arrives, copying the start time, Duration, Class Type name, initial Capacity and Credit Cost, and ends with its Bookings. It holds every Booking of the Session, because Capacity, one Booking per Member, Cancellation, Check-in, No-show and voiding on a Session Stop all read the same seats. Boundary: the number booked may never exceed Capacity at any moment (requirement 4.2; the user: "约上的人数任何时候不能超过那一节的容量"), and a Session holds a few dozen seats at most.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Open | Scheduling has scheduled the Session, and it is not yet open here | Copies the start time, Duration, Class Type name, Capacity and Credit Cost | |
| Change Capacity | The new Capacity is not below the seats held (the store manager) | Sets the Capacity | Session Capacity Changed |
| Book | The Session is not stopped and has not started; the Booking Window is open for the Member's Member Tier at this moment (passed); the Member is not under a Booking Suspension (passed); the Member holds no seat in this Session; the Member holds no Booking in an overlapping Session (passed); the seats held are fewer than the Capacity; the chosen Class Pack is valid on the day of the Session and holds the Credit Cost (passed, a pre-check only: Class Pack decides when it deducts) | Holds a seat as Pending for the Member, paid from the chosen Class Pack, recording who booked it: the Member or the front desk | Session Booked |
| Confirm | The Booking is Pending, and its Credits were deducted | Makes the Booking Booked; if the Session was stopped meanwhile, voids it instead | Booking Confirmed, Booking Voided |
| Release | The Booking is Pending, and its Class Pack refused the deduction | Frees the seat | Booking Released |
| Cancel | The Booking is Booked, and the Session has not started (the Member or the front desk) | Frees the seat; the Credits are to be returned when two hours or more remain before the start, and not otherwise | Booking Cancelled |
| Check In | The Booking is Booked, and the Check-in Window is open (the front desk) | Marks the Member as attended | Member Checked In |
| Record No-shows | Ten minutes have passed since the start, and the Session is not stopped | Records every Booking still Booked as a No-show | No-show Recorded |
| Stop | Scheduling has stopped the Session, at the moment of the stop that it passes | Marks the Session stopped, and voids every Booking that still held its seat at that moment: Booked, Checked In or No-show, or Cancelled only after it; a Pending Booking is voided when it is confirmed | Booking Voided |

Decisions of the user behind these rows:
- The Booking Window opens a rolling 7×24 hours before the start, 8×24 hours for a Gold Member, and closes at the start. The Member Tier is read at the moment of booking; a later downgrade keeps the Booking.
- The same Member may not book the same Session twice, nor two Sessions that overlap. Two overlapping Bookings made at the same instant are not undone; the Member cancels one.
- A Cancellation frees the seat for others whether or not the Credits are returned.
- The front desk may book and cancel for a Member under exactly the same rules; it bypasses none.
- Check-in is open from 30 minutes before the start until 10 minutes after it; after that the Booking is a No-show. There is no Late Check-in in this release.
- A Session Stop is judged at the moment the store manager stopped it, not when Booking learns of it. Everyone still booked at that moment is voided, refunded in full, and told by SMS, and any Check-in, No-show or Cancellation after that moment is undone by the voiding. A Member who cancelled before the stop keeps that outcome: no refund beyond the Cancellation rule, and no SMS.
- Seat and Credits succeed or fail together: the seat is held as Pending until the Class Pack deducts the Credits, and is released if it refuses.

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
| Pending | Confirm | The Session is not stopped | Booked |
| Pending | Confirm | The Session is stopped | Voided |
| Pending | Release | | Released |
| Booked | Cancel | | Cancelled |
| Booked | Check In | | Checked In |
| Booked | Record No-shows | | No-show |
| Booked | Stop | | Voided |
| Checked In | Stop | Checked in after the moment of the stop | Voided |
| No-show | Stop | | Voided |
| Cancelled | Stop | Cancelled after the moment of the stop | Voided |

Final: Released, Voided

A Booking that is Checked In, No-show or Cancelled keeps that outcome once the Session is over. Whether a recorded No-show can be revoked is open (left open by the user); nothing here revokes one.

## Invariants

- The Bookings holding a seat (Pending, Booked, Checked In, No-show) never outnumber the Capacity.
- A Member holds at most one seat in a Session.
- A Booking is paid from the same Class Pack for its whole life.

## Inner Concepts

- Booking (Entity): one Member holding one seat in this Session, paid from one chosen Class Pack, with who booked it: the Member or the front desk.
- Booking Window (Value Object): opens 7×24 hours before the start, 8×24 hours for a Gold Member, and closes at the start.
- Check-in Window (Value Object): opens 30 minutes before the start and closes 10 minutes after it.
