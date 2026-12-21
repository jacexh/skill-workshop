# Booking — Tactical Design

Terms are those of [context.md](context.md). Facts confirmed by the user for this design are listed at the end, with the questions still open.

## Aggregates at a glance

| Aggregate (root) | Identity | Holds | Why it is one consistency boundary |
|---|---|---|---|
| **Session** | Session ID from Scheduling | Start, Duration, Class Type name, Capacity, Credit Cost, status, and its **Bookings** (entities) | Capacity, cancellation, Check-in and No-show are all rules about the Bookings of one Session at one moment. A Session holds tens of Bookings, so the aggregate stays small. |
| **Class Pack** | Class Pack ID | Member ID, expiry date, **Pack Ledger Entries** (value objects, append-only) | Credits never go negative, and every Booking is deducted and refunded at most once. Both rules read only this pack's ledger. |
| **Member Standing** | Member ID | The Member's No-shows and Booking Suspensions | The "3 No-shows in 30 days" rule and its revocation only read this Member's own history. |
| **Door Entry** | Door Entry ID (from the Door Access System) | Member ID, time | Append-only record; no rule reads it. |

**Member** is not an aggregate. It is a read-only copy (ID, name, phone, Member Tier) that the nightly sync overwrites through an anti-corruption layer. Booking reads it through the `MemberDirectory` port and never changes it.

### Why Booking lives inside Session

A Booking is an entity of the Session aggregate rather than an aggregate of its own:

- The Capacity invariant counts the active Bookings of one Session. If Booking were its own aggregate, enforcing that count would require a lock or a counter outside the Booking.
- Check-in, the No-show sweep and the voiding on a Session Stop each act on the Session's whole list at once.

A Booking still has a globally unique Booking ID. The repository can find a Session by any of its Booking IDs, so "cancel my booking 42" works.

---

## 1. Session aggregate

### State

```
Session
  sessionId, startsAt, duration, classTypeName, capacity, creditCost
  status: Open | Stopped
  bookings: Booking[]

Booking (entity)
  bookingId, memberId, classPackId, creditsDeducted
  bookedAt, bookedBy: Member | FrontDesk
  status: Booked | Cancelled | Voided | CheckedIn | NoShow | CheckedInLate
  lateCheckInReason?
```

Derived values:

- `endsAt = startsAt + duration`
- **active Bookings**: those in Booked, CheckedIn, NoShow or CheckedInLate. Cancelled and Voided Bookings free their seat.

### Booking lifecycle

```
            ┌──────────► Cancelled                 (Cancel, before start)
            │
 Booked ────┼──────────► CheckedIn                 (Check In, start−30min … start+10min)
            │
            └──────────► NoShow ───► CheckedInLate (Check In Late, start+10min … end, reason)

 Booked / CheckedIn / NoShow / CheckedInLate ───► Voided   (Session stopped)
```

- A Booked Booking can also go straight to CheckedInLate if the front desk checks it in late before the No-show sweep has run.
- Cancelled and Voided are terminal states.

### Commands

