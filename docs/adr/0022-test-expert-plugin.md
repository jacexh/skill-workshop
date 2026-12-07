# ADR 0022: The test-expert Plugin

- Status: Accepted
- Date: 2026-12-06, consolidated 2026-12-07 from ADR 0002 and 0022.
- Issue: #219

## Context

The plugin began as `designing-tests`, which installed Claude and Codex hooks to
inject an evidence primer into other workflow skills. The hooks duplicated
policy from `SKILL.md`, coupled the plugin to external skill names, and added
platform-specific runtimes and migrations. A skill's own description is the
right discovery boundary for test-design work.

The name `designing-tests` described one action, while more verification
guidance was planned, such as formal verification and suite pruning.

## Decision

- The plugin is `test-expert` and is hookless on both tracks. Agents reach its
  skills through their descriptions or explicit invocation.
- The first skill keeps the name `designing-tests`
  (`test-expert:designing-tests`). New verification skills join this plugin.
- Flaky-test diagnosis is out of scope: it needs observations across repeated
  runs and belongs to a diagnosis workflow. Repeatability guidance covers design
  time only.
- `test_test_expert_plugin.sh` enforces the hookless package and cross-track
  parity.

## Consequences

- Installing the plugin injects no context into planning, TDD, review, or other
  workflows.
- Users of the old `designing-tests` plugin uninstall it and install
  `test-expert` once; the plugin READMEs give the commands.
- Automatic hook integration returns only through a new decision that defines
  its invocation contract and cross-platform behavior.
