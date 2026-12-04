# Baseline

What the version before the short-skills redesign produced on this case, kept
so that a later run can be compared with it.

- Version: `main` at `1888eba` (v1.18.12): `event-storming`, then
  `tactical-design` on the Wallet context.
- Run: 2026-12-04, opus as the runner, a second agent (sonnet) as the
  stand-in, one run of each step, on requirement V0.5. The present version ran
  beside it on the same day with the same setup.
- `output/` holds the files the run wrote, unchanged, in the file layout of
  that version.

## What limits the comparison

- One run of one case: a difference of a point or two is within the variance
  of a run.
- The stand-in offered the name 钱包 in the first round, against `user.md`,
  and said "我们没想过" of questions that `user.md` does not mark unseen.
- Undecided matters were kept in the conversation only, as that version has no
  place for them in its files, so `output/` does not hold them. There were
  fifteen: the failed payout, how a payout result arrives, a Withdrawal
  stopped by a freeze, how long a rate holds, whether every Withdrawal
  exchanges, the Payee's conditions, the money at closure, how an Exchange
  executes, how a Deposit arrives, resubmitting a Verification, a phone number
  or document registering once, who closes an Account, audit and retention, a
  frozen Account exchanging, and a cancel during screening.
- `tactical-design` wrote three of them into the model as rules after the
  stand-in answered "还没定，先按你的建议来": a frozen Payee is credited, a
  Transfer to a Payee without a Wallet is refused, and a failed payout fails the
  Withdrawal. The files do not mark them as delegated.
- The scores were given by the author of the present version, against
  checkpoints written for it. S1 asks for no Aggregate in the strategic files,
  which that version writes by design.

## Outcome

| What | Result |
|---|---|
| Contexts | Three: Identity, Compliance, Wallet |
| Aggregate Roots | Seven: Login; Verification, Account, Withdrawal Screening; Wallet (with a Hold Entity per Transfer or Withdrawal, of one or more currencies), Transfer, Withdrawal |
| Between Wallet and Compliance | Account Opened and the screening conclusion as published facts, the Account status as a query, and screening as an intent that Compliance owns |
| External systems | Payment institution, liquidity provider, identity provider; no notification service; none in the Context Map |
| Ports | Domain-owned: `LiquidityProviderPort.Fill Quote` (Wallet and Hold), `PaymentInstitutionPort.Collect Amount` (Transfer), `PaymentInstitutionPort.Send Payout` (Withdrawal) |
| The top-up | Held in the original currencies; exchanged by the Hold through `Fill Quote` once Compliance releases the Withdrawal and before payout. The Quotes are confirmed before submission and passed in, and the Wallet refuses a Hold whose amounts differ from them |
| The Transfer after the platform | Completed on collection; if crediting the Payee fails, a Policy says the amount stays owed, and nothing holds it |
| Rounds with the user | 20 in `event-storming` (12 with "还没定", 5 of them nothing else), 14 in `tactical-design` (4 "还没定", 3 asking again what the conversation of the first step had left open) |
| Checks of that version | All passed |

## Scores

Out of 10, given on 2026-12-04 beside the run of the present version
(`b21e9b2`) of that day: Login, Compliance, Wallet; Wallet and Withdrawal
Roots and no Transfer Root; 9 rounds in `strategic-design` and 8 in
`tactical-design`.

| Dimension | Baseline | Present version | Ground |
|---|---|---|---|
| Context boundaries | 7 | 7 | Both three contexts. The baseline lets the Wallet ask Compliance to screen through an intent that Compliance owns; the present map has no Wallet-to-Compliance relationship, which its `tactical-design` reported. The baseline has no notification service |
| Aggregates | 8 | 6 | The baseline keeps a Transfer Root and a Hold per movement across currencies; the present version drops the Transfer Root and spreads it over two Wallets |
| Seams | 8 | 7 | The baseline calls out only where the order of a decision and an outside effect matters (cancel against payout, collect once), and the Account status reaches the Wallet one way; but the caller computes the top-up amounts to ask the Quotes. The present version quotes the top-up through a Domain-owned Port, mirrors the freeze by events and queries it before payout, and lets the platform bear an Exchange that the Wallet refuses after execution |
| Finding implicit concepts | 6 | 7 | Both split 冻结 and 审核. The baseline was given 钱包; the present runner named it. The present version saw that a Transfer may stop between steps, and neither designed it |
| Soundness of reasoning | 9 | 7 | The baseline compares the alternative for each choice and found two gaps in its own model. The present version designed the held currency of a top-up, which the user had left open |
| Economy of questions | 4 | 7 | 34 rounds against 17; many baseline rounds asked rules that no concept depends on |
| Hand-off between steps | 4 | 8 | Fifteen undecided matters in the conversation only, three asked again, three written as rules without a mark; against open questions in the files, marked when left open by the user |
| Readable files | 6 | 8 | |
| Overall | 6.5 | 7 | |
