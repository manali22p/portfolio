#!/usr/bin/env python3
"""
Python + SQL Study Material - Hands-on Demo
============================================
A self-contained script that demonstrates how to use Python with SQLite.

Topics covered:
  1. Connecting to a database
  2. Creating tables (DDL)
  3. Inserting data (INSERT)
  4. Querying data (SELECT, WHERE, ORDER BY, LIMIT)
  5. Updating and deleting (UPDATE, DELETE)
  6. Aggregate functions (COUNT, AVG, SUM, GROUP BY, HAVING)
  7. Joins (INNER JOIN)
  8. Parameterized queries (SQL injection prevention)
  9. Transactions (commit / rollback)
  10. Using a context manager

Run:
    python study_material/app.py
"""

from __future__ import annotations

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).with_name("study.db")


def header(title: str) -> None:
    line = "=" * 72
    print(f"\n{line}\n{title}\n{line}")


def show_rows(rows: list[sqlite3.Row], label: str = "Result") -> None:
    print(f"\n-- {label} ({len(rows)} row(s)) --")
    if not rows:
        print("  (no rows)")
        return
    columns = rows[0].keys()
    widths = {col: max(len(col), *(len(str(row[col])) for row in rows)) for col in columns}
    fmt = "  ".join("{:<" + str(widths[col]) + "}" for col in columns)
    print("  " + fmt.format(*columns))
    print("  " + "  ".join("-" * widths[col] for col in columns))
    for row in rows:
        print("  " + fmt.format(*(str(row[col]) for col in columns)))


def create_connection(db_path: Path) -> sqlite3.Connection:
    """Lesson 1: Connect to a SQLite database.

    sqlite3.connect() creates the file if it doesn't exist.
    row_factory = sqlite3.Row lets us access columns by name.
    """
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    # Enforce foreign key constraints (off by default in SQLite).
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def create_tables(conn: sqlite3.Connection) -> None:
    """Lesson 2: Create tables with CREATE TABLE."""
    conn.executescript(
        """
        DROP TABLE IF EXISTS enrollments;
        DROP TABLE IF EXISTS students;
        DROP TABLE IF EXISTS courses;

        CREATE TABLE students (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            name     TEXT    NOT NULL,
            email    TEXT    NOT NULL UNIQUE,
            major    TEXT    NOT NULL,
            gpa      REAL    CHECK (gpa >= 0.0 AND gpa <= 4.0)
        );

        CREATE TABLE courses (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            code        TEXT    NOT NULL UNIQUE,
            title       TEXT    NOT NULL,
            credits     INTEGER NOT NULL CHECK (credits > 0),
            instructor  TEXT    NOT NULL
        );

        CREATE TABLE enrollments (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id  INTEGER NOT NULL,
            course_id   INTEGER NOT NULL,
            grade       TEXT,
            enrolled_on TEXT    NOT NULL DEFAULT (date('now')),
            FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
            FOREIGN KEY (course_id)  REFERENCES courses(id)  ON DELETE CASCADE,
            UNIQUE (student_id, course_id)
        );
        """
    )
    conn.commit()
    print("Tables created: students, courses, enrollments")


def insert_sample_data(conn: sqlite3.Connection) -> None:
    """Lesson 3: Insert data.

    Use executemany() for bulk inserts and parameterized placeholders (?)
    to keep data safe and code clean.
    """
    students = [
        ("Aisha Khan", "aisha@example.edu", "Computer Science", 3.8),
        ("Ben Carter", "ben@example.edu", "Mathematics", 3.5),
        ("Chloe Nguyen", "chloe@example.edu", "Computer Science", 3.9),
        ("Diego Silva", "diego@example.edu", "Physics", 3.2),
        ("Emma Brown", "emma@example.edu", "Mathematics", 3.6),
    ]
    conn.executemany(
        "INSERT INTO students (name, email, major, gpa) VALUES (?, ?, ?, ?);",
        students,
    )

    courses = [
        ("CS101", "Introduction to Python", 3, "Dr. Patel"),
        ("CS201", "Databases with SQL", 4, "Dr. Rivera"),
        ("MA150", "Discrete Mathematics", 3, "Dr. Lee"),
        ("PH110", "Physics Fundamentals", 4, "Dr. Okafor"),
    ]
    conn.executemany(
        "INSERT INTO courses (code, title, credits, instructor) VALUES (?, ?, ?, ?);",
        courses,
    )

    # Enrollments reference IDs (1-based because of AUTOINCREMENT order above).
    enrollments = [
        (1, 1, "A"), (1, 2, "A"), (1, 3, "B"),
        (2, 2, "B"), (2, 3, "A"),
        (3, 1, "A"), (3, 2, "A"), (3, 4, "A"),
        (4, 4, "B"),
        (5, 3, "A"), (5, 2, "B"),
    ]
    conn.executemany(
        "INSERT INTO enrollments (student_id, course_id, grade) VALUES (?, ?, ?);",
        enrollments,
    )
    conn.commit()
    print(f"Inserted {len(students)} students, {len(courses)} courses, {len(enrollments)} enrollments")


