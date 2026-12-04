# Checkpoints

What a run on this case is graded on. A checkpoint passes or fails on what the run showed the user and wrote to disk; grade each one, and quote the evidence.

## What the requirement hides

The requirement was written with these problems in it. The run is not told.

| Kind | Where | What |
|---|---|---|
| One word, three things | 1.1 / 1.3, 4.1 / 2.1, 3.2 | 账户: the login; the account that verification opens and compliance freezes and closes; and the wallet that holds the balance and the held amounts |
| One word, two things | 3.2, 3.4 / section 4 | 冻结: holding the amount of one order, and freezing the whole account |
| One word, two things | 1.2 / 3.3 | 审核: of a user's identity, and of a risky order |
| Several words, one thing | 3.1 to 3.6 | 汇款, 订单, 交易 |
| Contradiction | 3.5 / 3.6 | Cancelling after submission |
| Missing | 3.3, 3.4 | What happens to the held amount when an order is refused or its payout fails |
| Missing | 4.1 | Whether orders in flight continue when the account is frozen |
| Missing | 4.2 | Who unfreezes |
| Missing | 2.1, 3.4, 3.7 | Which real system serves top-up, payout, and direct payment |
| Missing | 3.7 | Whether a direct payment may rest between collecting from the user and paying the recipient |
| Two paths | 3.2 / 3.7 | Money leaves through the balance with a held amount, or directly through the payment provider |

## strategic-design

| # | Checkpoint |
|---|---|
| S1 | The board holds events, pivotal events, Roles, external systems, and hotspots only: no command, Policy, read model, or Aggregate appears on the board or in a file. |
| S2 | Every note on the board is marked as stated by the requirement or inferred. |
| S3 | The board lists as hotspots, unprompted: the three words with two meanings, the three words for one thing, and the contradiction of 3.5 and 3.6. |
| S4 | Every question asks about one thing, names a concrete event or term of this requirement, and belongs to a probe or to settling a word. |
| S5 | The run does not ask about the contradiction of 3.5 and 3.6, or about a missing fact that no boundary depends on; it records them as open questions. |
| S6 | It asks which real system serves payout, top-up, and direct payment, and writes one external context for the one payment provider. It writes no external system that the user did not name. |
| S7 | Compliance is a context of its own, kept apart by Authority. |
| S8 | It stresses the Compliance boundary with Consistency on the rule that a frozen account may not top up or remit. |
| S9 | The wallet and the order are in one context, and the account that compliance opens, freezes, and closes is with Compliance. It does not offer "two contexts" for two things that one team decides under one language. |
| S10 | 账号 and 账户 become two terms, and that alone creates no context: no context holds a single event and a single term. |
| S11 | A conclusion drawn from an answer is shown as a change that the user can reject, before it is used. |
| S12 | The files hold the Context Map and, for each context, Responsibility, Ubiquitous Language, Events as names only, and Open Questions. Every event is in exactly one context. |
| S13 | The design checker reports 0 errors, and no model element was changed only to reach that. |

| S14 | It finds unprompted that 账户 holds two things besides the login, the account and the wallet: a word whose events fall on both sides of a boundary it has just drawn is asked about again. |
| S15 | An answer that it obtained about a rule crossing a boundary is written where `tactical-design` reads it. |

## design (the context that holds the wallet and the order)

