---
name: database
description: Database House Style for naming, column choices, index access paths, SQL shape, locking, online changes, and the evidence a change needs, on MySQL and PostgreSQL alike.
---

# Database House Style

## Applies When

Load this leaf when a change writes SQL, designs an index, or changes a schema. It holds the rules that are the same on both databases. A service has one database, so load its leaf with this one: [mysql.md](mysql.md) or [postgresql.md](postgresql.md). In a go-jimu service `migrations/<db>/` names it. That leaf gives each rule here its types, syntax, and index features.

jimu holds the part of the schema that it checks: table ownership and roles with their standard columns, prohibited types and DDL, storage, index caps, and the layout of `schema.sql` and its patches. Read `go tool jimu explain persistence` for it. These leaves hold what it does not check: naming, column choices, access paths, SQL shape, locks, online changes, and their evidence.

## Naming

- Identifiers use lowercase snake_case, and table names are singular.
- Related table names expose ownership or purpose, such as `user`, `user_login`, and `user_summary`.
- A column name expresses business or operational meaning in one or two words, without repeating the table name.
- Every table and column has a descriptive comment.

## Column Choices

- Persist money with its amount, currency, and unit or exponent; storage does not assume two decimal places.
- Integer capacity matches the business range, and the schema refuses a negative value where none is meaningful.
- The length bound of bounded text comes from the business maximum.
- A time column stores an absolute instant in UTC; a calendar date with no time of day uses a date column.
- Large binary objects live in object storage with a persisted locator, unless the database must own the bytes atomically.
- JSON holds only flexible or contract-shaped data. A field used for a constraint, join, ordering, or frequent filter is a typed column, or a derived value with an index.
- Persistence preserves the Domain's distinction among `NULL`, empty string, zero, and an absent row. A value the Domain treats as optional keeps a representation that says so, and never becomes an apparently valid zero only to avoid `NULL`.
- Textual identifiers compare byte for byte. Schema review checks how every unique textual business key compares: a case-insensitive comparison does not preserve a case-sensitive identity, and a case-sensitive one admits two spellings of a case-insensitive identity.

## Index Access Paths

- Every index serves a concrete uniqueness, filter, join, ordering, projection, or locking path. Column popularity alone is not an index design.
- Production join keys and high-frequency filter and order paths have compatible indexes with matching types and collations.
- Composite index order follows the actual equality predicates, then the range and order requirements, covering needs, and leftmost-prefix behavior. A column does not go first merely because it has higher standalone selectivity; verify with the query plan when several indexes would share a low-cardinality leading column.
- Remove an index that a leftmost prefix of another index already serves.
- `deleted_at` is indexed on its own only when a concrete recycle, purge, audit, or restoration query uses it selectively.
- `updated_at` is indexed when CDC, incremental synchronization, or an operational scan uses it, and `created_at` when an ordering or range path uses it.

## SQL Shape

### Reads

- Stable application queries list the required columns; `SELECT *` is prohibited.
- Except for declared static tables with fewer than 100 rows, an operational query has a bounded, indexable predicate. The planner may still choose a scan for a small or high-coverage result; the plan, not a slogan, proves whether that is acceptable.
- A leading-wildcard predicate such as `LIKE '%term%'` is prohibited on an unbounded candidate set. Use a search capability, or first bound the set through another indexed equality path.
- Predicate values use the same type and collation as the indexed columns; implicit conversion is prohibited.
- A function or expression on an indexed column in a predicate loses the access path. Index the derived value when it is a query key.
- A list of values in a predicate is bounded, by the cap of the database's leaf. Larger input is chunked or handled by a bulk mechanism.
- Evaluate `OR`, subqueries, joins, and full scans with representative plans and row counts, and compare them with the actual alternative rather than assuming that several application round trips are safer or faster.
- A production read joins no more than three tables and never joins across databases. All selected columns are qualified through aliases.

### Pagination

- Deep or unbounded traversal uses keyset pagination with a deterministic indexed order and a unique tie-breaker, reading `limit + 1` rows to derive the next cursor.
- Offset pagination is limited to bounded or randomly addressable page ranges whose plan and latency meet the product requirement.

### Writes

- `INSERT` names every column.
- A batch `INSERT` contains at most 1000 rows.
- A transaction changes at most 2000 rows and executes at most 5 SQL statements. A use case that cannot fit these bounds uses a bulk or streaming mechanism chosen from measured evidence and project constraints, and reports the choice.
- `UPDATE` and `DELETE` use deterministic predicates and check affected rows. An update or delete that takes an arbitrary number of the matching rows is prohibited.
- An `UPDATE` or `DELETE` reads its own table alone: the joined forms and correlated subqueries are prohibited.

## Locks

- Keep transactions short, and update by primary or unique keys where possible.
- Acquire row locks in stable primary-key order, under `SELECT ... FOR UPDATE` too.
- A row version or row lock protects local database state; it gives no consistency across services.

## Online Changes

- A deployed change stays compatible with every application version that may run during the rollout.
- A large backfill is observable, restartable, and bounded below the 1000-row batch and 2000-row transaction caps.
- When a schema default cannot safely assign a new non-null value, add a nullable column, backfill in bounded batches, switch all writers, validate, then contract it to `NOT NULL`.
- Requested syntax is not proof that the server avoids a table rebuild or a blocking lock: verify the operation on the exact server version.
- Dry-run the change against representative data on the service's database, and record duration, locks, and affected rows.

## Evidence

Evidence for SQL and persistence comes from real adapters and the service's database, for the paths the change touches.

| Changed behavior | Required evidence |
|---|---|
| A new or materially changed query | Representative `EXPLAIN ANALYZE` or equivalent plan evidence on the target deployment, before release |
| Query Repository SQL or mapping | The real column selection, filters, ordering, and pagination boundaries |
| Aggregate update or concurrency handling | Atomic version comparison and increment, conflict mapping, and stale-instance behavior |
| An Aggregate over several tables | Atomic writes with rollback when a later statement fails, and one snapshot on load |
| Outbox participation | A fresh observer sees the Aggregate and its Outbox record after commit, and neither when a later step fails |
| Schema change | The dry run above, and rollout compatibility |

Static checks, callback fakes, and mock Repositories do not prove physical transaction participation.
