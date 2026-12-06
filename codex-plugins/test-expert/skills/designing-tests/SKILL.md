---
name: designing-tests
description: Regression tests and verification evidence. Use when designing, implementing, or reviewing tests or coverage; choosing between tests, checks, property-based, or model-checked verification; or reporting what verification proved.
---

# Designing Tests

Protect the requested behavior against regression with the cheapest evidence
that catches each break. Evidence counts only when it goes red as the behavior
breaks: an expected outcome taken from the code instead of an authority confirms
whatever the code does, defects included.

## Scope

Work within the requested behavior and the contracts it affects. Infer the mode
from the request:

| Mode | Steps | Done when |
|---|---|---|
| Design | 1–5 | step 5 is done; the design is labeled planned and needs no run |
| Implement | 1–6 | step 6 is done |
| Review | 1, 2, 4, 5 on the existing tests | each claim is rated with its escaping defect and smallest correction |
| Choose evidence | 1–2 | each risk has evidence or a named gap; derive cases only to decide a seam |
| Hand-off | [handoff-gate.md](references/handoff-gate.md) | the reader can tell observed from planned evidence |

An explicit request for tests settles that tests are wanted. Gaps found while
designing or reviewing are findings to report; implementation and new
infrastructure need their own authorization. Ask only when a missing answer
changes the expected behavior or scope; otherwise carry it as an assumption.

Architecture, ADR, and sequence documents can feed any mode. When deriving
claims from them, read [architecture-test-design.md](references/architecture-test-design.md).

## 1. Claims and Risk

Name each behavior under test with its authority: acceptance criterion,
contract, issue, bug report, or design decision. Without one, infer the public
contract from callers and label it an assumption. Carry undecided policy as an
open question rather than an expected outcome.

State each risk as `If <behavior breaks>, <observable failure> occurs.` Rank by
consequence and plausible exposure.

**Done when** each claim has an authority or a labeled assumption, and a failure
consequence or a reason it carries no separate risk.

## 2. Evidence

Read the production path and existing tests far enough to see where each
failure would occur and what already catches it. Choose the cheapest evidence
that catches it, reusing what exists:

- `check`: build, typecheck, lint, static, or schema validation
- `test`: repeatable behavior or contract verification on chosen examples
- `formal`: exhaustive within a stated scope, such as every step order of a
  model or every input up to a bound. Choose it when the break lives between
  steps (interleaving, retry, cancellation, partial failure) or in an input
  space examples will not reach, and the consequence justifies the cost; read
  [formal-verification.md](references/formal-verification.md).
- `dry-run`, `smoke`, or `manual`: a configuration preview, a narrow runtime
  exercise, or an explicit human procedure
- `residual`: risk left unverified on purpose, with its impact

For a `test` or `formal` choice, say what cheaper evidence would miss. Mark
seams proposed from documents that still need code discovery.

**Done when** each risk has selected evidence or a named gap.

## 3. Derive Cases

Turn each rule into preconditions, an action, and observable expectations,
starting from an allowed outcome and adding the conditions that change it. For
input partitions, interacting rules, state histories, concurrency, or partial
failure, read [case-design.md](references/case-design.md); a simple contract can
need one case.

Each case shows its input or prior state, its action or event sequence, its
expected outcome, and the rule or regression it protects. Add a conditional case
when an open question's answer changes the expected outcome.

**Done when** the candidates cover each rule's outcomes and their material
interactions, with missing policy kept apart from missing coverage.

## 4. Make Each Case Discriminating

### Oracle

Take expected values from the authority: contract examples, business
invariants, independent calculation, or a justified metamorphic relation. Write
them as literals or hand-checked fixtures.

Choose values that tell the named wrong outcome apart: “result is nonnegative”
does not prove an exact amount. Assert each dimension the contract needs:
returned result, required state changes, forbidden side effects, and
consistency across related state.

### Seam

Test at the narrowest boundary that includes the risk carrier, the component
whose defect would cause the failure. Keep the risk carrier real; doubles may
stand in for other collaborators. For integration, API, contract, or E2E cases,
read [integration-quality.md](references/integration-quality.md).

### Control

Specify the clocks, inputs, schedules, and isolated resources that reproduce the
case. Synchronize async work on an observable condition within a bounded
timeout. Control nondeterminism without removing the failure mechanism, and
clean up owned resources after failure too.

### Proof

Give each critical assertion its break: a plausible mutation of the production
code that turns it red. Pair it with the opposite edit: a refactor that keeps
the behavior keeps the case green. Rate each case against its claim:

- `real`: exercises the risk carrier and goes red on the break
- `shallow`: exercises relevant code but leaves part of the claim unchecked;
  name the escaping defect
- `coupled`: goes red on a behavior-preserving refactor, because it asserts
  internal calls, structure, or wording the contract does not promise
- `fake`: asserts a substitute, a copied algorithm, or a fixture instead of the
  production behavior

A status, schema, or empty-body assertion is `real` when that is the contract.
Rate proof separately from whether the case has run.

**Done when** each retained case has an independent oracle, a sufficient seam,
reproducible conditions, and a named break, or a named gap.

## 5. Select the Suite

Map rules, interactions, transitions, and recovery obligations to cases or
existing evidence. For each candidate ask: “If removed, what protection is
lost?” Merge cases with identical protection; keep distinct boundaries and
histories that catch different defects. Coverage percentages and small case
counts prove neither sufficiency nor minimality. Under a time or environment
limit, separate essential cases from deferred ones and name the impact.

**Done when** each material obligation has a detecting case or a named gap, and
each retained case adds distinct protection or has a stated reason to overlap.

## 6. Implement and Verify

Inspect the runner, the relevant tests, and fixtures; run the focused baseline
when available. Add cases through the chosen seam, then see each critical case
go red: for a bug fix, against the code before the fix; otherwise, apply its
break to the production code, run the case, confirm it fails for the expected
reason, and restore the code. Strengthen or drop a case that stays green. When
a break cannot be applied, say so in the hand-off.

Findings stay findings. A case that fails against its authority has found a
product defect; change its expected value only with authority for the new
behavior. Resolve test, fixture, and setup failures within the authorized work;
change production code only when that work is in scope. Rerun affected
verification after a change invalidates a result.

| Requested outcome | Completion evidence |
|---|---|
| Implement tests | Cases pass and go red on their breaks; exposed product defects are reported apart from passing coverage. |
| Reproduce a defect | The test fails because of the target defect, not a fixture or environment error, and stays failing unless a fix is also authorized. |
| Fix a defect | The defect is fixed, relevant checks pass, and the regression test is shown red on the defective code, or that evidence is disclosed as missing. |

**Done when** observed evidence establishes the requested outcome. If an
unavailable dependency blocks it, report the completed portion, the exact
blocker, and the unverified remainder as incomplete work.

## Delivery

A small design can be a few cases. A larger one uses this table, adding
controls or priorities where they affect implementation:

| Claim | Given / When | Then | Seam | Break → red | Gap |
|---|---|---|---|---|---|
| coupon threshold is inclusive | member, subtotal 100; apply coupon | accepted | function | `>=` becomes `>` | — |
| retry creates no duplicate | order committed, reply lost; client retries | same order ID, one row, one event | integration | dedupe key ignored | retry window unspecified |

Review findings name the unprotected behavior and the smallest useful
correction. For executed work or a verification hand-off, use
[handoff-gate.md](references/handoff-gate.md).
