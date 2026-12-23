---
name: postgresql
description: The PostgreSQL part of the Database House Style, the types, syntax, and index features behind the rules of database.md.
---

# PostgreSQL House Style

Load this leaf with [database.md](database.md) in a service on PostgreSQL. Each section adds to the section of the same name there.

## Naming

- An index name carries its table, since indexes share the schema's namespace with tables: `<table>_<columns or purpose>_idx`, such as `user_account_active_name_idx`, and `<table>_<columns>_key` for a unique one.
- A table whose name is a reserved word, such as `user` or `order`, is quoted in every statement, as `jimu add context` writes it: unquoted, `FROM user` reads the session's role.
- Comments are `COMMENT ON TABLE` and `COMMENT ON COLUMN` statements beside the table.

## Column Choices

- Integers are `smallint`, `integer`, or `bigint` by range. PostgreSQL has no unsigned type: a `CHECK (col >= 0)` refuses the negative value.
- Text is `text` with `CHECK (char_length(col) <= n)`. An identifier or machine key adds `COLLATE "C"`, so it compares and sorts byte for byte.
- A time column is `timestamptz`, and a calendar day is `date`. The connection's time zone is UTC. A time that has not happened is `NULL`, such as `deleted_at` on an active row. `timestamptz` keeps microseconds, so a test truncates a Go `time.Time` to the microsecond before it compares a stored value.
- A state is `smallint` or `text` with a `CHECK` that lists its values.
- A UUID key is `uuid`, which pgx reads and writes as a Go `string`. A generated key is an identity column, `GENERATED ALWAYS AS IDENTITY`.
- Columns are `NOT NULL` without a default, and every `INSERT` supplies the value. A default belongs to a value the schema owns from the first row, such as `version` or a counter. A column added to a live table may stay nullable until its backfill completes (Online Changes).
- JSON that a query reads into or indexes is `jsonb`; JSON that is stored and returned as written is `json`.
- Text without a collation takes the database's, which compares case-sensitively. A case-insensitive unique key is stored normalized, or has a unique index on `lower(col)`.
- A unique index treats `NULL`s as distinct. Uniqueness among active rows is a partial unique index, `WHERE deleted_at IS NULL`.

## Index Access Paths

- Active-row access uses a partial index, `WHERE deleted_at IS NULL`, and so does any path that reads one small subset, such as the pending rows of a queue. The planner uses a partial index only for a query that repeats its predicate.
- A secondary index does not carry the primary key: a keyset order names its tie-breaker as the last key column.
- `INCLUDE` adds the columns a covering read projects. An index-only scan still visits the heap for pages that vacuum has not marked all-visible, so the plan's `Heap Fetches` proves the covering.
- An `UPDATE` that changes no indexed column writes no index entry. An index on a column that every write changes, such as `updated_at` or a status, takes that from every update of the table, so it needs a path that pays for it.
- A `jsonb` containment or key-existence predicate uses a GIN index.
- A prefix match such as `LIKE 'term%'` uses a B-tree index only when the column is `COLLATE "C"` or the index uses `text_pattern_ops`.

## SQL Shape

- A derived value that is a query key has an expression index, and the query writes the same expression.
- Write the keyset predicate as a row comparison, such as `(created_at, id) < ($1, $2)` with `ORDER BY created_at DESC, id DESC`: it is one composite range when every column runs in the same direction. Mixed directions take the expanded form.
- Pass a list as one array parameter, `= ANY($1)`, so the statement text is the same for every length. The array holds no more than 1000 values.
- A statement binds at most 65535 parameters, which bounds a batch `INSERT` below 1000 rows on a wide table.
- The prohibited write forms are `UPDATE ... FROM` and `DELETE ... USING` over another table. Over the statement's own parameters, `FROM (VALUES ...)` or `FROM unnest($1, $2)` matched on the key, they are the batch form. Each target row matches one source row, since PostgreSQL applies an arbitrary one of several.
- `RETURNING` reads what a write changed in the same statement, and `INSERT ... ON CONFLICT` names its conflict target.
- A failed statement aborts its transaction, so no later statement of the use case runs. An insert that may hit a unique key is `INSERT ... ON CONFLICT DO NOTHING`, and the affected rows say whether it won.
- Code that must tell one failure from another reads the SQLSTATE in `pgconn.PgError.Code`. `go doc github.com/go-jimu/contrib/transaction/pgx` names the ones the transaction adapter already reports as conflicts.

## Locks

- The isolation level is `READ COMMITTED`, where each statement reads its own snapshot. An Aggregate over several tables loads in one statement. The transaction adapter sets the isolation level for a whole `DB` and none per transaction; its `go doc` (Isolation) says how a use case gets another level.
- No lock covers a row that does not exist. A check-then-insert is a unique index with `INSERT ... ON CONFLICT`.
- A worker claims queue rows with `FOR UPDATE SKIP LOCKED`, so workers pass over each other's rows instead of waiting.
- An open transaction holds back vacuum on every table, so a transaction never waits on a call outside the database.

## Online Changes

- Set `lock_timeout` on every DDL statement: one that waits for its lock blocks every later query on the table behind it.
- Build and drop an index on a live table with `CONCURRENTLY`, outside a transaction block. A build that fails leaves an invalid index to drop before the retry.
- Add a `CHECK` constraint as `NOT VALID`, then `VALIDATE CONSTRAINT` in a later statement, which reads the table without blocking writes.
- `SET NOT NULL` scans the table under an exclusive lock unless a validated `CHECK (col IS NOT NULL)` already proves it.
- `ADD COLUMN` with a constant default changes the catalog only; a volatile default, or a change of a column's type, rewrites the table.

## Evidence

- Plan evidence is `EXPLAIN (ANALYZE, BUFFERS)`. It executes the statement, so a write is explained inside a transaction that rolls back.
