# Compliance Model

## Purpose

Compliance owns the risk rules. It decides identity approval, transaction release or rejection, and account freeze and unfreeze. No business party can override these decisions.

## Essential Language

- **Compliance officer:** The Role that reviews users and suspicious transactions and handles account freezes.
- **Identity Verification:** The identity documents of a user, checked by the identity provider and decided by a compliance officer.
- **Risk rule:** A compliance condition that sends a matching transaction to a compliance officer.
- **Transaction Review:** The check of one remittance transaction against the risk rules.
- **Account freeze:** A compliance decision that stops top-ups and remittances of a user, with an investigation after it.

## Aggregate Roots

| Aggregate Root | Definition | Consistency boundary |
|---|---|---|
| IdentityVerification | One identity check of a user, from submission to approval or rejection | The identity provider result and the compliance decision |
| TransactionReview | The compliance review of one remittance transaction | The risk rule result and the one release or rejection decision |
| AccountRestriction | The freeze of the account of one user and its investigation | The freeze and the investigation outcome |

## Business Rules

### IdentityVerification

- **Provider check first:** If the identity provider has not verified the identity, then IdentityVerification rejects a compliance decision.
- **Identity decision authority:** If the caller is not a compliance officer, then IdentityVerification rejects approval or rejection.

### TransactionReview

- **Every transaction checked:** When Remittance asks for a risk review, TransactionReview checks the transaction against the risk rules.
- **Automatic release:** If the transaction matches no risk rule, then TransactionReview releases the transaction.
- **Manual review:** If the transaction matches a risk rule, then TransactionReview waits for the decision of a compliance officer.
- **Transaction decision authority:** If the caller is not a compliance officer, then TransactionReview rejects release or rejection of a matched transaction.

### AccountRestriction

- **Freeze authority:** If the caller is not a compliance officer, then AccountRestriction rejects a freeze or an unfreeze.
- **Investigation end:** When a compliance officer ends the investigation, AccountRestriction unfreezes or closes the account.

## Policies

- **Notify Freeze:** When AccountRestriction freezes an account, Compliance notifies the user. If the notification cannot complete, then the freeze stays in effect.
