# Booking — Tactical Design

Builds on [context.md](context.md) (language, events) and the [Context Map](../../context-map.md). Terms in capitals are the Ubiquitous Language of this context.

## 1. Business facts confirmed for this design (2026-12-21)

| # | Fact | Design consequence |
|---|---|---|
| F1 | A Member holds at most one active Booking in a Session. Overlapping Sessions are not restricted. | Enforced inside the Session aggregate; no member-schedule aggregate is needed. |
| F2 | A Booking Suspension may take effect a few minutes after the third No-show; Bookings made in that gap are kept. | Member Standing is updated eventually; booking reads it without locking. |
| F3 | A Session Stop voids every Booking of the Session and returns all its Credits, checked in or not. | `Booking.void()` is allowed from every state except Cancelled and Voided. |
| F4 | The Booking Window opens 7×24 h before the start (Gold: 8×24 h), rolling, and closes at the start. | Value object `BookingWindow`. |
| F5 | The Member Tier is read at the moment of booking; a later downgrade keeps the Booking. | Tier is an input to booking, never re-checked. |
| F6 | The 30 days are rolling, counted back from each No-show. The three No-shows behind a suspension no longer count once it has been applied. | Member Standing marks those No-shows as consumed. |
| F7 | A Pack Correction never takes Credits below zero. | ClassPack invariant. |
| F8 | The front desk does not book, cancel or lift a suspension for a Member in this release. | No such commands. |
| F9 | A Member not yet synced from the Group Member System can neither receive a Class Pack nor book. | Application services require the local Member copy. |
| F10 | A Member who cancelled may book the same Session again (window open, seat free). | F1 counts only active Bookings. |
| F11 | A Booking cancelled within two hours (no refund) gets nothing back if the Session is later stopped. | `Void` skips Cancelled Bookings. |
| F12 | A Member already suspended is not suspended again; No-shows during a suspension count after it ends, within the rolling 30 days. | `RecordNoShow` does not suspend while suspended. |

## 2. Aggregates at a glance

| Aggregate (root) | Identity | Guards | Size |
|---|---|---|---|
| **Member** | Member ID (from Group Member System) | Nothing of its own; a conformist copy | One row |
| **ClassPack** | Class Pack ID | Credits never negative; each Booking deducted and returned at most once and by the same amount; validity on the Session day | Pack + its Pack Ledger Entries (tens) |
| **Session** | Session ID (from Scheduling) | Seats ≤ Capacity; one seat per Member; Booking Window; no seat after a stop | Session + its active seats (≤ Capacity) |
| **Booking** | Booking ID | The Booking lifecycle and its time rules | One Booking |
| **MemberStanding** | Member ID | No-show counting and Booking Suspension | Recent No-shows + current suspension |
| **DoorEntry** | Door Entry ID | None (append-only record) | One entry |

Why these boundaries:

- **Session holds the seats**, because "seats ≤ Capacity" and "one seat per Member" (F1) are true invariants that must hold at the moment of booking, under concurrent requests when a popular Session opens.
- **ClassPack holds its ledger**, because "Credits = sum of entries ≥ 0" must hold when two Bookings (or a Booking and a Pack Correction) hit the same pack at once.
- **Booking is its own aggregate**, because after it is placed its lifecycle (check-in, No-show, cancel, void) touches no other Booking and must not lock the whole Session at class time.
- **MemberStanding is separate from Member**, because Member is overwritten wholesale by the nightly sync, while standing is written by No-shows; and F2 lets standing lag behind.

## 3. Aggregates in detail

### 3.1 Member

| | |
|---|---|
| State | `memberId`, `name`, `phone`, `tier: Regular \| Gold`, `syncedAt` |
| Commands | `Sync(memberId, name, phone, tier)` — upsert from the nightly sync |
| Invariants | Written only by the sync; never edited in this context. |
| Events | None (not a domain fact of this context). |

### 3.2 ClassPack

| | |
|---|---|
| State | `classPackId`, `memberId`, `expiresOn: Date`, `entries: PackLedgerEntry[]`; `credits` is derived as the sum of entries |
| PackLedgerEntry (entity, append-only) | `entryId`, `kind: Issued \| Deducted \| Returned \| Corrected`, `delta: int`, `at`, `bookingId?` (Deducted/Returned), `returnCause?: Cancellation \| Void`, `reason?` (Corrected), `newExpiresOn?` (Corrected) |

