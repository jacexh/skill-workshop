# Baseline

What the version before the short-skills redesign produced on this case, kept
so that a later run can be compared with it.

- Version: `main` at `1888eba` (v1.18.12): `event-storming`, then
  `tactical-design` on the Wallet and Remittance contexts.
- Run: 2026-12-04, opus, one run of each step. The stand-in answered from
  `case-v0.3/user.md`.
- `output/` holds the files the run wrote, unchanged, in the file layout of
  that version.
- `case-v0.3/` holds the requirement, the facts, and the checkpoints that the
  run was made on. The case has changed since: compare a later run with this
  baseline only on what both requirements share, or run the old version again
  on the present requirement.

## What limits the comparison

- One run of one case: a difference of a point or two is within the variance
  of a run.
- The stand-in cut both steps short. In `event-storming` it answered the rest
  of the assumption review in one message. In `tactical-design` it let the
  skill decide its design choices alone and asked to see them together. The
  old version needs more rounds than the counts below show.
- The stand-in did not correct the model at the confirmation. The runs of the
  present version were told at that point that 账户 holds an account and a
  wallet.
- Undecided matters were kept in the conversation only, as that version has no
  place for them in its files, so `output/` does not hold them. They were: the
  failed payout, the failed direct transfer, orders in flight or stopped at a
  freeze, how long a rate holds, resubmitting after a rejection, the account
  closure, whether a phone number registers once, and the delivery constraints.
- The scores were given by the author of the present version, against
  checkpoints written for it.

## Outcome

| What | Result |
|---|---|
| Contexts | Four: Login, Compliance, Wallet, Remittance |
| Aggregate Roots | Six: LoginAccount; IdentityVerification, TransactionReview, AccountRestriction; FundAccount; RemittanceOrder |
| Between Wallet and Remittance | One synchronous command (hold) and two asynchronous requests (deduct, release) |
| Account and wallet under one word | Not found. AccountRestriction is in Compliance, and FundAccount still carries Active and Frozen |
| External systems | One payment institution, one identity provider; no notification service; none in the Context Map |
| Ports | One Domain-owned `PaymentInstitutionPort` with `Send Payout` and `Transfer Directly` |
| Rounds with the user | 15 in `event-storming`, 5 in `tactical-design`, both cut short |
| Checks of that version | All passed |

The checkpoints that can be graded on this version are in the Baseline section
of `case-v0.3/checkpoints.md`.

## Scores

Out of 10, given on 2026-12-04 beside the run of the present version of that
day (two contexts; Login, Wallet, Order; 15 rounds in each step).

| Dimension | Baseline | Present version | Ground |
|---|---|---|---|
| Context boundaries | 5 | 8 | Four contexts with three contracts between wallet and order, against two |
| Aggregates | 8 | 7 | Both split the wallet and the order; the present version added a Login without a rule and repeated the account's stages in the wallet |
| Seams | 6 | 8 | One Port with two methods, but the payout that may wait is in the Domain, against the right owner for each call |
| Finding implicit concepts | 4 | 5 | Neither found the wallet; the present version split the hold and the freeze from 账户 and settled the correction in one round |
| Soundness of reasoning | 9 | 6 | Pressures, probes settled from the files, and a comparison with the alternative for each Root; it derived a wrong premise by itself |
| Economy of questions | 5 | 6 | About thirty rounds in full, many on delivery constraints, against thirty of which six were answered "undecided" |
| Hand-off between steps | 4 | 8 | Undecided matters not written and asked again, against written and told apart |
| Readable files | 6 | 8 | The owner's earlier judgment; no counter-example in these runs |
| Overall | 6.5 | 7 | |
