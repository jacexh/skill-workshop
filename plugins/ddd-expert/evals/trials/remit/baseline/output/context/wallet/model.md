# Wallet Model

## Purpose

Wallet holds the money of each user by currency.
Wallet carries out deposits, exchanges, Transfers, and Withdrawals for the user.
Wallet leaves the right to move money and the screening of Withdrawals to Compliance.

## Essential Language

- **Wallet:** The single place that holds all currencies of one user.
- **Available balance:** The amount of one currency that the user may use now.
- **Hold:** The amounts of one or more currencies that the Wallet sets aside for one Transfer or Withdrawal until it deducts or releases them.
- **Transfer:** One move of one currency from a payer to a payee user.
- **Withdrawal:** One payout of the money of a user to a bank account abroad.
- **Payout:** The payment of a Withdrawal by the payment institution to the bank account abroad.
- **Top-up:** The exchange from other currencies that covers a Withdrawal when the payout currency is short.
- **Top-up order:** The order of currencies that the user sets for a top-up.
- **Quote:** A rate that the liquidity provider gives for one amount and that is valid only for that amount.
- **Payment institution:** The external party that receives deposits, collects Transfer amounts into the platform account, and pays out Withdrawals.
- **Liquidity provider:** The external party that gives Quotes and fills exchanges.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| Wallet | All money of one user, by currency. | The available balance of each currency, each Hold, the top-up order, and both sides of an exchange. |
| Transfer | One move of one currency from a payer to a payee. | The amount, the currency, and the collection result. |
| Withdrawal | One payout of the money of a user to a bank account abroad. | The progress of the Withdrawal, and the order of cancellation and payout. |

## Business Rules

### Wallet

- **Sufficient balance:** If the available balance of a currency is less than the amount that a Hold requests in that currency, then the Wallet rejects the Hold.
- **Top-up by order:** When a Withdrawal needs more of the payout currency than its available balance, the Wallet tops up from other currencies in the top-up order.
- **All-or-nothing Withdrawal Hold:** If the Wallet cannot hold every currency that a Withdrawal and its top-up use, then the Wallet rejects the Hold of that Withdrawal.
- **Quote amount:** If an exchange amount differs from the amount of its Quote, then the Wallet rejects that Quote.
- **Confirmed Quote:** If the user has not confirmed the Quote, then the Wallet rejects the exchange.
- **Sufficient exchange balance:** If the available balance of the source currency is less than the exchange amount, then the Wallet rejects the exchange.
- **Exchange together:** When the Wallet exchanges, the source currency decreases and the target currency increases together.
- **Deposit credit:** When the payment institution confirms a deposit, the Wallet increases the available balance of that currency.
- **Frozen Account deposit:** If the Account is frozen, then the Wallet rejects a deposit.
- **Frozen Account Hold:** If the Account is frozen, then the Wallet rejects a new Hold.
- **Top-up order permission:** If the caller is not the user of the Wallet, then the Wallet rejects a change of the top-up order.

### Transfer

- **Same currency:** A Transfer always moves one currency from the payer to the payee.
- **Collection success:** When the payment institution collects the Transfer amount into the platform account, the Transfer completes.
- **Collection failure:** If the payment institution does not collect the Transfer amount, then the Transfer fails.
- **Payee Wallet:** If the payee has no Wallet, then the Transfer rejects submission.

### Withdrawal

- **Confirmed top-up Quote:** If a Withdrawal needs a top-up and the user has not confirmed its Quote, then the Withdrawal rejects submission.
- **Cancellation before payout:** While the Withdrawal is not sent to payout, its user may cancel the Withdrawal.
- **No cancellation after payout:** If the Withdrawal was sent to payout, then the Withdrawal rejects cancellation.
- **Screening before payout:** If Compliance has not released the Withdrawal, then the Withdrawal is not sent to payout.
- **Frozen Account payout block:** If the Account is frozen, then the Withdrawal is not sent to payout.
- **Payout completion:** When the payment institution reports a successful payout, the Withdrawal completes.
- **Payout failure:** When the payment institution reports a failed payout, the Withdrawal fails.

