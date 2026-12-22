---
name: mysql
description: The MySQL part of the Database House Style, the types, syntax, and index features behind the rules of database.md.
---

# MySQL House Style

Load this leaf with [database.md](database.md) in a service on MySQL. The adopted version is MySQL 8. Each section adds to the section of the same name there.

## Naming

- A unique index is named `uniq_<columns>`, such as `uniq_order_no`, and a regular index `idx_<columns>`, such as `idx_user_id_status`.

## Column Choices

- A counter is `int unsigned` or `bigint unsigned`; a column is signed where negative values are meaningful.
- Short bounded text uses `varchar(n)`. `text` is for large text that the record owns and no query path indexes in full.
- A time column is `bigint` Unix milliseconds in UTC.
- Ordinary scalar columns are `NOT NULL` with an explicit default: `''` for strings, `0` for numbers and times. `text`, `blob`, and other types whose default support varies by version are `NOT NULL` without a default, and every `INSERT` supplies the value. A column added to a live table may stay nullable until its backfill completes (Online Changes).
- A column is nullable where its default would not mean the same as no value: a discount that is not set is `NULL`, since `0` is a discount of zero, while `0` in `deleted_at` can only mean an active row.
- A JSON field that is a query key becomes a generated column with an index.
- Tables use `utf8mb4_0900_bin`, so identifiers and text compare byte for byte (case-sensitively, `NO PAD`), matching PostgreSQL. A case-insensitive business key is stored normalized in the Domain, or indexed explicitly with `utf8mb4_0900_ai_ci`.

## Index Access Paths

- A secondary index ends with the InnoDB primary key, so an index that repeats it as a suffix is redundant.
- For ordinary active-row access `deleted_at` takes the position in a composite index that the full query and its `EXPLAIN` plan support; avoid giving multiple secondary indexes the same low-cardinality `deleted_at` prefix when one of them serves an ordered keyset scan, as the optimizer may pick a shorter `ref` index and filesort.
- A prefix index needs measured prefix cardinality that the concrete query semantics accept; uniqueness never relies on a lossy prefix.

## SQL Shape

- A derived value that is a query key is a generated column with an index.
- An `IN` list contains no more than 50 values.
- Write the keyset predicate in expanded form, such as `created_at < ? OR (created_at = ? AND id < ?)` with `ORDER BY created_at DESC, id DESC`. A row-constructor range such as `(created_at, id) < (?, ?)` does not produce a full composite range seek on every MySQL 8 minor version.
- The prohibited write forms are `UPDATE ... LIMIT`, `DELETE ... LIMIT`, `UPDATE ... JOIN`, and `DELETE ... JOIN`.

## Online Changes

- Verify the exact MySQL minor version and operation before claiming `INSTANT`, `INPLACE`, or `LOCK=NONE`.
