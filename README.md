# Skill Workshop

A dual-track [Claude Code](https://claude.ai/code) and Codex CLI plugin marketplace for productivity and development workflow extensions.

## Overview

Skill Workshop is a curated collection of plugins that enhance agentic software development workflows. Claude Code remains the primary supported track under `plugins/<name>/`; the experimental Codex CLI track lives under `codex-plugins/<name>/`. Each plugin is self-contained and ships only the skills, optional hooks, references, and documentation it needs.

## Claude Code Usage

### Add this marketplace to Claude Code

```bash
/plugin marketplace add jacexh/skill-workshop
```

### Install plugins

```bash
/plugin install superpowers-memory@skill-workshop
/plugin install superpowers-architect@skill-workshop
/plugin install ddd-expert@skill-workshop
/plugin install test-expert@skill-workshop
/plugin install dogfood@skill-workshop
```

### Enable auto-update

By default, third-party marketplaces do not auto-update. To automatically receive plugin updates:

**Option 1: Via UI**
```
/plugin → Marketplaces → skill-workshop → Enable auto-update
```

**Option 2: Manual update**
```bash
/plugin update --check
/plugin update superpowers-memory@skill-workshop
/plugin update --all
```

---

## Available Plugins

Current versions are declared in `.claude-plugin/marketplace.json` and each Codex plugin's `.codex-plugin/plugin.json`. The release pipeline bumps those manifests; this README intentionally avoids duplicating version numbers.

### superpowers-memory

Project Knowledge Base query, ingest, lint, and write-lock support for superpowers workflows.

- **License:** MIT
- **Claude details:** [plugins/superpowers-memory/README.md](plugins/superpowers-memory/README.md)
- **Codex details:** [codex-plugins/superpowers-memory/README.md](codex-plugins/superpowers-memory/README.md)

### superpowers-architect

Injects architectural design pattern standards as constraints into planning, execution, and code review workflows. Bundled patterns load automatically on install; customize via layered overrides (`SPA_DEFAULTS`, `SPA_GLOBAL`, project `docs/design-patterns/`). You can also invoke `$superpowers-architect:standards` explicitly when you want the same standards workflow on demand.

- **License:** MIT
- **Claude details:** [plugins/superpowers-architect/README.md](plugins/superpowers-architect/README.md)
- **Codex details:** [codex-plugins/superpowers-architect/README.md](codex-plugins/superpowers-architect/README.md)

### ddd-expert

Model a user's requirement rigorously with Domain-Driven Design, and make sure the code faithfully follows the business model. Short hookless skills run in order: `strategic-design`, `tactical-design`, `codify`, `guard`.

The plugin starts from a written requirement and gathers none itself. `strategic-design` decides the Bounded Contexts, their Ubiquitous Language, and the Context Map with the user, as a Big Picture EventStorming held in one conversation: it tells the business back to the user as a story of events, makes explicit the states, concepts, and values that the requirement leaves implicit and names each concept last, proposes each boundary as a candidate, keeps it only when the user's answer to a probe separates the two sides, and assigns every event to exactly one context, aiming for the smallest model that explains the requirement. `tactical-design` is the tactical design of one context: it finds each Aggregate Root from the decisions that the business makes, never from the nouns of the requirement, shapes it with probes that the user answers, and writes one Aggregate Root at a time with its commands (what can refuse each and what it changes), its states where the business treats it differently by stage, its invariants, its inner concepts, then the Domain Services, the Application seams (Query Repositories, Application Ports, Event Handlers) held by one rule each, and the trade-offs the user decides. `codify` turns that design into code with one command per command row and one test per command row, state move, and invariant, decides what the design leaves open by the principles of DDD, and takes a core concept that the model lacks to the user and into the design instead of inventing it. `guard` checks in a fresh read-only context that the code still follows the design; it is not a code review. The plugin covers DDD modeling and code that follows the model; engineering defaults belong to House Style. `consult` is the entry: it finds the step a request begins at, for a new requirement and for a later change. `strategic-design` and `tactical-design` hold their own proposal against an advisor subagent, which gives the best practice of the field independently of the user and of the skill, before they ask the user. A design checker script checks the design files against themselves. One conformance table states what code must satisfy to follow a design: `codify` writes to it and `guard` checks it, and `codify` also applies to later bug fixes and small features inside a designed context.

The skills settle from the requirement what it answers and ask the user only what the user must decide. They write under `docs/ddd-expert/`: `context-map.md`, `contexts/<context>/context.md`, `contexts/<context>/design.md`, and `contexts/<context>/<aggregate-root>.md`. Each file has one step that writes it, and all are in English. The plugin keeps no copy of the requirement or of its business rules.

`using-house-style` holds the libraries, layering, and conventions for Go, Python, and TypeScript backend code, and applies with or without a DDD design. `setup` adds one line to the repository's `AGENTS.md` or `CLAUDE.md` so every agent treats `docs/ddd-expert/` as accepted design. `wish` holds only a wish: extreme goals for the code and the model, whose result stays a correct DDD model, though not necessarily the current one. `guard`, `setup`, and `wish` run by explicit invocation only: Claude declares that with `disable-model-invocation: true` and Codex with `agents/openai.yaml` `allow_implicit_invocation: false`. The advisor and the auditor that `guard` hands its check to are plugin subagents on Claude; the Codex plugin manifest declares skills only, so its skills run the same files in a fresh Codex subagent.

- **License:** MIT
- **Claude details:** [plugins/ddd-expert/README.md](plugins/ddd-expert/README.md)
- **Codex details:** [codex-plugins/ddd-expert/README.md](codex-plugins/ddd-expert/README.md)

### test-expert

Hookless, evidence-first guidance for choosing tests, checks, formal
verification, dry-runs, smoke validation, and residual-risk reporting from
intent and observable risk. When a test is justified, it drives construction
through Oracle, Seam, Control, and Proof, where each case goes red on a named
break, with architecture, integration, formal-verification, and hand-off
references on demand. `pruning-tests` slims a grown suite: it proposes which
cases to keep, merge, move to a cheaper seam, strengthen, or delete, and after
approval shows each taken-over protection still goes red.
Formerly named `designing-tests`; the skill keeps that name. Existing
installations replace the plugin once, as each track's README describes.

- **License:** MIT
- **Claude details:** [plugins/test-expert/README.md](plugins/test-expert/README.md)
- **Codex details:** [codex-plugins/test-expert/README.md](codex-plugins/test-expert/README.md)

### dogfood

Explicitly invoked exploratory web QA using the external `agent-browser` CLI.
Produces reports with reproduction steps, screenshots, videos, coverage limits,
and separate unconfirmed observations. Adapted from ZCode and Vercel's
agent-browser; the CLI and browser runtime must be installed separately.

- **License:** Apache-2.0
- **Claude details:** [plugins/dogfood/README.md](plugins/dogfood/README.md)
- **Codex details:** [codex-plugins/dogfood/README.md](codex-plugins/dogfood/README.md)

---

## Repository Structure

```
.
├── .claude-plugin/
│   └── marketplace.json          # Claude Code marketplace catalog
├── .agents/
│   └── plugins/
│       └── marketplace.json      # Codex marketplace catalog
├── plugins/
│   ├── superpowers-memory/       # Claude track: project knowledge persistence
│   ├── superpowers-architect/    # Architectural design patterns
│   ├── ddd-expert/               # Standalone DDD/backend skills
│   ├── test-expert/              # Test design and pruning guidance
│   └── dogfood/                  # Exploratory web QA and evidence reports
├── codex-plugins/
│   ├── superpowers-memory/       # Codex track: project knowledge persistence
│   ├── superpowers-architect/    # Codex track: architectural design patterns
│   ├── ddd-expert/               # Codex track: standalone DDD/backend skills
│   ├── test-expert/              # Codex track: test design and pruning
│   └── dogfood/                  # Codex track: exploratory web QA
├── CONTEXT.md                    # Project glossary
├── docs/
│   └── agents/                   # Agent workflow configuration
│       ├── issue-tracker.md
│       ├── triage-labels.md
│       └── domain.md
├── scripts/
│   └── release/                  # Release automation and tests
└── .github/
    └── workflows/
        └── auto-release.yml      # PR-merge release workflow
```

## Contributing

### Adding or changing plugins

1. For Claude Code support, create or update `plugins/<plugin-name>/`, add `.claude-plugin/plugin.json`, and update `.claude-plugin/marketplace.json`.
2. For Codex support, create or update `codex-plugins/<plugin-name>/`, add `.codex-plugin/plugin.json`, add native hooks under `hooks/hooks.json` when needed, and update `.agents/plugins/marketplace.json`.
3. For cross-plugin or release/distribution changes, create or update GitHub issues/specs/tickets using `docs/agents/issue-tracker.md`; record ADRs under `docs/adr/` only for long-lived repo or release decisions.
4. Keep same-named Claude Code and Codex plugin tracks semantically aligned unless the difference is intentionally host-specific.

### README synchronization rule

When any plugin README under `plugins/<name>/README.md` or `codex-plugins/<name>/README.md` changes, review the root `README.md` in the same change. Update it when install flow, capabilities, marketplace schema, hook behavior, repository structure, release flow, or cross-track support changed. If no root README update is needed, state that explicitly in the PR or change summary.

### Plugin structure requirements

Each plugin must follow the [Claude Code plugin format](https://docs.anthropic.com/en/docs/claude-code/plugins):

```
plugins/<plugin-name>/
├── .claude-plugin/
│   └── plugin.json           # Required: plugin manifest
├── hooks/                    # Optional: Claude Code hooks
├── skills/                   # Optional: skill definitions
└── ...                       # Plugin-specific files
```

Codex plugins follow the native Codex plugin layout:

```
codex-plugins/<plugin-name>/
├── .codex-plugin/
│   └── plugin.json           # Required: Codex plugin manifest
├── hooks/
│   └── hooks.json            # Optional: native lifecycle hook config
├── skills/                   # Optional: skill definitions
└── ...                       # Plugin-specific files
```

## Codex Marketplace (Experimental)

This repository also publishes Codex-compatible variants of the plugins under `codex-plugins/`. The Codex marketplace catalog lives at `.agents/plugins/marketplace.json` (object-form `source` + `policy` + `category`, distinct from Claude's `.claude-plugin/marketplace.json` schema).

```bash
codex plugin marketplace add jacexh/skill-workshop
```

Plugins that declare lifecycle hooks require this feature in
`~/.codex/config.toml`:

```toml
[features]
hooks = true
```

`ddd-expert`, `test-expert`, and `dogfood` are hookless and do not require this flag.

Install the Codex plugins you need:

```bash
codex plugin add superpowers-memory@skill-workshop-codex
codex plugin add superpowers-architect@skill-workshop-codex
codex plugin add ddd-expert@skill-workshop-codex
codex plugin add test-expert@skill-workshop-codex
codex plugin add dogfood@skill-workshop-codex
```

Restart Codex after installing or upgrading plugins. Hook-bearing plugins load
lifecycle configuration from `.codex-plugin/plugin.json` and `hooks/hooks.json`;
users do not run a setup skill to install hooks. If you previously used setup-era fallback hooks,
remove stale entries from `~/.codex/hooks.json` using the relevant plugin README.

Upgrade the Codex marketplace with:

```bash
codex plugin marketplace upgrade jacexh/skill-workshop
```

Each plugin has its own README under `codex-plugins/<name>/README.md` with its
capabilities, upgrade flow, and any host-specific migration guidance.

The Claude Code variants under `plugins/` and the marketplace at
`.claude-plugin/marketplace.json` remain the primary supported track.

## Releases

This repo uses an automated release pipeline triggered when a pull request merges into `main`. The pipeline:

1. Runs the complete release test harness before changing versions or tags.
2. Computes the next version (`vX.Y.Z`) by reading the latest `v*` tag and bumping based on the **PR source branch prefix**:

   | Prefix (`/` or `-` separator) | Bump |
   |---|---|
   | `release/...` | minor |
   | `breaking/...`, `major/...` | major |
   | `fix/`, `hotfix/`, `bugfix/`, `feat/`, `feature/`, anything else | patch |

3. Detects which plugins changed under `plugins/<name>/` and `codex-plugins/<name>/`. Same-named Claude Code and Codex plugin tracks are synchronized: changing either track bumps both manifests when both tracks exist.
4. Bumps the matching `version` fields in `marketplace.json`, each affected `plugin.json`, and Codex hook snippets when present. The marketplace's `metadata.version` always advances.
5. Commits the bump as `github-actions[bot]`, tags the new commit `vX.Y.Z`, and publishes a GitHub Release with auto-generated notes.

> **Tag naming convention:** only `vX.Y.Z` semver tags should ever be created in this repo. Other tag patterns will confuse the auto-release pipeline's "latest tag" lookup.

The pipeline lives in `.github/workflows/auto-release.yml` and delegates its core logic to `scripts/release/*.sh` (each independently unit-tested via `scripts/release/test/run-tests.sh`).

## License

Plugins in this marketplace are individually licensed. See each plugin's `plugin.json` for license information.

---

*This marketplace is maintained by [xuhao](https://github.com/jacexh).*
