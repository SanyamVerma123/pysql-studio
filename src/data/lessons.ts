export interface WorkspaceFile {
  name: string;
  language: "python" | "sql" | "plaintext";
  content: string;
  isBinary?: boolean;
}

export interface LessonItem {
  id: string;
  category: "Python File Handling" | "Python Core" | "MySQL DDL & DML" | "Python + MySQL";
  title: string;
  description: string;
  targetFile: string;
  language: "python" | "sql";
  code: string;
}

export const INITIAL_FILES: WorkspaceFile[] = [
  {
    name: "main.py",
    language: "python",
    content: `# Welcome to PySQL Studio — Class 12 Python & MySQL Web IDE!
# Click "Run" in the top bar (or press Ctrl+Enter) to execute.

name = "Class 12 Student"
marks = [92, 88, 95, 91, 89]
average = sum(marks) / len(marks)

print(f"Hello, {name}!")
print(f"Marks: {marks}")
print(f"Average: {average:.2f}%")
`,
  },
  {
    name: "file_handling.py",
    language: "python",
    content: `# Class 12 Practice: Text File Handling
# Files you create appear right in the Explorer sidebar!

with open("notes.txt", "w") as f:
    f.write("Python File Handling in the Browser!\\n")
    f.write("Line 2: Learning CBSE Class 12 CS.\\n")
    f.write("Line 3: Open, Read, Write, Append.\\n")

with open("notes.txt", "r") as f:
    lines = f.readlines()

print(f"Total lines written: {len(lines)}")
for idx, line in enumerate(lines, start=1):
    print(f"{idx}: {line.strip()}")
`,
  },
  {
    name: "practice.sql",
    language: "sql",
    content: `-- Class 12 MySQL Practice: DDL & DML
-- Run this against your Cloud MySQL (TiDB Cloud) or Demo SQL Engine!

CREATE DATABASE IF NOT EXISTS school;
USE school;

CREATE TABLE IF NOT EXISTS students (
    roll_no INT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    stream VARCHAR(20),
    marks INT
);

ALTER TABLE students ADD COLUMN IF NOT EXISTS grade VARCHAR(5);

INSERT INTO students (roll_no, name, stream, marks, grade) VALUES
(101, 'Aarav', 'Science', 94, 'A1'),
(102, 'Diya', 'Commerce', 89, 'A2'),
(103, 'Rohan', 'Science', 76, 'B1')
ON DUPLICATE KEY UPDATE marks = VALUES(marks), grade = VALUES(grade);

SELECT roll_no, name, stream, marks, grade
FROM students
WHERE marks >= 80
ORDER BY marks DESC;
`,
  },
  {
    name: "db_connect.py",
    language: "python",
    content: `# Class 12 Practice: Python + MySQL Connectivity
# Uses the Cloud API Runner to connect to your MySQL database.

import mysql.connector

# In PySQL Studio, the cloud runner automatically provides
# your configured connection when using get_connection() or mysql.connector.connect()
conn = get_connection()
cursor = conn.cursor()

cursor.execute("SHOW TABLES")
tables = cursor.fetchall()
print("Tables in database:", tables)

cursor.close()
conn.close()
`,
  },
];

