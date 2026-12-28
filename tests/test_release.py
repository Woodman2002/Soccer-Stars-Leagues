"""Contract between the source tree, server, service worker and ZIP."""
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from tools import build


class ReleaseTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = build.SITE
        cls.files = {p.relative_to(cls.site).as_posix(): p.read_bytes()
                     for p in cls.site.rglob("*") if p.is_file()}

    def test_complete_zip_and_javascript(self):
        build.check_zip(build.DIST / build.NAME, self.files)
        self.assertLessEqual(len(self.files), 1000, "Controleer de actuele limiet van Pages Direct Upload")
        self.assertIn("index.html", self.files)
        self.assertIn("_headers", self.files)
        self.assertIn(".nojekyll", self.files)
        for key, data in self.files.items():
            self.assertLessEqual(len(data), 25 * 1024**2)
            self.assertNotIn(Path(key).suffix, {".py", ".md", ".zip", ".sh"})
            if key.endswith(".js"):
                subprocess.run(["node", "--check", "--input-type=module"], input=data, check=True)

    def test_pwa_integrity_and_cache_invalidation(self):
        text = self.files["sw.js"].decode()
        assets, digests = [json.loads(v) for v in re.findall(
            r"^const (?:ASSETS|integrity)=(.+);$", text, re.M)]
        expected = {"./" + key: sha256(value).hexdigest() for key, value in self.files.items()
                    if key not in {"sw.js", "_headers"}}
        self.assertEqual(assets, sorted(expected))
        self.assertEqual(digests, expected)
        changed = dict(self.files)
        del changed["sw.js"]
        changed["index.html"] += b" "
        self.assertNotEqual(build.offline_script(changed).splitlines()[1], text.splitlines()[1].encode())

    def test_relative_paths_and_version(self):
        html = self.files["index.html"].decode()
        for key in re.findall(r'(?:href|src)="(.*?)"', html):
            self.assertIn(key.removeprefix("./"), self.files)
        manifest = json.loads(self.files["manifest.webmanifest"])
        self.assertEqual(manifest["scope"], "./")
        self.assertEqual(manifest["start_url"], "./")
        for icon in manifest["icons"]:
            self.assertIn(icon["src"].removeprefix("./"), self.files)
        for name, data in self.files.items():
            if name.endswith(".css"):
                for url in re.findall(r'url\(([^)]+)\)', data.decode()):
                    url = url.strip("\"'")
                    if not url.startswith("data:"):
                        self.assertTrue((self.site / name).parent.joinpath(url).is_file(), url)
            if name.endswith(".js"):
                for url in re.findall(r"new URL\('([^']+)',import.meta.url\)", data.decode()):
                    self.assertTrue((self.site / name).parent.joinpath(url).is_file(), url)
        label = build.VERSION.replace("-", " · ", 1).replace("-", " ")
        self.assertIn(label, self.files["ui/game.js"].decode())

    def test_variants_keep_shared_code_in_sync(self):
        def read(name):
            return "".join(text for _, text in build.sections(name))

        def without_estimate(text):
            return re.sub(r"function estimate12\(.*?\n\}", "", text, flags=re.S)

        self.assertEqual(without_estimate(read("core/players.js")),
                         without_estimate(read("core/players.round.js")))
        self.assertEqual(read("world/coach-market.js").replace(
            "' doelreddend blok.':' doelreddende blokken.'", "' redding.':' reddingen.'"),
            read("world/coach-market.worker.js"))

    def test_source_pieces_and_inactive_scores(self):
        for target, paths in build.BUNDLES.items():
            text = self.files[target].decode()
            self.assertNotIn("sampleScore", text)
            self.assertNotIn("scoreModel.rows", text)
            self.assertNotIn("// include ", text)
            for path in paths:
                parts = [name for name, _ in build.sections(path) if name != path]
                self.assertEqual(len(parts), len(set(parts)))
        for module in ("ui/career.js", "world/deals.js"):
            self.assertGreater(len(list(build.sections(module))), 2)

    def test_bad_release_is_rejected(self):
        path = build.DIST / build.NAME
        with ZipFile(path) as archive:
            self.assertIsNone(archive.testzip())
        wrong = dict(self.files)
        wrong["ui/game.js"] += b" "
        with self.assertRaisesRegex(ValueError, "ui/game.js"):
            build.check_zip(path, wrong)
        del wrong["ui/game.js"]
        with self.assertRaisesRegex(ValueError, "paden"):
            build.check_zip(path, wrong)

    def test_build_cache_and_no_data_loss(self):
        with TemporaryDirectory() as temp:
            dist = Path(temp)
            site = dist / "site"
            with patch.multiple(build, DIST=dist, SITE=site):
                build.build()
                path = dist / build.NAME
                stamp = path.stat().st_mtime_ns
                build.build()
                self.assertEqual(stamp, path.stat().st_mtime_ns)
                user_file = site / "bewaren.txt"
                user_file.write_text("lokaal")
                with self.assertRaisesRegex(ValueError, "Onbekende inhoud"):
                    build.build()
                self.assertEqual(user_file.read_text(), "lokaal")
                (site / "link").symlink_to(dist)
                with self.assertRaisesRegex(ValueError, "koppeling"):
                    build.build()
