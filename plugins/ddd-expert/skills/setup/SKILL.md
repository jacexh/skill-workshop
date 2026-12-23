---
name: setup
description: Set a repository up for DDD Expert by adding its artifact-ownership line to the agent instruction file.
disable-model-invocation: true
---

Add one line to the repository's agent instruction file. Other skills never read DDD Expert's own rules, but every agent reads the instruction file on every turn, so this line is how they all learn that `docs/ddd-expert/` is accepted design and not ordinary documentation.

## The line

```markdown
- `docs/ddd-expert/` holds the accepted DDD design. Begin a change to the business they describe with DDD Expert `consult`. Change the files only through its design steps after user confirmation; all other work reads them as authority.
```

## Steps

1. Read `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` at the repository root, if they exist.
2. Choose the target files. Each host reads its own file, so the line must reach every file a host in use reads:
   - `AGENTS.md` exists (alone, with `GEMINI.md`, or with a `CLAUDE.md` that imports `@AGENTS.md`): `AGENTS.md` (Codex and Antigravity both read it).
   - `CLAUDE.md` exists without importing `@AGENTS.md`: include `CLAUDE.md` alongside `AGENTS.md` (or `GEMINI.md` if `AGENTS.md` does not exist).
   - Only `GEMINI.md` exists: `GEMINI.md`.
   - None exist: create the file your host reads, `CLAUDE.md` for Claude Code or `AGENTS.md` for Codex and Antigravity.
3. For each target, keep an existing mention of `docs/ddd-expert/` as it is and report it, so a rerun changes nothing. Otherwise append the line under a `## DDD Expert` heading at the end of the file.
4. Show the resulting change and report each file written or kept.

The declaration is complete when every target file mentions `docs/ddd-expert/` exactly once.
