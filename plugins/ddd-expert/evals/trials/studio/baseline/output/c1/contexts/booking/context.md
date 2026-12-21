# Booking

## Responsibility

Decides who may take a seat in a Session and what it costs them: Class Packs and their Credits, Bookings and their Cancellation, Check-in and No-show, and the Booking Suspension that follows No-shows. It starts with a Class Pack issued and ends with a Booking attended, cancelled, voided or recorded as a No-show.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Member | 会员 | A person known to the Group Member System; this context holds a copy (ID, name, phone), synced nightly, and never edits it. |
| Member Tier | 会员等级（普通、金卡） | Regular or Gold, from the Group Member System. Gold opens the Booking Window one day earlier. |
| Class Pack | 次卡 | Credits and an expiry date that the front desk issues to a Member after an offline sale. A Member may hold several. |
| Credits | 次数（卡上剩余的） | The balance of a Class Pack: the sum of its Pack Ledger Entries. |
| Pack Ledger Entry | 次卡明细的一笔 | One change of a Class Pack's Credits: issued, deducted by a Booking, returned by a Cancellation or Session Stop, or corrected by the front desk. The Member sees every entry. |
| Pack Correction | 更正 | The front desk correcting a Class Pack entered wrongly; a reason is required, and it is kept as a Pack Ledger Entry. |
| Session | 课次 | The Session from [Scheduling](../scheduling/context.md) as Booking reads it: start time, Capacity and Credit Cost. |
| Capacity | 容量 | The most Bookings a Session may hold. Starts as scheduled; the store manager may change it later, but never below the number already booked: the manager first settles with the Members over the limit. |
| Booking Window | 开放预约 | A Session opens for booking 7 days before its start, 1 day earlier for a Gold Member. |
| Booking | 预约 | One Member holding one seat in one Session, paid from one chosen Class Pack. Taking the seat and deducting the Credit Cost succeed or fail together. The Class Pack must still be valid on the day of the Session and hold enough Credits. A refund returns exactly the Credits deducted. |
| Cancellation | 取消 | A Member cancelling a Booking. Two hours or more before the start, the Credits are returned; within two hours they are not; after the start a Booking cannot be cancelled. |
| Booking Voided | 停课作废 | A Booking ended by a Session Stop: all Credits returned, no No-show, an SMS to the Member. Done within a few minutes of the stop. |
| Check-in | 签到 | The front desk ticking a Member off the list of a Session, from 30 minutes before its start. A Door Entry is not a Check-in. |
| Late Check-in | 补签 | A Check-in more than 10 minutes after the start; the front desk must give a reason. It revokes the No-show. |
| No-show | 爽约 | A Booking not checked in 10 minutes after the start. The Credits are not returned. Revoked by a Late Check-in, and then not counted. |
| Booking Suspension | 暂停预约 | Three No-shows within 30 days suspend the Member for 7 days: no new Bookings; existing Bookings are kept and attended as usual. An SMS tells the Member. |
| Door Entry | 到店记录 | A Member passing the door, pushed by the Door Access System and kept for the Member and the front desk to view. No rule reads it. |

## Events

- Class Pack Issued
- Class Pack Corrected
- Session Capacity Changed
- Session Booked
- Credits Deducted
- Booking Cancelled
- Booking Voided
- Credits Returned
- Member Checked In
- No-show Recorded
- Member Checked In Late
- No-show Revoked
- Member Suspended
- Suspension Ended

## Confirmed Facts (2026-12-21)

- The Booking Window opens a rolling 7×24 hours before the start (Gold: 8×24 hours) and closes at the start.
- The Member Tier is read at the moment of booking; a later downgrade keeps the Booking.
- A Member holds at most one active Booking in a Session; overlapping Sessions are allowed.
- The 30 days are rolling, counted back from each No-show; the three No-shows behind a suspension no longer count once it is applied.
- A Booking Suspension may take effect a few minutes after the third No-show; Bookings made in between are kept.
- A Session Stop voids every Booking of the Session and returns all Credits, whether checked in or not.
- A Pack Correction never takes Credits below zero.
- A Member not yet synced can neither receive a Class Pack nor book; they wait for the nightly sync.
- The front desk does not book, cancel or lift a Booking Suspension for a Member.
- A Member who cancelled may book the same Session again while the window is open and a seat is free.
- A Booking already cancelled within two hours (no refund) gets nothing back if the Session is later stopped.
- A Member already suspended is not suspended again; No-shows during a suspension count after it ends, within the rolling 30 days.

## Open Questions

- What happens to unattended Bookings on a Class Pack whose expiry date is shortened? (left open by the user)
- When a revoked No-show is the one that caused a Booking Suspension, is the suspension lifted? (left open by the user)
- Is there a deadline for a Late Check-in? (not yet decided by the user)
- Is a waitlist needed? (not yet decided by the user)
- Which member ID matches a Door Entry to a Member, and how long are Door Entries kept?

See [tactical-design.md](tactical-design.md) for the aggregates.
