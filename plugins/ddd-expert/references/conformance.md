# Conformance

What code must satisfy to follow a design. `tactical-design` derives the seams by the Seams row, `codify` writes code that satisfies every row, and `guard` checks every row.

A row states what the code does; how a language makes it hold is the [House Style](../skills/using-house-style/SKILL.md)'s. Code keeps or breaks a row by what it does, not by what it would let other code do.

| In the design | In the code |
|---|---|
| Aggregates | Each Aggregate Root is exactly one Domain type, with one Repository, defined in the Domain, that loads and saves the whole Aggregate. A contract that only writes other records in the same transaction, such as a projection, may carry the name Repository without being a second one. The Domain holds no business concept that the design does not. |
| Commands | Each row is one command on the Aggregate Root with the same condition, change, and Domain Event, open to those who issue it and nobody else. No command exists outside the table, and nothing changes the Aggregate except a command. |
| Accepted when | The Aggregate decides each condition from what it holds and from facts passed to the command. Application fetches a fact of another Aggregate through its Query Repository, and a fact of another context or an external system through its Application Port, or through the Query Repository that keeps a copy of it. |
| States | Each move is made by its command, and no other move between stages exists. |
| Invariants | The Aggregate enforces each one itself. |
| Inner Concepts | Each listed concept is a Domain type inside its Aggregate, under its term, and changes only through the Aggregate Root. A Value Object is immutable. |
| Domain Services | Each listed Domain Service is one Domain operation, and no other exists. It reads Aggregates and changes none; Application passes its answer to the command of one. A Domain-owned Port exists only where the design lists one. |
| Ubiquitous Language | Domain code names each concept by the English term of the table. |
| Application | Application reaches the Domain only through commands, Domain Services, and Repositories. It fetches facts, calls, saves, and publishes; the Domain makes every business decision. One transaction changes one Aggregate, and another follows through a Policy. |
| Seams | One Query Repository per Aggregate Root, shared by every client and listed only where a party looks for a state in it, and the listed ones that read across Aggregates or keep a copy of what another authority decides; such a copy changes only by what that authority gives. One Application Port per authority, which is another context or an external system, covering every call to it. One Policy per Domain Event, of this context or another, and per moment on the schedule that the context reacts to. The endpoints that serve users and other contexts call commands and Query Repositories, and add no seam of their own. |
| Trade-offs | The code does not serve a scenario that the design decided against. |
| Tests | Each command row, each state move, and each invariant has a test, through the commands of the Aggregate Root, that fails when it is broken. |
