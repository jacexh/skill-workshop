# ADR 0022: Rename the designing-tests Plugin to test-expert

- Status: Accepted
- Date: 2026-12-06
- Issue: #219

## Context

The plugin and its only skill were both named `designing-tests`. That name
describes one action. Further verification guidance is planned for this plugin,
such as formal verification for promises that tests rarely reach. A name that
covers the domain fits a plugin with several skills, and `ddd-expert` already
uses that pattern.

## Decision

- Rename the plugin to `test-expert` on both tracks: `plugins/test-expert/`,
  `codex-plugins/test-expert/`, both manifests, and both marketplace catalogs.
- Keep the skill name `designing-tests`. Invocation becomes
  `test-expert:designing-tests` in Claude and `$test-expert:designing-tests`
  in Codex.
- Keep `designing-tests` in the `MANAGED_PLUGINS` lists of the Codex hook
  installers, because those entries clean up hooks left by old installations.
- Rename the plugin test to `test_test_expert_plugin.sh`. It also checks that
  neither marketplace lists `designing-tests`.
- ADR 0002 stays as the record of the hookless decision under the old name.

## Consequences

- A marketplace update removes `designing-tests` and offers `test-expert`.
  Existing users uninstall the old plugin and install the new one once; the
  plugin READMEs give the commands.
- Prompts or docs that call `designing-tests:designing-tests` must switch to
  `test-expert:designing-tests`.
- New verification skills can join this plugin without another rename.
