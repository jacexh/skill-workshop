# Remittance Domain Objects

## RemittanceOrder

### RemittanceOrder — Aggregate Root (`RemittanceOrderID`)

- **Definition:** One remittance of a user to a recipient abroad, from submission to its end.
- **Facts:**
  - `Sender` — the user who submits the RemittanceOrder.
  - `Recipient` — the recipient abroad who receives the payout.
  - `Amount` — the amount that the user remits.
  - `ConfirmedRate` — the exchange rate that the user confirmed at submission.
  - `PaymentKind` — Balance payment or Direct payment; it selects the sending path.
- **Lifecycle State:**
  - `Submitted` — the order waits for the Compliance decision.
  - `Released` — Compliance released the transaction, and the order is not sent yet.
  - `Sent` — the payment institution accepted the balance payout, and the order waits for the payout result.
  - `Completed` — the payout succeeded; terminal.
  - `Rejected` — Compliance rejected the transaction; terminal.
  - `Cancelled` — the user cancelled the order before sending; terminal.
- **Behavior:**
  - `Submit` — RemittanceOrder accepts a remittance, using supplied identity approval and account restriction from Compliance and fund hold from Wallet, transitioning RemittanceOrder.State from none to Submitted. Rules: `Submission content`, `Approved identity`, `Frozen submission`, `Hold before order`.
  - `Accept Release` — RemittanceOrder records the release, using supplied transaction release from Compliance, transitioning RemittanceOrder.State from Submitted to Released.
  - `Reject` — RemittanceOrder ends as rejected, using supplied transaction rejection from Compliance, transitioning RemittanceOrder.State from Submitted to Rejected.
  - `Send Payout` — RemittanceOrder sends a balance payout to the payment institution, using supplied account restriction from Compliance, transitioning RemittanceOrder.State from Released to Sent. Rules: `Release before payout`, `Frozen payout`, `Balance payout wait`.
  - `Send Direct Transfer` — RemittanceOrder sends collection and payout as one transfer, using supplied account restriction from Compliance, transitioning RemittanceOrder.State from Released to Completed. Rules: `Release before payout`, `Frozen payout`, `One direct transfer`, `Direct result`.
  - `Complete Payout` — RemittanceOrder records the successful payout, using supplied payout result from the payment institution, transitioning RemittanceOrder.State from Sent to Completed. Rules: `Payout completion`.
  - `Cancel` — RemittanceOrder ends as cancelled by the user, transitioning RemittanceOrder.State from Submitted or Released to Cancelled. Rules: `Cancellation limit`.
- **Domain-owned Ports:**
  - `PaymentInstitutionPort`
    - `Send Payout` — `Send Payout` invokes it after the release and freeze checks pass, to obtain the acceptance of the payout.
    - `Transfer Directly` — `Send Direct Transfer` invokes it after the release and freeze checks pass, to obtain the transfer result.
- **Domain Events:**
  - `RemittanceOrderSubmitted` — recorded by `Submit`.
    - **Consumed by:** Policy `Request Risk Review`.
  - `RemittanceOrderRejected` — recorded by `Reject`.
    - **Consumed by:** Policy `Release Held Amount`.
  - `RemittanceOrderCancelled` — recorded by `Cancel`.
    - **Consumed by:** Policy `Release Held Amount`.
  - `RemittanceOrderCompleted` — recorded by `Complete Payout` and `Send Direct Transfer`.
    - **Consumed by:** Policy `Deduct Held Amount`.
    - **Consumed by:** Policy `Notify Completion`.
