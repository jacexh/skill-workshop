# Remittance Model

## Purpose

Remittance owns each Remittance Order from submission until its payout ends. It sends payouts and direct transfers through the payment institution.

## Essential Language

- **Remittance Order:** The request of one user to send an amount to a recipient abroad.
- **Balance payment:** Payment of a remittance from a fund hold on the Fund Account.
- **Direct payment:** Payment of a remittance from the account of the user at the payment institution, without the Fund Account.
- **Payment institution:** The external party that does top-ups, payouts abroad, and direct transfers.
- **Payout:** The transfer of the remittance amount to the recipient by the payment institution.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| RemittanceOrder | One remittance from submission to its end | The order stage, the payment kind, and the cancellation limit |

## Business Rules

### RemittanceOrder

- **Submission content:** The RemittanceOrder always has a recipient, an amount, and a confirmed exchange rate at submission.
- **Approved identity:** If the user has no approved identity, then the RemittanceOrder rejects submission.
- **Frozen submission:** If the account of the user is frozen, then the RemittanceOrder rejects submission.
- **Hold before order:** If Wallet has not held the amount, then the RemittanceOrder rejects a balance payment.
- **Release before payout:** If Compliance has not released the transaction, then the RemittanceOrder rejects sending to the payment institution.
- **Frozen payout:** If the account of the user is frozen, then the RemittanceOrder rejects sending to the payment institution.
- **Cancellation limit:** If the order was sent to the payment institution, then the RemittanceOrder rejects cancellation.
- **One direct transfer:** Where the order uses direct payment, the RemittanceOrder sends collection and payout as one transfer that leaves no money in the company account.
- **Direct result:** Where the order uses direct payment, the RemittanceOrder records the transfer result at sending, without a waiting state.
- **Balance payout wait:** Where the order uses balance payment, the RemittanceOrder waits for the payout result after sending.
- **Payout completion:** When the payment institution reports a successful payout, the RemittanceOrder completes.

## Policies

- **Create Order:** When Wallet confirms a fund hold for a submitted remittance, Remittance creates the RemittanceOrder. If the RemittanceOrder cannot be created, then Remittance asks Wallet to release the fund hold.
- **Request Risk Review:** When a RemittanceOrder is submitted, Remittance asks Compliance for a risk review. If the request cannot complete, then the RemittanceOrder stays unsent, and the user can still cancel it.
- **Send Payout:** When Compliance publishes a transaction release, Remittance sends the RemittanceOrder to the payment institution. If the sending cannot complete, then the RemittanceOrder stays released and unsent, and the user can still cancel it.
- **Reject Order:** When Compliance publishes a transaction rejection, Remittance ends the RemittanceOrder as rejected. If the rejection cannot complete, then the RemittanceOrder stays unsent.
- **Release Held Amount:** When a balance-paid RemittanceOrder ends as rejected or cancelled, Remittance asks Wallet to release the fund hold. If the release cannot complete, then the amount stays held until the release completes.
- **Deduct Held Amount:** When a balance-paid RemittanceOrder completes, Remittance asks Wallet to deduct the fund hold. If the deduction cannot complete, then the amount stays held until the deduction completes.
- **Notify Completion:** When a RemittanceOrder completes, Remittance notifies the user. If the notification cannot complete, then the RemittanceOrder stays completed.

## Delivery Constraints

- **Order volume:** A user has one or two in-flight RemittanceOrders at a time, and the order history of a user grows without limit.
