# ADR 0019: Realized Rules Are Proven by Tests That Cite Them

- Status: Superseded by [ADR 0020](0020-ddd-expert-journey-led-redesign.md)
- Date: 2026-12-02
- Builds on: [ADR 0018](0018-model-entries-have-owners.md)
- Refines: the Guard review in [ADR 0009](0009-sparse-current-ddd-artifacts.md)

## Context

The workflow promises that the code realizes the accepted model. Codify ran
"tests and checks proportionate to the changed behavior and risk", and no
step linked a test to a Business Rule. Guard judged the realization by reading
code. In one project, four Domain-owned Ports of the accepted description had
become one interface with another name, and no check reported it.

Since ADR 0018 every Business Rule has a Root that decides it, so the level of
its test follows from the design.

## Decision

- Codify proves each Business Rule and Policy that a slice realizes or changes
  with a test at the level of the object that decides it: a Domain test through
  the public Behavior of the Root or Domain Service for a Business Rule, and a
  test from trigger to reaction and failure outcome for a Policy.
- A test cites what it proves on a comment line, `Rule: <name>[, <name>]` or
  `Policy: <name>`. The line has the same form in every language.
- `scripts/rule-coverage.mjs` reads one `model.md` and the test files under
  the given paths. It reports the cited rules for each Root and the citations
  that name no rule. With `--rule <name>` it fails when no test cites that
  name. Codify passes the rules of its slice.
- Coverage is not one test for each rule. One test may cite several rules.
  Rules that a slice leaves unchanged are reported and never fail.
- Guard locates the citing test of each realized rule. A missing test is a
  finding, and so is a citing test that does not drive the deciding Behavior.

## Consequences

- Faithful realization of a rule is a result that a run repeats, and Guard
  keeps the judgment that a run cannot make: where a decision lives.
- A citation is a claim. The script cannot show that a test fails when its
  rule breaks; Guard samples that.
- Test files are found by the names of the supported languages: `_test.go`,
  `test_*.py`, `*_test.py`, `*.test.*`, `*.spec.*`, and `test`, `tests`, or
  `__tests__` directories.
- An existing project has no citations. Its report lists every rule as
  uncited and does not fail, and coverage grows with each slice.
