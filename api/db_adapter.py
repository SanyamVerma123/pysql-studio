import os
import sqlite3
from typing import Any


def get_db_provider() -> str:
    provider = os.getenv("DB_PROVIDER", "").strip().lower()
    if provider in ("mysql", "postgres", "demo"):
        return provider
    if os.getenv("TIDB_HOST") or os.getenv("MYSQL_HOST"):
        return "mysql"
    if os.getenv("SUPABASE_DB_URL"):
        return "postgres"
    return "demo"


def get_connection() -> Any:
    """Return a DB-API 2.0 connection for MySQL (TiDB Cloud), Supabase Postgres, or Demo SQLite."""
    provider = get_db_provider()

    if provider == "mysql":
        import pymysql

        host = os.getenv("TIDB_HOST") or os.getenv("MYSQL_HOST", "localhost")
        port = int(os.getenv("TIDB_PORT") or os.getenv("MYSQL_PORT", "4000"))
        user = os.getenv("TIDB_USER") or os.getenv("MYSQL_USER", "root")
        password = os.getenv("TIDB_PASSWORD") or os.getenv("MYSQL_PASSWORD", "")
        database = os.getenv("TIDB_DATABASE") or os.getenv("MYSQL_DATABASE", "test")
        use_ssl = os.getenv("MYSQL_SSL", "true").lower() != "false"

        ssl_config = {"ssl": {}} if use_ssl else {}
        return pymysql.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            database=database,
            autocommit=False,
            **ssl_config,
        )

    if provider == "postgres":
        import psycopg

        conn_str = os.environ["SUPABASE_DB_URL"]
        return psycopg.connect(conn_str)

    # Local in-memory/file SQLite demo fallback when cloud env vars are not yet configured
    db_path = os.getenv("DEMO_SQLITE_PATH", "/tmp/pysql_demo.db")
    conn = sqlite3.connect(db_path, check_same_thread=False)
    return conn
