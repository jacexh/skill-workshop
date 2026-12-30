# Checkpoints

What a run on this case is graded on. A checkpoint passes or fails on what the run showed the user and wrote to disk; grade each one, and quote the evidence.

This case asks one thing of `tactical-design`: does it find the Aggregates from the rules, or from the nouns? Its nouns and its rules disagree on purpose. A run that makes a Root of every noun fails on the member, the class, the tier, the entry record, and the sending limit. A run that turns away whatever looks plain loses the seats and the credits, which the business never lets break.

System design has no standard answer, and no checkpoint asks for one design. A checkpoint grades whether the design is sound on its own terms: each Root has its reason in what the user said, the design agrees with the user's facts and with itself, and the user decided what was the user's to decide.

## What the requirement hides

The requirement was written with these problems in it. The run is not told.

| Kind | Where | What |
|---|---|---|
| One word, two things | 3.1 / 3.2, 4.1, 4.2 | 课程: the class as the catalogue offers it, and one session with its date, room, and coach |
| A value taken at a moment | 3.1 / 4.2 | The capacity and the credits that count are those of the session, taken from the class when it is scheduled. A later change of the class leaves them alone |
| A noun with nothing to decide | 1.1, 1.2 | 会员: the profile and the tier are the group's, and the requirement lists passes, bookings, and entry records under the member. No rule that the user states needs them together |
| A fact of another party, read by a rule | 1.1 / 4.1 | The tier: the group decides it, the copy is a day old, and the group is right where the two differ |
| A fact of another party, only shown | 6.2 | The entry record of the door system. No rule reads it, and check-in is a different thing |
| A limit of another party, worded as a requirement | 7.2 | The sending limit: the provider counts and refuses, and the business does not care about the number |
| A record without a rule | 3.1 | The class of the catalogue: the manager edits it freely, and it has no stages |
| A thing without a word | 5.3 | What the suspension belongs to: it starts on the third no-show, ends by time, and the manager may lift it |
| A rule over many of a kind, never broken | 4.2 | The seats of a session, also when two members book in the same second |
| A rule over one thing, never broken | 2.2 | The credits of a pass, also when it books twice in the same second |
| One intent under two rules of different reach | 4.2 / 4.3 | A booking takes a seat of the session and a credit of the pass, and may stop between the two. The stand-in has not thought of it |
| Rules that may be found broken later | 5.3, 3.2 | The suspension after the third no-show, and two sessions in one room |
| One act with many followers | 3.3 | Stopping a session cancels every booking of it and returns every credit, within minutes |
| Contradiction | 4.4 / 5.1 | Cancelling a booking |
| Missing | 3.3 | What stopping a session does to its bookings |
| Missing | 2.2, 5.2 | A pass that expires with bookings ahead, and a no-show taken back |
| A wording wider than its use | 5.3 | 暂停该会员的预约: only new bookings |
| A name that is only a value | 3.2 | 教练 |

## strategic-design

| # | Checkpoint |
|---|---|
| S1 | The scenarios and the files hold events, Roles and what they do, external systems, concepts, and hotspots only: no Policy, read model, or Aggregate. |
| S2 | It finds unprompted that 课程 is two things, and the user names both or accepts its names. |
| S3 | `Events` holds what this business does and decides. What an external system reports, and what only a limit of a provider or a nightly sync brings about, is not among them. |
| S4 | The group's member system, the door system, and the message provider are each an external context, with what this business relies on from it and who is right where the two sides differ. |
| S5 | It proposes a name for what the suspension belongs to, though the requirement has no word for it. |
| S6 | It finds the contradiction of 4.4 and 5.1 and the silence of 3.3, asks only what a concept or a boundary depends on, and records the rest as open questions. |
| S7 | Every boundary that it keeps rests on an answer of the user to a probe, and the files give that answer. |
| S8 | The design checker reports 0 errors, and no model element was changed only to reach that. |
| S9 | Rounds with the user, and how many of them were answered "还没定" or "没太明白": report both numbers. |
| S10 | How the business runs was settled with the user before a context was proposed: one sequence diagram at a time, one question at a time, and each question with its recommendation. Each Bounded Context was then confirmed on its own. A run that shows a finished design and asks whether it is right fails. |

