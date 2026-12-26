-- ============================================================
-- Python + SQL Study Material: Practice Exercises (SQL)
-- ============================================================
-- These exercises are designed to be run against the database
-- created by `python study_material/app.py` (study.db).
--
-- How to use:
--   1. Run:  python study_material/app.py
--   2. Open: sqlite3 study_material/study.db
--   3. Try each exercise below. Answers are at the bottom.
--
-- Tip: in sqlite3, turn on headers and columns for nicer output:
--   .headers on
--   .mode column
-- ============================================================


-- ------------------------------------------------------------
-- EXERCISE 1 (Easy): Select specific columns
-- ------------------------------------------------------------
-- Show the name and gpa of every student.


-- ------------------------------------------------------------
-- EXERCISE 2 (Easy): Filtering with WHERE
-- ------------------------------------------------------------
-- List all students whose major is 'Mathematics'.


-- ------------------------------------------------------------
-- EXERCISE 3 (Easy): Sorting and limiting
-- ------------------------------------------------------------
-- Show the top 2 students by GPA (highest first). Display name and gpa.


-- ------------------------------------------------------------
-- EXERCISE 4 (Medium): INSERT
-- ------------------------------------------------------------
-- Add a new student:
--   name:  'Fatima Ali'
--   email: 'fatima@example.edu'
--   major: 'Physics'
--   gpa:   3.7


-- ------------------------------------------------------------
-- EXERCISE 5 (Medium): UPDATE
-- ------------------------------------------------------------
-- Ben Carter improved his GPA. Update his GPA to 3.7.


-- ------------------------------------------------------------
-- EXERCISE 6 (Medium): Aggregate functions
-- ------------------------------------------------------------
-- Find the average GPA of all students. Name the column `average_gpa`.


-- ------------------------------------------------------------
-- EXERCISE 7 (Medium): GROUP BY
-- ------------------------------------------------------------
-- For each major, show the major name and the number of students.
-- Sort by student count descending.


-- ------------------------------------------------------------
-- EXERCISE 8 (Medium): INNER JOIN
-- ------------------------------------------------------------
-- Show each student's name together with the course code they are
-- enrolled in. Order by student name.


-- ------------------------------------------------------------
-- EXERCISE 9 (Challenge): JOIN + GROUP BY
-- ------------------------------------------------------------
-- Show each course title and how many students are enrolled in it.
-- Include courses with zero enrollments (hint: LEFT JOIN).
-- Order by enrolled count descending.


-- ------------------------------------------------------------
-- EXERCISE 10 (Challenge): Subquery / HAVING
-- ------------------------------------------------------------
-- List the names of students who are enrolled in more than 2 courses.


-- ============================================================
-- ANSWERS (try first, then peek!)
-- ============================================================

-- 1)
-- SELECT name, gpa FROM students;

-- 2)
-- SELECT * FROM students WHERE major = 'Mathematics';

-- 3)
-- SELECT name, gpa FROM students ORDER BY gpa DESC LIMIT 2;

-- 4)
-- INSERT INTO students (name, email, major, gpa)
-- VALUES ('Fatima Ali', 'fatima@example.edu', 'Physics', 3.7);

-- 5)
-- UPDATE students SET gpa = 3.7 WHERE name = 'Ben Carter';

-- 6)
-- SELECT ROUND(AVG(gpa), 2) AS average_gpa FROM students;

-- 7)
-- SELECT major, COUNT(*) AS student_count
-- FROM students
-- GROUP BY major
-- ORDER BY student_count DESC;

-- 8)
-- SELECT s.name, c.code
-- FROM enrollments e
-- INNER JOIN students s ON s.id = e.student_id
-- INNER JOIN courses  c ON c.id = e.course_id
-- ORDER BY s.name, c.code;

-- 9)
-- SELECT c.title, COUNT(e.id) AS enrolled_count
-- FROM courses c
-- LEFT JOIN enrollments e ON e.course_id = c.id
-- GROUP BY c.id
-- ORDER BY enrolled_count DESC;

-- 10)
-- SELECT s.name, COUNT(e.id) AS course_count
-- FROM students s
-- INNER JOIN enrollments e ON e.student_id = s.id
-- GROUP BY s.id
-- HAVING COUNT(e.id) > 2
-- ORDER BY course_count DESC;
