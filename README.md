# PySQL Studio — Class 12 Python & MySQL Web IDE

A browser-based, VS Code-style learning IDE built for **Class 12 Computer Science** practice—usable from any phone, tablet, Chromebook, or desktop browser with **zero local setup**.

## Features
- **VS Code-Style Workbench**: Activity Bar, Explorer, Class 12 Lessons, MySQL Schema Explorer, Multi-tab Monaco Editor, Terminal/Output, Query Results grid, and Dark/Light themes.
- **In-Browser Python (Pyodide WASM)**: Runs Python 3 instantaneously in the browser, including **Class 12 File Handling** (`.txt`, `.csv`, and `.dat` binary/`pickle` files) with virtual filesystem sync back to the Explorer sidebar.
- **Cloud MySQL + Python Runner (FastAPI)**: Runs `CREATE DATABASE`, `CREATE TABLE`, `ALTER TABLE`, `INSERT`, `UPDATE`, `DELETE`, `SELECT`, `GROUP BY`, and **`mysql.connector`** Python scripts against a free **TiDB Cloud Serverless** MySQL 8.0 database (with optional **Supabase** PostgreSQL fallback).

## Free Cloud Setup (No Computer Needed)
1. **Push to GitHub**: Upload/push this repository to your GitHub account.
2. **Create Free MySQL Database (TiDB Cloud Serverless)**:
   - Sign up at [tidbcloud.com](https://tidbcloud.com) (free Serverless tier, no credit card required).
   - Create a cluster and copy your `TIDB_HOST`, `TIDB_PORT` (`4000`), `TIDB_USER`, `TIDB_PASSWORD`, and `TIDB_DATABASE`.
3. **Deploy on Vercel**:
   - Import your GitHub repo on [vercel.com](https://vercel.com).
   - Add the environment variables from `.env.example` in **Project Settings → Environment Variables**.
   - Click **Deploy**! Every future push to GitHub will auto-deploy.
