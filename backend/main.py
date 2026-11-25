"""Nebula Store API — FastAPI + SQLite."""
from __future__ import annotations

import json
import os
import random
import re
import sqlite3
import subprocess
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from typing import Literal, Optional

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from seed import APPS, CATEGORIES, REVIEW_AUTHORS, REVIEW_SNIPPETS

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "nebula.db"
DIST_DIR = BASE_DIR.parent / "frontend" / "dist"
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".exe", ".msi", ".msix", ".appx", ".zip"}
MAX_UPLOAD_BYTES = 4 * 1024 * 1024 * 1024  # 4 GB
CATEGORY_SLUGS = {category["slug"] for category in CATEGORIES}
GRADIENTS = [
    ("#7C5CFF", "#5B3BE0"),
    ("#22D3EE", "#0EA5E9"),
    ("#F472B6", "#DB2777"),
    ("#FBBF24", "#F97316"),
    ("#34D399", "#059669"),
    ("#FB7185", "#E11D48"),
]

app = FastAPI(title="Nebula Store API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------------------------------- db


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = connect()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS apps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            developer TEXT NOT NULL,
            tagline TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            icon TEXT NOT NULL,
            color_from TEXT NOT NULL,
            color_to TEXT NOT NULL,
            rating REAL NOT NULL,
            ratings_count INTEGER NOT NULL,
            downloads INTEGER NOT NULL,
            size_mb INTEGER NOT NULL,
            age_rating TEXT NOT NULL,
            price REAL NOT NULL DEFAULT 0,
            featured INTEGER NOT NULL DEFAULT 0,
            editors_choice INTEGER NOT NULL DEFAULT 0,
            whats_new TEXT NOT NULL,
            tags TEXT NOT NULL,
            highlights TEXT NOT NULL,
            version TEXT NOT NULL,
            updated TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS state (
            app_id INTEGER PRIMARY KEY REFERENCES apps(id),
            installed INTEGER NOT NULL DEFAULT 0,
            wishlist INTEGER NOT NULL DEFAULT 0,
            installed_at TEXT
        );
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            app_id INTEGER NOT NULL REFERENCES apps(id),
            author TEXT NOT NULL,
            avatar TEXT NOT NULL,
            rating INTEGER NOT NULL,
            text TEXT NOT NULL,
            date TEXT NOT NULL,
            helpful INTEGER NOT NULL DEFAULT 0
        );
        """
    )

    # Migrate older databases that predate native app uploads.
    existing = {row["name"] for row in cur.execute("PRAGMA table_info(apps)").fetchall()}
    for column, ddl in (
        ("file_path", "TEXT"),
        ("file_name", "TEXT"),
        ("file_size", "INTEGER"),
        ("file_kind", "TEXT"),
    ):
        if column not in existing:
            cur.execute(f"ALTER TABLE apps ADD COLUMN {column} {ddl}")

    if cur.execute("SELECT COUNT(*) AS n FROM apps").fetchone()["n"] == 0:
        for index, item in enumerate(APPS):
            downloads = item["installs"]
            ratings_count = max(1_500, int(downloads * (0.012 + item["rating"] / 260)))
            highlights = [
                {"title": h[0], "caption": h[1], "emoji": h[2]}
                for h in item["highlights"]
            ]
            created = (datetime(2024, 1, 1) + timedelta(days=index * 17)).strftime("%Y-%m-%d")
            cur.execute(
                """INSERT INTO apps (slug, name, developer, tagline, description, category,
                    icon, color_from, color_to, rating, ratings_count, downloads, size_mb,
                    age_rating, price, featured, editors_choice, whats_new, tags, highlights,
                    version, updated, created_at)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                (
                    item["slug"], item["name"], item["dev"], item["tagline"], item["desc"],
                    item["cat"], item["icon"], item["from"], item["to"], item["rating"],
                    ratings_count, downloads, item["size"], item["age"], item["price"],
                    int(item["featured"]), int(item["choice"]), item["whats_new"],
                    json.dumps(item["tags"]), json.dumps(highlights), item["version"],
                    item["updated"], created,
                ),
            )

        # Seed a handful of reviews per app.
        rows = cur.execute("SELECT id, rating FROM apps").fetchall()
        rng = random.Random(7)
        for row in rows:
            picks = rng.sample(REVIEW_SNIPPETS, k=3)
            reviewers = rng.sample(REVIEW_AUTHORS, k=3)
            for (rating, text, date), (author, avatar) in zip(picks, reviewers):
                cur.execute(
                    "INSERT INTO reviews (app_id, author, avatar, rating, text, date, helpful) VALUES (?,?,?,?,?,?,?)",
                    (row["id"], author, avatar, rating, text, date, rng.randint(2, 240)),
                )

        # A small starter library so the install experience feels alive.
        for slug in ("pulse", "notely", "waveform"):
            cur.execute(
                "UPDATE state SET installed = 1, installed_at = ? WHERE app_id = (SELECT id FROM apps WHERE slug = ?)",
                (datetime.now().isoformat(timespec="seconds"), slug),
            )
            # state rows may not exist yet — insert fallback
            if cur.rowcount == 0:
                cur.execute(
                    """INSERT INTO state (app_id, installed, installed_at)
                       SELECT id, 1, ? FROM apps WHERE slug = ?""",
                    (datetime.now().isoformat(timespec="seconds"), slug),
                )
    conn.commit()
    conn.close()


