# Wallet Domain Objects

## Wallet

### Wallet — Aggregate Root (`WalletID`, unique per user)

- **Definition:** All money of one user, by currency.
- **Facts:**
  - `User` — the user who owns the Wallet.
  - `Available balances` — the available balance of each currency.
  - `Top-up order` — the order of currencies that the Wallet uses for a top-up.
- **Lifecycle State:**
  - `No explicit Lifecycle State`
- **Behavior:**
  - `Open` — Wallet opens for the user, using supplied Account Opened from Compliance. Rules: `Open Wallet`.
  - `Credit Deposit` — Wallet increases the available balance of the deposit currency, using supplied deposit confirmation from the payment institution and supplied Account status from Compliance. Rules: `Deposit credit`, `Frozen Account deposit`.
  - `Exchange` — Wallet exchanges an amount of a source currency into a target currency, using supplied confirmed Quote from the liquidity provider. Rules: `Confirmed Quote`, `Quote amount`, `Sufficient exchange balance`, `Exchange together`.
  - `Hold Transfer Amount` — Wallet places a Hold for a Transfer, using supplied Account status from Compliance, transitioning Hold.State from none to Held. Rules: `Sufficient balance`, `Frozen Account Hold`.
  - `Hold Withdrawal Amount` — Wallet places one Hold for a Withdrawal over the payout currency and the top-up currencies in the top-up order, using supplied confirmed Quotes from the liquidity provider and supplied Account status from Compliance, transitioning Hold.State from none to Held. Rules: `Sufficient balance`, `Top-up by order`, `All-or-nothing Withdrawal Hold`, `Quote amount`, `Frozen Account Hold`.
  - `Convert Withdrawal Hold` — Wallet converts the Hold of a released Withdrawal into the payout currency by composing `Hold.Exchange Top-up`. Rules: `Convert Withdrawal Hold`.
  - `Deduct Hold` — Wallet deducts the Hold of a completed Transfer or Withdrawal by composing `Hold.Deduct`. Rules: `Settle Transfer Hold`, `Settle Withdrawal Hold`.
  - `Release Hold` — Wallet releases the Hold of a failed Transfer, or of a cancelled or rejected Withdrawal, by composing `Hold.Release`. Rules: `Release Transfer Hold`, `Release Withdrawal Hold`.
  - `Credit Transfer` — Wallet adds the amount of a completed Transfer to the available balance of its currency. Rules: `Credit Payee`.
  - `Change Top-up Order` — Wallet changes its top-up order, using supplied caller from Identity. Rules: `Top-up order permission`.
- **Domain-owned Ports:**
  - `LiquidityProviderPort`
    - `Fill Quote` — `Exchange` invokes it after the Wallet accepts the exchange to obtain the filled amount of the target currency.
- **Domain Events:**
  - `TransferAmountHeld` — recorded by `Hold Transfer Amount`.
    - **Consumed by:** Policy `Collect Transfer`.
  - `WithdrawalAmountHeld` — recorded by `Hold Withdrawal Amount`.
    - **Consumed by:** Policy `Screen Withdrawal`.
  - `WithdrawalHoldConverted` — recorded by `Convert Withdrawal Hold`.
    - **Consumed by:** Policy `Send Payout`.

### Hold — Entity (`HeldFor`, unique per Wallet)

- **Definition:** The amounts of one or more currencies that a Wallet sets aside for one Transfer or Withdrawal until it deducts or releases them.
- **Facts:**
  - `HeldFor` — the identity of the Transfer or Withdrawal that the Hold serves.
  - `Held amounts` — the held amount of each currency.
  - `Top-up parts` — each top-up currency amount with its confirmed Quote that the Hold has not exchanged yet.
- **Lifecycle State:**
  - `Held` — the amounts are set aside and the user cannot use them.
  - `Deducted` — the held amounts left the Wallet; terminal.
  - `Released` — the held amounts returned to the available balances; terminal.
- **Behavior:**
  - `Exchange Top-up` — Hold exchanges each top-up part into the payout currency at the Quote amount, and keeps each part that the liquidity provider does not fill. Rules: `Quote amount`, `Exchange together`.
  - `Deduct` — Hold removes its held amounts from the Wallet, transitioning Hold.State from Held to Deducted.
  - `Release` — Hold returns its held amounts to the available balances, transitioning Hold.State from Held to Released.
- **Domain-owned Ports:**
  - `LiquidityProviderPort`
    - `Fill Quote` — `Exchange Top-up` invokes it for each top-up part to obtain the filled amount of the payout currency.

## Transfer

### Transfer — Aggregate Root (`TransferID`)

- **Definition:** One move of one currency from a payer to a payee.
- **Facts:**
  - `Payer` — the user whose Wallet pays the Transfer.
  - `Payee` — the user that the payee Login identifies.
  - `Amount` — the amount and its one currency.
- **Lifecycle State:**
  - `Submitted` — the payer submitted the Transfer and the amount is not collected yet.
  - `Completed` — the payment institution collected the amount into the platform account; terminal.
  - `Failed` — the amount was not collected; terminal.
  - `Rejected` — the payer Wallet rejected the Hold; terminal.
