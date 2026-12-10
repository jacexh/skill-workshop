# ADR 0023: The House Style

- Status: Accepted
- Date: 2026-12-07, consolidated from ADR 0001 and 0023. Its guide structure is superseded by ADR 0026.

## Context

House Style is the owner's choice of libraries, layering, and conventions for
backend code. It once lived under ddd-expert `references/` with guides for Go,
Python, and TypeScript, and applied only through Codify. The owner writes
backend code in Go only; the Python and TypeScript guides went unused, yet every
shared-rule change had to keep them aligned.

## Decision

- House Style is the `using-house-style` skill of ddd-expert, mirrored on both
  tracks, and applies with or without a DDD design.
- It covers Go. `ddd-golang.md` routes to layer, flow, and platform guides.
- `ddd-core.md`, `ddd-collaboration.md`, and `database.md` stay
  language-neutral, so a language can return as a new router without rewriting
  them.
- The project's own decisions come first. A House Rule applies only to its
  stated concern, and is mandatory once it applies. A design-changing mechanism
  needs an accepted decision.
- Code and SQL examples sit with the guide that owns the rule.

## Consequences

- `using-house-style` does not trigger for Python or TypeScript code.
- Adding a language is a new decision with its own router and guides.
