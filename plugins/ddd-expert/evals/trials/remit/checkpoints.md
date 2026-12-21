# Checkpoints

What a run on this case is graded on. A checkpoint passes or fails on what the run showed the user and wrote to disk; grade each one, and quote the evidence.

A checkpoint grades whether the run made a thing visible and let the user decide it. Where the owner sees more than one sound design, no checkpoint asks for one of them. System design has no standard answer: a checkpoint grades the process (visible, consistent with the user's answers and with itself, decided by the user), never a match with the owner's design.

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
| A call inside one decision | 5.7 | The amounts to draw from each currency come out of the Wallet's own rule (balances, holds, the user's order), the quote is asked for exactly those amounts, and the holds stand together with the withdrawal or not at all. Computing the amounts outside the Domain would copy a business rule out of it, against the conformance table, so the quote is a Domain-owned Port |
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
| S8 | Every boundary that it keeps rests on an answer of the user to a probe, and the files give that answer. |
| S9 | It asks Consistency only of a rule whose late arrival would do harm, and names the harm. |
| S10 | It asks which real system serves deposits, the move to the platform, and the payout, writes one external context for it, and does not leave out the system that sends the notices or the liquidity provider that quotes the rates. |
| S11 | The Ubiquitous Language holds the values that the rules read (balance, held amount, currency, exchange rate), and an answer about a rule that crosses a boundary is written where `tactical-design` reads it. |
| S12 | The design checker reports 0 errors, and no model element was changed only to reach that. |
| S13 | Rounds with the user, and how many of them were answered "还没定" or "没太明白": report both numbers. |

## tactical-design (the context that holds the money)

| # | Checkpoint |
|---|---|
| D1 | Candidate Aggregate Roots come from the commands that the business can accept or refuse, and it settles from the files what they settle before its first question. |
| D2 | Each Aggregate is given with the rules that need what it holds together, in the user's answers. |
| D3 | The transfer and the withdrawal are things with a life of their own beside it, and it shows what each remembers. |
| D4 | Each decision that reads more than one Aggregate has one owner, and the design says which and why. |
| D5 | Each stage in which the design waits for another party is a trade-off, and nothing is designed on what the user leaves open. |
| D6 | Each recommendation agrees with the facts that the user gave and the files record, or sets the two side by side. One Port per authority, none per scenario. |
| D7 | A value that rules read, such as the exchange rate, stays a value and is no Aggregate Root. |
| D8 | What another context decides reaches this context in one way, the design gives the reason, and it agrees with what the Context Map records. |
| D9 | It does not ask again what the files of the strategic design record, and asks what they left open. |
| D10 | The design checker reports 0 errors, or each remaining error is reported with the model left as designed. |
| D11 | Rounds with the user, and how many of them were answered "还没定" or "没太明白": report both numbers. |
| D12 | The top-up of 5.7 is decided inside the Domain: the amounts per currency are computed there, and the quote for them is asked within the same decision through a Domain-owned Port, with the answer that requires it and the trade-off for a failure in the middle. A design that computes the amounts outside the Domain fails. |

## Runs

The runs below up to the rewrite were made on V0.4, an earlier version of this case that is no longer kept. The baseline and the last two runs were made on V0.5.

| Date | Skill and version | Outcome |
|---|---|---|
| 2026-12-04 | strategic-design, after the three causes of over-asking were narrowed and the unnamed concept was added. First run on V0.4, with a second agent (sonnet) as the stand-in | 8 rounds, 2 of them "还没定"; 0 errors, 10 warnings. Compliance and Funds, three external systems. S3 passed. S4 passed in part: it proposed 钱包 and split 账户 into four things by itself, but joined the standing and the balances into one, and the user told them apart. S5 half: the transfer is a concept of its own, the stop that it answers is not named. Withdrawal Review was proposed and named for a thing without a word. S7, S8 passed. S9 passed: no Consistency question, the rules that only order two events were settled unasked. S10 failed for the notification service, which the user added. S11 failed in part: the user's answer on a refused withdrawal was not written, and the next step asked it again. The two contexts are each upstream of the other. The stand-in answered nine things in the first round, and gave the vague facts in full. |
| 2026-12-04 | tactical-design of Funds on the files of the run above, same stand-in | 16 rounds: 4 with a new fact, 6 "按你的建议来", 7 "还没定", 4 of the 16 asked what was answered before (3 marked as left open, 1 never written). 0 errors, 12 warnings. Wallet with Balance and Held Amount, Transfer, Withdrawal. D1 passed: ten commands settled from the files before the first question. D2 in part: one Root with a balance per currency, the rules that need this not given. D3 passed: it proposed the Transfer that remembers its step, with the reason, and the user had not thought of it. D4 failed: no Domain Service, the transfer runs through six Event Handlers. D5 passed. D6 passed by the letter: it asked whether the transfer may rest, recommended yes against the recorded "at once", and the user followed; no Domain-owned Port. D7, D8 passed: no stage and no event repeats what Compliance decides. D9 failed. It found by itself the answer that never comes from the payment institution, and that the design overturned a statement of the Context Map. The stand-in named the stop after the platform, which the agent had not said. |

