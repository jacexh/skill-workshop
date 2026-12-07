# ADR 0024: Remove the superpowers-memory, superpowers-architect, and dogfood Plugins

- Status: Accepted
- Date: 2026-12-07

## Context

The marketplace shipped five plugins on both tracks. The owner no longer
maintains `superpowers-memory`, `superpowers-architect`, or `dogfood`, and keeps
`ddd-expert` and `test-expert`. Publishing unmaintained plugins invites users to
depend on guidance that will not be updated.

## Decision

- Delete the three plugins from `plugins/` and `codex-plugins/`, and remove
  their entries from `.claude-plugin/marketplace.json` and
  `.agents/plugins/marketplace.json`.
- Delete the release tests that only covered them:
  `test_codex_architect_runtime.sh`, `test_codex_hook_setup.sh`,
  `test_memory_skill_surface.sh`, and `test_memory_verify.sh`.
- The root README lists only the remaining plugins and tells existing users how
  to uninstall the removed ones, including stale setup-era Codex fallback hooks
  in `~/.codex/hooks.json`, which no remaining plugin cleans up.
- The release scripts already skip a plugin whose directory is gone, so they
  stay unchanged.
- ADR 0010, which added `dogfood`, is removed with it; read it in git history.

## Consequences

- Both marketplaces offer only `ddd-expert` and `test-expert`, both hookless.
- Existing installations of the removed plugins keep working from their local
  cache until users uninstall them; they receive no further updates.
