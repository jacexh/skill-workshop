# Wallet Domain Objects

## FundAccount

### FundAccount — Aggregate Root (`FundAccountID`, unique per user)

- **Definition:** The one money account of a user in the app. It holds the balance and the fund holds for remittances.
- **Facts:**
  - `Owner` — the user who owns the FundAccount; each user has at most one.
  - `Balance` — the money in the FundAccount.
  - `FundHolds` — the current fund holds; each `FundHold` Value Object names one RemittanceOrder and its held amount.
- **Lifecycle State:**
  - `Active` — the FundAccount accepts top-ups and new fund holds.
  - `Frozen` — Compliance froze the account; the FundAccount rejects top-ups and new fund holds.
- **Behavior:**
  - `Open` — FundAccount opens for a user, using supplied identity approval from Compliance, transitioning FundAccount.State from none to Active. Rules: `One account per user`.
  - `Credit Top-up` — FundAccount adds a top-up amount to its Balance, using supplied top-up success from the payment institution. Rules: `Top-up credit`, `Frozen top-up`.
  - `Place Fund Hold` — FundAccount holds an amount of its available balance for one RemittanceOrder. Rules: `Insufficient balance`, `Frozen hold`, `Holds within balance`.
  - `Deduct Held Amount` — FundAccount removes the FundHold of a RemittanceOrder and its amount from the Balance. Rules: `Held deduction`.
  - `Release Held Amount` — FundAccount removes the FundHold of a RemittanceOrder and returns its amount to the available balance. Rules: `Held release`.
  - `Freeze` — FundAccount stops top-ups and new fund holds, using supplied account freeze from Compliance, transitioning FundAccount.State from Active to Frozen.
  - `Unfreeze` — FundAccount accepts top-ups and new fund holds again, using supplied account unfreeze from Compliance, transitioning FundAccount.State from Frozen to Active.
- **Domain Events:**
  - `TopUpCredited` — recorded by `Credit Top-up`.
  - `HeldAmountDeducted` — recorded by `Deduct Held Amount`.