@app.on_event("startup")
def on_startup() -> None:
    init_db()


# ------------------------------------------------------------------ serializers

APP_COLUMNS = """
    a.*, COALESCE(s.installed, 0) AS installed, COALESCE(s.wishlist, 0) AS wishlist,
    (SELECT COUNT(*) FROM reviews r WHERE r.app_id = a.id) AS review_count
"""


def serialize_app(row: sqlite3.Row, *, detail: bool = False) -> dict:
    data = {
        "id": row["id"],
        "slug": row["slug"],
        "name": row["name"],
        "developer": row["developer"],
        "tagline": row["tagline"],
        "description": row["description"],
        "category": row["category"],
        "icon": row["icon"],
        "colorFrom": row["color_from"],
        "colorTo": row["color_to"],
        "rating": round(row["rating"], 1),
        "ratingsCount": row["ratings_count"],
        "downloads": row["downloads"],
        "sizeMb": row["size_mb"],
        "ageRating": row["age_rating"],
        "price": row["price"],
        "featured": bool(row["featured"]),
        "editorsChoice": bool(row["editors_choice"]),
        "whatsNew": row["whats_new"],
        "tags": json.loads(row["tags"]),
        "highlights": json.loads(row["highlights"]),
        "version": row["version"],
        "updated": row["updated"],
        "createdAt": row["created_at"],
        "installed": bool(row["installed"]),
        "wishlist": bool(row["wishlist"]),
        "reviewCount": row["review_count"],
        "native": bool(row["file_path"]),
        "fileName": row["file_name"],
        "fileSize": row["file_size"],
        "fileKind": row["file_kind"],
    }
    if detail:
        data["screenshots"] = [
            {
                "title": h["title"],
                "caption": h["caption"],
                "emoji": h["emoji"],
                "colorFrom": data["colorFrom"],
                "colorTo": data["colorTo"],
            }
            for h in data["highlights"]
        ]
    return data


def fetch_apps(
    *,
    where: str = "1=1",
    params: tuple = (),
    order: str = "a.downloads DESC",
    limit: Optional[int] = None,
) -> list[dict]:
    conn = connect()
    sql = f"SELECT {APP_COLUMNS} FROM apps a LEFT JOIN state s ON s.app_id = a.id WHERE {where} ORDER BY {order}"
    if limit:
        sql += f" LIMIT {int(limit)}"
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return [serialize_app(r) for r in rows]


def fetch_app(slug: str) -> dict:
    conn = connect()
    row = conn.execute(
        f"SELECT {APP_COLUMNS} FROM apps a LEFT JOIN state s ON s.app_id = a.id WHERE a.slug = ?",
        (slug,),
    ).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="App not found")
    return serialize_app(row, detail=True)


# ------------------------------------------------------------------ file helpers


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "app"


def unique_slug(conn: sqlite3.Connection, name: str) -> str:
    base = slugify(name)
    candidate = base
    suffix = 2
    while conn.execute("SELECT 1 FROM apps WHERE slug = ?", (candidate,)).fetchone():
        candidate = f"{base}-{suffix}"
        suffix += 1
    return candidate