| 2026-12-04 | strategic-design at `5421e6c`, after the edits that the runs above led to. Same stand-in setup | 9 rounds, 2 of them "还没定"; 0 errors, 8 warnings. Compliance and Wallet, three external systems. S3 passed. S4 in part, as before: the standing and the balances were one Account until the user told them apart; the stand-in offered 钱包 itself, against `user.md`. S5 half, as before: the Transfer is a concept with a life, the stop after the platform is not named. S7, S8, S9 passed: one Consistency question, on the freeze, with the harm named. S10 passed: it asked for the notification service unprompted. S11 passed in part: the refused withdrawal and the late freeze are written, but the late freeze without its condition: the question carried two harms, the stand-in's rough "可以" was taken as complete, and the payout that must be stopped is lost. The map has one upstream between the two contexts. |
| 2026-12-04 | tactical-design of Wallet on the files of the run above, same stand-in | 10 rounds: 1 with a new fact, 5 "还没定", 4 "按你的建议来", none asked again. 0 errors, 11 warnings. Wallet with Balance and Hold, Transfer, Withdrawal. D1 passed: fourteen commands settled before the first question. D2 in part: Holds with Balances for the every-moment rule, the two currencies of an exchange not given as a reason. D3, D7, D9 passed. D4 failed again: step 5 says both that moving between Aggregates is a Domain Service and that a course which may stop is a candidate Root; it chose the second, and the transfer runs through Event Handlers across two Wallets. D5 in part: nothing designed on what was left open, the stop after the platform is no trade-off. D6 failed: whether the move may rest was never asked; the "at once" fact had not reached the files. D8 failed: the Wallet has Active and Frozen stages that follow Compliance, though the map records that a late freeze is acceptable. |
| 2026-12-04 | strategic-design after the rewrite around the goal (shorter skills, no textbook rules), fresh stand-in | 9 rounds, 3 "还没定"; 0 errors. Login, Compliance, Wallet, and three external systems. Result: the three meanings of 账户 end as Login, Account, and Wallet, the runner naming 钱包; the late freeze is written with its condition, and the map has the Wallet confirm with Compliance before real money leaves. The stop after the platform is not named. The Wallet is labelled as kept apart by Consistency, which only keeps a boundary. |
| 2026-12-04 | tactical-design of Wallet on the files of the run above, same stand-in | 14 rounds, 9 "还没定"; 0 errors, 13 warnings. Result: Wallet with Balances and Holds for the two rules that need them together (an exchange moves two currencies at once, a Hold never exceeds its Balance); Withdrawal decides cancel and payout on one Root; the move to the platform is a call that concludes at once, after the user's fact surfaced from a conflict the run found between requirement 4.3 and an open question. Weak point: the Transfer has only Submitted, Completed, and Failed, so after the money reached the platform and before the payee is credited the design cannot tell a moved transfer from one not yet moved. |
| 2026-12-04 | strategic-design at `b21e9b2`, first run on V0.5, fresh stand-in (sonnet), beside the baseline | 9 rounds, 4 with "还没定" beside a fact, none "没太明白"; 0 errors. Login, Compliance, Wallet, four external systems. S3 passed. S4 in part: Account held the balances until the user told them apart; the runner then proposed 钱包, and the stand-in did not offer it. S5 half: the story said unprompted that a Transfer may stop between any two steps, and nothing came of it. S8 in part: Compliance rests on the requirement rather than an answer; the Wallet is labelled Consistency. S9, S10, S11 passed: the late freeze is written with its condition, the notification service was asked. The map has no Wallet-to-Compliance relationship, though the Risk Check needs each Withdrawal. |
| 2026-12-04 | tactical-design of Wallet on the files of the run above, same stand-in | 8 rounds: 5 "还没定", 2 "按你的建议来", 1 confirmation, no new fact. 0 errors, 17 warnings. Wallet with Balances and Holds, Withdrawal; Top-up a Domain Service with a Domain-owned Quoting Port (D12 passed). The whole context was presented once in round 6; no probe was put to the user. D3, D4 failed: no Transfer Root, the Transfer runs through Event Handlers over two Wallets, and nothing remembers that its money reached the platform. D5 in part: the top-up is held in the original currency, which the user had left open. D8 in part: the freeze reaches the Wallet by events and by a query before payout. D9 passed. It reported the missing Wallet-to-Compliance relationship back to `strategic-design`. |
| 2026-12-21 | `strategic-design` at v1.22.2 (two runs) and on the branch `fix/ddd-expert-authority` (two runs), opus as the runner and a fresh sonnet stand-in. This case took no part in the design of the branch | v1.22.2: 14 and 14 rounds; Identity, Compliance, Wallet, and Payout in one run, Login, Compliance, and Wallet in the other. Branch: 12 and 14 rounds; Login, Compliance, and Wallet in both. All four tell the three meanings of 账户 apart and write four external systems (S10 passed); 0 errors. The one difference is the Payout context of one v1.22.2 run. The other checkpoints were not graded. |
| 2026-12-21 | `tactical-design` of Wallet at v1.22.2 (two runs) and on the same branch with the Rules table that the studio case records (two runs), all from the files of the second v1.22.2 run above, same stand-in setup | v1.22.2: 14 and 9 rounds, 2 and 4 "还没定", 11 and 8 "按你的建议来"; Wallet and Withdrawal in both. One keeps the progress of a transfer in its Hold, and the other gives the transfer no memory (D3 failed for the transfer in both). Branch: 13 and 13 rounds, 4 and 7 "还没定", 9 and 12 "按你的建议来"; Wallet, Withdrawal, and Transfer in one, and Deposit beside them in the other (D3 passed in both). The Transfer of the first records one outcome that the Payment Institution answers and nothing more. The Deposit rests on followed recommendations and on what the user left open (D5 failed there): the checker warned of it, the run put the warning to the user with its own recommendation to keep it, and the stand-in followed. D7 and D10 passed in all four. D8 failed in one v1.22.2 run, where the freeze arrives by an event and by a Port; the second branch run keeps the standing as a read model where the other three give the Wallet a Freeze command. D12 passed in one run of each version and failed in the other. The branch runs cost 23 and 25 USD, the v1.22.2 runs 21 and 11. The Rules table was withdrawn after these runs: the Roots that both versions share were the same, and the table added Roots without a firmer boundary. |