export const CLASS12_LESSONS: LessonItem[] = [
  {
    id: "txt-file-handling",
    category: "Python File Handling",
    title: "1. Text Files (.txt) — Write & Count Vowels",
    description: "Create a text file, read its contents, and count vowels & lines.",
    targetFile: "text_vowels.py",
    language: "python",
    code: `# Write a program to create 'story.txt' and count vowels
with open("story.txt", "w") as f:
    f.write("Python is easy to learn.\\n")
    f.write("File handling works right in your browser!\\n")

vowels = "aeiouAEIOU"
vowel_count = 0

with open("story.txt", "r") as f:
    content = f.read()
    for ch in content:
        if ch in vowels:
            vowel_count += 1

print("File Content:\\n" + content)
print("Total Vowels:", vowel_count)
`,
  },
  {
    id: "csv-file-handling",
    category: "Python File Handling",
    title: "2. CSV Files (.csv) — Write & Search Records",
    description: "Use Python's csv module to store and filter student records.",
    targetFile: "csv_practice.py",
    language: "python",
    code: `import csv

# Writing records to students.csv
rows = [
    ["RollNo", "Name", "Marks"],
    [1, "Ananya", 95],
    [2, "Kabir", 78],
    [3, "Meera", 88],
]

with open("students.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)

# Reading and filtering marks > 80
print("Students scoring > 80:")
with open("students.csv", "r") as f:
    reader = csv.reader(f)
    header = next(reader)
    for row in reader:
        if int(row[2]) > 80:
            print(f"Roll {row[0]}: {row[1]} ({row[2]} marks)")
`,
  },
  {
    id: "binary-pickle-handling",
    category: "Python File Handling",
    title: "3. Binary Files (.dat) — Pickle Dump & Load",
    description: "Store and read Python dictionaries in a binary .dat file using pickle.",
    targetFile: "binary_pickle.py",
    language: "python",
    code: `import pickle

records = [
    {"emp_id": 101, "name": "Riya", "salary": 55000},
    {"emp_id": 102, "name": "Vikram", "salary": 62000},
]

# Dump to binary file
with open("employee.dat", "wb") as f:
    pickle.dump(records, f)

# Load from binary file
with open("employee.dat", "rb") as f:
    loaded = pickle.load(f)

print("Loaded Binary Records:")
for emp in loaded:
    print(emp)
`,
  },
  {
    id: "stack-ds",
    category: "Python Core",
    title: "4. Stack (LIFO) — Push, Pop & Display",
    description: "Implement a Stack using Python lists (Class 12 Data Structures).",
    targetFile: "stack_demo.py",
    language: "python",
    code: `stack = []

def push(item):
    stack.append(item)
    print(f"Pushed: {item}")

def pop_item():
    if not stack:
        print("Stack Underflow!")
        return None
    val = stack.pop()
    print(f"Popped: {val}")
    return val

push(10)
push(20)
push(30)
print("Current Stack:", stack)
pop_item()
print("Stack after pop:", stack)
`,
  },
  {
    id: "mysql-ddl",
    category: "MySQL DDL & DML",
    title: "5. MySQL DDL — Create DB, Table & Alter",
    description: "Practice CREATE DATABASE, CREATE TABLE, and ALTER TABLE.",
    targetFile: "ddl_practice.sql",
    language: "sql",
    code: `CREATE DATABASE IF NOT EXISTS library;
USE library;

CREATE TABLE IF NOT EXISTS books (
    book_id INT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    author VARCHAR(60),
    price DECIMAL(8, 2)
);

-- Alter table to add a new column
ALTER TABLE books ADD COLUMN IF NOT EXISTS copies INT DEFAULT 1;

DESCRIBE books;
`,
  },
  {
    id: "mysql-dml-groupby",
    category: "MySQL DDL & DML",
    title: "6. MySQL DML — Insert, Update & Group By",
    description: "Insert rows, update values, and run aggregate GROUP BY queries.",
    targetFile: "dml_practice.sql",
    language: "sql",
    code: `USE school;

INSERT INTO students (roll_no, name, stream, marks, grade) VALUES
(104, 'Sneha', 'Commerce', 91, 'A1'),
(105, 'Arjun', 'Humanities', 84, 'A2')
ON DUPLICATE KEY UPDATE marks = VALUES(marks);

UPDATE students SET marks = marks + 2 WHERE roll_no = 103;

SELECT stream, COUNT(*) AS total_students, AVG(marks) AS avg_marks
FROM students
GROUP BY stream
ORDER BY avg_marks DESC;
`,
  },
  {
    id: "python-mysql-crud",
    category: "Python + MySQL",
    title: "7. Python + MySQL — Insert & Fetch Rows",
    description: "Connect Python to MySQL, insert a record, and fetch results.",
    targetFile: "python_mysql_crud.py",
    language: "python",
    code: `# Runs on Cloud API Runner (connected to your MySQL DB)
conn = get_connection()
cursor = conn.cursor()

cursor.execute("USE school")
cursor.execute(
    "INSERT INTO students (roll_no, name, stream, marks, grade) "
    "VALUES (%s, %s, %s, %s, %s) "
    "ON DUPLICATE KEY UPDATE marks = VALUES(marks)",
    (106, "Kiran", "Science", 97, "A1")
)
conn.commit()

cursor.execute("SELECT roll_no, name, marks FROM students ORDER BY marks DESC")
for row in cursor.fetchall():
    print(row)

cursor.close()
conn.close()
`,
  },
];
