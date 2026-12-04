# Context Map

## Bounded Contexts

| Bounded Context | Purpose | Model |
|---|---|---|
| Login | Login owns the Login Account that lets a user log in to the app. | [Model](context/login/model.md) |
| Compliance | Compliance owns the risk rules and decides identity approval, transaction release, and account freeze. | [Model](context/compliance/model.md) |
| Wallet | Wallet owns the balance and the fund holds of the one Fund Account of each user. | [Model](context/wallet/model.md) |
| Remittance | Remittance owns each Remittance Order from submission until its payout ends. | [Model](context/remittance/model.md) |

## Semantic Dependencies

| Upstream | Downstream | Published contract | Downstream use |
|---|---|---|---|
| Login | Compliance | **Login Account Published Fact Contract:** A registered Login Account identifies one user. | Compliance links each Identity Verification to one Login Account. |
| Compliance | Wallet | **Identity Approved Published Fact Contract:** Compliance approved the identity of a user. **Account Restriction Published Fact Contract:** Compliance froze or unfroze the account of a user. | Wallet opens, freezes, and unfreezes Fund Accounts by Compliance decisions; Policy `Open Fund Account`, Policy `Apply Freeze`, Policy `Apply Unfreeze` |
| Compliance | Remittance | **Identity Approved Published Fact Contract:** Compliance approved the identity of a user. **Account Restriction Published Fact Contract:** Compliance froze or unfroze the account of a user. **Transaction Review Published Fact Contract:** Compliance released or rejected one remittance transaction. **Risk Review Intent Contract:** Compliance accepts a request to review one remittance transaction against its risk rules. | Remittance accepts, sends, and ends Remittance Orders only by Compliance decisions; Policy `Request Risk Review`, Policy `Send Payout`, Policy `Reject Order` |
| Wallet | Remittance | **Fund Hold Contract:** Wallet holds an amount of the Fund Account balance for one remittance, or rejects the hold. **Deduct Held Amount Intent Contract:** Wallet accepts a request to remove a held amount from the balance. **Release Held Amount Intent Contract:** Wallet accepts a request to return a held amount to the available balance. | Remittance creates a balance-paid Remittance Order only after a confirmed fund hold; Policy `Create Order`, Policy `Release Held Amount`, Policy `Deduct Held Amount` |
