# Booking

## Responsibility

Decides whether a member may book a Class Session with a Class Pack, and what happens to the Booking and its credits afterwards: cancellation, check-in, no-show, and the Booking Suspension that no-shows lead to. Its part starts when the front desk registers a Class Pack and ends when a Booking is cancelled, voided, checked in, or recorded as a no-show, and a Booking Suspension ends.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Member | 会员 | A member synced nightly from the Group Member System |
| Membership Tier | 会员等级 | Regular (普通) or Gold (金卡); Gold opens the Booking Window one day earlier |
| Class Pack | 次卡 | Registered by the front desk with credits and an expiry date; a Member may hold several. An expired Class Pack, or one with fewer Remaining Credits than the Credit Cost, cannot be used |
| Remaining Credits | 次数 | The credits left on a Class Pack. Never below zero: of several Bookings made at the same moment on one Class Pack, only as many succeed as its Remaining Credits cover, and the rest are refused |
| Credit Cost | 每次消耗的次数 | Read from the Class Session; a refund returns exactly what was deducted |
| Capacity | 容量 | Read from the Class Session; Bookings of a Class Session never exceed it |
| Booking | 预约 | A Member holding a seat in a Class Session, paid with credits from one Class Pack the Member chose. The seat is taken and the credits are deducted together or not at all, and the success notice goes out only after both; a Booking that succeeded is never taken back for want of credits or seats. A Member may cancel it under the Free Cancellation Cutoff (requirement 4.4 is withdrawn; section 5 holds) |
| Booking Window | 开放预约 | Opens 7 days before the start of a Class Session, 8 days for Gold, counted back from the start to the minute |
| Free Cancellation Cutoff | 开课前 2 小时 | A Booking Cancellation before 2 hours ahead of the start refunds the credits; one after it does not |
| Booking Cancellation | 取消（预约） | A Member cancels their own Booking |
| Voided Booking | 停课退回 | A Booking of a Class Session that the store manager cancelled; its credits are refunded in full within a few minutes and the Member is notified, including a Booking made in the seconds before Booking learns of the Session Cancellation |
| Check-in | 签到 | The front desk checks in a Member for a Booking, from 30 minutes before the start |
| No-Show | 爽约 | A Booking not checked in 10 minutes after the start; its credits are not refunded |
| Booking Suspension | 暂停预约 | Starts when a Member's third No-Show within 30 days is recorded and lasts 7 days; the Member cannot make new Bookings meanwhile, and existing Bookings stand. Only No-Shows count, not late Booking Cancellations. It may take effect a few minutes late: a Booking made in those minutes stands and is not undone |

## Events

- Class Pack Registered
- Class Booked
- Booking Cancelled
- Booking Voided
- Credits Refunded
- Member Checked In
- No-Show Recorded
- Booking Suspension Started
- Booking Suspension Ended

## Open Questions

- May a Class Session still be booked after it starts?
- May a Member book the same Class Session twice, or two Class Sessions that overlap in time?
- Is a Class Pack's expiry checked against the booking date or the Class Session date?
- Where do the refunded credits go when the Class Pack has expired by the time of the refund?
- May the front desk correct a mistyped Class Pack?
- May a Member arriving more than 10 minutes after the start still be checked in, and does that undo the No-Show?
- May the store manager lift a Booking Suspension early?
- Is there a waitlist when a Class Session is full?
- May the front desk book for a Member?
- How does the front desk register a Class Pack for a member who joined today and is not synced yet?
- What happens to a Gold early Booking when the Member is downgraded before the Booking Window opens for Regular members?
