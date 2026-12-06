# test-expert (Codex)

Hookless, on-demand guidance for choosing verification evidence and designing
regression-protective tests at the right production boundary.

## Installation

```bash
codex plugin marketplace add jacexh/skill-workshop
codex plugin add test-expert@skill-workshop-codex
```

Restart Codex so the installed skill is discovered.

## Migrating from designing-tests

This plugin was named `designing-tests` before. The skill keeps its name; only
the plugin name changed. Replace an existing installation once, then restart
Codex:

```bash
codex plugin remove designing-tests@skill-workshop-codex
codex plugin add test-expert@skill-workshop-codex
```

## Upgrade

```bash
codex plugin marketplace upgrade jacexh/skill-workshop
```

Restart Codex after the marketplace upgrade.

## Capabilities

- **`designing-tests` skill** — Intent / Risk / Evidence selection followed by
  case derivation, Oracle / Seam / Control / Proof with a named break that turns
  each case red, and suite selection
- **Case design reference** — derives input partitions, rule combinations, state
  histories, and failure/recovery cases from the requested behavior
- **Architecture reference** — turns design goals and sequence phases into
  traceable evidence or residual risk
- **Integration reference** — protects database, transport, contract, and
  production-wiring fidelity
- **Formal verification reference** — chooses model checking, code verifiers,
  or property-based generation for promises tests rarely reach, with stated
  bounds and replayed counterexamples
- **Hand-off reference** — reports each claim as pass, fail, inconclusive,
  blocked, planned, or assessed, with residual risk
- **`pruning-tests` skill** — ranks a grown suite by cost, maps each case to the
  protection it holds, proposes keep / merge / move down / strengthen / delete,
  and after approval shows each taken-over protection still goes red

The plugin installs no lifecycle hooks and does not inject guidance into other
workflows. Invoke `$test-expert:designing-tests` or `$test-expert:pruning-tests`
explicitly, or let their skill descriptions match the work.

If an older installation left a fallback command in `~/.codex/hooks.json` that
points to a deleted designing-tests runtime, remove that entry manually once.
