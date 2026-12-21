# Booking Design

## Aggregates

- [Session](session.md): whether a Member may take, keep, cancel and attend a seat in a Session, and its Capacity. Decision: the Capacity, one seat per Member and the voiding by a Session Stop read every Booking of the Session; a seat is held first and paid second (the user).
- [Class Pack](class-pack.md): whether a Class Pack may pay a Booking, and what it returns. Decision: the Credits and expiry of one Class Pack decide alone; a refund returns exactly what was deducted.
- [Member Standing](member-standing.md): whether a Member is suspended from booking. Decision: three unspent No-shows within 30 days suspend the Member; kept apart from the synced Member copy so that the sync never touches it.

## Domain Services

- Book Session: accepts a Booking only when the Member Standing finds the Member not suspended at this moment and the Session accepts the seat. It reads two Aggregates, so neither owns it; it changes only the Session.

## Application

### Query Repositories

| Query Repository | Reads |
|---|---|
| Member Account | A Member's copy and Member Tier, Class Packs with their Pack Ledger Entries (marking Credits returned onto an expired Class Pack), Bookings, Booking Suspension and Door Entries |
| Usable Class Packs | A Member's Class Packs that are valid on the day of a Session and cover its Credit Cost |

### Application Ports

| Application Port | Authority | Covers |
|---|---|---|
| Group Member System | Group Member System | The nightly sync of the Member copies; looking up one Member by ID who is not yet in the copy, such as one who joined today (the user, provided the system allows it); the Member Tier passed to Book; the phone of a notice |
| Door Access System | Door Access System | Keeping each pushed Door Entry for the Member and the front desk to view |
| Notification | Notification | Requesting the SMS Notice for Session Booked, Booking Voided and Member Suspended, with the Member's phone |

### Policies

| Event | From | Reaction |
|---|---|---|
| Session Scheduled | Scheduling | Session: Open |
| Session Stopped | Scheduling | Session: Stop |
| Seat Held | Booking | Class Pack: Deduct |
| Credits Deducted | Booking | Session: Confirm |
| Deduction Refused | Booking | Session: Release |
| Session Booked | Booking | Notification: request the booking notice |
| Booking Cancelled | Booking | Class Pack: Return |
| Booking Voided | Booking | Class Pack: Return; Notification: request the stop notice |
| No-show Recorded | Booking | Member Standing: Record No-show |
| Member Suspended | Booking | Notification: request the suspension notice |
| Ten minutes after a Session starts | Schedule | Session: Record No-shows |
| A Booking Suspension's 7 days have passed | Schedule | Member Standing: End Suspension |
| Every night | Schedule | Group Member System: sync the Member copies |
| Door Entry Pushed | Door Access System | Door Access System: keep the Door Entry |

The Policy of Booking Cancelled returns the Credits only when the event carries the refund that the Session decided; it decides nothing itself.

## Trade-offs

- A Member may book in the moment between a third No-show and Member Suspended. Reason: the suspension follows the No-show through a Policy.
- A Booking shows as being made for a second or two, and cannot be cancelled then. Reason: the seat is held before the Credits are deducted (the user).
- A Member who books between a Session Stop and its arrival is voided and refunded. Reason: Booking learns of a stop a few minutes late (the context map).
- Overlapping Sessions of one Member are not refused (the user).
- A freed seat goes to whoever books first; there is no waitlist (the user).
- Credits returned onto an expired Class Pack are not usable until the front desk extends it with a Pack Correction (the user).
