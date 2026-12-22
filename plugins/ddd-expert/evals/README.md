# DDD Expert interview trials

In a trial, one agent runs a skill on a written requirement in a scratch
workspace, a stand-in answers its questions, and the run is graded against a
list of checkpoints. A trial is run by hand and is not part of the release
tests.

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
