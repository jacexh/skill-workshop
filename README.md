# Skill Workshop

A multi-track [Claude Code](https://claude.ai/code), Codex CLI, and [Google Antigravity](https://antigravity.google) plugin marketplace for productivity and development workflow extensions.

## Overview

Skill Workshop is a curated collection of plugins that enhance agentic software development workflows. Claude Code remains the primary supported track under `plugins/<name>/`; the Codex CLI track lives under `codex-plugins/<name>/`; and the Google Antigravity track lives under `antigravity-plugins/<name>/`. Each plugin is self-contained and ships only the skills, optional hooks, subagents, references, and documentation it needs.

## Claude Code Usage

### Add this marketplace to Claude Code

```bash
/plugin marketplace add jacexh/skill-workshop
```

### Install plugins

```bash
/plugin install ddd-expert@skill-workshop
/plugin install test-expert@skill-workshop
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
/plugin update ddd-expert@skill-workshop
/plugin update --all
```

---

## Available Plugins

Current versions are declared in `.claude-plugin/marketplace.json`, each Codex plugin's `.codex-plugin/plugin.json`, and each Antigravity plugin's `.antigravity-plugin/plugin.json` (plus `.antigravity-plugin/marketplace.json` for tagged release archives). The release pipeline bumps those manifests; this README intentionally avoids duplicating version numbers.

### ddd-expert

Model a user's requirement rigorously with Domain-Driven Design, and make sure the code faithfully follows the business model. Short hookless skills run in order: `strategic-design`, `tactical-design`, `codify`, `guard`.

The plugin starts from a written requirement and gathers none itself. `strategic-design` turns a written requirement into the trunk of the business, by EventStorming at the Big Picture level: its scenarios from end to end, the smallest set of Bounded Contexts that explains them, and what each context hands to the others. It makes explicit the concepts, the values that the rules read, and the words that name more than one thing. It starts from one context and keeps a boundary only where a probe separates the two sides (Purpose, Authority, Consistency). A scenario that crosses a boundary is walked as a relay of legs, with every answer that a leg may end with, a refusal included, and what the waiting side does with it. Each context states what it relies on: whom it asks, which events it waits for, and what holds until then. Where a solution that the requirement states serves a scenario badly, it proposes a better one and records the departure with its reason. How a context does its own part is outside it. `tactical-design` designs one context, by EventStorming at the Process Modelling and then the Software Design level, and reads only that context and the scenarios it has a part in. It unfolds the part of the context into who acts, what they do, the state that the business reaches, and who needs to know it, happy paths before exceptions, which either become branches or show that the happy path itself has to change. The process is a means to the design and gets no file of its own. Then it says what each concept is before deciding where it lives, and where it lives before deciding how it stays consistent. Probes find the carrier of each act (Carrier, Identity, Place, Same kind, Strength, Load): an Aggregate keeps rules, and a Domain Service carries a decision that belongs to no one Aggregate, and changes none. One transaction changes one Aggregate, and Aggregates work together by their Domain Events, a refusal as well as a success. The skill writes one Aggregate Root at a time: its commands (who issues each, what can refuse it, what it changes, and the Domain Event it leaves), a state table where the business treats it differently by stage, its invariants, and its inner concepts. Then it designs the Domain Services and the Application seams, walks every part of the process to each of its ends, and records what the model serves badly as trade-offs. `codify` turns that design into code with one command per command row and one test per command row, state move, and invariant, decides what the design leaves open by the principles of DDD, and takes a core concept that the model lacks to the user and into the design instead of inventing it. `guard` checks in a fresh read-only context that the code still follows the design; it is not a code review. The plugin covers DDD modeling and code that follows the model; engineering defaults belong to House Style. `consult` is the entry: it finds the step a request begins at, for a new requirement and for a later change. The design steps hold their own proposal against an advisor subagent, which gives the best practice of the field independently of the user and of the skill, and fits it to the scale and the stage of the business. A design checker script checks the design files against themselves. One conformance table states what code must satisfy to follow a design: `codify` writes to it and `guard` checks it, and `codify` also applies to later bug fixes and small features inside a designed context.

The skills settle from the requirement what it answers and ask the user only what the user must decide. They write under `docs/ddd-expert/`: `context-map.md`, `scenarios/<scenario>.md` for each scenario that crosses contexts, and per context `context.md`, `design.md`, and `<aggregate-root>.md`. Each file has one step that writes it, and all are in English. The plugin keeps no copy of the requirement or of its business rules.

`using-house-style` writes Go backend code as a go-jimu service: it leads to the `jimu` CLI, which holds the layout, libraries, and rules at the version the service pins, maps a design onto it, and adds the MySQL and PostgreSQL rules that jimu cannot check. It applies with or without a DDD design. `setup` adds one line to the repository's `AGENTS.md`, `CLAUDE.md`, or `GEMINI.md` so every agent treats `docs/ddd-expert/` as accepted design. `wish` holds only a wish: extreme goals for the code and the model, whose result stays a correct DDD model, though not necessarily the current one. `setup` and `wish` run by explicit invocation only: Claude and Antigravity declare that with `disable-model-invocation: true`, and Codex with `agents/openai.yaml` `allow_implicit_invocation: false`. The advisor and the auditor that `guard` hands its check to are native plugin subagents on Claude (`disallowedTools`) and Antigravity (`tools` allowlist); the Codex plugin manifest declares skills only, so its skills run the same files in a fresh Codex subagent.

- **License:** MIT
- **Claude details:** [plugins/ddd-expert/README.md](plugins/ddd-expert/README.md)
- **Codex details:** [codex-plugins/ddd-expert/README.md](codex-plugins/ddd-expert/README.md)
- **Antigravity details:** [antigravity-plugins/ddd-expert/README.md](antigravity-plugins/ddd-expert/README.md)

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
- **Antigravity details:** [antigravity-plugins/test-expert/README.md](antigravity-plugins/test-expert/README.md)

---

## Repository Structure

```
.
├── .claude-plugin/
│   └── marketplace.json          # Claude Code marketplace catalog
├── .agents/
│   └── plugins/
│       └── marketplace.json      # Codex marketplace catalog
├── .antigravity-plugin/
│   └── marketplace.json          # Antigravity release-archive catalog (url + sha256)
├── plugins/
│   ├── ddd-expert/               # Claude track: standalone DDD/backend skills
│   └── test-expert/              # Test design and pruning guidance
├── codex-plugins/
│   ├── ddd-expert/               # Codex track: standalone DDD/backend skills
│   └── test-expert/              # Codex track: test design and pruning
├── antigravity-plugins/
│   ├── ddd-expert/               # Antigravity track: native manifest + subagent tool allowlists
│   └── test-expert/              # Antigravity track: test design and pruning
├── GLOSSARY.md                   # Project glossary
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
3. For Antigravity support, create or update `antigravity-plugins/<plugin-name>/`, add `.antigravity-plugin/plugin.json`, place any native lifecycle hooks at root `hooks.json`, and validate with `agy plugin validate --strict antigravity-plugins/<plugin-name>`. `.antigravity-plugin/marketplace.json` is updated automatically by `scripts/release/package-antigravity.sh` on release.
4. For cross-plugin or release/distribution changes, create or update GitHub issues/specs/tickets using `docs/agents/issue-tracker.md`; record ADRs under `docs/adr/` only for long-lived repo or release decisions.
5. Keep same-named Claude Code, Codex, and Antigravity plugin tracks semantically aligned unless the difference is intentionally host-specific.

### README synchronization rule

When any plugin README under `plugins/<name>/README.md`, `codex-plugins/<name>/README.md`, or `antigravity-plugins/<name>/README.md` changes, review the root `README.md` in the same change. Update it when install flow, capabilities, marketplace schema, hook behavior, repository structure, release flow, or cross-track support changed. If no root README update is needed, state that explicitly in the PR or change summary.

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

Antigravity plugins follow the native Antigravity plugin layout:

```
antigravity-plugins/<plugin-name>/
├── .antigravity-plugin/
│   └── plugin.json           # Required: Antigravity plugin manifest
├── agents/                   # Optional: native subagents with tools allowlists
├── hooks.json                # Optional: lifecycle hooks at plugin root
├── skills/                   # Optional: skill definitions
└── ...                       # Plugin-specific files
```

## Codex Marketplace (Experimental)

This repository also publishes Codex-compatible variants of the plugins under `codex-plugins/`. The Codex marketplace catalog lives at `.agents/plugins/marketplace.json` (object-form `source` + `policy` + `category`, distinct from Claude's `.claude-plugin/marketplace.json` schema).

```bash
codex plugin marketplace add jacexh/skill-workshop
```

`ddd-expert` and `test-expert` are hookless and need no Codex feature flag.

Install the Codex plugins you need:

```bash
codex plugin add ddd-expert@skill-workshop-codex
codex plugin add test-expert@skill-workshop-codex
```

Restart Codex after installing or upgrading plugins.

Upgrade the Codex marketplace with:

```bash
codex plugin marketplace upgrade jacexh/skill-workshop
```

Each plugin has its own README under `codex-plugins/<name>/README.md` with its
capabilities, upgrade flow, and any host-specific migration guidance.

The Claude Code variants under `plugins/` and the marketplace at
`.claude-plugin/marketplace.json` remain the primary supported track.

## Antigravity Plugins & Marketplace

This repository also publishes native [Google Antigravity](https://antigravity.google) variants under `antigravity-plugins/`.

### Direct install from GitHub

Install any plugin directly from its repository subdirectory with the `agy` CLI:

```bash
agy plugin install https://github.com/jacexh/skill-workshop/tree/main/antigravity-plugins/ddd-expert
agy plugin install https://github.com/jacexh/skill-workshop/tree/main/antigravity-plugins/test-expert
```

To pin a specific release tag (for example `v1.24.0`), replace `main` with the tag:

```bash
agy plugin install https://github.com/jacexh/skill-workshop/tree/vX.Y.Z/antigravity-plugins/ddd-expert
agy plugin install https://github.com/jacexh/skill-workshop/tree/vX.Y.Z/antigravity-plugins/test-expert
```

Or install from a local clone:

```bash
agy plugin install ./antigravity-plugins/ddd-expert
agy plugin install ./antigravity-plugins/test-expert
```

### Release archives & marketplace catalog

Each tagged release builds deterministic `<name>-vX.Y.Z.zip` archives for changed Antigravity plugins, attaches them to the GitHub Release, and records their `url` and `sha256` checksums in `.antigravity-plugin/marketplace.json` for catalog validation and distribution (`agy plugin install` treats GitHub URLs as git clones, so use `/tree/<branch-or-tag>/...` above rather than `/releases/download/.../*.zip`, or unzip a downloaded archive and install the extracted directory locally).

Validate the published catalog or local plugins with:

```bash
agy plugin validate --strict https://raw.githubusercontent.com/jacexh/skill-workshop/main/.antigravity-plugin/marketplace.json
agy plugin validate --strict antigravity-plugins/ddd-expert
agy plugin validate --strict antigravity-plugins/test-expert
```

Each plugin has its own README under `antigravity-plugins/<name>/README.md`.

## Removed Plugins

`superpowers-memory`, `superpowers-architect`, and `dogfood` are no longer
maintained and have left both marketplaces (ADR 0024). Uninstall them with
`/plugin uninstall <name>@skill-workshop` or
`codex plugin remove <name>@skill-workshop-codex`. If you used the setup-era
Codex fallback hooks of a `superpowers-*` plugin, delete the entries in
`~/.codex/hooks.json` that point at its plugin cache path, or run
`node <installed-plugin-dir>/scripts/install-codex-hooks.js remove` before
uninstalling it.

## Releases

This repo uses an automated release pipeline triggered when a pull request merges into `main`. The pipeline:

1. Runs the complete release test harness before changing versions or tags.
2. Computes the next version (`vX.Y.Z`) by reading the latest `v*` tag and bumping based on the **PR source branch prefix**:

   | Prefix (`/` or `-` separator) | Bump |
   |---|---|
   | `release/...` | minor |
   | `breaking/...`, `major/...` | major |
   | `fix/`, `hotfix/`, `bugfix/`, `feat/`, `feature/`, anything else | patch |

3. Detects which plugins changed under `plugins/<name>/`, `codex-plugins/<name>/`, and `antigravity-plugins/<name>/`. Same-named Claude Code, Codex, and Antigravity plugin tracks are synchronized: changing any track bumps all existing same-named manifests.
4. Bumps the matching `version` fields in `.claude-plugin/marketplace.json`, `.antigravity-plugin/marketplace.json`, each affected `plugin.json`, and Codex hook snippets when present. The marketplace versions always advance.
5. Runs `scripts/release/package-antigravity.sh` to build deterministic `<name>-vX.Y.Z.zip` archives for changed (or not-yet-published) Antigravity plugins and updates `.antigravity-plugin/marketplace.json` with their GitHub Release download URLs and SHA-256 digests.
6. Commits the bump as `github-actions[bot]`, tags the new commit `vX.Y.Z`, and publishes a GitHub Release with auto-generated notes and the packaged Antigravity `.zip` archives attached.

> **Tag naming convention:** only `vX.Y.Z` semver tags should ever be created in this repo. Other tag patterns will confuse the auto-release pipeline's "latest tag" lookup.

The pipeline lives in `.github/workflows/auto-release.yml` and delegates its core logic to `scripts/release/*.sh` (each independently unit-tested via `scripts/release/test/run-tests.sh`).

## License

Plugins in this marketplace are individually licensed. See each plugin's `plugin.json` for license information.

---

*This marketplace is maintained by [xuhao](https://github.com/jacexh).*
