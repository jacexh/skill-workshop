# test-expert

Hookless, on-demand guidance for choosing verification evidence and designing
regression-protective tests at the right production boundary.

## Included skills

- `designing-tests`: choose evidence from intent and observable risk, then
  derive cases from rules, data, histories, and failures; refine their Oracle /
  Seam / Control / Proof, show each case goes red on a named break, and select
  a suite with explicit coverage gaps. It includes case derivation,
  architecture, integration-quality, formal verification, and hand-off
  references.
- `pruning-tests`: rank a grown suite by cost, map each case to the protection
  it holds, and propose keeping, merging, moving down a seam, strengthening, or
  deleting it. After approval, it applies the actions and shows each taken-over
  protection still goes red on its break.

Their descriptions handle discovery; the plugin does not intercept other
workflow skills. Invoke them explicitly as `test-expert:designing-tests` and
`test-expert:pruning-tests`.

## Migrating from designing-tests

This plugin was named `designing-tests` before. The skill keeps its name; only
the plugin name changed. Replace an existing installation once:

```bash
/plugin uninstall designing-tests@skill-workshop
/plugin install test-expert@skill-workshop
```
