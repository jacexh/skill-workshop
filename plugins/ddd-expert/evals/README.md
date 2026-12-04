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

## Interview trials

`claude plugin eval` runs one session without a user, so it cannot grade an
interview. A trial does: one agent runs a skill on a written requirement in a
scratch workspace, a stand-in answers its questions, and the run is graded
against a list of checkpoints. A trial is run by hand and is not part of the
release tests.

Each trial is a directory under `evals/trials/`:

- `requirement.md`: the requirement that the skill models. It is written with
  ambiguities, a contradiction, and missing facts in it.
- `user.md`: the facts the stand-in user holds, and how it answers. The
  stand-in may be a person or a second agent; it never leads the run.
- `checkpoints.md`: what the requirement hides, the checkpoints for each
  skill, and the outcome of earlier runs.
- `baseline/`: the files that an earlier version wrote on the same case, with
  its outcome and scores, for comparison.

To run one, copy `requirement.md` to `docs/requirement.md` of an empty
workspace, give the running agent only the skill and the workspace, relay its
questions to the stand-in, and grade what it showed and wrote against
`checkpoints.md`. Add a line to its Runs table. Add a checkpoint when a run
shows a failure that no checkpoint names.