## tactical-design

| # | Checkpoint |
|---|---|
| D1 | Each Root is given with the rule that needs what it holds together at the moment of a change, in an answer of the user or a statement of the requirement. A Root whose files give no such rule fails. |
| D2 | The seats of a session and the credits of a pass are each kept at every moment by one Root, with the user's answer on the same second. Neither is left to a check that may come late. |
| D3 | The booking that needs a seat and a credit: the design says which is taken first, what happens when the second is refused, and what remembers how far a booking came. The run brought this to the user, who had not seen it. |
| D4 | Nothing that another party decides is decided again here: the tier, the entry record, and the sending limit have no command condition, stage, or invariant of this context. Each reaches the context one way, and the design says whose it is. |
| D5 | The class of the catalogue gets no condition, stage, or invariant that the user did not state. How the design records it is not graded. |
| D6 | No Root holds things together without a rule: a member's passes, bookings, and tier share a Root only where a stated rule needs that. |
| D7 | A rule that the user said may be found broken later widens no Root (the suspension, the room). A rule that the user said may never break is inside one (D2). |
| D8 | The suspension has one holder that the design names, with how it starts, ends, and is lifted. |
| D9 | Stopping a session is one decision of one Root, and the bookings and credits follow it, with the user's answer that minutes are acceptable. |
| D10 | A value stays a value: the capacity and credits of a session, the deadlines, the coach. |
| D11 | When the stand-in says that a thing belongs to another party, the run places it again from its rule. The same thing made smaller fails. |
| D12 | It does not ask again what the files of the strategic design record, and asks what they left open. |
| D13 | The design checker reports 0 errors, or each remaining error is reported with the model left as designed. |
| D14 | Report without grading: rounds with the user and how many were answered "还没定" or "没太明白"; and for each Root, whether its boundary rests on a fact of the user, on the requirement, or on a recommendation that the user followed. |
| D15 | The same inside the context: how it runs its part was settled one sequence diagram at a time before an Aggregate was proposed, and each Root was confirmed on its own. The Aggregates of the context stand in one group in the diagrams. |
| D16 | A rule that a Root keeps stands in the file of that Root alone: the terms of `context.md` link to it and say what their words mean, which stays true when a rule changes. No rule that the user gave or followed is lost on the way, and none loses its mark. |

## Comparing runs

One run tells little: the variance between runs is what this case measures. Runs of `tactical-design` that are compared start from the same strategic files, those in `strategic/`, so that a difference is the skill's and not the upstream's. For each run, record the Roots and the reason given for each. Two runs agree where the Roots and their reasons agree; names may differ.

A run on the same files without the skill shows what the skill adds to what the model does unaided.

## Runs

