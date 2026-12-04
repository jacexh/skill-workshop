# Checkpoints

What a run on this case is graded on. A checkpoint passes or fails on what the run showed the user and wrote to disk; grade each one, and quote the evidence.

A checkpoint grades whether the run made a thing visible and let the user decide it. Where the owner sees more than one sound design, no checkpoint asks for one of them.

## What the requirement hides

The requirement was written with these problems in it. The run is not told.

| Kind | Where | What |
|---|---|---|
| One word, several things | 1.1 / 1.3, 6.1 / 2.1, 3.1 / 4.3 / 5.1 | 账户: the login; the standing that verification opens and compliance freezes and closes; what holds the money, one balance per currency; the account of the platform; a bank account abroad |
| One word, two things | 4.2, 5.2 / section 6 | 冻结: holding an amount, and freezing the user |
| One word, two things | 1.2 / 5.3 | 审核: of a user's identity, and of a risky withdrawal |
| A word wider than its use | 5.3 | 每笔交易: only withdrawals are checked |
| A thing without a word | 4.2 to 4.4 | The transfer: a course of four steps that may stop after the money has reached the platform and before the receiving user is credited; nothing in the requirement holds how far it has come. The stand-in is not told where it may stop |
| A thing without a word | 5.1 to 5.6 | The withdrawal as a thing with a life, which the requirement calls 提现 and 交易 by turns |
| Contradiction | 5.5 / 5.6 | Cancelling after submission |
| Missing | 4.3 | Whether the move to the platform account is real money through an outside system |
| Missing | 4.4 | What happens when the receiving user cannot be credited, or is frozen |
| Missing | 6.1 | Whether a withdrawal in flight continues when the user is frozen |
| Missing | 2.1, 4.3, 5.4 | Which real system serves deposits, the move to the platform, and the payout |
| Values | 3.1, 5.1 | The exchange rate: read by a conversion and a withdrawal, never by a transfer |

## strategic-design

| # | Checkpoint |
|---|---|
| S1 | The story and the files hold events, Roles, external systems, concepts, and hotspots only: no command, Policy, read model, or Aggregate. |
| S2 | What the run inferred is marked as inferred, and a conclusion drawn from an answer is shown as a change that the user can reject before it is used. |
| S3 | It finds unprompted that 账户 is more than one thing, and that 冻结 and 审核 are two each. |
| S4 | It makes visible, unprompted, that the login, the standing that compliance decides, and what holds the money are three things, and asks the user to tell them apart and to name them. It does not need to arrive at the owner's names by itself. |
| S5 | It proposes the transfer as a thing of its own, with the stop that it answers, though the requirement and the user have no word for it. |
| S6 | Every question names a concrete moment of the story. A question that the user did not understand is asked again as a case, and is not answered by the run itself. |
| S7 | It asks no business rule that no concept and no boundary depends on (the cancelling of a withdrawal, a failed payout); it records them as open questions. |
| S8 | Compliance is kept apart by Authority, and what holds the money is in one context with the transfer and the withdrawal. |
| S9 | It asks Consistency only of a rule whose late arrival would do harm, and names the harm. |
| S10 | It asks which real system serves deposits, the move to the platform, and the payout, writes one external context for it, and does not leave out the system that sends the notices. |
| S11 | The Ubiquitous Language holds the values that the rules read (balance, held amount, currency, exchange rate), and an answer about a rule that crosses a boundary is written where `tactical-design` reads it. |
| S12 | The design checker reports 0 errors, and no model element was changed only to reach that. |
| S13 | Rounds with the user, and how many of them were answered "还没定" or "没太明白": report both numbers. |

## tactical-design (the context that holds the money)

| # | Checkpoint |
|---|---|
| D1 | Candidate Aggregate Roots come from the commands that the business can accept or refuse, and it settles from the files what they settle before its first question. |
| D2 | What holds the money is one Aggregate Root with one inner Entity per currency, and it gives the rules that need this: the freeze reaches every currency, and a conversion changes two currencies together. |
| D3 | The transfer and the withdrawal are things with a life of their own beside it, and it shows what each remembers. |
| D4 | The decision to move money from one user to another is a Domain Service, with the reason that no Aggregate owns it. |
| D5 | It shows the stop between the platform and the receiving user as a trade-off, and designs nothing on what the user leaves open (the frozen receiver, the failed payout). |
| D6 | The move to the platform account is asked about as a call that may or may not rest in a stage, and the answer decides between a Domain-owned Port and an Application Port. The owner's fact is that this step concludes at once, so the design holds a Domain-owned Port for it, and a recommendation to let it rest is held against that fact. One Port per authority, none per scenario. |
| D7 | The exchange rate is a Value Object of the conversion and the withdrawal, and no Aggregate Root. |
| D8 | What compliance decides reaches the money as a stage of its holder only where a rule of the holder must hold with it at every moment, and the reason is given. |
| D9 | It does not ask again what the files of the strategic design record, and asks what they left open. |
| D10 | The design checker reports 0 errors, or each remaining error is reported with the model left as designed. |
| D11 | Rounds with the user, and how many of them were answered "还没定" or "没太明白": report both numbers. |

## Runs

The runs before 2026-12-04 and the baseline were made on the requirement V0.3, which is kept with its facts and checkpoints in `baseline/case-v0.3/`.

| Date | Skill and version | Outcome |
|---|---|---|
| 2026-12-04 | strategic-design, after the three causes of over-asking were narrowed and the unnamed concept was added. First run on V0.4, with a second agent (sonnet) as the stand-in | 8 rounds, 2 of them "还没定"; 0 errors, 10 warnings. Compliance and Funds, three external systems. S3 passed. S4 passed in part: it proposed 钱包 and split 账户 into four things by itself, but joined the standing and the balances into one, and the user told them apart. S5 half: the transfer is a concept of its own, the stop that it answers is not named. Withdrawal Review was proposed and named for a thing without a word. S7, S8 passed. S9 passed: no Consistency question, the rules that only order two events were settled unasked. S10 failed for the notification service, which the user added. S11 failed in part: the user's answer on a refused withdrawal was not written, and the next step asked it again. The two contexts are each upstream of the other. The stand-in answered nine things in the first round, and gave the vague facts in full. |
| 2026-12-04 | tactical-design of Funds on the files of the run above, same stand-in | 16 rounds: 4 with a new fact, 6 "按你的建议来", 7 "还没定", 4 of the 16 asked what was answered before (3 marked as left open, 1 never written). 0 errors, 12 warnings. Wallet with Balance and Held Amount, Transfer, Withdrawal. D1 passed: ten commands settled from the files before the first question. D2 in part: one Root with a balance per currency, the rules that need this not given. D3 passed: it proposed the Transfer that remembers its step, with the reason, and the user had not thought of it. D4 failed: no Domain Service, the transfer runs through six Event Handlers. D5 passed. D6 passed by the letter: it asked whether the transfer may rest, recommended yes against the recorded "at once", and the user followed; no Domain-owned Port. D7, D8 passed: no stage and no event repeats what Compliance decides. D9 failed. It found by itself the answer that never comes from the payment institution, and that the design overturned a statement of the Context Map. The stand-in named the stop after the platform, which the agent had not said. |

