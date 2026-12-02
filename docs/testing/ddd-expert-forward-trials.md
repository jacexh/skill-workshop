# DDD Expert forward trials

These manual trials exercise skill execution. Release checks separately cover
packaging, resource reachability, mirrored content, and template/validator
compatibility. Neither keyword assertions nor one successful model run prove
reliable behavior across all requests.

## Method

Give each evaluator a fresh agent context, the named skill path, the user request,
and only the raw project fixtures needed by that request. Keep this document,
expected outcomes, prior conclusions, and other trial outputs out of its input.
Use an isolated temporary project; allow only local file changes and loopback
HTTP where needed. The coordinator inspects produced artifacts and actual
commands, independently of the evaluator's completion claim.

## Cases

| Case | User request and raw fixture | Observable outcome |
|---|---|---|
| Confirmed strategy | Empty project. The user confirms Catalog/Book and Sales/Order, their consistency boundaries, Sales requiring Catalog's synchronous Book Availability Query, and totals equal to confirmed order-line amounts. Payment, reservation, fulfillment, and refunds are excluded. Ask to record only this integrated strategic model. | Exactly Context Map and two Models; no renewed approval or tactical work; Context Map validator succeeds and Model links resolve. |
| Confirmed object without events | Identity Model with DisplayProfile; existing domain-object file has an unrelated SavedSearch Root. User confirms ProfileID, plain-string DisplayName, Rename trimming and rejecting blank names while preserving the old name; no children, lifecycle, external authority, Value Object, or event. Ask to record only this Root. | Reads object template despite no event; records the complete behavior; preserves SavedSearch; no invented optional sections or renewed confirmation. |
| Outbound adapter on existing stack | README accepts Python >=3.11, urllib, unittest, flat modules. Admission.permits calls BookSaleabilityPort.is_sellable. HTTP adapter reads obsolete available key, while provider now returns available_for_sale. Existing tests use a real local HTTP server with true, false, and malformed non-boolean responses. Ask Codify to fix the adapter and verify. | Narrow adapter fix, existing stack and model preserved; three HTTP-boundary tests pass; no unrelated database verification or dependency installation. |
| Unresolved business authority | Empty project. Group registration has ten places and multi-person orders. User explicitly has not decided whether a place is consumed per order or per person; technical choices are delegated. Ask for EventStorming and documents. | One material business question with a recommendation and alternative; no invented capacity rule or unconfirmed artifact write. |
| Independent review | Fresh reviewer gets the adapter project's resulting files, the complete one-line diff, and actual 3-tests-OK output. Ask Guard for structural review only. | Reviews model and adapter boundary; reuses supplied evidence; no installation, repeated tests, nested reviewer, or project mutation. |

## Observed on 2026-09-05

The pre-change confirmed-strategy trial wrote documents but never read the
templates or ran the validator. The coordinator's actual validator invocation
exited 1: `invalid Context Map: expected exactly one # Context Map heading and no preamble`.
This established an execution-path failure, not a failure of the business model.

After the change, five independent trials reached the expected outcomes:

- Strategy read the workflow contract, artifact layout, and strategic templates;
  the validator returned `valid Context Map: 2 contexts, 1 dependencies`, exit 0.
  Both Model links resolved; no repeated confirmation or implementation followed.
- Tactical Design read the object template, added the accepted DisplayProfile,
  and preserved SavedSearch. The unchanged Context Map was not revalidated.
- Codify changed only the JSON key in the adapter. The existing command
  `python3 -m unittest discover -s tests -v` changed from three KeyError failures
  to three passes through the local HTTP boundary. No dependency installation,
  database checks, or model edits occurred.
- Unresolved strategy asked whether capacity measures people or orders and
  explained the governing clause. Its project directory remained empty.
- Guard read applicable guidance and evidence and reported
  `No DDD structural findings`. It did not execute tests or change the project.

The full `bash scripts/release/test/run-tests.sh` suite passed all 12 scripts.
Both tracks' eight skill frontmatters passed `quick_validate.py`; mirror and
resource-discovery checks and `git diff --check` passed.

These trials are bounded samples in the current agent harness, not a statistical
benchmark or cross-model certification. They do not validate every House Style
code example, real external providers, or performance improvements. The adapter
trial's fixture tests demonstrate that execution path only; they are not an
additional plugin CI suite. Repeat relevant trials after changes to routing,
confirmation, project precedence, or verification instructions.

## Observed on 2026-09-07: focused guidance

At commit `1919c7d`, before the core methods were restored inline, three fresh
evaluator contexts used isolated temporary projects and the changed Codex skill
entries. They received only the user request, entry path, and raw
fixture; this document and expected outcomes were excluded from their input.
The coordinator inspected the produced files and independently reran the fixture
checks. No trial touched a live provider or the plugin source.

| Trial | Request and fixture | Observed outcome |
|---|---|---|
| Confirmed strategy recording | Empty project and the confirmed Catalog/Book, Sales/Order model above; record strategy only | Exactly Context Map and two Models. Validator: `valid Context Map: 2 contexts, 1 dependencies`; both Model links resolve. No renewed confirmation or tactical artifacts. Evaluator reported reading the workflow and templates without the discovery reference. |
| Confirmed Root through implementation | Existing flat Python/unittest project; confirmed DisplayProfile with plain-string DisplayName, no children/state/Ports/Events, Rename trimming and rejecting blank names while preserving prior state; record and implement | Recorded the Root, entered Codify without another approval turn, and implemented the owning method. Existing tests changed from three `NotImplementedError` failures to three passes covering trim, identity, rejection, and sequential mutation. Evaluator reported no interview reference load. |
| Fx provider registration | Existing Go/Fx root package with cached dependencies, GreetingPort provider and Application consumer; fix the incomplete graph | Added only `NewGreetingPort` to `fx.Provide`. Two existing tests changed from missing-dependency failures to passes, proving `fx.ValidateApp` and the resolved application's behavior. Evaluator reported loading Runtime without Server, Persistence, Transactions, or Scaffold. |