## Policies

- **Open Wallet:** When Compliance publishes Account Opened, Wallet opens a Wallet for the user. If Wallet cannot open the Wallet, then the user cannot move money until the Wallet opens.
- **Hold Transfer Amount:** When a Transfer is submitted, the payer Wallet places a Hold for the Transfer amount. If the Wallet rejects the Hold, then the Transfer is rejected.
- **Collect Transfer:** When the payer Wallet places the Hold for a Transfer, the Transfer asks the payment institution to collect the amount. If the request cannot be made, then the Transfer fails.
- **Credit Payee:** When a Transfer completes, the payee Wallet adds the amount to its available balance. If the payee Wallet cannot add the amount, then the Transfer stays completed and the amount stays owed to the payee.
- **Settle Transfer Hold:** When a Transfer completes, the payer Wallet deducts the Hold of that Transfer. If the Wallet cannot deduct the Hold, then the Transfer stays completed and the held amount stays unavailable to the payer.
- **Release Transfer Hold:** When a Transfer fails, the payer Wallet releases the Hold of that Transfer. If the Wallet cannot release the Hold, then the Transfer stays failed and the held amount stays unavailable to the payer.
- **Hold Withdrawal Amount:** When a Withdrawal is submitted, the Wallet places the Hold for the Withdrawal and its top-up. If the Wallet rejects the Hold, then the Withdrawal is rejected.
- **Screen Withdrawal:** When the Wallet places the Hold for a Withdrawal, Wallet asks Compliance to screen the Withdrawal. If the request cannot complete, then the Withdrawal stays unsent and its user may still cancel it.
- **Record Withdrawal Release:** When Compliance publishes that it released a Withdrawal, the Withdrawal records the release. If the Withdrawal cannot record the release, then the Withdrawal stays unsent and its user may still cancel it.
- **Convert Withdrawal Hold:** When a Withdrawal records its release, the Wallet converts the Hold of that Withdrawal into the payout currency. If the Wallet cannot convert the Hold, then the Withdrawal stays unsent and its user may still cancel it.
- **Send Payout:** When the Wallet converts the Hold of a Withdrawal into the payout currency, Wallet sends the Withdrawal to the payment institution for payout. If the Withdrawal cannot be sent, then it stays unsent and its user may still cancel it.
- **Reject Withdrawal:** When Compliance publishes that it rejected a Withdrawal, Wallet rejects the Withdrawal. If Wallet cannot reject the Withdrawal, then the Withdrawal stays unsent.
- **Release Withdrawal Hold:** When a Withdrawal is cancelled, is rejected, or fails, the Wallet releases the Hold of that Withdrawal. If the Wallet cannot release the Hold, then the held amounts stay unavailable to the user.
- **Settle Withdrawal Hold:** When a Withdrawal completes, the Wallet deducts the Hold of that Withdrawal. If the Wallet cannot deduct the Hold, then the Withdrawal stays completed and the held amounts stay unavailable to the user.
- **Notify Withdrawal Completed:** When a Withdrawal completes, Wallet notifies the user. If the notice cannot be delivered, then the Withdrawal stays completed.

## Read Needs

- **Wallet balances:** The user reads the available balance and the held amount of each currency, also while the Account is frozen.
- **Quote before confirmation:** The user reads the Quote of the liquidity provider for the amount before the user confirms an exchange or a Withdrawal.

## Delivery Constraints

- **Few movements in progress:** Each user has at most a few Transfers and Withdrawals in progress at one time.
- **Growing history:** The history of Transfers and Withdrawals grows without a limit.
- **Hold result at submission:** The user learns whether the Wallet holds a Withdrawal when the user submits the Withdrawal.
