# ADR 0027: Add Antigravity Plugin Track and Release Archive Distribution

- Status: Accepted
- Date: 2026-12-23

## Context

Skill Workshop maintained two plugin tracks: Claude Code (`plugins/<name>/`)
and Codex CLI (`codex-plugins/<name>/`). Users also run Google Antigravity
(`agy` CLI and Antigravity App), which has its own native plugin manifest
(`.antigravity-plugin/plugin.json`), subagent tool-permission model (`tools:`
allowlist with Antigravity tool names rather than Claude's `disallowedTools`),
and marketplace catalog schema (`source: { source: "url", url, sha256 }` for
remote release archives).

Co-locating `.antigravity-plugin/plugin.json` inside `plugins/<name>/` would
avoid a third mirror tree, but `ddd-expert`'s `agents/advisor.md` and
`agents/auditor.md` cannot enforce hard tool isolation on both Claude Code and
Antigravity from a single frontmatter block.

## Decision

- Add a dedicated third track under `antigravity-plugins/<name>/` with native
  `.antigravity-plugin/plugin.json` manifests (pointing to
  `https://antigravity.google/schemas/v1/plugin.json`) and plugin-specific
  `README.md` files.
- Keep `skills/`, `references/`, and `scripts/` mirrored across all three
  tracks (`plugins/`, `codex-plugins/`, `antigravity-plugins/`). Antigravity
  natively supports `disable-model-invocation: true`, so `ddd-expert`'s `setup`
  and `wish` skills match the Claude track verbatim.
- Update `ddd-expert`'s `setup` skill across all tracks to recognize
  `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` (defaulting to `AGENTS.md` for
  Codex and Antigravity).
- Author Antigravity-native subagent frontmatter in
  `antigravity-plugins/ddd-expert/agents/advisor.md` (`excludeDefaultComponents: true`,
  `tools: [send_message]`) and `auditor.md` (`commandExecutionPolicy: sandbox`,
  read/search/sandboxed-command allowlist, no edit/write/subagent tools) while
  keeping their prompt bodies identical to the Claude track.
- Support two Antigravity distribution paths:
  1. Direct installation from GitHub subdirectory URLs
     (`agy plugin install https://github.com/jacexh/skill-workshop/tree/main/antigravity-plugins/<name>`).
  2. Deterministic `.zip` release archives attached to GitHub Releases and
     indexed with `url` and `sha256` in `.antigravity-plugin/marketplace.json`,
     built by `scripts/release/package-antigravity.sh` during
     `.github/workflows/auto-release.yml`.
- Extend `scripts/release/detect-changed-plugins.sh` and
  `scripts/release/bump-versions.sh` to synchronize same-name counterparts
  across all three tracks, and validate every Antigravity plugin with
  `scripts/release/test/test_antigravity_manifest_schema.sh` (including
  `agy plugin validate --strict` when `agy` is installed).

## Consequences

- Every plugin change updates all three tracks (`plugins/`, `codex-plugins/`,
  `antigravity-plugins/`), enforced by `scripts/release/test/`.
- `.antigravity-plugin/marketplace.json` begins with an empty `plugins` array
  before the first tagged release that runs `package-antigravity.sh`; that
  release automatically backfills all existing Antigravity plugins with real
  release archive URLs and SHA-256 digests.
- Direct GitHub subdirectory installs work immediately without waiting for a
  release archive, while tagged releases also provide checksum-verified `.zip`
  artifacts.