| Command | Preconditions / invariants | Events |
|---|---|---|
| `Issue(memberId, credits, expiresOn)` (factory) | `credits > 0`; `expiresOn` not before today | Class Pack Issued |
| `Deduct(bookingId, cost, sessionDate)` | `sessionDate ≤ expiresOn` (valid on the day of the Session); `credits ≥ cost`; no earlier Deducted entry for `bookingId` | Credits Deducted |
| `Return(bookingId, cause)` | A Deducted entry for `bookingId` exists; no Returned entry for it yet (a repeat is a no-op, so voiding is idempotent); returns exactly the deducted amount; allowed even if the pack has expired since | Credits Returned |
| `Correct(delta, newExpiresOn?, reason)` | `reason` not blank; `credits + delta ≥ 0` (F7); at least one of `delta ≠ 0`, `newExpiresOn` | Class Pack Corrected |

Invariants that always hold: `credits ≥ 0`; entries are never changed or removed; per Booking, `Returned ≤ Deducted` and both occur at most once.

Not decided here: what happens to unattended Bookings when `Correct` shortens `expiresOn` (open, see §7). `Class Pack Corrected` carries the old and new expiry so a policy can subscribe later; until then no policy reacts.

### 3.3 Session (Booking's view)

| | |
|---|---|
| State | `sessionId`, `startsAt`, `duration`, `classTypeName`, `creditCost`, `capacity`, `stopped: bool`, `seats: Map<bookingId, memberId>` — one entry per Booking not Cancelled and not Voided |

