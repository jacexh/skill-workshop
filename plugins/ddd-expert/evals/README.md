# DDD Expert behavior cases

These cases run a skill in a fresh session and score what it did. They cover
the Claude track; the Codex track has no equivalent runner.

```sh
claude plugin eval plugins/ddd-expert --allow-tools Write Edit Bash --no-publish
```

A run that is granted Bash needs the sandbox tools `bubblewrap` and `socat`;
without them every run is refused before it starts and the scores mean
nothing. Results go to `evals/results/`, which git ignores.

Each run starts sessions on your account. Use `--case <glob>` for one case,
`--runs 1` for a first look, and `--max-cost-usd` for a hard limit.

Add a case when a skill behaves wrongly: write the case first, see it fail on
the current skill, then change the skill. A case that passes before the change
proves nothing about it. Write the prompt as a user would type it, and keep
the expected outcome in the graders.
