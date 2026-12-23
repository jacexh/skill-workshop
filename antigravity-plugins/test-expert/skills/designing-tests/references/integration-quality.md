# Integration Quality

Use this when the Evidence step selects an integration, API, contract, seam, or
E2E test. Apply the main workflow's Seam, Control, and Proof criteria; the rules
below define the additional fidelity required at integration boundaries.

## Boundary Scope

A boundary proves only what runs inside it. An API test proves the internal
workflow only when real collaborators run behind it; a contract test proves
agreement, not business branches; an E2E test proves a journey, not detailed
rules.

## Integration Fidelity

An integration claim needs these conditions unless a stated exception narrows
the claim. Specify them for planned cases; verify them when executing:

1. Run the production components that carry the stated risk together.
2. Use production-like dependency injection, middleware, serialization,
   configuration, protocol clients, and storage wiring where they affect it.
3. For database behavior, apply the production migrations, schema, constraints,
   and database engine needed to reproduce the failure mode.
4. For transaction behavior, assert durable state from a fresh observer after
   the real commit or rollback boundary.
5. Assert behavior, contract-visible state, durable state, messages, diagnostics,
   or key side effects rather than setup interactions.
6. Make failure output identify the scenario and broken segment.

When an emulator, fake adapter, or recorded stub supports a compatibility claim,
run the same contract suite against the real adapter or narrow the claim to what
the substitute actually proves.

**Complete when:** the environment can fail for the claimed production reason,
the risk carrier remains real, and the observable assertion survives the true
commit, transport, or serialization boundary.

## When This Boundary Is Needed

Choose integration or contract evidence when the failure lives in wiring that a
lighter check replaces: transactions and constraints, migrations, serialization,
auth and tenancy filters, messaging and retries, caching, configuration, or
startup and shutdown. Include only the collaborators the selected claim needs.

## Execution Environment

- Use the repository's integration runner and dependency setup. Pin or control
  dependencies where variability affects the claim. Creating CI infrastructure
  is separate work unless requested.
- Keep data, accounts, ports, processes, and persistent state isolated from
  developer machines and other tests.
- Report an unavailable dependency or conditionally skipped path as unexecuted
  evidence with residual risk.

**Complete when:** the selected boundary is reproducible or its setup remains a
named design dependency, and unavailable execution is visible in the hand-off.
