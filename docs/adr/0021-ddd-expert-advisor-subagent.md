# ADR 0021: ddd-expert Holds Its Proposal Against An Advisor Subagent

- Status: Accepted
- Date: 2026-12-04

## Context

A user who does not know an answer is the normal case. In the remit trial a
run either waited on "not decided yet", or filled the gap with its own guess,
and a model can join wrong or missing premises into a design that reads as
sound. A user who cannot recall an answer can often recognize one among the
practices of the field, and a view formed apart from both the user and the
modelling agent can catch what the agent made up.

A prompt in `references/` that the skill pasted into a subagent did not hold:
the running agent wrote each matter itself, so the advice followed its
framing, and a trigger in the workflow contract fired late.

## Decision

- `ddd-expert` ships one subagent, `agents/advisor.md`, the first plugin
  subagent of the repository. It reads no code and sees only what it is sent.
- `strategic-design` and `tactical-design` draft their own proposal, then
  name the advisor in a step of their Process and consult it before they ask
  the user: first with the requirement alone, then in a fresh call with its
  view and the proposal, so that its view is formed before it sees the
  proposal.
- Each departure of the proposal from the advisor's view is a question for the
  user. Advice enters the model only through the user's choice or delegation.
- `guard` hands its check to a second subagent,
  `agents/auditor.md`, so that the code is always reviewed in a
  context that did not write it, and read-only by its tools on Claude. It
  receives the scope, the diff base, the file paths, and the decisions that
  `codify` reported, and no conclusions.

## Consequences

- Claude loads the subagents as `ddd-expert:advisor` and
  `ddd-expert:auditor`. Codex has subagents, but its plugin
  manifest declares skills only, so the Codex track keeps the same files and
  its skills run them in a fresh Codex subagent, without the tool limits of
  the Claude definition. This is a deliberate difference between the tracks;
  the skills and the workflow contract stay identical.
- Each strategic design costs two advisor calls, and each tactical design two
  per context.
- One consultation per step does not cover what the user's answers change
  later in the interview.
