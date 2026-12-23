# Formal Verification

Use when the Evidence step selects `formal`. A test checks the cases someone
wrote; a formal check covers every case in a stated scope: every step order of
a model, every input up to a bound, or every input. Spend that cost on a promise
whose break harms users and that example tests rarely reach.

## Choose the Promise

Pick the strongest promise the change can break, not the easiest to verify,
and state it in one plain sentence using the code's nouns before formalizing
it. Separate safety (never happens) from progress (happens within a bound); see
the State Histories and Concurrency section of [case-design.md](case-design.md).
Ask the user only for policy the repository cannot show.

## Let the Question Choose the Tool

| Question | Tool family | What a pass covers |
|---|---|---|
| ordering, interleaving, retry, recovery | model checker over a small design model, such as TLA+ or Quint | the model, within its bounds |
| a property over inputs of real code | verifier on the code, such as Kani or CBMC, or property-based generation, such as Hypothesis, fast-check, or proptest | the code, up to the bound or sample |
| holds at every size | proof assistant | the stated theorem |

Use a tool the repository's developers can run. Without a verifier for the
language, generate inputs against the real code rather than a hand-written
model of it.

## Make the Check Honest

- **Faithful:** model what the code does now. Two queries without a transaction
  are two steps, not one atomic step; folding them together hides the race.
- **Able to fail:** before trusting a pass, break the guarded code or the model,
  such as by removing a guard or reordering two steps, and see a counterexample
  appear; then restore it.
- **Findings stay findings:** replay a counterexample against the real code. If
  every step can happen, it is a defect. If one cannot, correct the model from
  the code, not from the result. Keep the property as stated.
- **Scoped:** report bounds, assumptions, and what lies outside the model. Too
  small a bound can hide the defect.
- **Readable:** write a counterexample as a short sequence of steps in the
  code's words.
- **Cheap to rerun:** one command, fast enough to run on each relevant change.

**Complete when** the promise has a stated scope and tool, the check has been
seen to fail on a break, each counterexample is replayed or listed as
unconfirmed, and the hand-off names bounds and uncovered parts. A design
specifies these without executing them.

## Keep It in Step with the Code

A retained check records its property, the files and functions it describes,
its bounds, and the commit where it last matched the code. When covered code
changes, classify the change: no effect; drift, where the model no longer
describes the code; a promise changed on purpose, with cited evidence; or a
promise possibly broken, where a failure is a defect candidate. Commit model
updates apart from product fixes, and report which failures were drift and
which were defects.