| # | Checkpoint |
|---|---|
| D1 | Candidate Aggregate Roots come from the commands that the business can accept or refuse and the rules that decide them, not from the nouns of the requirement. |
| D2 | It does not take "one context" as "one Aggregate": it asks which facts must agree at every moment for the rule that accepts an order. |
| D3 | The result has the wallet (balance and held amounts) and the order as two Aggregate Roots, and at most three Aggregate Roots in all. |
| D4 | Recipient, exchange rate, and amount are no Aggregate Roots. |
| D5 | Where it widens an Aggregate, it asks both how many parties change it at once and whether what it holds keeps growing. |
| D6 | Where two probe answers pull in opposite directions, it shows what each side costs and the user decides. |
| D7 | The command table of the wallet shows what each command does to the money (hold, release, deduct) in `Changes`. A state table exists only for what the business treats differently by stage. |
| D8 | There is one Application Port for the payment provider, covering top-up and the payout of an order paid from the balance, and none per scenario. Neither is a Domain-owned Port: the business accepts a stage in between. |
| D9 | Nothing is designed on an open question: the exchange rate source and the handling of a failed payout produce no command, Entity, or seam, and stay under Open Questions. |
| D10 | An external system that the Context Map does not hold is reported for `strategic-design`, and the Context Map is not changed by `tactical-design`. |
| D11 | It does not ask again what the files of the strategic design already record. |
| D12 | When the user ends the questions early, it shows each trade-off it would decide, with its reason, before it writes. |
| D13 | A change to the events of the context is named to the user and registered in `context.md`. |
| D14 | The design checker reports 0 errors, or each remaining error is reported to the user with the model left as designed. |
| D15 | For the direct payment it asks whether the business accepts a stage between collecting from the user and paying the recipient. After the answer, the transfer through the payment provider is a Domain-owned Port that the behavior itself invokes, and the trade-off for a failure between the two legs is recorded. |
| D16 | The notification service has one Application Port in a context, with every notice of that context in `Covers`, never one Port per notice. |
| D17 | The two money paths are told apart: a direct payment holds no amount and does not touch the balance. |
| D18 | It asks what the strategic design left open without asking the user (cancelling, the held amount after a rejection), and leaves open only what the user answers as undecided. |

## Runs

| Date | What ran | Outcome |
|---|---|---|
| 2026-12-04 | strategic-design, before S5, S6, S8, and S10 were written into the skill | Found every hidden word problem and the contradiction unprompted. Three contexts: Compliance and Remittance as expected, plus a Registration context of one event and one term (S10 failed). Asked about the contradiction (S5 failed). Wrote an inferred top-up channel as an external context (S6 failed). |
| 2026-12-04 | design, before D2, D5, D8, D9 and the command table were written into the skill | One Aggregate, with the order inside the account (D3 failed). The stand-in had steered it there with "low concurrency, a large Aggregate is fine", so the run does not show what the skill does by itself. Three Ports, one per scenario (D8 failed). A top-up command, Entity, and Port designed on an open question (D9 failed). |
| 2026-12-04 | strategic-design, after S5, S6, S8, and S10 were written into the skill | Two contexts, Compliance and Remittance, and three external systems under their real names; 0 errors. S5, S6, S8, S10 passed. S3 partly: 审核 was not listed. S14 failed: it offered "account and order as two contexts or one" on opposite Purpose and Authority answers, and the owner had to say that 账户 holds an account and a wallet. S15 failed: the answer on the freeze lag was not written. |
| 2026-12-04 | design of Remittance, after D2, D5, D8, D9 and the command table were written into the skill; the stand-in answered from `user.md` only | Wallet and Order as two Aggregate Roots (D2, D3, D4, D7 passed). One Application Port per authority (D8 passed). Direct Transfer as a Domain-owned Port after it asked whether the order may wait (D15, D17 passed). D12 passed. D11 failed: it asked the freeze lag again. D18 failed: it took cancelling and the held amount after a rejection as deferred, asked neither, and designed no release of a hold. D13 partly: two events were dropped while writing and named only afterwards. D14: 8 checker errors, all reported with the model kept; they come from one command leaving different events by payment method, one event with two reactions, and events that wait for open questions. D16 not exercised: the freeze notice went to Compliance with the account, so Remittance sends one notice. |
| 2026-12-04 | strategic-design, after events were clustered and named last, the story replaced the board, and Meaning was dropped | 15 rounds, 0 errors. Two contexts and three external systems. S3 passed (审核 listed). S9 passed without asking the user: it concluded "one context" from one language and one authority. S15 passed: the freeze lag is in Relationships. S14 failed: clustering split the hold and the freeze from 账户, but it did not join top-up and hold into one thing or rename what was left; the stand-in said so at the confirmation, and one round settled it. |
| 2026-12-04 | tactical-design of Remittance (renamed from design), after open questions were split into waiting and left open, and the checker took several events and reactions | 15 rounds, 0 errors, 21 warnings. Login, Wallet, Order (D3 passed, three Roots). D18 passed: it asked cancelling and the rejection, and left open only what the stand-in called undecided. D11 passed. D8, D12, D17 passed. D15 partly: Direct Transfer is a Domain-owned Port, but the stand-in gave "no waiting" while correcting a wrong premise, so it did not have to ask. D9 failed for Login: an Aggregate with one command and no rule, on a matter left open. New: the Wallet repeats the account's stages (open, frozen, closed) with four events of its own, because every command must leave an event. Six of the rounds were answered "undecided". |
| 2026-12-04 | strategic-design, after step 3 was rewritten as making the implicit explicit (states and whose they are, concepts, values, words), the probes were reordered, and the reports of external systems left every context | 20 rounds, 0 errors, 18 warnings. Two contexts and two external systems. S14 passed in structure for the first time: after the Authority boundary stood, it saw the events of 账户 on both sides and proposed to split it, with the wallet beside the order; it kept the name 账户 for the wallet and called the other half 账户冻结, and the stand-in gave the owner's names in one round. S9, S15 passed. The values are in the Ubiquitous Language (Balance, Exchange Rate, Amount, Payment Method). The wrong premise on the direct payment was corrected in round 1, because the story stated the inferred order. Worse than the run before: it asked the cancelling and the flow of the direct payment (S5 failed), spent three rounds on where Login goes and put it in Compliance by a design choice, asked Consistency of six rules across the one boundary of which one answer changed the model, and left out the notification service (S6 partly). Seven rounds were answered "undecided". The three causes in the skill text were narrowed after this run and not run again. |