| Command | Issued by | Preconditions (rejected otherwise) | Effect / Events |
|---|---|---|---|
| `RegisterSession` | Session Scheduled (from Scheduling) | None. Idempotent on Session ID. | A Session is created in Open state with the scheduled figures. |
| `ChangeCapacity(newCapacity)` | Store manager | Status is Open; now is before the start; `newCapacity ≥ active Bookings` | **Session Capacity Changed** |
| `Book(memberId, tier, classPackId, creditCost, now, bookedBy)` | Domain service `BookingService` (see below) | Status is Open; Booking Window open: `startsAt − window(tier) ≤ now < startsAt`; `active Bookings < capacity`; [duplicate rule — pending](#pending-decision-duplicate-and-overlapping-bookings) | A Booking is added in Booked state. **Session Booked** |
| `Cancel(bookingId, now, by)` | Member (own Booking only) or front desk | The Booking is in Booked state; now is before the start | The Booking becomes Cancelled. **Booking Cancelled** with `refund = creditsDeducted` if `startsAt − now ≥ 2h`, else `0` |
| `Stop` | Session Stopped (from Scheduling), possibly minutes late | None. Idempotent. | Status becomes Stopped. Every Booking that is not yet Cancelled or Voided becomes Voided. **Booking Voided** (refund = creditsDeducted) for each, plus **No-show Revoked** for any that was a No-show |
| `CheckIn(bookingId, now)` | Front desk | Status is Open; the Booking is in Booked state; `startsAt − 30min ≤ now ≤ startsAt + 10min` | The Booking becomes CheckedIn. **Member Checked In** |
| `CheckInLate(bookingId, reason, now)` | Front desk | Status is Open; the Booking is in Booked or NoShow state; `startsAt + 10min < now ≤ endsAt`; the reason is not empty | The Booking becomes CheckedInLate. **Member Checked In Late**, plus **No-show Revoked** if it was a No-show |
| `RecordNoShows(now)` | Timer at `startsAt + 10min` | `now ≥ startsAt + 10min`. Idempotent. | Every Booking still in Booked state becomes NoShow. **No-show Recorded** for each |

### Invariants

1. Active Bookings never exceed Capacity, including after a Capacity change.
2. A Booking moves only along the lifecycle above. Cancelled and Voided are terminal.
3. No Booking is made or cancelled at or after `startsAt`.
4. Each Booking records the Class Pack and the exact Credits deducted. Every refund comes from that record and is never recomputed from the current Credit Cost.
5. A Stopped Session accepts no `Book`, `Cancel`, `CheckIn`, `CheckInLate` or `ChangeCapacity`.
6. *(Pending)* At most one active Booking per Member in a Session. See [Pending decision](#pending-decision-duplicate-and-overlapping-bookings).

### Value objects and policies

- **BookingWindow**: `opensAt(startsAt, tier) = startsAt − 7×24h` for Regular and `startsAt − 8×24h` for Gold. The window closes at `startsAt`. The tier is the one read from `MemberDirectory` at the moment of booking. A later downgrade does not affect a Booking already made.
- **CancellationRefund**: the full `creditsDeducted` if `startsAt − now ≥ 2h`, otherwise 0.
- **CheckInWindow**: on-time Check-in runs from `startsAt − 30min` to `startsAt + 10min`. Late Check-in runs from `startsAt + 10min` (exclusive) to `endsAt`.

---

## 2. Class Pack aggregate

### State

```
ClassPack
  classPackId, memberId, expiresOn (date, inclusive)
  ledger: PackLedgerEntry[]      // append-only

PackLedgerEntry (value object)
  kind: Issued | Deducted | Returned | Corrected
  credits (signed), at, bookingId?, reason?, by
```

`credits = Σ ledger.credits`

### Commands

| Command | Issued by | Preconditions | Effect / Events |
|---|---|---|---|
| `Issue(memberId, credits, expiresOn)` | Front desk | `credits > 0`; `expiresOn ≥ today`; the Member is known to `MemberDirectory` | An Issued entry is appended. **Class Pack Issued** |
| `Deduct(bookingId, credits, sessionDate)` | `BookingService`, in the same transaction as `Session.Book` | `sessionDate ≤ expiresOn`; `credits ≤ balance`; no Deducted entry exists for this bookingId | A Deducted entry (−credits) is appended. **Credits Deducted** |
| `Return(bookingId, cause: Cancellation \| Void)` | Policy reacting to Booking Cancelled (refund > 0) or Booking Voided | A Deducted entry exists for this bookingId. If a Returned entry already exists, the command is a no-op (idempotent). | A Returned entry (+ the deducted amount) is appended, even if the pack has since expired. **Credits Returned** |
| `Correct(creditsDelta?, newExpiresOn?, reason)` | Front desk | The reason is not empty; at least one change is given; `balance + creditsDelta ≥ 0` | A Corrected entry is appended and/or the expiry is changed. **Class Pack Corrected**. Bookings already made on this pack are kept, even if the new expiry falls before their Session. |

### Invariants

1. Credits never go below zero.
2. The ledger is append-only. Every change of Credits or expiry is an entry the Member can see.
3. Per Booking ID there is at most one Deducted entry and at most one Returned entry, and the Returned amount equals the Deducted amount.
4. A deduction requires the pack to be valid on the Session's date. Validity is checked only at deduction.

---

## 3. Member Standing aggregate

### State

```
MemberStanding
  memberId
  noShows: NoShow[]          // bookingId, sessionStartsAt, revoked, consumedBy?: suspensionId
  suspensions: Suspension[]  // suspensionId, from, until, cause: noShow bookingIds, lifted
```

### Rules

- **Counting window**: a No-show counts if it is neither revoked nor consumed, and its Session started within 30 days before the start of the newest No-show's Session (a rolling window keyed on Session start).
- **Trigger**: when the Member is not suspended and the counting No-shows reach 3, a Suspension starts at that moment and lasts 7 days. Those 3 No-shows become *consumed* and never count again. No-shows during a Suspension are kept unconsumed; the trigger is evaluated again when the Suspension ends or is lifted, so a second Suspension may follow straight after the first, but a running one is never extended or stacked.
- **Revocation**: revoking a No-show that a Suspension consumed lifts that Suspension at once. Its other consumed No-shows are released and count again within their window.
- A Member is suspended at `t` if some Suspension has `from ≤ t < until` and is not lifted.

### Commands

| Command | Issued by | Preconditions | Effect / Events |
|---|---|---|---|
| `RegisterNoShow(bookingId, sessionStartsAt, now)` | Policy reacting to No-show Recorded | None. Idempotent on bookingId. | The No-show is added; the trigger is evaluated. **Member Suspended** if the trigger fires. |
| `RevokeNoShow(bookingId, now)` | Policy reacting to No-show Revoked | None. Idempotent; if the No-show is unknown, it is remembered as revoked in case it arrives later. | The No-show is marked revoked. If it was consumed by an active Suspension: the Suspension is lifted, **Suspension Ended (lifted)** is published, and the trigger is evaluated again. |
| `EndSuspension(suspensionId, now)` | Timer at `until` | `now ≥ until`; the Suspension is not lifted. Idempotent. | **Suspension Ended (expired)**; the trigger is evaluated again. |

### Invariants

1. A No-show is consumed by at most one Suspension.
2. A Suspension always rests on exactly 3 No-shows that are not revoked. If one of them is revoked, the Suspension is lifted.
3. A Suspension never affects Bookings that already exist.

The check at booking time reads this aggregate but does not lock it. A Booking made in the moment before a Suspension is recorded stands, as confirmed by the user.

---

## 4. Door Entry aggregate

| Command | Issued by | Preconditions | Effect |
|---|---|---|---|
| `RecordDoorEntry(externalId, groupMemberId, at)` | Door Access System push (via the ACL) | Idempotent on externalId | The entry is stored and visible to the Member and the front desk. Retained for 1 year. |

There are no invariants beyond idempotence. Nothing else in the context reacts to it.

---

## Domain services

| Service | Why it is a service | What it does |
|---|---|---|
| **BookingService** | The rule spans Session and Class Pack, and needs facts from Member and Member Standing. | `book(session, pack, member, standing, now, bookedBy)`. In order, it checks that the member is known, that the pack belongs to the member, and that the member is not suspended at `now`. It then calls `session.Book(member.id, member.tier, pack.id, session.creditCost, now, bookedBy)` and `pack.Deduct(bookingId, session.creditCost, session.startsAt.date)`. If any step fails, the whole command fails. It is pure domain code: it receives loaded aggregates and does no I/O. |
| *(Pending)* **OverlapCheck** | Only needed if overlapping Bookings are forbidden. | See [Pending decision](#pending-decision-duplicate-and-overlapping-bookings). |

The cancellation refund rule, the Booking Window and the No-show counting are policies or value objects inside their aggregates. They are not services.

---

## Application layer

### Ports

- **Repositories**: `SessionRepository` (find by Session ID or by Booking ID), `ClassPackRepository`, `MemberStandingRepository`, `DoorEntryRepository`. All use optimistic concurrency (a version on each root).
- `MemberDirectory`: reads the synced Member copy.
- `Clock`
- `Outbox`: domain events are saved in the same transaction as the aggregate change and delivered at least once.
- `NotificationRequests`: the ACL toward Notification.
- `Timers`: one-shot scheduled jobs.

### Commands from users — one transaction each

| Application command | Actor | Aggregates written in the transaction |
|---|---|---|
| `BookSession(memberId, sessionId, classPackId)` | Member, or front desk on the Member's behalf | **Session + Class Pack** (see the exception below) |
| `CancelBooking(bookingId)` | Member (own Booking only), or front desk | Session |
| `CheckIn(bookingId)` / `CheckInLate(bookingId, reason)` | Front desk | Session |
| `ChangeCapacity(sessionId, capacity)` | Store manager | Session |
| `IssueClassPack(...)` / `CorrectClassPack(...)` | Front desk | Class Pack |

**The one exception to "one aggregate per transaction."** `BookSession` writes Session and Class Pack in a single local transaction. The confirmed language says that taking the seat and deducting the Credits succeed or fail together, and both aggregates live in the same database of the same context. If two Members race for the last seat, or two Bookings race for the same pack, the optimistic version check rejects the loser, and the command can be retried once.

### Inbound integration — handled through ACLs, one transaction each

| Trigger | Command |
|---|---|
| Session Scheduled (Scheduling) | `Session.RegisterSession` |
| Session Stopped (Scheduling) | `Session.Stop`. A Booking made between the stop and its arrival is voided like any other. |
| Nightly member sync (Group Member System) | Upsert the Member copies. A Member not yet synced cannot book or be issued a pack. |
| Door Entry pushed (Door Access System) | `DoorEntry.RecordDoorEntry` |

### Policies — event to command, each in its own transaction, idempotent

| When | Then |
|---|---|
| Booking Cancelled with refund > 0 | `ClassPack.Return(bookingId, Cancellation)` |
| Booking Voided | `ClassPack.Return(bookingId, Void)` and a request for the *Session stopped* SMS |
| Session Booked | A request for the *booking confirmed* SMS |
| No-show Recorded | `MemberStanding.RegisterNoShow` |
| No-show Revoked | `MemberStanding.RevokeNoShow` |
| Member Suspended | A request for the *suspended* SMS |
| Suspension Ended (lifted) | A request for the *suspension lifted* SMS |
| Session registered | A timer at `startsAt + 10min` → `Session.RecordNoShows` |
| Member Suspended | A timer at `until` → `MemberStanding.EndSuspension` |

Refunds reach the Class Pack shortly after the Cancellation or Void, not in the same transaction. Delivery through the Outbox guarantees they happen, and the at-most-once Return guarantees they never happen twice.

### Contract with Notification

The confirmed answer "a revoked No-show that caused a Suspension lifts it, with an SMS" adds a fourth notice type, **Suspension Lifted**, to the Booking → Notification contract. It has been added to the [context map](../../context-map.md) and [Notification](../notification/context.md).

---

## Pending decision: duplicate and overlapping Bookings

The user has not decided this yet. The design leaves room for each option.

| Question | If allowed | If forbidden |
|---|---|---|
| Two Bookings by one Member in the same Session | Nothing to add. Each Booking is one seat and one deduction. | Session invariant 6: `Book` is rejected if the Member already has an active Booking in this Session. It stays inside the Session aggregate, so it is strictly enforced at no extra cost. |
| Two Bookings by one Member in Sessions whose times overlap | Nothing to add. | A cross-Session rule. **(a) Eventual (recommended):** before `Book`, `BookingService` queries the Member's active Bookings in a read model. Two simultaneous requests may both pass, which is rare and can be fixed by the front desk. **(b) Strict:** a new **Member Agenda** aggregate (per Member: the time ranges of active Bookings) is written in the same transaction as `BookSession`, making a third aggregate in that transaction. Cancellations and Voids must then also update it. |

Choosing "forbidden + strict" for overlaps is the only answer that changes the aggregate set. Every other combination fits the design as written.

---

## Confirmed facts used by this design

- **Booking Window**: opens 7×24h before the start (Gold: 8×24h) and closes at the start. The tier is read at booking time; a later downgrade keeps the Booking.
- **Suspension check**: it may lag behind; a Booking made just before a Suspension is recorded stands.
- **No-show counting**: a rolling 30 days keyed on Session start. No-shows consumed by a Suspension never count again. Revoking one of them lifts the Suspension, with an SMS. No-shows during a Suspension may start a second Suspension once the first ends; a running Suspension is never extended.
- **Capacity**: may not be changed after the start.
- **Late Check-in**: allowed until the Session ends.
- **Pack Correction**: may change Credits and expiry; Credits may not go negative. A shortened expiry keeps the Bookings already made.
- **Front desk**: may book and cancel for a Member under the same rules. It may not lift a Suspension.
- **New Member**: a Member not yet synced cannot book.
- **Waitlist**: none in this release.
- **Door Entry**: matched by the group member ID and kept for 1 year.

## Open questions

- Duplicate and overlapping Bookings: see the [Pending decision](#pending-decision-duplicate-and-overlapping-bookings) above.
