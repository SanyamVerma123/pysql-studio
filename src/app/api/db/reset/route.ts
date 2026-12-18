import { NextResponse } from "next/server";
import { getMysqlConnection } from "@/lib/mysql";

export async function POST() {
  let conn;
  try {
    conn = await getMysqlConnection();
    await conn.query("CREATE DATABASE IF NOT EXISTS school");
    await conn.query("USE school");
    await conn.query("DROP TABLE IF EXISTS students");
    await conn.query(`
      CREATE TABLE students (
        roll_no INT PRIMARY KEY,
        name VARCHAR(50) NOT NULL,
        stream VARCHAR(20),
        marks INT,
        grade VARCHAR(5)
      )
    `);
    await conn.query(`
      INSERT INTO students (roll_no, name, stream, marks, grade) VALUES
      (101, 'Aarav', 'Science', 94, 'A1'),
      (102, 'Diya', 'Commerce', 89, 'A2'),
      (103, 'Rohan', 'Science', 76, 'B1')
    `);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
