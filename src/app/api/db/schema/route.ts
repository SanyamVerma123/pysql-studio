import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getMysqlConnection } from "@/lib/mysql";

const SYSTEM_DBS = new Set([
  "information_schema",
  "mysql",
  "performance_schema",
  "sys",
  "metrics_schema",
  "inspection_schema",
]);

export async function GET() {
  let conn;
  try {
    conn = await getMysqlConnection();
    const [dbRows] = await conn.query<RowDataPacket[]>("SHOW DATABASES");
    const userDbs = dbRows
      .map((r) => String(Object.values(r)[0]))
      .filter((db) => !SYSTEM_DBS.has(db.toLowerCase()));

    const tablesOut = [];
    for (const db of userDbs) {
      const [tblRows] = await conn.query<RowDataPacket[]>(
        `SHOW TABLES FROM \`${db}\``
      );
      for (const tblRow of tblRows) {
        const tblName = String(Object.values(tblRow)[0]);
        const [colRows] = await conn.query<RowDataPacket[]>(
          `DESCRIBE \`${db}\`.\`${tblName}\``
        );
        tablesOut.push({
          table: `${db}.${tblName}`,
          columns: colRows.map((c) => ({
            name: String(c.Field),
            type: String(c.Type),
            nullable: String(c.Null),
            key: String(c.Key || ""),
          })),
        });
      }
    }

    return NextResponse.json({
      ok: true,
      provider: "mysql",
      tables: tablesOut,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        provider: "mysql",
        tables: [],
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