def resolve_upload(relative_path: Optional[str]) -> Path:
    """Resolve a stored upload path, refusing anything outside uploads/."""
    if not relative_path:
        raise HTTPException(status_code=404, detail="This app has no installer file")
    root = UPLOAD_DIR.resolve()
    path = (BASE_DIR / relative_path).resolve()
    if root not in path.parents or not path.is_file():
        raise HTTPException(status_code=404, detail="Installer file is missing")
    return path


def native_row_or_404(slug: str) -> sqlite3.Row:
    conn = connect()
    row = conn.execute(
        "SELECT id, name, slug, file_path, file_name FROM apps WHERE slug = ?", (slug,)
    ).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="App not found")
    if not row["file_path"]:
        raise HTTPException(status_code=400, detail="This app is a demo listing without a file")
    return row


def human_size(num_bytes: int) -> str:
    size = float(num_bytes)
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if size < 1024 or unit == "TB":
            return f"{size:.1f} {unit}" if unit != "B" else f"{int(size)} B"
        size /= 1024
    return f"{size:.1f} TB"



# ---------------------------------------------------------------------- models


class InstallPayload(BaseModel):
    installed: bool


class ReviewPayload(BaseModel):
    author: str = Field(min_length=1, max_length=60)
    rating: int = Field(ge=1, le=5)
    text: str = Field(min_length=2, max_length=1000)


# --------------------------------------------------------------------- routes


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "time": datetime.now().isoformat(timespec="seconds")}


@app.get("/api/bootstrap")
def bootstrap() -> dict:
    """Everything the home screen needs, in one round trip."""
    conn = connect()
    counts = {
        r["category"]: r["n"]
        for r in conn.execute(
            "SELECT category, COUNT(*) AS n FROM apps GROUP BY category"
        ).fetchall()
    }
    review_total = conn.execute("SELECT COUNT(*) AS n FROM reviews").fetchone()["n"]
    totals = conn.execute(
        "SELECT COUNT(*) AS apps, SUM(downloads) AS downloads, COUNT(DISTINCT developer) AS devs FROM apps"
    ).fetchone()
    conn.close()

    categories = [
        {**cat, "count": counts.get(cat["slug"], 0)} for cat in CATEGORIES
    ]
    hero_rows = fetch_apps(where="a.featured = 1", order="a.rating DESC", limit=5)
    if len(hero_rows) < 3:
        hero_rows = fetch_apps(order="a.downloads DESC", limit=5)

    top_charts = fetch_apps(order="a.downloads DESC", limit=5)
    trending = fetch_apps(order="a.downloads DESC", limit=12)
    new_releases = fetch_apps(order="a.updated DESC", limit=12)
    editors_choice = fetch_apps(where="a.editors_choice = 1", order="a.rating DESC", limit=10)
    hidden_gems = fetch_apps(
        where="a.downloads < 20000000 AND a.rating >= 4.4",
        order="a.rating DESC",
        limit=10,
    )

    total_downloads = sum(a["downloads"] for a in trending)
    return {
        "hero": hero_rows,
        "categories": categories,
        "topCharts": top_charts,
        "trending": trending,
        "newReleases": new_releases,
        "editorsChoice": editors_choice,
        "hiddenGems": hidden_gems,
        "nativeApps": fetch_apps(
            where="a.file_path IS NOT NULL", order="a.created_at DESC", limit=8
        ),
        "stats": {
            "apps": totals["apps"],
            "downloads": totals["downloads"],
            "developers": totals["devs"],
        },
        "featuredReviewCount": review_total,
    }


@app.get("/api/apps")
def list_apps(
    q: str = "",
    category: Optional[str] = None,
    sort: Literal["relevance", "rating", "downloads", "newest", "name"] = "relevance",
    native: Optional[bool] = None,
    limit: int = Query(60, ge=1, le=200),
    offset: int = Query(0, ge=0),
) -> dict:
    clauses: list[str] = []
    params: list = []
    if q.strip():
        needle = f"%{q.strip().lower()}%"
        clauses.append(
            "(LOWER(a.name) LIKE ? OR LOWER(a.developer) LIKE ? OR LOWER(a.tagline) LIKE ? OR LOWER(a.category) LIKE ? OR LOWER(a.tags) LIKE ?)"
        )
        params.extend([needle] * 5)
    if category:
        clauses.append("a.category = ?")
        params.append(category)
    if native is True:
        clauses.append("a.file_path IS NOT NULL")
    elif native is False:
        clauses.append("a.file_path IS NULL")

    order_map = {
        "relevance": "a.downloads DESC",
        "rating": "a.rating DESC, a.ratings_count DESC",
        "downloads": "a.downloads DESC",
        "newest": "a.updated DESC",
        "name": "a.name COLLATE NOCASE ASC",
    }
    where = " AND ".join(clauses) if clauses else "1=1"
    results = fetch_apps(where=where, params=tuple(params), order=order_map[sort])
    total = len(results)
    page = results[offset : offset + limit]
    return {"apps": page, "total": total, "offset": offset, "limit": limit}


