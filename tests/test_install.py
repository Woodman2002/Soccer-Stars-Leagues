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
        (self.remote / "AGENTS.md").write_text("Projectinstructies")
        self.skill = self.remote / ".agents/skills/soccer-stars-start/SKILL.md"
        self.skill.parent.mkdir(parents=True)
        self.skill.write_text("Startskill")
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

    def test_updated_installer_and_instructions(self):
        installer = self.remote / "tools/install.sh"
        with installer.open("a") as script:
            script.write('\necho "Bijgewerkt script actief"\n')
        (self.remote / "AGENTS.md").write_text("Bijgewerkte instructies")
        self.skill.write_text("Nieuwe skill")
        self.commit(self.remote, "update")
        result = self.install()
        result.check_returncode()
        self.assertIn(b"Bijgewerkt script actief", result.stdout)
        self.assertIn(b"update", result.stdout)
        self.assertEqual((self.work / "AGENTS.md").read_text(), "Bijgewerkte instructies")
        self.assertEqual((self.work / self.skill.relative_to(self.remote)).read_text(), "Nieuwe skill")

    def test_missing_instructions_and_empty_skill(self):
        (self.remote / "AGENTS.md").unlink()
        self.commit(self.remote, "ontbrekende instructies")
        result = self.install()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"AGENTS.md", result.stderr)
        (self.remote / "AGENTS.md").write_text("Hersteld")
        self.skill.write_text("")
        self.commit(self.remote, "lege skill")
        result = self.install()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"SKILL.md", result.stderr)

    def test_own_commits_are_only_accepted_when_resuming(self):
        self.commit(self.work, "lopend werk")
        self.assertNotEqual(self.install().returncode, 0)
        self.install("--check").check_returncode()
        self.assertEqual((self.work / "VERSION").read_text(), "lopend werk")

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