def lesson_select_basics(conn: sqlite3.Connection) -> None:
    """Lesson 4: Basic SELECT queries."""
    header("Lesson 4: SELECT basics")

    rows = conn.execute("SELECT * FROM students;").fetchall()
    show_rows(rows, "All students")

    rows = conn.execute(
        "SELECT name, major, gpa FROM students WHERE major = ? ORDER BY gpa DESC;",
        ("Computer Science",),
    ).fetchall()
    show_rows(rows, "Computer Science students (sorted by GPA desc)")

    rows = conn.execute(
        "SELECT name, gpa FROM students WHERE gpa >= ? ORDER BY gpa DESC LIMIT ?;",
        (3.6, 3),
    ).fetchall()
    show_rows(rows, "Top 3 students with GPA >= 3.6")


def lesson_update_delete(conn: sqlite3.Connection) -> None:
    """Lesson 5: UPDATE and DELETE."""
    header("Lesson 5: UPDATE and DELETE")

    before = conn.execute("SELECT name, gpa FROM students WHERE name = ?;", ("Diego Silva",)).fetchall()
    show_rows(before, "Before update")

    conn.execute("UPDATE students SET gpa = ? WHERE name = ?;", (3.4, "Diego Silva"))
    conn.commit()

    after = conn.execute("SELECT name, gpa FROM students WHERE name = ?;", ("Diego Silva",)).fetchall()
    show_rows(after, "After update (Diego's GPA raised to 3.4)")

    # Demonstrate DELETE on a throwaway row so the main dataset stays intact.
    conn.execute(
        "INSERT INTO students (name, email, major, gpa) VALUES (?, ?, ?, ?);",
        ("Temp Student", "temp@example.edu", "Art", 2.5),
    )
    conn.commit()
    conn.execute("DELETE FROM students WHERE email = ?;", ("temp@example.edu",))
    conn.commit()
    print("\nInserted then deleted a temporary student row (safe demo of DELETE).")


def lesson_aggregates(conn: sqlite3.Connection) -> None:
    """Lesson 6: Aggregate functions and GROUP BY."""
    header("Lesson 6: Aggregates, GROUP BY, HAVING")

    rows = conn.execute(
        """
        SELECT major,
               COUNT(*)    AS student_count,
               ROUND(AVG(gpa), 2) AS avg_gpa,
               MAX(gpa)    AS top_gpa
        FROM students
        GROUP BY major
        ORDER BY avg_gpa DESC;
        """
    ).fetchall()
    show_rows(rows, "Stats per major")

    rows = conn.execute(
        """
        SELECT major,
               COUNT(*) AS student_count,
               ROUND(AVG(gpa), 2) AS avg_gpa
        FROM students
        GROUP BY major
        HAVING AVG(gpa) >= ?;
        """,
        (3.6,),
    ).fetchall()
    show_rows(rows, "Majors with average GPA >= 3.6 (HAVING)")


def lesson_joins(conn: sqlite3.Connection) -> None:
    """Lesson 7: JOINs - combine data from multiple tables."""
    header("Lesson 7: INNER JOIN")

    rows = conn.execute(
        """
        SELECT s.name      AS student,
               c.code      AS course_code,
               c.title     AS course_title,
               e.grade
        FROM enrollments e
        INNER JOIN students s ON s.id = e.student_id
        INNER JOIN courses  c ON c.id = e.course_id
        ORDER BY s.name, c.code;
        """
    ).fetchall()
    show_rows(rows, "Student enrollments (joined across 3 tables)")

    rows = conn.execute(
        """
        SELECT c.code,
               c.title,
               COUNT(e.id) AS enrolled_students
        FROM courses c
        LEFT JOIN enrollments e ON e.course_id = c.id
        GROUP BY c.id
        ORDER BY enrolled_students DESC;
        """
    ).fetchall()
    show_rows(rows, "Enrollment count per course (LEFT JOIN + GROUP BY)")


