# Invoice

## Description

What the owner owes for one visit. Its life starts when the visit is completed and ends when it is paid.

## Commands

| Command | Accepted when | Changes | Domain Event |
|---|---|---|---|
| Issue | | Sets the amount owed from the visit | Invoice Issued |
| Pay | Not paid yet | Records the payment | Invoice Paid |

## Invariants

- A paid invoice has a payment.
