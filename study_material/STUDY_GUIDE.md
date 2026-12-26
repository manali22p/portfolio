# Python + SQL Study Guide

This guide teaches the essentials of working with **SQL databases from Python** using SQLite. SQLite is built into Python (`sqlite3` module), stores data in a single file, and uses real SQL — which makes it perfect for learning.

---

## 1. What is SQL?

**SQL (Structured Query Language)** is the language used to work with relational databases.

A relational database organizes data into **tables** (like spreadsheets):

- **Table**: a collection of related data (e.g., `students`)
- **Row**: one record (one student)
- **Column**: one field/attribute (name, email, gpa)
- **Primary key**: a column that uniquely identifies each row (usually `id`)
- **Foreign key**: a column that references a primary key in another table (links tables together)

Example `students` table:

| id | name       | email              | major            | gpa |
|----|------------|--------------------|------------------|-----|
| 1  | Aisha Khan | aisha@example.edu  | Computer Science | 3.8 |
| 2  | Ben Carter | ben@example.edu    | Mathematics      | 3.5 |

---

## 2. Why Python + SQL?

- Python is great for logic, automation, data processing, and apps.
- SQL is great for storing, filtering, joining, and aggregating structured data.
- Together: Python handles the application; SQL handles the data.

Common real-world uses:
- Web app backends (users, orders, posts)
- Data analysis and reporting
- Automation scripts that read/write structured records
- Desktop/mobile apps with local storage (SQLite)

---

## 3. Setup (SQLite)

No installation needed — Python ships with `sqlite3`.

```python
import sqlite3

conn = sqlite3.connect("study.db")   # creates/opens a database file
conn.row_factory = sqlite3.Row        # access columns by name: row["name"]
cur = conn.cursor()
```

Key objects:
- **Connection** (`conn`): the connection to the database file.
- **Cursor** (`cur`): used to execute SQL commands (optional; you can also use `conn.execute()`).

Always close the connection when done:

```python
conn.close()
```

Or use a context manager (recommended):

```python
import sqlite3

with sqlite3.connect("study.db") as conn:
    conn.row_factory = sqlite3.Row
    rows = conn.execute("SELECT * FROM students;").fetchall()
# auto-commits on success, auto-closes
```

---

## 4. SQL basics (CRUD)

CRUD = **Create, Read, Update, Delete**.

### 4.1 Create a table (DDL)

```sql
CREATE TABLE students (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    name  TEXT    NOT NULL,
    email TEXT    NOT NULL UNIQUE,
    major TEXT    NOT NULL,
    gpa   REAL    CHECK (gpa >= 0.0 AND gpa <= 4.0)
);
```

Common column types (SQLite): `INTEGER`, `REAL`, `TEXT`, `BLOB`.
Common constraints: `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`, `FOREIGN KEY`.

### 4.2 Insert data

```sql
INSERT INTO students (name, email, major, gpa)
VALUES ('Aisha Khan', 'aisha@example.edu', 'Computer Science', 3.8);
```

In Python (parameterized — **always do this** for user/input data):

```python
conn.execute(
    "INSERT INTO students (name, email, major, gpa) VALUES (?, ?, ?, ?);",
    ("Aisha Khan", "aisha@example.edu", "Computer Science", 3.8),
)
conn.commit()  # save changes
```

Insert many rows at once:

```python
rows = [
    ("Ben Carter", "ben@example.edu", "Mathematics", 3.5),
    ("Chloe Nguyen", "chloe@example.edu", "Computer Science", 3.9),
]
conn.executemany(
    "INSERT INTO students (name, email, major, gpa) VALUES (?, ?, ?, ?);",
    rows,
)
conn.commit()
```

### 4.3 Read data (SELECT)

```sql
-- all columns, all rows
SELECT * FROM students;

-- specific columns
SELECT name, gpa FROM students;

-- filter
SELECT name, gpa FROM students WHERE major = 'Computer Science';

-- sort
SELECT name, gpa FROM students ORDER BY gpa DESC;

-- limit
SELECT name, gpa FROM students ORDER BY gpa DESC LIMIT 3;
```

In Python:

```python
rows = conn.execute(
    "SELECT name, gpa FROM students WHERE major = ? ORDER BY gpa DESC;",
    ("Computer Science",),
).fetchall()

for row in rows:
    print(row["name"], row["gpa"])
```

Fetch methods:
- `fetchone()` — one row (or `None`)
- `fetchall()` — list of rows
- `fetchmany(n)` — up to `n` rows

### 4.4 Update data

```sql
UPDATE students SET gpa = 3.7 WHERE name = 'Ben Carter';
```

```python
conn.execute("UPDATE students SET gpa = ? WHERE name = ?;", (3.7, "Ben Carter"))
conn.commit()
```

> ⚠️ Always include a `WHERE` clause. `UPDATE students SET gpa = 0;` updates **every** row.

### 4.5 Delete data

```sql
DELETE FROM students WHERE email = 'temp@example.edu';
```

```python
conn.execute("DELETE FROM students WHERE email = ?;", ("temp@example.edu",))
conn.commit()
```

> ⚠️ Always include a `WHERE` clause unless you truly mean to delete all rows.

---

## 5. Filtering and operators

```sql
-- comparison: =, !=, <, >, <=, >=
SELECT * FROM students WHERE gpa >= 3.5;

-- logical: AND, OR, NOT
SELECT * FROM students WHERE major = 'Mathematics' AND gpa >= 3.5;

-- IN
SELECT * FROM students WHERE major IN ('Physics', 'Mathematics');

-- BETWEEN
SELECT * FROM students WHERE gpa BETWEEN 3.3 AND 3.8;

-- LIKE (pattern matching): % = any length, _ = one char
SELECT * FROM students WHERE name LIKE 'A%';   -- starts with A

-- NULL checks
SELECT * FROM students WHERE email IS NOT NULL;
```

