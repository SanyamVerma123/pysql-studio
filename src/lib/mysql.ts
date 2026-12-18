import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

function getCaCert(): string | undefined {
  const caPath =
    process.env.MYSQL_CA_PATH ||
    path.join(process.cwd(), "certs", "isrgrootx1.pem");
  if (fs.existsSync(caPath)) {
    return fs.readFileSync(caPath, "utf8");
  }
  return undefined;
}

export async function getMysqlConnection() {
  const host = process.env.TIDB_HOST || process.env.MYSQL_HOST || "localhost";
  const port = Number(process.env.TIDB_PORT || process.env.MYSQL_PORT || "4000");
  const user = process.env.TIDB_USER || process.env.MYSQL_USER || "root";
  const password = process.env.TIDB_PASSWORD || process.env.MYSQL_PASSWORD || "";
  const database = process.env.TIDB_DATABASE || process.env.MYSQL_DATABASE || "test";
  const useSsl = process.env.MYSQL_SSL !== "false";
  const ca = useSsl ? getCaCert() : undefined;

  return mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    ssl: useSsl
      ? {
          minVersion: "TLSv1.2",
          rejectUnauthorized: true,
          ...(ca ? { ca } : {}),
        }
      : undefined,
  });
}

export function splitSqlStatements(sql: string): string[] {
  const cleanedLines = sql
    .split(/\r?\n/)
    .filter((line) => {
      const s = line.trim();
      return !s.startsWith("--") && !s.startsWith("#");
    })
    .join("\n");

  return cleanedLines
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}
