import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from backend.server import COOKIE, create_app


class ArcadeTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.db = Path(directory.name) / "test.sqlite3"
        self.app = create_app(self.db)
        self.client = self.app.test_client()
        self.empty = {"cards": [], "best": 0}

    def test_progress_survives_restart_and_is_private(self):
        old = {"cards": [2, 5], "best": 405}
        self.assertEqual(self.client.put("/api/progress", json=old).json, old)
        cookie = self.client.get_cookie(COOKIE, path="/api")
        self.assertTrue(cookie.http_only)
        restarted = create_app(self.db).test_client()
        self.assertEqual(restarted.get("/api/progress").json, self.empty)
        restarted.set_cookie(COOKIE, cookie.value, path="/api")
        self.assertEqual(restarted.get("/api/progress").json, old)
        self.assertEqual(restarted.put("/api/progress", json={"cards": [0], "best": 20}).json,
                         {"cards": [0, 2, 5], "best": 405})

    def test_draws_are_atomic_across_tabs(self):
        self.client.get("/api/progress")
        player = self.client.get_cookie(COOKIE, path="/api").value

        def draw(_):
            client = self.app.test_client()
            client.set_cookie(COOKIE, player, path="/api")
            return client.post("/api/draw", json=self.empty).json["card"]

        with ThreadPoolExecutor(max_workers=6) as pool:
            self.assertEqual(sorted(pool.map(draw, range(6))), list(range(6)))
        self.assertIn(draw(7), range(6))
        self.assertEqual(self.client.get("/api/progress").json["cards"], list(range(6)))

    def test_validation(self):
        for bad in [None, [], {}, {"cards": [6], "best": 1}, {"cards": [True], "best": 2},
                    {"cards": [], "best": -1}, {"cards": [], "best": 831}]:
            self.assertEqual(self.client.put("/api/progress", json=bad,
                                              content_type="application/json").status_code, 400)
        self.assertEqual(self.client.post("/api/draw", json=self.empty,
                                          headers={"Sec-Fetch-Site": "cross-site"}).status_code, 403)
        self.assertEqual(self.client.get("/api/progress").json, self.empty)

    def test_public_host(self):
        self.assertEqual(self.client.get("/", base_url="https://polincreative.click").status_code, 200)
        self.assertEqual(self.client.get("/", base_url="https://unknown.invalid").status_code, 400)

    def test_preview_cache(self):
        for path in ("sm/energy-1", "lg/rihanna-1", "thumb/luu-20"):
            url = "/assets/cases/preview/" + path + ".webp?v=1"
            with self.client.get(url) as response:
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.mimetype, "image/webp")
                self.assertEqual(response.cache_control.max_age, 604800)
        self.assertTrue(self.client.get("/api/progress?v=1").cache_control.no_store)
        self.assertFalse(self.client.get("/assets/cases/preview/missing.webp?v=1").cache_control.public)

    def test_frontend(self):
        self.assertEqual(self.client.get("/api/health").json, {"status": "ok"})
        for url in ("/", "/index.html"):
            self.assertIn(b'src="/progress.js"', self.client.get(url).data)
        for url in ("/.git/config", "/backend/server.py", "/data/arcade.sqlite3", "/../requirements.txt"):
            self.assertEqual(self.client.get(url).status_code, 404)
        with self.client.get("/assets/studio.webp") as result:
            self.assertEqual(result.mimetype, "image/webp")
        with self.client.get("/assets/room.mp3", headers={"Range": "bytes=5-14"}) as result:
            self.assertEqual(result.status_code, 206)
            self.assertEqual(len(result.data), 10)