---

## 6. Aggregate functions and grouping

Aggregates compute a value over many rows:

```sql
SELECT COUNT(*) FROM students;
SELECT AVG(gpa) FROM students;
SELECT MIN(gpa), MAX(gpa) FROM students;
SELECT SUM(credits) FROM courses;
```

### GROUP BY

Group rows that share a value, then aggregate per group:

```sql
SELECT major, COUNT(*) AS student_count, ROUND(AVG(gpa), 2) AS avg_gpa
FROM students
GROUP BY major
ORDER BY avg_gpa DESC;
```

### HAVING

`WHERE` filters rows *before* grouping. `HAVING` filters groups *after* grouping:

```sql
SELECT major, ROUND(AVG(gpa), 2) AS avg_gpa
FROM students
GROUP BY major
HAVING AVG(gpa) >= 3.6;
```

---

## 7. Joins (combining tables)

Joins combine rows from related tables using a shared key.

Example schema:

- `students(id, name, ...)`
- `courses(id, code, title, ...)`
- `enrollments(student_id, course_id, grade)` — links students to courses

### INNER JOIN (only matching rows)

```sql
SELECT s.name, c.code, e.grade
FROM enrollments e
INNER JOIN students s ON s.id = e.student_id
INNER JOIN courses  c ON c.id = e.course_id
ORDER BY s.name;
```

### LEFT JOIN (all rows from the left table, even with no match)

```sql
SELECT c.title, COUNT(e.id) AS enrolled_count
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
GROUP BY c.id;
```

This keeps courses with zero enrollments (their enrollment columns will be NULL / count 0).

Join types at a glance:
- `INNER JOIN` — only rows with a match in both tables
- `LEFT JOIN` — all left rows + matches from right (NULL when no match)
- (SQLite doesn't support RIGHT/FULL OUTER JOIN directly, but LEFT covers most cases)

---

## 8. Parameterized queries (security)

**Never** build SQL by string-formatting user input:

```python
# BAD - vulnerable to SQL injection
query = f"SELECT * FROM students WHERE email = '{user_input}'"
conn.execute(query)
```

If `user_input` is `' OR 1=1 --`, the query becomes dangerous.

**Always** use placeholders:

```python
# GOOD - safe
conn.execute("SELECT * FROM students WHERE email = ?;", (user_input,))
```

The driver sends the SQL structure and the data separately, so the data can never be interpreted as SQL.

---

## 9. Transactions

A **transaction** groups multiple operations into an all-or-nothing unit.

- `commit()` — save changes permanently.
- `rollback()` — undo changes since the last commit.

```python
try:
    conn.execute("BEGIN;")
    conn.execute("UPDATE accounts SET balance = balance - 100 WHERE id = 1;")
    conn.execute("UPDATE accounts SET balance = balance + 100 WHERE id = 2;")
    conn.commit()      # both succeed -> saved
except Exception:
    conn.rollback()    # anything failed -> nothing saved
```

This matters when partial updates would leave data in a broken state.

---

## 10. Common Python + sqlite3 patterns

### Full pattern

```python
import sqlite3
from pathlib import Path

DB = Path("study.db")

def get_students_by_major(major: str):
    with sqlite3.connect(DB) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            "SELECT name, gpa FROM students WHERE major = ? ORDER BY gpa DESC;",
            (major,),
        ).fetchall()
        return [dict(row) for row in rows]

print(get_students_by_major("Computer Science"))
```

### Check row counts / last inserted id

```python
cur = conn.execute("INSERT INTO students (name,email,major,gpa) VALUES (?,?,?,?);",
                   ("New", "new@example.edu", "Math", 3.0))
conn.commit()
print(cur.lastrowid)   # id of the new row
print(cur.rowcount)    # rows affected
```

---

## 11. Handy SQLite CLI commands

```bash
sqlite3 study.db
```

```text
.tables                  -- list tables
.schema students         -- show CREATE statement
.headers on              -- show column names
.mode column             -- aligned output
.mode csv                -- CSV output
.import data.csv table   -- import CSV
.output result.txt       -- write output to file
.quit
```

---

## 12. Practice ideas

1. Add a `teachers` table and link it to `courses` with a foreign key.
2. Write a query for the top student per major.
3. Find students who are not enrolled in any course (hint: `LEFT JOIN` + `WHERE e.id IS NULL`).
4. Build a small Python function `enroll(student_email, course_code)` that inserts an enrollment.
5. Add a `CHECK` constraint and try inserting invalid data to see it fail.
6. Export a query result to CSV using Python's `csv` module.

---

## 13. Quick reference

| Task | SQL |
|---|---|
| Create table | `CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT);` |
| Insert | `INSERT INTO t (name) VALUES (?);` |
| Read all | `SELECT * FROM t;` |
| Filter | `SELECT * FROM t WHERE name = ?;` |
| Sort | `SELECT * FROM t ORDER BY name ASC;` |
| Update | `UPDATE t SET name = ? WHERE id = ?;` |
| Delete | `DELETE FROM t WHERE id = ?;` |
| Count | `SELECT COUNT(*) FROM t;` |
| Group | `SELECT col, COUNT(*) FROM t GROUP BY col;` |
| Join | `SELECT * FROM a INNER JOIN b ON a.id = b.a_id;` |

**Golden rules:**
- Always use parameterized queries (`?`) for data values.
- Always `commit()` after writes (or use a context manager).
- Always include `WHERE` on `UPDATE`/`DELETE` unless you mean every row.
- Close connections (or use `with`).
