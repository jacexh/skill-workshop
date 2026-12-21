# Member Standing

## Description

A Member's standing to book, identified by the Member ID. It starts with the Member's first No-show and holds the No-shows and the current Booking Suspension, apart from the Member copy that the nightly sync replaces, so that a sync never touches a suspension. Three No-shows within 30 days suspend the Member for 7 days, and only this Aggregate holds what that rule counts.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Record No-show | The No-show is not yet recorded | Keeps the No-show with its Session start; when three unspent No-shows fall within the 30 days before it and the Member is not suspended, suspends the Member for 7 days and spends those three | Member Suspended |
| End Suspension | The Member is suspended and the 7 days have passed | Ends the suspension | Suspension Ended |
| Lift Suspension | The Member is suspended; issued by the store manager with a reason | Ends the suspension early, keeping the reason; the spent No-shows stay spent | Suspension Ended |

The 30 days roll back from the start of the Session of the latest No-show; the No-shows that caused a suspension are spent and never count again, so counting starts over after it (the user). A No-show of a Booking kept during a suspension counts toward the next. Only the store manager may lift a suspension, the front desk may not (the user).

## States

| From | Command | When | To |
|---|---|---|---|
| (new) | Record No-show | | In Good Standing |
| In Good Standing | Record No-show | Fewer than three unspent No-shows within 30 days | In Good Standing |
| In Good Standing | Record No-show | Three unspent No-shows within 30 days | Suspended |
| Suspended | Record No-show | | Suspended |
| Suspended | End Suspension | | In Good Standing |
| Suspended | Lift Suspension | | In Good Standing |

A suspended Member may make no new Booking; the Bookings made before the suspension are kept and attended as usual.

## Invariants

- A Member has at most one suspension at a time, of 7 days from the No-show that caused it.
- A No-show is spent by at most one suspension, and a spent No-show never counts again.
- A No-show is recorded once.

## Inner Concepts

- No-show (Value Object): one recorded No-show with its Session start, spent or not.
- Booking Suspension (Value Object): the 7 days in which the Member may not book, with the reason when the store manager lifted it.