@app.get("/api/apps/{slug}")
def get_app(slug: str) -> dict:
    data = fetch_app(slug)
    conn = connect()
    reviews = conn.execute(
        "SELECT * FROM reviews WHERE app_id = ? ORDER BY id DESC LIMIT 12",
        (data["id"],),
    ).fetchall()
    conn.close()
    data["reviews"] = [
        {
            "id": r["id"],
            "author": r["author"],
            "avatar": r["avatar"],
            "rating": r["rating"],
            "text": r["text"],
            "date": r["date"],
            "helpful": r["helpful"],
        }
        for r in reviews
    ]
    data["similar"] = fetch_apps(
        where="a.category = ? AND a.id != ?",
        params=(data["category"], data["id"]),
        order="a.rating DESC",
        limit=6,
    )
    return data


@app.get("/api/categories")
def get_categories() -> list[dict]:
    conn = connect()
    counts = {
        r["category"]: r["n"]
        for r in conn.execute(
            "SELECT category, COUNT(*) AS n FROM apps GROUP BY category"
        ).fetchall()
    }
    conn.close()
    return [{**cat, "count": counts.get(cat["slug"], 0)} for cat in CATEGORIES]


@app.get("/api/library")
def library() -> list[dict]:
    return fetch_apps(where="s.installed = 1", order="s.installed_at DESC")


@app.get("/api/wishlist")
def wishlist() -> list[dict]:
    return fetch_apps(where="s.wishlist = 1", order="a.name COLLATE NOCASE ASC")


def _ensure_state(conn: sqlite3.Connection, app_id: int) -> None:
    exists = conn.execute("SELECT 1 FROM state WHERE app_id = ?", (app_id,)).fetchone()
    if not exists:
        conn.execute(
            "INSERT INTO state (app_id, installed, wishlist) VALUES (?, 0, 0)", (app_id,)
        )


@app.post("/api/apps/{slug}/install")
def set_installed(slug: str, payload: InstallPayload) -> dict:
    conn = connect()
    row = conn.execute(
        "SELECT id, downloads, file_path FROM apps WHERE slug = ?", (slug,)
    ).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="App not found")
    _ensure_state(conn, row["id"])
    previously = conn.execute(
        "SELECT installed FROM state WHERE app_id = ?", (row["id"],)
    ).fetchone()["installed"]
    downloads = row["downloads"]
    if payload.installed and not previously and not row["file_path"]:
        downloads += 1
        conn.execute("UPDATE apps SET downloads = ? WHERE id = ?", (downloads, row["id"]))
    conn.execute(
        "UPDATE state SET installed = ?, installed_at = ? WHERE app_id = ?",
        (
            int(payload.installed),
            datetime.now().isoformat(timespec="seconds") if payload.installed else None,
            row["id"],
        ),
    )
    conn.commit()
    conn.close()
    return {"slug": slug, "installed": payload.installed, "downloads": downloads}


