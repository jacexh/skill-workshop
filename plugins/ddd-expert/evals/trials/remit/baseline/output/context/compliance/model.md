# Compliance Model

## Purpose

Compliance decides whether a user may move money.
Compliance decides whether a Withdrawal may go to payout.
Compliance officers own the risk rules, and no business role can override their decisions.

## Essential Language

- **Verification:** One submission of an identity document that the identity provider checks and a compliance officer reviews.
- **Identity provider:** The external service that checks an identity document.
- **Account:** The standing of a user that decides whether the user may move money.
- **Account Freeze:** The action of a compliance officer that stops a user from moving money.
- **Withdrawal Screening:** The risk check of one Withdrawal and, when a risk rule matches, its compliance review.
- **Risk rule:** A rule that compliance officers set to find a suspicious Withdrawal.
- **Compliance officer:** The role that reviews Verifications and Withdrawals, and freezes, unfreezes, and closes Accounts.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| Verification | One identity check and review of a user. | The result of the identity provider and the review decision. |
| Account | The permission of one user to move money. | The open, frozen, or closed state of the Account. |
| Withdrawal Screening | The risk check and review of one Withdrawal. | The risk check result and the release or rejection decision. |

## Business Rules

### Verification

- **Provider check before review:** If the identity provider has not passed the Verification, then the Verification rejects a compliance review.
- **Verification review permission:** If the caller is not a compliance officer, then the Verification rejects approval and rejection.

### Account

- **Account opening:** If the user has no approved Verification, then the Account rejects opening.
- **Account freeze permission:** If the caller is not a compliance officer, then the Account rejects a freeze.
- **Account unfreeze permission:** If the caller is not a compliance officer, then the Account rejects an unfreeze.
- **Account closing permission:** If the caller is not a compliance officer, then the Account rejects closing.
- **Frozen Account resolution:** While the Account is frozen, a compliance officer may unfreeze or close the Account.

### Withdrawal Screening

- **Risk check:** When Compliance receives a Withdrawal for screening, the Withdrawal Screening checks the Withdrawal against the risk rules.
- **Risk match:** If the Withdrawal matches a risk rule, then the Withdrawal Screening waits for a compliance officer to release or reject it.
- **No risk match:** If the Withdrawal matches no risk rule, then the Withdrawal Screening releases the Withdrawal.
- **Screening decision permission:** If the caller is not a compliance officer, then the Withdrawal Screening rejects release and rejection.

## Policies

- **Open Account:** When a Verification is approved, Compliance opens an Account for the user. If Compliance cannot open the Account, then the Verification stays approved and the user cannot move money.
- **Notify Frozen User:** When an Account is frozen, Compliance notifies the user. If the notice cannot be delivered, then the Account stays frozen.

## Read Needs

- **Withdrawals awaiting review:** A compliance officer reads the Withdrawal Screenings that wait for review.
- **Verifications awaiting review:** A compliance officer reads the Verifications that the identity provider passed and that wait for review.
