# Member Standing

## Description

The No-show record and Booking Suspension of one Member, identified by the Member ID from the Group Member System. It starts with the Member's first No-show and has no end. It holds the Member's Counted No-shows and Booking Suspensions together, because whether a Member is suspended reads only these. Whether the Member is under a Booking Suspension at a moment is passed to Book on the [Session](session.md) as a fact. The Member's name, phone and Member Tier are not held here: they are a read-only copy of the Group Member System's data (the user: the studio never edits them, and the Group Member System wins on any mismatch).

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Record No-show | The No-show has not been recorded | Counts the No-show by the start date of its Session. When the Member is not under a Booking Suspension and the unspent No-shows whose Sessions started within the last 30 days reach three, suspends new Bookings for 7 days from now and spends those three (the user: a No-show is punished once; a No-show during a suspension counts toward the next one and does not extend it) | Member Suspended |
| Revoke No-show | The No-show has been recorded and not revoked | The No-show no longer counts. A suspension it helped cause stays; whether it is lifted waits for an open question (left open by the user) | |
| Lift Suspension | The store manager lifts it, with a reason; the Member is under a Booking Suspension now (the user: the front desk may not; no SMS is sent) | Ends the Booking Suspension now | Suspension Lifted |

Record No-show leaves Member Suspended only when it suspends the Member.

## Invariants

- A No-show is counted at most once.
- A spent No-show never counts toward another suspension.
- A Member has at most one Booking Suspension in force at a time.
- A Booking Suspension ends by itself 7 days after it starts, unless the store manager lifts it earlier (the user).
- Existing Bookings are kept under a Booking Suspension; only new Bookings are refused.

## Inner Concepts

- Counted No-show (Value Object): one No-show with the start date of its Session, whether it is spent, and whether it is revoked.
- Booking Suspension (Value Object): when it starts and ends, and, when the store manager lifts it, when and why.
