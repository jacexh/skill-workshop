# Baseline

What the plugin at v1.22.2 (`b09d2f7`) produced on this case, kept so that a later version can be compared with it.

- Run: 2026-12-21, opus at high effort as the runner, sonnet as the stand-in. Each run was a headless session in an empty workspace; a script relayed every message between the two and changed none.
- `../strategic/` holds the files of run `s2`. The tactical runs `b1` to `b3`, `c1`, `c2`, and `n1` started from them. `v1` started from the files of `s1`, the only run that drew a Visits context.
- `output/<run>/` holds `docs/ddd-expert/` as each run left it.

## Runs

| Run | What | Rounds | Finished |
|---|---|---|---|
| `s1`, `s2` | `strategic-design` on the requirement | 7, 11 | yes |
| `b1`, `b2`, `b3` | `tactical-design` of Booking | 19, 13, 18 | `b1` stopped before its `design.md` |
| `c1`, `c2` | Booking designed with no skill and no plugin, from the same files | 3, 4 | yes |
| `n1` | `tactical-design` of Notification | 7 | yes |
| `v1` | `tactical-design` of Visits | 5 | yes |

## What limits the comparison

- One case, three runs of the main context, one run each of the two small ones. Scheduling was not designed, so the class of the catalogue and the room rule are untested.
- The checkpoints and the grading are by the author of the case.
- The stand-in follows a recommendation, as `user.md` says. In every run most answers were "按你的建议来", and the files mark what was followed as `(the user)`.
- No run met an objection of the stand-in, so D11 is ungraded.
- A first strategic run is not kept: the headless runner could not read `references/workflow.md` and asked five questions in one turn.

## Outcome

| What | With the skill | Without |
|---|---|---|
| Roots of Booking | `b2`, `b3`: Session holding its Bookings, Class Pack, Member Standing. `b1`: Session, Class Pack, and a Member that holds the group's copy with a Sync command | `c1`: Member, Class Pack, Session, Booking, Member Standing, Door Entry. `c2`: Session holding its Bookings, Class Pack, Member Standing, Door Entry |
| Seats and credits (D2) | Kept by Session and Class Pack in all three | The same in both |
| A booking under two rules (D3) | All three hold the seat as Pending, deduct, then confirm or release, and asked the user which comes first | Both write Session and Class Pack in one transaction |
| The tier and the profile (D4) | `b2`, `b3`: a copy behind a Port, passed to Book. `b1`: inside the Member Root | `c1`: a Member Root that guards "nothing of its own". `c2`: a copy behind a Port |
| The entry record (D4) | `b2`, `b3`: kept through the Port of the door system, no Root. `b1`: recommended as a Root with no rule, "so that it enters like everything else", against the advisor. `v1`, where it is a context: a Root with Matched and Unmatched stages and two invariants that no fact states | A Root without a rule in both |
| The sending limit (S3, D4) | A Notification context in all three strategic runs. `n1`: an SMS Notice Root with five stages and a Dispatch Domain Service that paces at 90 a minute, every rule of them a followed recommendation | not run |
| A rule read across Roots | `b2`: a Domain Service. `b3`: facts passed to Book | A Domain Service in both |
| List cost of the runner | 17 to 29 USD a run | 2 to 3 USD a run |
