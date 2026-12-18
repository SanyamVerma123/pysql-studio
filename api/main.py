import contextlib
import io
import sys
import threading
import time
import types
from typing import Any, List, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from api.db_adapter import get_connection, get_db_provider

app = FastAPI(title="PySQL Studio API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SqlRequest(BaseModel):
    sql: str


class PythonRequest(BaseModel):
    code: str


def split_sql_statements(sql: str) -> List[str]:
    """Split a SQL script into individual non-empty statements, stripping line comments."""
    cleaned_lines = []
    for line in sql.splitlines():
        stripped = line.strip()
        if stripped.startswith("--") or stripped.startswith("#"):
            continue
        cleaned_lines.append(line)
    joined = "\n".join(cleaned_lines)
    return [stmt.strip() for stmt in joined.split(";") if stmt.strip()]


@app.get("/api/health")
def health() -> dict[str, Any]:
    provider = get_db_provider()
    try:
        conn = get_connection()
        conn.close()
        return {"ok": True, "provider": provider}
    except Exception as exc:
        return {"ok": False, "provider": provider, "error": str(exc)}


@app.post("/api/sql/execute")
def execute_sql(req: SqlRequest) -> dict[str, Any]:
    start = time.perf_counter()
    statements = split_sql_statements(req.sql)
    if not statements:
        return {"ok": True, "results": [], "duration_ms": 0}

    results: List[dict[str, Any]] = []
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        for stmt in statements:
            cursor.execute(stmt)
            if cursor.description:
                columns = [desc[0] for desc in cursor.description]
                rows = [list(row) for row in cursor.fetchall()]
                results.append(
                    {
                        "statement": stmt,
                        "columns": columns,
                        "rows": rows,
                        "affected_rows": len(rows),
                    }
                )
            else:
                results.append(
                    {
                        "statement": stmt,
                        "columns": [],
                        "rows": [],
                        "affected_rows": max(cursor.rowcount, 0),
                        "message": "Query OK",
                    }
                )
        conn.commit()
        cursor.close()
        duration_ms = round((time.perf_counter() - start) * 1000)
        return {"ok": True, "results": results, "duration_ms": duration_ms}
    except Exception as exc:
        if conn is not None:
            try:
                conn.rollback()
            except Exception:
                pass
        duration_ms = round((time.perf_counter() - start) * 1000)
        return {
            "ok": False,
            "results": results,
            "duration_ms": duration_ms,
            "error": str(exc),
        }
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass


@app.post("/api/python/execute")
def execute_python(req: PythonRequest) -> dict[str, Any]:
    start = time.perf_counter()
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()

    # Provide a mysql.connector shim that routes .connect() to the configured cloud DB
    mysql_mod = types.ModuleType("mysql")
    connector_mod = types.ModuleType("mysql.connector")
    connector_mod.connect = lambda **kwargs: get_connection()  # type: ignore[attr-defined]
    mysql_mod.connector = connector_mod  # type: ignore[attr-defined]

    exec_globals: dict[str, Any] = {
        "__name__": "__main__",
        "get_connection": get_connection,
    }

    error_holder: List[Optional[str]] = [None]

    def runner() -> None:
        prev_mysql = sys.modules.get("mysql")
        prev_conn = sys.modules.get("mysql.connector")
        sys.modules["mysql"] = mysql_mod
        sys.modules["mysql.connector"] = connector_mod
        try:
            with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(
                stderr_buf
            ):
                exec(compile(req.code, "<web_ide>", "exec"), exec_globals)
        except Exception as exc:
            error_holder[0] = f"{type(exc).__name__}: {exc}"
        finally:
            if prev_mysql is not None:
                sys.modules["mysql"] = prev_mysql
            else:
                sys.modules.pop("mysql", None)
            if prev_conn is not None:
                sys.modules["mysql.connector"] = prev_conn
            else:
                sys.modules.pop("mysql.connector", None)

    thread = threading.Thread(target=runner, daemon=True)
    thread.start()
    thread.join(timeout=5.0)

    duration_ms = round((time.perf_counter() - start) * 1000)
    if thread.is_alive():
        return {
            "ok": False,
            "stdout": stdout_buf.getvalue(),
            "stderr": "TimeoutError: Execution exceeded 5.0s limit.",
            "duration_ms": duration_ms,
        }

    stderr_text = stderr_buf.getvalue()
    if error_holder[0]:
        stderr_text = (stderr_text + "\n" + error_holder[0]).strip()

    return {
        "ok": error_holder[0] is None,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_text,
        "duration_ms": duration_ms,
    }


@app.get("/api/db/schema")
def get_schema() -> dict[str, Any]:
    provider = get_db_provider()
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        tables_out: List[dict[str, Any]] = []

        if provider == "mysql":
            cursor.execute("SHOW TABLES")
            table_names = [row[0] for row in cursor.fetchall()]
            for tbl in table_names:
                cursor.execute(f"DESCRIBE `{tbl}`")
                cols = [
                    {
                        "name": r[0],
                        "type": str(r[1]),
                        "nullable": str(r[2]),
                        "key": str(r[3]),
                    }
                    for r in cursor.fetchall()
                ]
                tables_out.append({"table": tbl, "columns": cols})
        elif provider == "postgres":
            cursor.execute(
                "SELECT table_name FROM information_schema.tables "
                "WHERE table_schema = 'public' ORDER BY table_name"
            )
            table_names = [row[0] for row in cursor.fetchall()]
            for tbl in table_names:
                cursor.execute(
                    "SELECT column_name, data_type, is_nullable "
                    "FROM information_schema.columns "
                    "WHERE table_schema = 'public' AND table_name = %s",
                    (tbl,),
                )
                cols = [
                    {
                        "name": r[0],
                        "type": str(r[1]),
                        "nullable": str(r[2]),
                        "key": "",
                    }
                    for r in cursor.fetchall()
                ]
                tables_out.append({"table": tbl, "columns": cols})
        else:
            cursor.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            )
            table_names = [row[0] for row in cursor.fetchall()]
            for tbl in table_names:
                cursor.execute(f"PRAGMA table_info('{tbl}')")
                cols = [
                    {
                        "name": r[1],
                        "type": str(r[2]),
                        "nullable": "NO" if r[3] else "YES",
                        "key": "PRI" if r[5] else "",
                    }
                    for r in cursor.fetchall()
                ]
                tables_out.append({"table": tbl, "columns": cols})

        cursor.close()
        return {"ok": True, "provider": provider, "tables": tables_out}
    except Exception as exc:
        return {"ok": False, "provider": provider, "tables": [], "error": str(exc)}
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass


@app.post("/api/db/reset")
def reset_database() -> dict[str, Any]:
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("DROP TABLE IF EXISTS students")
        cursor.execute(
            """
            CREATE TABLE students (
                roll_no INT PRIMARY KEY,
                name VARCHAR(50) NOT NULL,
                stream VARCHAR(20),
                marks INT,
                grade VARCHAR(5)
            )
            """
        )
        cursor.execute(
            """
            INSERT INTO students (roll_no, name, stream, marks, grade) VALUES
            (101, 'Aarav', 'Science', 94, 'A1'),
            (102, 'Diya', 'Commerce', 89, 'A2'),
            (103, 'Rohan', 'Science', 76, 'B1')
            """
        )
        conn.commit()
        cursor.close()
        return {"ok": True}
    except Exception as exc:
        return {"ok": False, "error": str(exc)}
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass
