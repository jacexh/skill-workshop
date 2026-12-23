# test-expert (Antigravity)

Hookless, on-demand guidance for choosing verification evidence and designing
regression-protective tests at the right production boundary.

## Install

### Direct install from GitHub

```bash
agy plugin install https://github.com/jacexh/skill-workshop/tree/main/antigravity-plugins/test-expert
```

To pin a specific release tag:

```bash
agy plugin install https://github.com/jacexh/skill-workshop/tree/vX.Y.Z/antigravity-plugins/test-expert
```

### Release archive & local install

Each tagged release also attaches a checksum-verified `test-expert-vX.Y.Z.zip` archive to the GitHub Release and records its `url` and `sha256` in `.antigravity-plugin/marketplace.json`. To install from a local clone or an extracted archive directory:

```bash
agy plugin install ./antigravity-plugins/test-expert
```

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

Their descriptions handle discovery; the plugin installs no lifecycle hooks and
does not intercept other workflow skills. Invoke them explicitly as
`/test-expert:designing-tests` and `/test-expert:pruning-tests`.