@app.post("/api/apps/{slug}/wishlist")
def toggle_wishlist(slug: str) -> dict:
    conn = connect()
    row = conn.execute("SELECT id FROM apps WHERE slug = ?", (slug,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="App not found")
    _ensure_state(conn, row["id"])
    current = conn.execute(
        "SELECT wishlist FROM state WHERE app_id = ?", (row["id"],)
    ).fetchone()["wishlist"]
    new_value = 0 if current else 1
    conn.execute("UPDATE state SET wishlist = ? WHERE app_id = ?", (new_value, row["id"]))
    conn.commit()
    conn.close()
    return {"slug": slug, "wishlist": bool(new_value)}


@app.post("/api/apps/{slug}/reviews")
def add_review(slug: str, payload: ReviewPayload) -> dict:
    conn = connect()
    row = conn.execute(
        "SELECT id, rating, ratings_count FROM apps WHERE slug = ?", (slug,)
    ).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="App not found")

    avatar = payload.author.strip()[0].upper()
    cur = conn.execute(
        "INSERT INTO reviews (app_id, author, avatar, rating, text, date, helpful) VALUES (?,?,?,?,?,?,0)",
        (row["id"], payload.author.strip(), avatar, payload.rating, payload.text.strip(), "Just now"),
    )
    new_count = row["ratings_count"] + 1
    new_rating = (row["rating"] * row["ratings_count"] + payload.rating) / new_count
    conn.execute(
        "UPDATE apps SET rating = ?, ratings_count = ? WHERE id = ?",
        (new_rating, new_count, row["id"]),
    )
    conn.commit()
    review_id = cur.lastrowid
    conn.close()
    return {
        "review": {
            "id": review_id,
            "author": payload.author.strip(),
            "avatar": avatar,
            "rating": payload.rating,
            "text": payload.text.strip(),
            "date": "Just now",
            "helpful": 0,
        },
        "rating": round(new_rating, 1),
        "ratingsCount": new_count,
    }


