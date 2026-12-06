# Verification Hand-off

Use for executed work or a request to summarize verification. Scale the record
to the task; one risk needs a short result. Group commands that support the same
claim instead of repeating a template per case.

## Evidence Record

Give each in-scope claim one outcome and its evidence:

- `pass`: the command or procedure ran and supports the claim
- `fail`: it ran and contradicts the claim; name the finding
- `inconclusive`: it ran, but the observation cannot decide the claim
- `blocked`: it could not run; name the blocker
- `planned`: a design proposes it; nothing has run
- `assessed`: a static review judged its adequacy without running it

For each, record the command or procedure, the observed result, and the claim
it supports. A pass covers what ran: name the seam, bound, or environment, and
whether its break was seen to turn it red. List residual risk within the
requested scope.

Distinguish your own executions from user-supplied or earlier results. Identify
the tested revision or state when available, and disclose uncertain
provenance. Reuse a design's claim-to-case mapping when present, adding actual
outcomes to it instead of producing another inventory.

**Complete when** the reader can tell what was observed, assessed, or planned,
which claims each result supports, and which material gaps remain. Omit
sections with nothing to report.
