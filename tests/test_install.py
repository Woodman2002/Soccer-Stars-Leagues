"""Exercise the real startup checks against disposable local Git repositories."""
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import unittest


class InstallTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.remote = Path(temp.name) / "main"
        self.work = Path(temp.name) / "work"
        self.remote.mkdir()
        self.git(self.remote, "init", "-b", "main")
        tools = self.remote / "tools"
        tools.mkdir()
        shutil.copy("tools/install.sh", tools)
        (tools / "build.py").write_text("import sys\nassert sys.argv[1:] == ['--check-release']\n")
        self.commit(self.remote, "start")
        self.git(self.remote, "clone", ".", str(self.work))

    def git(self, cwd, *args):
        return subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                               *args], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()

    def commit(self, repo, value):
        (repo / "VERSION").write_text(value)
        self.git(repo, "add", ".")
        self.git(repo, "commit", "-m", value)

    def install(self, *args):
        return subprocess.run(["bash", "tools/install.sh", *args], cwd=self.work, capture_output=True)

    def test_current_behind_and_new_upstream(self):
        self.install().check_returncode()
        self.commit(self.remote, "nieuw")
        self.assertNotEqual(self.install("--check").returncode, 0)
        self.install().check_returncode()
        self.assertEqual(self.git(self.work, "rev-parse", "HEAD"), self.git(self.remote, "rev-parse", "HEAD"))
        self.install("--check").check_returncode()

    def test_local_changes_and_divergence(self):
        self.commit(self.remote, "nieuw")
        (self.work / "VERSION").write_text("eigen wijziging")
        self.assertNotEqual(self.install().returncode, 0)
        self.assertEqual((self.work / "VERSION").read_text(), "eigen wijziging")
        self.commit(self.work, "eigen commit")
        self.assertNotEqual(self.install().returncode, 0)
        self.assertEqual((self.work / "VERSION").read_text(), "eigen commit")

    def test_no_remote_no_fallback(self):
        self.git(self.work, "remote", "set-url", "origin", "../missing")
        self.assertNotEqual(self.install("--check").returncode, 0)
        self.assertNotEqual(self.install().returncode, 0)