| Command | Preconditions / invariants | Events |
|---|---|---|
| `Register(...)` (factory, from Scheduling's *Session Scheduled*) | Idempotent on `sessionId` | — |
| `ChangeCapacity(newCapacity)` (store manager) | Not stopped; before `startsAt`; `newCapacity ≥ seats.size` and `> 0` | Session Capacity Changed |
| `TakeSeat(bookingId, memberId, tier, now)` | Not stopped; `BookingWindow(startsAt, tier).isOpenAt(now)` (F4, F5); `seats.size < capacity`; `memberId` not already in `seats` (F1) | — (the Booking emits Session Booked) |
| `ReleaseSeat(bookingId)` | Seat exists; no-op otherwise | — |
| `Stop()` (from Scheduling's *Session Stopped*) | Idempotent; afterwards `TakeSeat` always fails | — (the Bookings emit Booking Voided) |

Value object **BookingWindow(startsAt, tier)**: `opensAt = startsAt − 7×24h` (Gold: `− 8×24h`); open while `opensAt ≤ now < startsAt`.

A Member who cancelled may book the same Session again while the window is open and a seat is free (F1, F10).

If *Session Stopped* arrives before *Session Scheduled* (out of order), `Stop()` creates a stopped stub that `Register` then fills in; it stays stopped.

### 3.4 Booking

| | |
|---|---|
| State | `bookingId`, `memberId`, `sessionId`, `sessionStartsAt`, `classPackId`, `creditsDeducted`, `status`, `checkedInAt?`, `lateCheckInReason?`, `noShowAt?` |

State machine (`S` = `sessionStartsAt`):

```
              CheckIn [S−30m ≤ now ≤ S+10m]
   Booked ───────────────────────────────▶ CheckedIn
     │ │ │
     │ │ └─ Cancel [now < S] ──────────────▶ Cancelled
     │ │
     │ └─ RecordNoShow [now > S+10m] ──────▶ NoShow
     │                                        │
     └─ CheckInLate [now > S+10m, reason] ─┐  │ CheckInLate [reason]
                                           ▼  ▼
                                       CheckedInLate

   Void: from Booked, CheckedIn, NoShow, CheckedInLate ─▶ Voided
```

| Command | Preconditions / invariants | Events |
|---|---|---|
| `Place(...)` (factory, via the Booking Placement service) | Created as Booked with `creditsDeducted = session.creditCost` | Session Booked |
| `Cancel(now)` | Status Booked; `now < S`. `refund = now ≤ S − 2h` | Booking Cancelled (`refund`) |
| `Void()` | Status not Cancelled (F3, F11). Already Voided → no-op | Booking Voided (`wasNoShow`) |
| `CheckIn(now)` | Status Booked; `S − 30m ≤ now ≤ S + 10m` | Member Checked In |
| `RecordNoShow(now)` | Status Booked; `now > S + 10m`. Otherwise no-op (the sweeper may race a check-in) | No-show Recorded (`occurredAt = S + 10m`) |
| `CheckInLate(reason, now)` | `reason` not blank; status NoShow, or Booked with `now > S + 10m`. Deadline: open (§7) | Member Checked In Late; plus No-show Revoked if it was NoShow |

Invariants: a Booking ends in exactly one of Cancelled, Voided, CheckedIn, CheckedInLate or NoShow; refunds are decided only by `Cancel` (time rule) and `Void` (always). `creditsDeducted` is fixed at placement, so a refund returns exactly what was paid.

A checked-in Member cannot cancel (Cancel requires Booked); a check-in is always within two hours of the start, so no Credits would be returned anyway.

### 3.5 MemberStanding

| | |
|---|---|
| State | `memberId`, `noShows: {bookingId, occurredAt, consumed: bool}[]` (kept for 30 days), `suspension?: {from, until, causedBy: bookingId[3]}` |

| Command | Rule | Events |
|---|---|---|
| `RecordNoShow(bookingId, occurredAt)` | Idempotent on `bookingId`. Count unconsumed No-shows with `occurredAt` in `(occurredAt − 30d, occurredAt]`. If ≥ 3 and not suspended (F12): suspend `from = occurredAt`, `until = from + 7d`, mark those three consumed (F6) | Member Suspended |
| `RemoveNoShow(bookingId)` (from No-show Revoked, or Booking Voided with `wasNoShow`) | Drops the No-show. If it is in `suspension.causedBy`: open question (§7); until answered, the suspension stays | — |
| `EndSuspension(now)` | `now ≥ until`; clears `suspension` | Suspension Ended |
| query `isSuspendedAt(now)` | `suspension ≠ null && now < until` — computed from `until`, so it never depends on when the end job runs | — |

The suspension is dated from the third No-show (`S + 10m`), not from when the event is processed, so replays give the same result.

### 3.6 DoorEntry

Append-only record: `doorEntryId`, `memberId`, `enteredAt`, `externalRef`. Command `Record(...)` (from the Door Access System), idempotent on `externalRef`. No rule reads it (context.md); only queries.

## 4. Domain services

| Service | Why it is a service | Behaviour |
|---|---|---|
| **BookingPlacement** | The rule "a seat and its Credits succeed or fail together" spans Session, ClassPack and Booking | `place(member, standing, session, pack, now) → Booking`: checks `pack.memberId == member.id`; checks `!standing.isSuspendedAt(now)` (read only, F2); `session.TakeSeat(bookingId, member.id, member.tier, now)`; `pack.Deduct(bookingId, session.creditCost, session.startsAt.date)`; `Booking.Place(...)`. Any failure aborts all three. |
| **BookingCancellation** | A cancel touches Booking, Session and ClassPack | `cancel(booking, session, pack, now)`: `booking.Cancel(now)`; `session.ReleaseSeat`; if `refund`, `pack.Return(bookingId, Cancellation)`. |

Everything else lives inside an aggregate: the Booking Window in `Session`, the refund rule in `Booking.Cancel`, the suspension rule in `MemberStanding`.

## 5. Application layer seams

### 5.1 Transaction boundaries

| Use case | Transaction | Rationale |
|---|---|---|
| Book | **One** transaction writing Session + ClassPack + new Booking | Deliberate exception to "one aggregate per transaction": the language requires seat and Credits to succeed or fail together; one store, one database. Optimistic locking (version) on Session and ClassPack; retry the whole command once on conflict. |
| Cancel | One transaction writing Booking + Session + ClassPack | The seat must free up immediately and the refund must match the cancel. |
| Void (per Booking) | One transaction writing Booking + ClassPack | Session is already stopped, so its seats no longer matter. |
| Everything else | One aggregate per transaction | Cross-aggregate effects go through domain events (eventual). |

All events are written to an **outbox** in the same transaction and dispatched after commit.

### 5.2 Application services (inbound commands)

| Application command | Actor | Loads | Calls | Publishes |
|---|---|---|---|---|
| `IssueClassPack` | Front desk | Member (must exist, F9) | `ClassPack.Issue` | Class Pack Issued |
| `CorrectClassPack` | Front desk | ClassPack | `ClassPack.Correct` | Class Pack Corrected |
| `ChangeSessionCapacity` | Store manager | Session | `Session.ChangeCapacity` | Session Capacity Changed |
| `BookSession` | Member | Member (must exist, F9), MemberStanding, Session, ClassPack | `BookingPlacement.place` | Session Booked, Credits Deducted |
| `CancelBooking` | Member (own Booking only, F8) | Booking, Session, ClassPack | `BookingCancellation.cancel` | Booking Cancelled, Credits Returned? |
| `CheckIn` | Front desk | Booking | `Booking.CheckIn` | Member Checked In |
| `CheckInLate` | Front desk | Booking | `Booking.CheckInLate` | Member Checked In Late, No-show Revoked? |

### 5.3 Inbound integration (anti-corruption)

| Source | Message | Handler |
|---|---|---|
| Scheduling | Session Scheduled | Translate to `Session.Register` (start, duration, class type name, capacity, Credit Cost). |
| Scheduling | Session Stopped | Tx 1: `Session.Stop()`. Then for each Booking of the Session not Cancelled/Voided: Tx per Booking `Booking.Void()` + `ClassPack.Return(bookingId, Void)`. Idempotent; Bookings made between the stop in Scheduling and its arrival here are voided the same way. |
| Group Member System | Nightly member sync | `Member.Sync` per member (conformist: fields taken as given). |
| Door Access System | Door Entry push | `DoorEntry.Record`, idempotent on the external reference. |

### 5.4 Policies (event → command, eventual)

| When | Then |
|---|---|
| No-show Recorded | `MemberStanding.RecordNoShow(bookingId, occurredAt)` |
| No-show Revoked | `MemberStanding.RemoveNoShow(bookingId)` |
| Booking Voided with `wasNoShow` | `MemberStanding.RemoveNoShow(bookingId)` |
| Session Booked, Booking Voided, Member Suspended | Send a notice request to Notification with the Member's phone from the Member copy |

### 5.5 Scheduled jobs

| Job | Does |
|---|---|
| No-show sweeper (every minute) | For each Booking still Booked with `S + 10m < now`: `Booking.RecordNoShow(now)`, one Booking per transaction. |
| Suspension ender (every few minutes) | For each MemberStanding with `until ≤ now`: `EndSuspension(now)`. Booking eligibility does not wait for it (§3.5). |

### 5.6 Queries (read side, no aggregate)

- Member: own Member Tier, Class Packs with every Pack Ledger Entry, Bookings, Door Entries, current suspension.
- Front desk: the roster of a Session (Bookings and their status) for check-in; a Member's Door Entries.
- Store manager: seats taken vs Capacity per Session.

## 6. Event ownership

| Event | Emitted by |
|---|---|
| Class Pack Issued, Class Pack Corrected, Credits Deducted, Credits Returned | ClassPack |
| Session Capacity Changed | Session |
| Session Booked, Booking Cancelled, Booking Voided, Member Checked In, No-show Recorded, Member Checked In Late, No-show Revoked | Booking |
| Member Suspended, Suspension Ended | MemberStanding |

## 7. Open questions

Left open by the user; the design keeps a hook for each but does not decide them.

- **Shortened Class Pack expiry**: what happens to unattended Bookings? Hook: a policy on Class Pack Corrected (old/new expiry). For now, nothing reacts.
- **Revoked No-show behind a suspension**: is the suspension lifted? Hook: `MemberStanding.RemoveNoShow` sees `causedBy`. For now, the suspension stays.
- **Late Check-in deadline**: not decided. `Booking.CheckInLate` has no deadline yet; a deadline would be one more precondition.
- **Waitlist**: not decided. If wanted, it would most likely live in or next to the Session aggregate, since it competes for the same seats.
- **Door Entry matching**: which member ID matches a Door Entry, and how long entries are kept.
