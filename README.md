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
/plugin install designing-tests@skill-workshop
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

Standalone hookless DDD/backend skills for code agents. EventStorming retains the complete ten-step discussion method, stresses every candidate Bounded Context and Aggregate Root with probe questions before the integrated proposal, and produces a compact current strategic model: Bounded Contexts, Aggregate Roots, essential language, business rules, Policies, and semantic dependencies. A Policy is a stateless reaction to a named fact or time, recorded in the downstream context that decides it with its business outcome when the reaction cannot complete; a reaction that must remember progress is a Process Aggregate Root. An assumption sweep before the integrated proposal turns non-model requirements into Business Rules or into Read Needs and delivery constraints for Architecture Design and Codify, one question at a time. Each Business Rule is one independently challengeable EARS sentence, recorded under the Aggregate Root that decides it; `model.md` is the single home of every rule and of the standing Read Needs and Delivery Constraints, and DDD artifacts are written in English in ASD-STE100 style. Workshop Events and discussion history remain conversational rather than becoming permanent artifacts.

Tactical Design is a relentless one-question-at-a-time interview. It works one Aggregate Root at a time, derives essential business pressures from confirmed rules, probes behavior ownership through `<Subject> <domain verb> <Object>.` statements, applies the Capability Probe to external-authority needs, and compares credible object compositions by pressure coverage and accidental design burden. Ownership probes with fixed answer-to-action mappings make its attacks on weak boundaries repeatable; the Identity probe fixes what makes two objects the same and their uniqueness scope. The External authority probe selects a Supplied Fact by default when ownership and timing remain intact, or a Domain-owned Port when the Behavior owns invocation; each Port groups sparse Methods that name their invoking Behavior, business decision point, and Domain result. Every candidate Entity proposal explains what the object is and how it operates, then introduces its Behaviors in Domain language at that first proposal rather than renaming technical placeholders during artifact writing. Simple operation stays concise, while an essential operating characteristic may become part of Definition. It records each coherent Entity's definition, Facts, Lifecycle State, behavior citing its Business Rules by name, Domain-owned Ports where present, and actual Domain Events in `domain-objects.md` as the Root develops, then confirms the integrated Root and updates accepted changes across affected current DDD artifacts and project decisions. An accepted behavior names any Lifecycle State transition and becomes its subject's method by default; a selected Domain Event names its producing Behavior and the Policies that react to it; receiver-shaped free functions require a concrete ownership reason. A Model validator checks after each strategic or object write that every cited Business Rule, Policy, recording Behavior, and published contract resolves, and that each stated transition moves between declared Lifecycle States.

Architecture Design decides one Bounded Context's closed contract catalog in `architecture.md`: Query Repositories, Application Ports, inbound sources outside the Context Map, tasks, and technical mechanisms on seams, each with a reason from an accepted source and never from existing code. One default per concept, authority, or object keeps contracts from growing per caller, and existing contracts outside the catalog go to a consolidation list. Codify adds no contract or task outside the catalog, and Guard reports any that appear. A script renders `architecture.html` from the catalog and the other DDD artifacts as a view of the whole context for people, and the validator checks the catalog shape, mechanism seams, and that the view is current.

Codify treats the strategic model and domain-object slices as read-only semantic constraints, not a complete software design. It proves each Business Rule and Policy it realizes with a test that cites the rule by name, and a script reports that coverage for each Aggregate Root. It implements the requested behavior and fills the remaining software structure through project and active-language House Style, implementing business-shaped gaps under stated conservative assumptions and raising only genuine contradictions, loading guidance only for code actually touched. Domain/Application/Interface/Infrastructure/Runtime responsibilities remain explicit; Go names the physical Interface package `transport`. Accepted concepts keep their Ubiquitous Language names in one Domain carrier each, while supporting Value Objects and Entities remain implementation latitude and Codify reports the Domain concepts it introduces. Guard independently reviews whether the implementation preserves the accepted model and its names, whether Codify's stated assumptions hold, and whether changed non-Domain abstractions earn their cost by reducing overall complexity under House Style; it declares no findings only after every accepted responsibility of the affected objects is located or reported missing, and it does not modify code or DDD artifacts.

Declare Ownership is an explicitly invoked skill that adds one line to the repository's `AGENTS.md` or `CLAUDE.md`, so agents and skills outside DDD Expert treat `docs/ddd-expert/` as accepted design. Claude declares it with `disable-model-invocation: true` and Codex with `agents/openai.yaml` `allow_implicit_invocation: false`.

- **License:** MIT
- **Claude details:** [plugins/ddd-expert/README.md](plugins/ddd-expert/README.md)
- **Codex details:** [codex-plugins/ddd-expert/README.md](codex-plugins/ddd-expert/README.md)

### designing-tests

Hookless, evidence-first guidance for choosing tests, checks, dry-runs, smoke
validation, and residual-risk reporting from intent and observable risk. When a
test is justified, it drives construction through Oracle, Seam, Control, and
Proof, with architecture, integration, and hand-off references on demand.

- **License:** MIT
- **Claude details:** [plugins/designing-tests/README.md](plugins/designing-tests/README.md)
- **Codex details:** [codex-plugins/designing-tests/README.md](codex-plugins/designing-tests/README.md)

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
│   ├── designing-tests/          # Test design guidance
│   └── dogfood/                  # Exploratory web QA and evidence reports
├── codex-plugins/
│   ├── superpowers-memory/       # Codex track: project knowledge persistence
│   ├── superpowers-architect/    # Codex track: architectural design patterns
│   ├── ddd-expert/               # Codex track: standalone DDD/backend skills
│   ├── designing-tests/          # Codex track: test design guidance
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

`ddd-expert`, `designing-tests`, and `dogfood` are hookless and do not require this flag.

Install the Codex plugins you need:

```bash
codex plugin add superpowers-memory@skill-workshop-codex
codex plugin add superpowers-architect@skill-workshop-codex
codex plugin add ddd-expert@skill-workshop-codex
codex plugin add designing-tests@skill-workshop-codex
codex plugin add dogfood@skill-workshop-codex
```

Restart Codex after installing or upgrading plugins. Hook-bearing plugins load
lifecycle configuration from `.codex-plugin/plugin.json` and `hooks/hooks.json`;
users do not run setup skills. If you previously used setup-era fallback hooks,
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
