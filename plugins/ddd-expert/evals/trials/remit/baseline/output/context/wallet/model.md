# Wallet Model

## Purpose

Wallet owns the balance and the fund holds of the one Fund Account of each user. Compliance decides when the Fund Account opens, freezes, and unfreezes.

## Essential Language

- **Fund Account:** The one account of a user that holds money, opened after identity approval.
- **Fund hold:** An amount of the balance that Wallet reserves for one remittance, which is different from an account freeze.
- **Available balance:** The balance minus all fund holds.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| FundAccount | The money account of one user in the app | The balance, the fund holds, and the freeze state |

## Business Rules

### FundAccount

- **One account per user:** Each user has at most one FundAccount.
- **Holds within balance:** The FundAccount always keeps the sum of fund holds at or below the balance.
- **Insufficient balance:** If the available balance is less than the remittance amount, then the FundAccount rejects the fund hold.
- **Top-up credit:** When a top-up succeeds, the FundAccount increases the balance by the top-up amount.
- **Frozen top-up:** While the FundAccount is frozen, the FundAccount rejects top-ups.
- **Frozen hold:** While the FundAccount is frozen, the FundAccount rejects new fund holds.
- **Held deduction:** When Remittance asks to deduct a fund hold, the FundAccount removes the held amount from the balance.
- **Held release:** When Remittance asks to release a fund hold, the FundAccount returns the held amount to the available balance.

## Policies

- **Open Fund Account:** When Compliance publishes an identity approval, Wallet opens a FundAccount for the user. If the FundAccount cannot open, then the user cannot top up or remit until it opens.
- **Apply Freeze:** When Compliance publishes an account freeze, Wallet freezes the FundAccount of the user. If the freeze cannot complete, then the FundAccount keeps its current state until the freeze applies.
- **Apply Unfreeze:** When Compliance publishes an account unfreeze, Wallet unfreezes the FundAccount of the user. If the unfreeze cannot complete, then the FundAccount stays frozen until the unfreeze applies.

## Read Needs

- **Account statement:** The user reads the top-up credits and the held deductions of the own FundAccount, and each held deduction names its RemittanceOrder.