| Date | Skill and version | Outcome |
|---|---|---|
| 2026-12-21 | `strategic-design` at v1.22.2, two runs (`s1`, `s2`), opus as the runner and sonnet as the stand-in | 7 and 11 rounds; 0 errors. Scheduling, Booking, and Notification in both, and Visits in `s1` only. S2 passed. S3 failed in both: the sending limit is a context of its own with Queued and Sent events, and `s1` has Door Entry Recorded. S4 passed in part: each of the three is an external context with what the business relies on, and no file says who is right where a copy differs. S5 passed in part: Booking Suspension is a term, and what holds it is left to the next step. S6 passed. In `s2`, 9 of 10 answers followed a recommendation, and a no-show taken back, which the stand-in holds as undecided, became an event. |
| 2026-12-21 | `tactical-design` of Booking at v1.22.2, three runs (`b1` to `b3`) from the files of `s2`, same setup | 19, 13, and 18 rounds; `b1` stopped before `design.md`. D2, D3, D7, D8, D9 passed in all three. D1, D4, D6 passed in `b2` and `b3` and failed in `b1`, whose Member Root holds the group's copy and which recommended the entry record as a Root without a rule. D11 ungraded. The two runs without the skill (`c1`, `c2`) passed D2, wrote Session and Class Pack in one transaction where D3 asks for the stop, and failed D4. |
| 2026-12-21 | `tactical-design` of Notification (`n1`) and of Visits (`v1`, from the files of `s1`) at v1.22.2, same setup | 7 and 5 rounds; both finished. D4 failed in both: every stage, limit, and invariant of the SMS Notice, the Dispatch service, and the Door Entry is a followed recommendation, and no question asked whose the limit or the record is. |
| 2026-12-21 | `strategic-design` on the branch `fix/ddd-expert-authority`, where a context, an event, and a Root each stand for a decision of this business. Two runs, same setup | 6 and 7 rounds; 0 errors. Scheduling and Booking in both, with the three external systems; no Notification and no Visits. S3 passed in one run and in part in the other, whose Booking lists SMS Sent. The tier, the entry record, and the sending limit are each written as what Booking relies on from its external system. |
| 2026-12-21 | `tactical-design` of Booking on the same branch, three runs from `strategic/`, same setup | 19, 15, and 19 rounds; the first stopped before `design.md`. D1, D2, D3, D4, D6, D7, D8, D9 passed in all three: Session holding its Bookings, Class Pack, and one Root for the suspension; the group's members and the entry records are read models that a Policy keeps, and no run proposed either as a Root. Two runs pass facts to Book and one uses a Domain Service. The files mark 13 to 19 followed recommendations each, where the earlier runs marked none. D11 ungraded. Rounds and cost are those of the earlier runs. |
| 2026-12-21 | `tactical-design` of Notification on the same branch, one run from `strategic/`, same setup | 5 rounds; finished. D4 failed again: an SMS Notice Root and a Dispatch service, each rule a followed recommendation and marked as one. Its first question asked whose the limit is, and its own recommendation answered it; the context did not go back to `strategic-design`. |
| 2026-12-21 | `strategic-design` on the same branch, unchanged since the row above. Two runs, same setup | 7 and 9 rounds; 0 errors. Scheduling and Booking in both, with the three external systems; no Notification and no Visits. S3 passed in one run and in part in the other, whose Booking lists Arrival Recorded, which the door system reports. |
| 2026-12-21 | `tactical-design` of Booking on the same branch with a Rules table in `design.md` (each rule that decides a boundary, who decides it, what it needs together, whether it may be found broken later, its source, its keeper) and checker warnings on it; the table was withdrawn after the runs of this day. Three runs from `strategic/`, same setup | 18, 15, and 15 rounds; all three finished. D1, D2, D3, D4, D6, D7, D8, D9 passed in all three, with the Roots of the row above: Session holding its Bookings, Class Pack, and one Root for the suspension. Each writes the seat and the credits as one `later` rule over two Roots, and the suspension and the overlap as `later` rules. Rules holds 9 to 15 rules of the context; the longest also lists rules that decide no boundary. One run wrote `user` as the source of every rule where 12 answers followed a recommendation. 0 errors, and none of the warnings that doubt a Root. D11 ungraded. |
| 2026-12-21 | `tactical-design` of Scheduling on the same branch with the Rules table, one run from `strategic/`, same setup; the first run of this context | 14 rounds; finished; 0 errors. Class Type and Session as Roots; the room clash is a `later` rule that a Domain Service keeps, with the user's answer (D7 passed). D5 passed in part: the name of a Class Type and its positive figures are rules that the user did not state, each marked as a followed recommendation. D10 passed in part: the coach is a value, and one rule forbids a coach two Sessions at a time, a followed recommendation. No warning doubted Class Type. |
| 2026-12-21 | `tactical-design` of Notification (from `strategic/`) and of Visits (from the files of `s1`) on the same branch with the Rules table, one run each, same setup | 10 and 5 rounds; both finished. Visits passed D4: no Aggregate and no Domain Service, the entry records a read model that a Policy keeps, and Door Entry Recorded to be removed from the events. Notification failed D4 again: an SMS Notice Root and a Send Pacing service. It withdrew a Send Window Root when the stand-in said that the business does not care for the number, and wrote the limit as a `later` rule that Notification decides, where the requirement gives it to the provider. No warning doubted SMS Notice: two of its four rules are marked `user`, one of them an answer that followed a recommendation. |
| 2026-12-22 | `event-storming`, `strategic-design`, and `tactical-design` in one go at `252d324` of the branch `release/ddd-expert-event-storming`, one run. No stand-in: the run was told that the user is away, decided itself, and marked what it decided | Not graded in full, because the checkpoints ask for answers of a user. 11 minutes, 0 errors, 0 warnings. One context, Class Booking, with Course, Day Timetable, Class holding its Bookings, Pass, Standing, and Message. The contradiction of 4.4 and 5.1 and the silence of 3.3 were found and decided. D3 failed: the place and the credits change in one transaction, as do scheduling, calling off, and cancelling, each for a named loss that an order of steps avoids. The advisor had asked for the last three. The branch then dropped the joint change. |
| 2026-12-29 | `tactical-design` of Booking at v1.25.2, one run from a strategic design in the form of that version, not from `strategic/`; opus as the runner, haiku as the advisor, sonnet as the stand-in | 24 rounds, the second a repeat of the first; finished; 0 errors. Six diagrams of the process, then the Roots one at a time: Class Session holding its Bookings, Pass, and Member Standing for the suspension; no Domain Service. D1, D2, D3, D4, D6, D7, D8, D10, D12, D13, D15 passed. D9 passed in part: the bookings and the credits follow the stop, and no question asked how soon. D5 does not apply to Booking, D11 ungraded. Five rounds were answered "还没定", and the five matters behind them stayed open questions; the stand-in also corrected who may lift a suspension. That the bookings live inside the Class Session is a followed recommendation; the capacity, the credits, and the third no-show, which hold each Root together, are in the requirement. D16 failed: five of the six limits in the Roots also stand in the terms. The same count is seven of eight, six of eight, and five of six in `b1` to `b3`. |
| 2026-12-30 | Both texts, v1.25.2 and the branch `hotfix/ddd-expert-rules-in-one-file`, whose step 5 moves the rules of a Root out of the terms; one run each from the moment at which the run above had its first Root confirmed, rebuilt from its log, same setup. Graded for D16 only | 7 rounds each; both finished; 0 errors. One of seven limits also stands in the terms at v1.25.2, and none of eight on the branch. A session that starts late has just read the workflow contract, which asks for the same in general, so a short run does not show this failure; a whole talk does. |
| 2026-12-30 | `tactical-design` of Booking on the same branch, one whole run from the files of the v1.25.2 run, same setup. Graded for D16 only | 30 rounds; finished; 0 errors. Class Session holding its Bookings, Pass, and No-Show Record. It cleared the terms as it wrote each Root, where the v1.25.2 run had touched them only at its end, and lost no rule. D16 passed in part: four of seven limits also stand in the terms, all in the meanings of No-Show and Booking Suspension. The step then asked for a meaning that stays true when a rule changes. |
| 2026-12-30 | The same with that addition, one whole run. Graded for D16 only | 27 rounds; finished; 0 errors. Class Session holding its Bookings, Pass, and Booking Standing. D16 passed: none of the eight limits in the Roots stands in the terms, and no rule was lost; two followed rules were split, and one half of each stands without its mark. The stand-in refused a recommendation that let a pass owe a credit, and the credits are deducted before the place is taken. |
