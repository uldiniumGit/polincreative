"""Local arcade server. Each browser has its own anonymous collection."""
import mimetypes
import os
import random
import re
import secrets
import sqlite3
from contextlib import closing
from pathlib import Path

from flask import Flask, abort, jsonify, make_response, request, send_file
from waitress import serve

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
WEIGHTS = (28, 28, 16, 16, 9, 3)
MAX_SCORE = 590 + 24 * 10
COOKIE = "polina_arcade_player"


def parse_progress():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or set(data) != {"cards", "best"}:
        abort(400)
    cards, best = data["cards"], data["best"]
    if (type(best) is not int or not 0 <= best <= MAX_SCORE
            or not isinstance(cards, list) or len(cards) > len(WEIGHTS)
            or any(type(i) is not int or not 0 <= i < len(WEIGHTS) for i in cards)):
        abort(400)
    return set(cards), best


def create_app(database=None):
    # These types are missing from some Windows MIME registries.
    for suffix, mime in {".webp": "image/webp", ".webm": "video/webm",
                         ".woff": "font/woff", ".woff2": "font/woff2",
                         ".js": "text/javascript", ".svg": "image/svg+xml"}.items():
        mimetypes.add_type(mime, suffix)
    app = Flask(__name__, static_folder=str(DIST), static_url_path="")
    app.config.update(
        MAX_CONTENT_LENGTH=2048,
        TRUSTED_HOSTS=["127.0.0.1", "localhost", "[::1]", "polincreative.click"],
    )
    path = Path(database or os.environ.get("ARCADE_DB", ROOT / "data" / "arcade.sqlite3"))
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path)) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript("""
            CREATE TABLE IF NOT EXISTS players (
                id TEXT PRIMARY KEY,
                best INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS cards (
                player TEXT NOT NULL REFERENCES players(id),
                card INTEGER NOT NULL,
                PRIMARY KEY (player, card)
            );
        """)

    @app.get("/")
    @app.get("/index.html")
    def index():
        # Keep the same frontend usable in a static export without the API.
        html = (DIST / "index.html").read_text(encoding="utf-8")
        response = make_response(html.replace("<!-- arcade-api -->",
                                              '<script defer src="/progress.js"></script>'))
        response.cache_control.no_store = True
        return response

    @app.get("/progress.js")
    def script():
        return send_file(ROOT / "backend" / "progress.js", mimetype="text/javascript")

    @app.after_request
    def headers(response):
        if request.path.startswith("/api/"):
            response.cache_control.no_store = True
        elif (request.path.startswith("/assets/cases/preview/")
              and response.status_code in (200, 206, 304) and request.args.get("v")):
            response.headers["Cache-Control"] = "public, max-age=604800"
        response.headers["X-Content-Type-Options"] = "nosniff"
        return response

    @app.get("/api/health")
    def health():
        with closing(sqlite3.connect(path)) as db:
            db.execute("SELECT 1 FROM players LIMIT 1").fetchone()
        return jsonify(status="ok")

    @app.route("/api/progress", methods=["GET", "PUT"])
    @app.post("/api/draw")
    def progress():
        writing = request.method in ("PUT", "POST")
        if writing:
            if request.headers.get("Sec-Fetch-Site") == "cross-site":
                abort(403)
            if not request.is_json:
                abort(415)
            incoming, score = parse_progress()
        player = request.cookies.get(COOKIE, "")
        if not re.fullmatch(r"[a-f0-9]{64}", player):
            player = secrets.token_hex(32)

        with closing(sqlite3.connect(path, timeout=5)) as db, db:
            # Serialize draw + save so two tabs cannot draw the same new card.
            db.execute("BEGIN IMMEDIATE" if writing else "BEGIN")
            if writing:
                db.execute("""
                    INSERT INTO players (id, best) VALUES (?, ?)
                    ON CONFLICT(id) DO UPDATE SET best = MAX(players.best, excluded.best)
                """, (player, score))
                db.executemany("INSERT OR IGNORE INTO cards VALUES (?, ?)",
                               [(player, card) for card in incoming])
            row = db.execute("SELECT best FROM players WHERE id = ?", (player,)).fetchone()
            cards = {r[0] for r in db.execute("SELECT card FROM cards WHERE player = ?", (player,))}
            result = {"best": row[0] if row else 0}
            if request.method == "POST":
                pool = [i for i in range(len(WEIGHTS)) if i not in cards] or list(range(len(WEIGHTS)))
                chosen = random.choices(pool, weights=[WEIGHTS[i] for i in pool])[0]
                db.execute("INSERT OR IGNORE INTO cards VALUES (?, ?)", (player, chosen))
                cards.add(chosen)
                result["card"] = chosen
            result["cards"] = sorted(cards)
        response = jsonify(result)
        response.set_cookie(COOKIE, player, max_age=365 * 86400, httponly=True,
                            samesite="Lax", path="/api")
        return response

    return app


if __name__ == "__main__":
    serve(create_app(), host=os.environ.get("ARCADE_BIND", "127.0.0.1"),
          port=int(os.environ.get("PORT", "8000")), max_request_body_size=4096)
