# Booking

## Responsibility

Decides who may take a seat in a Session and what it costs them: Class Packs and their Credits, Bookings and their Cancellation, Check-in and No-show, and the Booking Suspension that follows No-shows. It starts with a Class Pack issued and ends with a Booking attended, cancelled, voided or recorded as a No-show.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Member | 会员 | A person known to the Group Member System; this context holds a copy (ID, name, phone), synced nightly or fetched once when not yet known, and never edits it. |
| Member Tier | 会员等级（普通、金卡） | Regular or Gold, from the Group Member System. Gold opens the Booking Window one day earlier. |
| Class Pack | 次卡 | Credits and an expiry date that the front desk issues to a Member after an offline sale. A Member may hold several. |
| Credits | 次数（卡上剩余的） | The balance of a Class Pack: the sum of its Pack Ledger Entries. |
| Pack Ledger Entry | 次卡明细的一笔 | One change of a Class Pack's Credits: issued, deducted by a Booking, returned by a Cancellation or Session Stop, or corrected by the front desk. The Member sees every entry. |
| Pack Correction | 更正 | The front desk correcting a Class Pack entered wrongly; a reason is required, and it is kept as a Pack Ledger Entry. |
| Session | 课次 | The Session from [Scheduling](../scheduling/context.md) as Booking reads it: start time, Capacity and Credit Cost. |
| Capacity | 容量 | The most Bookings a Session may hold. Starts as scheduled; the store manager may change it later, but never below the number already booked: the manager first settles with the Members over the limit. |
| Booking Window | 开放预约 | A Session opens for booking 7×24 hours before its start, 8×24 hours for a Gold Member, and closes at the start. See [Session](session.md). |
| Booking | 预约 | One Member holding one seat in one Session, paid from one chosen Class Pack. Taking the seat and deducting the Credit Cost succeed or fail together: the seat is held as Pending until the Credits are deducted, and released if they cannot be. The Class Pack must still be valid on the day of the Session and hold enough Credits. A refund returns exactly the Credits deducted. |
| Cancellation | 取消 | A Member, or the front desk for them, cancelling a Booking. It frees the seat. Two hours or more before the start, the Credits are returned; within two hours they are not; after the start a Booking cannot be cancelled. |
| Booking Voided | 停课作废 | A Booking still booked at the moment of a Session Stop, ended by it: all Credits returned, no No-show, an SMS to the Member. Done within a few minutes of the stop. |
| Check-in | 签到 | The front desk ticking a Member off the list of a Session, from 30 minutes before its start until 10 minutes after it. A Door Entry is not a Check-in. |
| No-show | 爽约 | A Booking not checked in 10 minutes after the start. The Credits are not returned. |
| Booking Suspension | 暂停预约 | Three No-shows within 30 days suspend the Member for 7 days: no new Bookings; existing Bookings are kept and attended as usual. An SMS tells the Member. It ends by itself, or earlier when the store manager lifts it with a reason. See [Member](member.md). |
| Door Entry | 到店记录 | A Member passing the door, pushed by the Door Access System and kept for the Member and the front desk to view. No rule reads it. |

## Events

- Class Pack Issued
- Class Pack Corrected
- Session Capacity Changed
- Session Booked
- Booking Confirmed
- Booking Released
- Credits Deducted
- Credits Deduction Refused
- Booking Cancelled
- Booking Voided
- Credits Returned
- Member Checked In
- No-show Recorded
- Member Suspended
- Suspension Lifted

## Open Questions

- What happens to unattended Bookings on a Class Pack whose expiry date is shortened? (left open by the user)
- Can a recorded No-show be revoked, and if so, is a Booking Suspension that it caused lifted? (left open by the user)
- Does the Group Member System offer a lookup by member ID? Without it, a new Member can be issued a Class Pack and book only after the nightly sync.
- Which member ID matches a Door Entry to a Member, and how long are Door Entries kept?
