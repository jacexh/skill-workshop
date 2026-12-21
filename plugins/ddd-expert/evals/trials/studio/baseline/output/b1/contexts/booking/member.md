# Member

## Description

A Member as Booking holds them, identified by the member ID of the Group Member System. It starts when the Member is first synced, nightly or fetched on demand, and lasts as long as the Member is known. It holds the synced copy (name, phone, Member Tier), the No-shows that count, and the Booking Suspension, because the rule "three No-shows within 30 days suspend for 7 days" reads and changes them together. The user names it Member: "我们平时就叫会员".

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Sync | The Group Member System gives the Member, in the nightly sync or on demand when the Member is not yet known | Creates or replaces the copy of name, phone and Member Tier | |
| Count No-show | The No-show of this Booking is not yet counted | When not under a Booking Suspension, counts the No-show; when it is the third unused No-show within 30×24 hours, suspends the Member for 7×24 hours from now and marks the three as used | Member Suspended |
| Lift Suspension | The Member is under a Booking Suspension, and a reason is given (the store manager) | Ends the Booking Suspension now, with its reason | Suspension Lifted |

Decisions of the user behind these rows:
- The 30 days are counted back from the moment each No-show is recorded, and the 7 days run from the moment the third is recorded.
- A No-show that caused a Booking Suspension is not counted again; after a suspension ends, by time or lifted, counting starts from zero. A No-show recorded during a suspension is not counted.
- A Booking Suspension ends by itself at its end, and the store manager may lift it earlier. The front desk may not lift it; it refers the Member to the store manager. No SMS is sent when it ends or is lifted.
- Name, phone and Member Tier come from the nightly sync; a Gold upgrade during the day applies from the next day. A Member not yet synced is fetched once from the Group Member System when the front desk or the Member first needs them.
- Whether a recorded No-show can be revoked is open (left open by the user); nothing here uncounts one.

## Invariants

- A Member has at most one Booking Suspension at a time.
- A No-show counts toward at most one Booking Suspension.
- Name, phone and Member Tier change only by Sync.

## Inner Concepts

- Booking Suspension (Value Object): when it starts and ends, and the reason when the store manager lifted it.
- Counted No-show (Value Object): the Booking, the moment it was recorded, and whether it has caused a Booking Suspension.