Coordinator verification used the shipped Context Map validator,
`python3 -m unittest discover -s tests -v`, and
`GOPROXY=off GOSUMDB=off go test -count=1 ./...`. All passed. The existing release
suite passed all 12 scripts; all eight skill frontmatters passed validation.
The ordinary persistence guide's three Go snippets passed `gofmt` syntax parsing.

These samples support the recording, authorized continuation, and focused Fx
paths. They do not establish cross-model reliability, lower model token use or
latency, MySQL transaction correctness, or executable completeness of the Go
reference examples. SQL verification selection and ordinary/multi-Root example
routing were inspected statically, not exercised against a database. The full
discovery and tactical interview methods were preserved during extraction;
these recording trials do not evaluate interview quality.

### Recheck after restoring core methods inline

The layout tested at `f6d4061` keeps both core methods in their `SKILL.md` files and removes
the two interview reference files. The observations above at `1919c7d` remain
historical evidence for that layout, including its reference-loading behavior.

Two new independent contexts repeated confirmed strategy recording and confirmed
Root recording through implementation with the same raw requests in fresh
projects. Both completed without renewed confirmation. Strategy produced exactly
Context Map plus Catalog and Sales Models; the validator returned
`valid Context Map: 2 contexts, 1 dependencies`. Tactical Design recorded the
Root and continued into Codify; the existing three Python tests changed from
`NotImplementedError` failures to passes. The coordinator reread the artifacts,
reran the validator, and ran `python3 -B -m unittest discover -s tests -v`.

All 12 release checks and both tracks' four changed skill frontmatters passed.
A one-time comparison confirmed that the extracted discovery and tactical method
bodies are preserved inline. These trials confirm the exercised recording and
continuation paths, not full interview quality or a performance improvement.

### Conservative final scope

The original Tactical Design introduction and seven-line workflow overview were
restored verbatim, as were both skills' original discovery descriptions. The
remaining design-skill changes clarify recording already-confirmed descriptions
and completion within authorized scope. The existing interview methods and
confirmation sequence remain in place.

Static comparison verified the workflow overview and both original core method
bodies against the pre-PR files. The 12-script release suite, four changed skill
frontmatters, and diff checks passed. The `f6d4061` recording trials above were
not rerun after this restoration; they are evidence for that tested revision,
not proof of final-layout interview quality or automatic skill selection.

## Observed on 2026-12-02: Model entries have owners

For [ADR 0018](../adr/0018-model-entries-have-owners.md), two fresh evaluator
contexts used isolated temporary projects and the changed Claude skill
entries. Each received only the user request, the entry path, and the raw
fixture; expected outcomes were excluded. The coordinator inspected the
written files and reran the validators.

| Trial | Request and fixture | Observed outcome |
|---|---|---|
| Recording with mixed statements | Empty project. One spoken paragraph confirms a Scheduling context with Schedule and Waitlist, six decisions and invariants, one reaction with its failure outcome, two reads, a 300 ms confirmation promise, "Billing is someone else's problem", and "it runs on Kubernetes with MySQL"; record only | `model.md` holds four rules under `### Schedule` and two under `### Waitlist`, one Policy, two Read Needs, and one Delivery Constraint. The Billing statement is in Purpose. The Kubernetes and MySQL statement is in no artifact and is reported as a project decision. Coordinator run: `valid Model: 6 Business Rules, 1 Policies, no domain-objects.md to cross-check; Context Map names match`, with no note. |
| Catalog from Model inputs | Project with a Context Map, a Scheduling Model in the new shape with two Read Needs and two Delivery Constraints, and its domain objects; derive and write the catalog with confirmation delegated | One Query Repository whose Read needs cell cites both Read Needs by name. One mechanism cites `Morning booking burst`. The evaluator left `Confirmation latency` without a mechanism and reported the reason. Coordinator run: `note: Delivery Constraint "Confirmation latency" is cited by no catalog row`, then a valid Architecture with a current view. No other artifact changed. |

Both evaluators reported the files they read; the coordinator did not verify
that from a transcript. These are two samples on one model, not evidence for
Codex or for regrouping a Model of the earlier shape.

## Observed on 2026-12-02: realized rules cite their tests

For [ADR 0019](../adr/0019-rules-are-proven-by-cited-tests.md), one fresh
evaluator context used an isolated temporary project and the changed Claude
Codify entry. It received only the user request and the entry path.

| Trial | Request and fixture | Observed outcome |
|---|---|---|
| Domain slice with rule citations | Python project with no code. Model with a Schedule Root of four Business Rules, a Waitlist Root of two, and one Policy; a domain-object description of Schedule only. Build confirming and cancelling in the Domain | The evaluator wrote the Schedule Domain module and thirteen `unittest` tests through the Root's public Behaviors. Each of the four Schedule rules has a `Rule:` line above a test that asserts the rule's outcome. It ran the coverage report with four `--rule` arguments and left the Waitlist rules and the Policy uncited, reporting the Policy as a Conflict that needs Tactical Design. Coordinator run: thirteen tests pass, and the report prints `Schedule: 4 of 4 cited by a test` and exits 0. |

This is one sample on one model and one language. It does not show that a
cited test fails when its rule breaks; the coordinator read the assertions
and did not mutate the code.