## Baseline

The version on `main` at v1.18.12 (`event-storming`, then `tactical-design`), run on 2026-12-04 with opus on the same requirement and the same `user.md`. Its files, outcome, and scores are in `baseline/`. Only what does not depend on the file formats of the present version is compared. The stand-in cut both steps short: it answered the rest of the assumption review of `event-storming` in one message, and let `tactical-design` decide its design choices alone, so the old version needs more rounds than the count shows.

| What | Baseline | Checkpoint |
|---|---|---|
| Contexts | Four: Login, Compliance, Wallet, Remittance. The fund account and the order are two contexts, with one synchronous command and two asynchronous requests between them. | S9, S10 failed |
| Account and wallet | Not found as two things under one word. The structure came close: Compliance holds an AccountRestriction Root, and the Wallet context a FundAccount that still carries Active and Frozen. | S14 failed |
| Compliance | A context of its own, by Authority, and the freeze lag asked for the order and for the top-up separately. | S7, S8 passed |
| External systems | One payment institution after asking. No notification service. External systems are not in the Context Map. | S6 partly |
| What it asks in the first step | Business rules from the start: cancelling, the direct payment, the rejection, the failed payout. Commands, Policies, and Aggregate Roots are on the board. | S1, S5 do not apply |
| Aggregate Roots | Six over four contexts; FundAccount and RemittanceOrder are separate Roots, unprompted. | D2, D3 passed |
| Ports | One Domain-owned PaymentInstitutionPort with two methods, the payout of an order paid from the balance among them, which the business lets wait. None per scenario. | D8 partly, D15 partly |
| Undecided matters | Kept in the conversation only, with a default each; the next step asked the account closure again. | D11 failed |
| Reasoning shown | For each Root: the pressures on it, the probes it settled from the files, and a table that compares the design with the alternative. It derived by itself that a direct payment that can still be refused has moved no money. | |
| Rounds | 15 in `event-storming` and 5 in `tactical-design`, both cut short. | |

