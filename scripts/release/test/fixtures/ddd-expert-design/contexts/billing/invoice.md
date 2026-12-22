# Invoice

## Description

What the owner owes for one visit. Its life starts when the visit is completed and ends when it is paid.

## Commands

| Command | Issued by | Accepted when | Changes | Domain Event |
|---|---|---|---|---|
| Issue | Policy | | Sets the amount owed from the visit | Invoice Issued |
| Pay | Owner | Not paid yet | Records the payment | Invoice Paid |

## Invariants

- A paid invoice has a payment.