- **Behavior:**
  - `Submit` — Transfer records a move of one currency from the payer to the payee, using supplied payee Login from Identity and supplied payee Wallet presence from Wallet, transitioning Transfer.State from none to Submitted. Rules: `Same currency`, `Payee Wallet`.
  - `Reject` — Transfer records that the payer Wallet rejected its Hold, transitioning Transfer.State from Submitted to Rejected. Rules: `Hold Transfer Amount`.
  - `Collect` — Transfer has the payment institution collect the amount into the platform account, transitioning Transfer.State from Submitted to Completed or Failed. Rules: `Collect Transfer`, `Collection success`, `Collection failure`.
- **Domain-owned Ports:**
  - `PaymentInstitutionPort`
    - `Collect Amount` — `Collect` invokes it after the payer Wallet holds the amount to obtain whether the payment institution collected the amount.
- **Domain Events:**
  - `TransferSubmitted` — recorded by `Submit`.
    - **Consumed by:** Policy `Hold Transfer Amount`.
  - `TransferCompleted` — recorded by `Collect`.
    - **Consumed by:** Policy `Credit Payee`.
    - **Consumed by:** Policy `Settle Transfer Hold`.
  - `TransferFailed` — recorded by `Collect`.
    - **Consumed by:** Policy `Release Transfer Hold`.

## Withdrawal

### Withdrawal — Aggregate Root (`WithdrawalID`)

- **Definition:** One payout of the money of a user to a bank account abroad.
- **Facts:**
  - `User` — the user whose Wallet pays the Withdrawal.
  - `Bank account` — the bank account abroad that receives the payout.
  - `Payout amount` — the amount and the payout currency.
  - `Top-up Quotes` — the Quotes that the user confirmed for the top-up, when the Withdrawal needs a top-up.
- **Lifecycle State:**
  - `Submitted` — the user submitted the Withdrawal and Compliance has not released it.
  - `Released` — Compliance released the Withdrawal and the Withdrawal is not sent to payout.
  - `Sent` — the Withdrawal is sent to the payment institution for payout.
  - `Completed` — the payment institution reported a successful payout; terminal.
  - `Failed` — the payment institution reported a failed payout; terminal.
  - `Cancelled` — the user cancelled the Withdrawal before payout; terminal.
  - `Rejected` — the Wallet rejected the Hold or Compliance rejected the Withdrawal; terminal.
- **Behavior:**
  - `Submit` — Withdrawal records a payout of an amount to a bank account abroad, using supplied top-up need from Wallet and supplied confirmed Quotes from the liquidity provider, transitioning Withdrawal.State from none to Submitted. Rules: `Confirmed top-up Quote`.
  - `Reject` — Withdrawal records that the Wallet rejected its Hold or that Compliance rejected it, transitioning Withdrawal.State from Submitted to Rejected. Rules: `Hold Withdrawal Amount`, `Reject Withdrawal`.
  - `Record Release` — Withdrawal records that Compliance released it, using supplied release from Compliance, transitioning Withdrawal.State from Submitted to Released. Rules: `Record Withdrawal Release`.
  - `Cancel` — Withdrawal cancels itself for its user, using supplied caller from Identity, transitioning Withdrawal.State from Submitted or Released to Cancelled. Rules: `Cancellation before payout`, `No cancellation after payout`.
  - `Send to Payout` — Withdrawal sends itself to the payment institution for payout, using supplied Account status from Compliance, transitioning Withdrawal.State from Released to Sent. Rules: `Screening before payout`, `Frozen Account payout block`, `Send Payout`.
  - `Complete` — Withdrawal completes, using supplied payout success from the payment institution, transitioning Withdrawal.State from Sent to Completed. Rules: `Payout completion`.
  - `Fail` — Withdrawal fails, using supplied payout failure from the payment institution, transitioning Withdrawal.State from Sent to Failed. Rules: `Payout failure`.
- **Domain-owned Ports:**
  - `PaymentInstitutionPort`
    - `Send Payout` — `Send to Payout` invokes it after the Withdrawal confirms its release and the open Account to obtain whether the payment institution accepted the payout.
- **Domain Events:**
  - `WithdrawalSubmitted` — recorded by `Submit`.
    - **Consumed by:** Policy `Hold Withdrawal Amount`.
  - `WithdrawalReleased` — recorded by `Record Release`.
    - **Consumed by:** Policy `Convert Withdrawal Hold`.
  - `WithdrawalCancelled` — recorded by `Cancel`.
    - **Consumed by:** Policy `Release Withdrawal Hold`.
  - `WithdrawalRejected` — recorded by `Reject`.
    - **Consumed by:** Policy `Release Withdrawal Hold`.
  - `WithdrawalCompleted` — recorded by `Complete`.
    - **Consumed by:** Policy `Settle Withdrawal Hold`.
    - **Consumed by:** Policy `Notify Withdrawal Completed`.
  - `WithdrawalFailed` — recorded by `Fail`.
    - **Consumed by:** Policy `Release Withdrawal Hold`.
