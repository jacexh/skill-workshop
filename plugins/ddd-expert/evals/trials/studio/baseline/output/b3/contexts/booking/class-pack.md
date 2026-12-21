# Class Pack

## Description

One Class Pack that the front desk issues to one Member after an offline sale, identified by its own ID. Its life starts when it is issued; it has no end of its own, and it stays readable after its expiry date. It holds its Pack Ledger Entries, because whether Credits may be deducted reads only this pack: the Member chooses one pack per Booking. It also answers whether it covers a Credit Cost on a given day, which Book passes to the [Session](session.md) as a fact; Deduct Credits stays the decision.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Issue | The Credits are more than zero, and the expiry date has not passed | Starts the pack for the Member with an issued entry | Class Pack Issued |
| Correct | The front desk gives a reason, and the balance after the correction is not below zero | Changes the Credits up or down, or the expiry date, with a correction entry (the user: a pack issued to the wrong Member is corrected to zero and a new pack is issued to the right one) | Class Pack Corrected |
| Deduct Credits | The Booking has not been deducted or refused before | When the pack is valid on the day of the Session and its balance covers the Credit Cost, deducts the Credit Cost with an entry for the Booking; otherwise refuses it and adds no entry | Credits Deducted, Deduction Refused |
| Return Credits | The Credits are due back for the Booking, it has a deducted entry, and it has not been returned | Returns exactly the Credits deducted for the Booking with an entry, even when the pack has expired (the user: no automatic extension; the front desk may extend the expiry date by Correct) | Credits Returned |

Shortening the expiry date by Correct leaves the Bookings already paid from the pack as they are; what should happen to them waits for an open question (left open by the user).

## Invariants

- The Credits of the pack are the sum of its Pack Ledger Entries and are never below zero.
- A Booking is deducted at most once, and returned at most once, only after it was deducted, and exactly the Credits deducted.
- Every correction carries the front desk's reason.

## Inner Concepts

- Pack Ledger Entry (Value Object): one change of the Credits — issued, deducted for a Booking, returned for a Booking, or corrected with a reason. Entries are never changed or removed; the Member sees every one.
