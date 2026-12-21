# Class Pack

## Description

A Class Pack that the front desk issues to one Member after an offline sale, identified by its Class Pack ID. It holds its Member, its expiry date and its Pack Ledger Entries; its Credits are their sum. Its life starts at Issue and does not end in this design: an expired Class Pack keeps its ledger for the Member to view. It decides alone whether it may pay a Booking, and returns exactly what it deducted for that Booking.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Issue | Credits above zero; expiry date after today | Starts the Class Pack with an entry for the Credits issued | Class Pack Issued |
| Correct | A reason is given; the Credits stay at zero or above | Changes the Credits, the expiry date or both, kept as a correction entry with its reason | Class Pack Corrected |
| Deduct | The Class Pack belongs to the Member of the Booking; it is still valid on the day of the Session; its Credits cover the Credit Cost; the Booking is neither deducted nor settled on it | Takes the Credit Cost as a deduction entry for the Booking; or refuses | Credits Deducted, Deduction Refused |
| Return | The Booking is not yet settled on it | Returns the Credits deducted for the Booking as a return entry; a Booking not yet deducted is only settled, so that a later Deduct for it is refused | Credits Returned |

Return puts the Credits back on the Class Pack even when it has expired; the front desk may then extend the expiry with a Pack Correction (the user).

## Invariants

- The Credits never fall below zero.
- A Booking is deducted at most once and returned at most once, and a return equals the deduction.
- A Booking settled before its deduction is never deducted.

## Inner Concepts

- Pack Ledger Entry (Value Object): one change of the Credits: issued, deducted for a Booking, returned for a Booking, or corrected with a reason. The Member sees every entry.
