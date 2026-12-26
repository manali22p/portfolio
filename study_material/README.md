# Python + SQL Study Material

A beginner-friendly study pack for learning how to use **Python** with **SQL** (SQLite).

## What's inside

| File | Purpose |
|---|---|
| `STUDY_GUIDE.md` | The main study guide: concepts, syntax, and examples |
| `app.py` | Runnable Python demo that builds a sample database and runs lessons |
| `exercises.sql` | Practice SQL exercises (with answers at the bottom) |
| `study.db` | Generated sample database (created when you run `app.py`) |

## Quick start

```bash
# 1) Run the demo (creates study.db and prints lesson output)
python study_material/app.py

# 2) Explore the database interactively
sqlite3 study_material/study.db
```

Useful sqlite3 commands:

```sql
.headers on
.mode column
.tables
SELECT * FROM students;
.quit
```

## Prerequisites

- Python 3.8+ (uses the built-in `sqlite3` module, no install needed)
- Optional: `sqlite3` CLI for interactive querying

## Suggested study order

1. Read `STUDY_GUIDE.md` sections 1–4 (SQL basics).
2. Run `python study_material/app.py` and read the output alongside the code.
3. Open `study.db` in sqlite3 and try the queries from the guide.
4. Work through `exercises.sql` on your own, then check the answers.
5. Modify `app.py` (add a table, a query, a report) to solidify the concepts.