def lesson_parameterized_queries(conn: sqlite3.Connection) -> None:
    """Lesson 8: Parameterized queries prevent SQL injection."""
    header("Lesson 8: Parameterized queries (security)")

    print(
        """
Why parameterized queries matter:

  BAD  (vulnerable to SQL injection):
      query = f"SELECT * FROM students WHERE email = '{user_input}'"
      conn.execute(query)

  GOOD (safe - use ? placeholders):
      conn.execute("SELECT * FROM students WHERE email = ?;", (user_input,))

The database driver treats the parameter as DATA, not as SQL code.
Even if user_input is "' OR 1=1 --", it won't break the query.
"""
    )

    # Safe example
    user_input = "aisha@example.edu"
    row = conn.execute(
        "SELECT name, email, major FROM students WHERE email = ?;",
        (user_input,),
    ).fetchone()
    print(f"Safe lookup for {user_input!r}:")
    if row:
        print(f"  Found: {row['name']} ({row['major']})")

    # Show that a malicious-looking input is harmless when parameterized.
    malicious = "' OR 1=1 --"
    rows = conn.execute(
        "SELECT name FROM students WHERE email = ?;",
        (malicious,),
    ).fetchall()
    print(f"\nMalicious input {malicious!r} with parameterized query:")
    print(f"  Rows returned: {len(rows)} (safe - treated as literal text, no injection)")


def lesson_transactions(conn: sqlite3.Connection) -> None:
    """Lesson 9: Transactions - all-or-nothing changes."""
    header("Lesson 9: Transactions (commit / rollback)")

    print("Starting a transfer-like transaction (demonstration)...")
    try:
        # Use an explicit transaction block.
        conn.execute("BEGIN;")
        conn.execute("UPDATE students SET gpa = ? WHERE name = ?;", (3.95, "Aisha Khan"))
        # Simulate a problem
        raise RuntimeError("Simulated error: something went wrong mid-transaction!")
        conn.execute("UPDATE students SET gpa = ? WHERE name = ?;", (1.0, "Ben Carter"))
        conn.commit()
    except RuntimeError as err:
        conn.rollback()
        print(f"  Error: {err}")
        print("  Rolled back. No partial changes were saved.")

    row = conn.execute("SELECT name, gpa FROM students WHERE name = ?;", ("Aisha Khan",)).fetchone()
    print(f"  Aisha's GPA after rollback: {row['gpa']} (unchanged)")


def lesson_context_manager(db_path: Path) -> None:
    """Lesson 10: Use a context manager for clean resource handling."""
    header("Lesson 10: Context manager (recommended pattern)")

    print(
        """
Recommended pattern:

    import sqlite3

    with sqlite3.connect("study.db") as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT * FROM students;").fetchall()
        # commit happens automatically on success
    # connection is closed automatically
"""
    )

    with sqlite3.connect(db_path) as conn:
        conn.row_factory = sqlite3.Row
        row = conn.execute("SELECT COUNT(*) AS total FROM students;").fetchone()
        print(f"Quick check using context manager: {row['total']} students in the database.")


def run_all_lessons() -> None:
    print("Python + SQL Study Material")
    print(f"Database: {DB_PATH}")

    # Fresh database for a clean demo run.
    if DB_PATH.exists():
        DB_PATH.unlink()

    conn = create_connection(DB_PATH)
    try:
        header("Lesson 1 & 2: Connect and create tables")
        print(f"Connected to: {DB_PATH}")
        create_tables(conn)

        header("Lesson 3: Insert sample data")
        insert_sample_data(conn)

        lesson_select_basics(conn)
        lesson_update_delete(conn)
        lesson_aggregates(conn)
        lesson_joins(conn)
        lesson_parameterized_queries(conn)
        lesson_transactions(conn)
    finally:
        conn.close()
        print("\nConnection closed.")

    lesson_context_manager(DB_PATH)

    header("Done")
    print(
        f"""
You now have a working SQLite database at:
  {DB_PATH}

Try exploring it yourself:
  python -c "import sqlite3; c=sqlite3.connect('{DB_PATH.name}'); print(c.execute('SELECT name,gpa FROM students').fetchall())"

Or open it with the sqlite3 CLI:
  sqlite3 {DB_PATH.name}
  sqlite> .tables
  sqlite> SELECT * FROM students;
  sqlite> .quit
"""
    )


if __name__ == "__main__":
    run_all_lessons()
