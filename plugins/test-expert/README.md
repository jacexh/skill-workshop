# test-expert

Hookless, on-demand guidance for choosing verification evidence and designing
regression-protective tests at the right production boundary.

## Included skill

- `designing-tests`: choose evidence from intent and observable risk, then
  derive cases from rules, data, histories, and failures; refine their Oracle /
  Seam / Control / Proof, show each case goes red on a named break, and select
  a suite with explicit coverage gaps.

The skill includes case derivation, architecture, integration-quality, formal
verification, and hand-off references. Design, implementation, and review have separate completion
conditions.
Its description handles discovery; the plugin does not intercept other workflow
skills. Invoke it explicitly as `test-expert:designing-tests`.

## Migrating from designing-tests

This plugin was named `designing-tests` before. The skill keeps its name; only
the plugin name changed. Replace an existing installation once:

```bash
/plugin uninstall designing-tests@skill-workshop
/plugin install test-expert@skill-workshop
```
