# Context Map

## Bounded Contexts

| Bounded Context | Purpose | Model |
|---|---|---|
| Identity | Identity owns registration by phone number and sign-in for each user. | [Model](context/identity/model.md) |
| Compliance | Compliance decides whether a user may move money and whether a Withdrawal may go to payout. | [Model](context/compliance/model.md) |
| Wallet | Wallet holds the money of each user by currency and moves it through deposits, exchanges, Transfers, and Withdrawals. | [Model](context/wallet/model.md) |

## Semantic Dependencies

| Upstream | Downstream | Published contract | Downstream use |
|---|---|---|---|
| Identity | Compliance | **Login Query Contract:** Identity tells which registered Login a user is. | Compliance links each Verification to the Login that submits it. |
| Identity | Wallet | **Login Query Contract:** Identity tells which registered Login a user is. | Wallet finds the payee user of a Transfer through the Login. |
| Compliance | Wallet | **Account Opened Published Fact Contract:** Compliance states that it opened the Account of a user. **Account Status Query Contract:** Compliance tells whether the Account of a user is open, frozen, or closed. **Withdrawal Screening Intent Contract:** Compliance accepts a request to screen a Withdrawal against its risk rules. **Withdrawal Screening Concluded Published Fact Contract:** Compliance states that it released or rejected a screened Withdrawal. | Wallet opens Wallets, checks the Account before it moves money, and sends each Withdrawal to screening before payout; Policy `Open Wallet`; Policy `Screen Withdrawal`; Policy `Record Withdrawal Release`; Policy `Reject Withdrawal` |
