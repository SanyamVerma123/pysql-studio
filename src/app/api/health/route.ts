import { NextResponse } from "next/server";
import { getMysqlConnection } from "@/lib/mysql";

export async function GET() {
  let conn;
  try {
    conn = await getMysqlConnection();
    await conn.ping();
    return NextResponse.json({ ok: true, provider: "mysql" });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        provider: "mysql",
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