@app.post("/api/apps/upload", status_code=201)
async def upload_app(
    file: UploadFile = File(...),
    name: str = Form(...),
    developer: str = Form("Independent Studio"),
    tagline: str = Form(""),
    description: str = Form(""),
    category: str = Form("tools"),
    icon: str = Form("📦"),
    version: str = Form("1.0.0"),
    tags: str = Form(""),
    whats_new: str = Form(""),
    color_from: str = Form(""),
    color_to: str = Form(""),
) -> dict:
    """Accept a real Windows installer and publish it as a store listing."""
    original = Path(file.filename or "").name
    extension = Path(original).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Upload an .exe, .msi, .msix, .appx or .zip.",
        )

    clean_name = name.strip()
    if len(clean_name) < 2:
        raise HTTPException(status_code=422, detail="App name needs at least 2 characters")
    clean_developer = developer.strip() or "Independent Studio"
    clean_tagline = tagline.strip() or "A native Windows app, published on Nebula."
    clean_description = description.strip() or clean_tagline
    clean_version = version.strip() or "1.0.0"
    clean_category = category if category in CATEGORY_SLUGS else "tools"
    clean_icon = icon.strip()[:8] or "📦"

    conn = connect()
    slug = unique_slug(conn, clean_name)
    stored_name = f"{slug}-{uuid.uuid4().hex[:8]}{extension}"
    destination = UPLOAD_DIR / stored_name

    total = 0
    try:
        with destination.open("wb") as handle:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > MAX_UPLOAD_BYTES:
                    raise HTTPException(status_code=413, detail="Installer is larger than 4 GB")
                handle.write(chunk)
    except HTTPException:
        destination.unlink(missing_ok=True)
        conn.close()
        raise
    except OSError as exc:
        destination.unlink(missing_ok=True)
        conn.close()
        raise HTTPException(status_code=500, detail=f"Could not save the installer: {exc}") from exc
    finally:
        await file.close()

    if total == 0:
        destination.unlink(missing_ok=True)
        conn.close()
        raise HTTPException(status_code=400, detail="The uploaded file was empty")

    size_mb = max(1, round(total / (1024 * 1024)))
    tag_list = [part.strip() for part in re.split(r"[,\n]", tags) if part.strip()][:6]
    if not tag_list:
        tag_list = ["windows", "desktop", extension.lstrip(".")]
    display_name = original or f"{clean_name}{extension}"

    fallback_from, fallback_to = GRADIENTS[sum(ord(ch) for ch in clean_name) % len(GRADIENTS)]
    from_color = color_from.strip() or fallback_from
    to_color = color_to.strip() or fallback_to

    highlights = [
        {
            "title": "Native Windows build",
            "caption": f"A real {extension.lstrip('.').upper()} installer, hosted right here.",
            "emoji": "🪟",
        },
        {
            "title": "One-click download",
            "caption": "Grab the installer and run it on this laptop whenever you like.",
            "emoji": "⚡",
        },
        {
            "title": f"Made by {clean_developer}",
            "caption": "Published straight to your Nebula storefront.",
            "emoji": "🚀",
        },
    ]

    now = datetime.now()
    cur = conn.execute(
        """INSERT INTO apps (slug, name, developer, tagline, description, category,
            icon, color_from, color_to, rating, ratings_count, downloads, size_mb,
            age_rating, price, featured, editors_choice, whats_new, tags, highlights,
            version, updated, created_at, file_path, file_name, file_size, file_kind)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (
            slug,
            clean_name,
            clean_developer,
            clean_tagline,
            clean_description,
            clean_category,
            clean_icon,
            from_color,
            to_color,
            0.0,
            0,
            0,
            size_mb,
            "Everyone",
            0,
            0,
            0,
            whats_new.strip() or "First release on Nebula. Download it and give it a spin.",
            json.dumps(tag_list),
            json.dumps(highlights),
            clean_version,
            now.strftime("%b %d, %Y"),
            now.strftime("%Y-%m-%d"),
            f"uploads/{stored_name}",
            display_name,
            total,
            extension.lstrip("."),
        ),
    )
    conn.commit()
    conn.close()
    return fetch_app(slug)


@app.get("/api/apps/{slug}/download")
def download_app(slug: str):
    row = native_row_or_404(slug)
    path = resolve_upload(row["file_path"])
    conn = connect()
    conn.execute("UPDATE apps SET downloads = downloads + 1 WHERE id = ?", (row["id"],))
    conn.commit()
    conn.close()
    return FileResponse(
        path,
        filename=row["file_name"] or path.name,
        media_type="application/octet-stream",
    )


@app.post("/api/apps/{slug}/launch")
def launch_app(slug: str) -> dict:
    """Run the downloaded installer/app on this Windows machine."""
    row = native_row_or_404(slug)
    path = resolve_upload(row["file_path"])
    if not hasattr(os, "startfile"):
        raise HTTPException(status_code=400, detail="Launching is only supported on Windows")
    try:
        os.startfile(str(path))  # type: ignore[attr-defined]
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Windows could not open the file: {exc}") from exc
    return {
        "launched": True,
        "file": row["file_name"],
        "size": human_size(path.stat().st_size),
    }


@app.post("/api/apps/{slug}/reveal")
def reveal_app(slug: str) -> dict:
    """Open Explorer with the installer selected."""
    row = native_row_or_404(slug)
    path = resolve_upload(row["file_path"])
    if os.name != "nt":
        raise HTTPException(status_code=400, detail="Explorer reveal is only supported on Windows")
    try:
        subprocess.Popen(["explorer.exe", f"/select,{path}"])
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Could not open Explorer: {exc}") from exc
    return {"revealed": True, "path": str(path)}


@app.delete("/api/apps/{slug}")
def delete_app(slug: str) -> dict:
    """Remove any listing (real or demo) and its installer file from disk."""
    conn = connect()
    row = conn.execute("SELECT id, file_path FROM apps WHERE slug = ?", (slug,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="App not found")
    app_id = row["id"]
    file_path = row["file_path"]
    conn.execute("DELETE FROM reviews WHERE app_id = ?", (app_id,))
    conn.execute("DELETE FROM state WHERE app_id = ?", (app_id,))
    conn.execute("DELETE FROM apps WHERE id = ?", (app_id,))
    conn.commit()
    conn.close()
    if file_path:
        try:
            path = resolve_upload(file_path)
            path.unlink(missing_ok=True)
        except HTTPException:
            pass
    return {"deleted": True, "slug": slug}


@app.get("/api/stats")
def stats() -> dict:
    conn = connect()
    row = conn.execute(
        "SELECT COUNT(*) AS apps, SUM(downloads) AS downloads, COUNT(DISTINCT developer) AS devs FROM apps"
    ).fetchone()
    installed = conn.execute("SELECT COUNT(*) AS n FROM state WHERE installed = 1").fetchone()["n"]
    conn.close()
    return {
        "apps": row["apps"],
        "downloads": row["downloads"],
        "developers": row["devs"],
        "installed": installed,
    }


# ----------------------------------------------------------- static production

if DIST_DIR.exists():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        target = DIST_DIR / full_path
        if full_path and target.is_file():
            return FileResponse(target)
        return FileResponse(DIST_DIR / "index.html")
