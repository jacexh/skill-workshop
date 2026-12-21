# Class Pack

## Description

Credits and an expiry date that the front desk issues to one Member after an offline sale, identified by its own ID. It starts when issued and is kept with its Pack Ledger, which the Member sees in full. It decides whether its Credits may pay for a Booking, because the balance, the expiry and every deduction and return must be read together. Boundary: the Member chooses one Class Pack per Booking, so no rule reads several Class Packs at once.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Issue | The Credits are more than zero, and the expiry date is not before today (the front desk) | Creates the Class Pack for the Member, with a Pack Ledger Entry for the Credits issued | Class Pack Issued |
| Correct | A reason is given, and the Credits stay zero or more (the front desk) | Changes the Credits or the expiry date, with a Pack Ledger Entry for the correction and its reason | Class Pack Corrected |
| Deduct Credits | The Booking is the holder's; the Class Pack is valid on the day of the Session; the Credits are at least the Credit Cost | Deducts the Credit Cost for the Booking, with a Pack Ledger Entry; otherwise refuses it | Credits Deducted, Credits Deduction Refused |
| Return Credits | Credits were deducted for the Booking and not all returned | Returns the Credits still outstanding for the Booking, with a Pack Ledger Entry | Credits Returned |

Decisions of the user behind these rows:
- Credits are never deducted below zero, and a Pack Correction may not take them below zero either; the front desk settles any shortfall with the Member offline.
- A refund returns exactly the Credits deducted for that Booking, so a refund that arrives twice returns nothing the second time.
- Shortening the expiry date of a Class Pack with unattended Bookings has no rule yet (left open by the user): Correct does not touch those Bookings.

## Invariants

- The Credits are the sum of the Pack Ledger Entries, and never below zero.
- The Credits returned for a Booking never exceed the Credits deducted for it.
- A Class Pack belongs to one Member for its whole life.

## Inner Concepts

- Pack Ledger Entry (Value Object): one change of the Credits, as issued, deducted for a Booking, returned for a Booking, or corrected with a reason; it is never changed or removed.
