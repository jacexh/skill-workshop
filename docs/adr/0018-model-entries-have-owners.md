# ADR 0018: Model Entries Have Owners

- Status: Superseded by [ADR 0020](0020-ddd-expert-journey-led-redesign.md)
- Date: 2026-12-02
- Refines: the `model.md` content in [ADR 0009](0009-sparse-current-ddd-artifacts.md) and the writing contract in [ADR 0011](0011-ddd-artifact-writing-contract.md)
- Amends: the rule in [ADR 0013](0013-subdomain-scaled-design-and-assumption-sweep.md) that delivery constraints stay in the spec or the conversation
- Issue: [#212](https://github.com/jacexh/skill-workshop/issues/212)

## Context

`model.md` held every Business Rule of a context in one section, and a rule
needed no owner to be written. In one large context the section grew to 617
rules in 98,000 characters under 24 topic headings. The Model validator
reported 300 of them as cited by no Behavior, and only as a note. Four topic
headings, among them 38 reporting rules, held no cited rule at all.

The section collected four kinds of statement: decisions and invariants that
a domain object realizes, statements of what the context leaves to another
authority, definitions of reads and reports, and realization facts. Only the
first kind shapes Aggregate Roots and their Behaviors. The others were there
because the workflow gave them no durable home. Delivery constraints went to
"the project's spec or issue, otherwise the conversation", and Architecture
Design took its read needs from "Business Rules in `model.md` that state a
query or a reading".

Tactical Design, Codify, and Guard read the whole section to work on one Root.
A person could not review it as a whole.

## Decision

- Every entry in `model.md` has one owner, and its section is that owner.
- **Business Rules** has one `### <Aggregate Root>` subsection for each Root
  that decides rules. A Business Rule sits in the subsection of the Root that
  decides or protects it. A statement that no Root decides is not a Business
  Rule: it is a statement of another kind, a realization fact for the
  project's decision mechanism, or evidence of a missing Root.
- `model.md` gains two optional sections, **Read Needs** and **Delivery
  Constraints**, for the reads, reports, and standing expectations that the
  assumption sweep confirms. Architecture Design derives the catalog from
  them, and its rows cite them by name. An acceptance scenario, or a
  constraint that only one change has, stays in the spec or issue.
- Rules stay in `model.md`. EventStorming confirms them before any object
  description exists, and by then the Roots are known. A Behavior in
  `domain-objects.md` still cites its rules by name.
- The Model validator fails for a Business Rule outside a Root subsection and
  for a subsection that names no Root. For a described Root it notes each rule
  that no Behavior cites, and each rule that only another Aggregate cites.
  With `--root <Aggregate Root>` the first note is a failure. Tactical Design
  runs that form when it completes a Root, because a rule that EventStorming
  adds to a described Root has no Behavior until Tactical Design follows.
- The Architecture validator notes each Read Need or Delivery Constraint that
  no catalog row cites.
- A Model with no Root subsection keeps validating, with a note. EventStorming
  regroups it as a recording of the whole context. No tool converts it,
  because the owner of each rule is a judgment.

## Consequences

- A step that works on one Root reads that Root's rules.
- A rule cannot stay in the Model without an owner, and the gap between the
  rules of a Root and its Behaviors is checked when the Root is completed.
- Read and report definitions and standing delivery constraints are accepted
  content with a home. Strategic artifacts now hold content that is not
  domain-object meaning, which ADR 0013 kept out.
- Invariants and decision rules share one subsection. The Consistency boundary
  column of the Aggregate Roots table states which facts and rules stay
  consistent together.
- Existing projects see a new note until they regroup. Their validation result
  does not change.
- Rule-to-test coverage, a lifecycle transition table, and a behavior eval
  suite are separate changes.
