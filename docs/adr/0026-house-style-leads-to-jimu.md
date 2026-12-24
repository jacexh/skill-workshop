# ADR 0026: House Style Leads to jimu

- Status: Accepted
- Date: 2026-12-10, amended 2026-12-24. Supersedes the guide structure of ADR
  0023.

## Context

ddd-expert is the agent-facing product of go-jimu. Its House Style described a
go-jimu service in sixteen guides of about 12,900 words. The `jimu` CLI
(go-jimu/jimu) now holds the same knowledge in executable form: its skeleton
shows the layout, `jimu lint` checks the rules, and `jimu explain` teaches
them, all at the version a service pins in `go.mod`.

Two sources drifted. The guides are installed once for every service and
follow no service's version, and nothing tests them against jimu. They already
taught what `jimu lint` reports: an Application assembler that restores an
Aggregate from a DTO (#231), a `deleted_at` column on every table, numbered
migration files, a best-effort publication of Integration Messages.

## Decision

- The Go House Style is "write a go-jimu service". jimu is the one source for
  what changes with its version: layout, libraries, rules, and Go shapes.
- `using-house-style` holds three things: the entry to jimu, the table from the
  items of a design to `jimu add` and the `explain` topics, and what jimu cannot
  check and no jimu release changes, which is where a technical mechanism sits
  and the MySQL rules of `database.md`.
- The skill reads jimu's commands, capability names, and topic names only.
  Where the pinned jimu differs from the skill, jimu is right. jimu knows
  nothing of ddd-expert beyond its vocabulary.
- Go guidance found missing is added to jimu, never to the skill.
- `codify` counts a change in a go-jimu service as done when `make verify`
  passes, which gives the House Style layer the check it lacked.
- `guard` checks what only a reader of the design and the code can tell. In a
  go-jimu service it runs `make verify` first, since a finding of `jimu lint` is
  cheaper and surer than the same finding from a reviewer. A pass says that the
  rules found none of the forms they read, so the auditor still holds the code
  to every row of the conformance table. That table is its boundary: it does not
  compete with code review, so it starts on its own after `codify`, which ADR
  0020 had left to the user.
- `ddd-golang*.md`, `ddd-core.md`, and `ddd-collaboration.md` are removed, with
  the parts of `database.md` that jimu's schema rules check.

## Consequences

- A Go project that is no go-jimu service gets only the mechanism and database
  rules from the skill.
- Guidance on a resident Aggregate with checkpoints, a shared Published
  Language package under `internal/pkg`, and a hand-written HTTP endpoint is
  gone with the guides; jimu and its template hold none of it yet.
- The language-neutral layer of ADR 0023 no longer exists. Another language
  would need its own decision.
