import { NextRequest, NextResponse } from "next/server";
import type { FieldPacket, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getMysqlConnection, splitSqlStatements } from "@/lib/mysql";

export async function POST(req: NextRequest) {
  const start = performance.now();
  let conn;
  try {
    const body = (await req.json()) as { sql?: string };
    const statements = splitSqlStatements(body.sql || "");
    if (statements.length === 0) {
      return NextResponse.json({ ok: true, results: [], duration_ms: 0 });
    }

    conn = await getMysqlConnection();
    const results = [];

    for (const stmt of statements) {
      const [rows, fields] = await conn.query(stmt);
      if (Array.isArray(rows)) {
        const fieldList = (fields || []) as FieldPacket[];
        const columns = fieldList.map((f) => f.name);
        const rowArrays = (rows as RowDataPacket[]).map((r) =>
          columns.map((col) => r[col])
        );
        results.push({
          statement: stmt,
          columns,
          rows: rowArrays,
          affected_rows: rowArrays.length,
        });
      } else {
        const header = rows as ResultSetHeader;
        results.push({
          statement: stmt,
          columns: [],
          rows: [],
          affected_rows: header.affectedRows ?? 0,
          message: "Query OK",
        });
      }
    }

    return NextResponse.json({
      ok: true,
      results,
      duration_ms: Math.round(performance.now() - start),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        results: [],
        duration_ms: Math.round(performance.now() - start),
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 400 }
    );
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
