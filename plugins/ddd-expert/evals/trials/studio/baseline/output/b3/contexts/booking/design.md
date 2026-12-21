# Booking Design

## Aggregates

- [Session](session.md): who holds a seat in a Session, and each Booking from its reservation to its Check-in, Cancellation, void or No-show. Decision: Capacity and one active Booking per Member need every Booking of the Session at once.
- [Class Pack](class-pack.md): whether Credits may be deducted from a pack, and every change of them. Decision: the Member pays each Booking from one chosen pack, so the rule reads only that pack. Strength: the seat and the Credits succeed or fail together through a short Pending Booking, seat first (the user).
- [Member Standing](member-standing.md): whether a Member is under a Booking Suspension. Decision: three No-shows within 30 days read only the Member's own No-shows. The synced name, phone and Member Tier stay outside it as a read-only copy (the user).

## Domain Services

None. Book reads the Member Tier, the Booking Suspension and whether the chosen Class Pack covers the Credit Cost; Application fetches them and passes them to Book, and the Session decides. Every other decision reads one Aggregate.

## Application

### Query Repositories

| Query Repository | Reads |
|---|---|
| Member Account | A Member's Class Packs with their Pack Ledger Entries, Bookings across Sessions, and Booking Suspension together |

### Application Ports

| Application Port | Authority | Covers |
|---|---|---|
| Group Member System | Group Member System | Keeping the nightly copy of each Member's ID, name, phone and Member Tier; reading a Member's name, phone and Member Tier from it |
| Notification | Notification | Requesting an SMS Notice with the Member's phone for Session Booked, Booking Voided and Member Suspended |
| Door Access System | Door Access System | Keeping each pushed Door Entry; reading a Member's Door Entries for the Member and the front desk |

### Policies

| Event | From | Reaction |
|---|---|---|
| Session Scheduled | Scheduling | Session: Open |
| Session Stopped | Scheduling | Session: Stop |
| Seat Reserved | Booking | Class Pack: Deduct Credits |
| Credits Deducted | Booking | Session: Confirm Booking |
| Deduction Refused | Booking | Session: Release Booking |
| Session Booked | Booking | Notification: request the booking-confirmed SMS |
| Booking Cancelled | Booking | Class Pack: Return Credits |
| Booking Voided | Booking | Class Pack: Return Credits; Notification: request the Session-stopped SMS |
| No-show Recorded | Booking | Member Standing: Record No-show |
| No-show Revoked | Booking | Member Standing: Revoke No-show |
| Member Suspended | Booking | Notification: request the suspension SMS |
| Session 10 Minutes Past Its Start | Schedule | Session: Close |
| Member Synced | Group Member System | Group Member System: keep the Member's copy, the Group Member System winning on any mismatch |
| Door Entry | Door Access System | Door Access System: keep the Door Entry |

## Trade-offs

- While a Pending Booking waits for its Credits, its seat counts as taken: another Member may be told the Session is full for a seat that is then released. Reason: seat first keeps the undoing on the rare side, a refused deduction (the user).
- No waitlist: a full Session is shown as full. Reason: not in the requirement; left for a later phase (the user).
- Overlapping Sessions of one Member are not refused. Reason: the check would read every Session of the Member, and only the Member loses by it (the user).
- Credits returned to an expired Class Pack are not extended automatically. Reason: the refund stays exactly the Credits deducted; the front desk extends the expiry by Correct where it compensates (the user).
- A tier upgrade takes effect only after the nightly sync. Reason: the Group Member System is synced once a night (the user).
- A Member who joined today cannot be issued a Class Pack or book until the nightly sync, until it is known whether the Group Member System can look up one member.
- No Late Check-in after 24:00 of the day of the Session. Reason: a No-show is not overturned days later (the user).
- A Session Stopped that arrives after the Session has closed is not applied; the store manager and the front desk settle those Bookings by hand. Reason: a stop comes only before the start and arrives within minutes; undoing No-shows would depend on the open question about lifting suspensions (the user).
