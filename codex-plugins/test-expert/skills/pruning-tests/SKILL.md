---
name: pruning-tests
description: Pruning a test suite by deleting, merging, or moving cases to a cheaper seam. Use when CI time or test count has grown, tests look redundant, over-engineered, or brittle, or the user asks to slim down or clean up tests.
---

# Pruning Tests

Cut what a test suite costs while keeping every protection that matters. Suites
grow by adding cases and rarely by removing them, so many cases end up repeating
a protection another case holds, or protecting nothing; each removal shows that
its protection is held elsewhere or was never real.

This skill uses the claim, break, seam, and Proof ratings (`real`, `shallow`,
`coupled`, `fake`) of [designing-tests](../designing-tests/SKILL.md). It changes
tests only; production code stays as it is, apart from the temporary breaks in
step 5.

## 1. Scope and Cost

Take the area the user names. Otherwise measure cost from CI timings, JUnit
reports, or the runner's duration output, rank areas by cost, and take the
costliest batch a reviewer can judge in one proposal. Record the batch's
baseline: case count, wall time, and known flaky cases.

**Done when** a batch is chosen and its baseline cost is recorded.

## 2. Map Protection

For each case in the batch, record the claim it protects and that claim's
authority, its break, its rating, and its cost: runtime, flakiness, and churn,
since a case edited in many commits without a behavior change is a sign of
`coupled`. Read the assertions, not the name. Mark a case tied to a past defect
as a known regression.

**Done when** every case has a claim, a break or “none found”, a rating, and a
cost.

## 3. Decide

Group cases by the protection they hold. In each group, keep the cheapest
`real` case at the narrowest seam that still includes the risk carrier, and give
every other case one action:

- `keep`: holds a protection no other case holds
- `merge`: same shape as its neighbours; combine them into one parameterized case
- `move down`: re-express at a cheaper seam that keeps the risk carrier real
- `strengthen`: `shallow`, but the only holder of its protection
- `delete`: `fake`, or a duplicate or `coupled` case whose protection another
  case holds

A case that is the only holder of a material protection stays, or moves down. A
known regression needs a stated reason before it leaves.

**Done when** every case has an action, and every `merge`, `move down`, or
`delete` names the case that takes over its protection or states that it held
none.

## 4. Propose

Present the proposal and wait for the user's approval of all or part of it:

| Case | Claim | Break | Rating | Cost | Action | Taken over by |
|---|---|---|---|---|---|---|
| `test_checkout_e2e_gold` | gold tier gets 20% off | rate 0.2 becomes 0.1 | real | 41 s | move down | `test_line_total[gold]` |
| `test_line_total_calls_rate` | none: asserts an internal call | — | coupled | 0.1 s | delete | none held |

Close with the projected saving in cases and wall time, and with any protection
the proposal drops on purpose as residual risk.

**Done when** the user has approved the actions to apply.

## 5. Apply and Prove

Apply the approved actions. For each protection taken over by another case,
apply its break to the production code, see the takeover case go red for the
expected reason, and restore the code. Run the batch, then measure its wall time
again. Report with
[handoff-gate.md](../designing-tests/references/handoff-gate.md).

**Done when** the approved actions are applied, each takeover is seen red on its
break, the batch passes, and the before-and-after cost is reported. If a break
cannot be applied, keep the original case and report why.
