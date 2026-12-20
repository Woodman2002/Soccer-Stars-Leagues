"""Exercise the real startup checks against disposable local Git repositories."""
import os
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
        self.git(self.remote, "clone", str(self.remote), str(self.work))

    def git(self, cwd, *args):
        return subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                               *args], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()

    def commit(self, repo, value):
        (repo / "VERSION").write_text(value)
        self.git(repo, "add", ".")
        self.git(repo, "commit", "-m", value)

    def install(self, *args):
        return subprocess.run(["bash", "tools/install.sh", *args], cwd=self.work, capture_output=True,
                              env={**os.environ, "SSL_LOCAL_ORIGIN": str(self.remote),
                                   "SSL_BASE_BRANCH": "main", "SSL_WORKSPACE": str(self.work.parent)})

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

    def test_wrong_repository_and_bad_arguments(self):
        self.assertNotEqual(self.install("--check", "other").returncode, 0)
        self.git(self.work, "remote", "set-url", "origin", "https://example.invalid/other.git")
        self.assertIn(b"origin", self.install().stderr)

    def test_failed_fetch_does_not_confirm_stale_ref(self):
        self.git(self.remote, "branch", "-m", "retired")
        result = self.install("--check")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"Fetch mislukt", result.stderr)

    def test_rewritten_history_is_not_adopted(self):
        self.commit(self.remote, "nieuwe basis")
        self.install().check_returncode()
        known = self.git(self.work, "rev-parse", "origin/main")
        self.git(self.remote, "branch", "-m", "old-main")
        self.git(self.remote, "switch", "-c", "main", "HEAD~")
        self.commit(self.remote, "andere lijn")
        self.assertNotEqual(self.install("--check").returncode, 0)
        self.assertEqual(self.git(self.work, "rev-parse", "origin/main"), known)

    def test_topic_and_untracked_files_are_preserved(self):
        self.git(self.work, "switch", "-c", "eigen-taak")
        self.commit(self.remote, "nieuw")
        self.assertNotEqual(self.install().returncode, 0)
        self.git(self.work, "switch", "main")
        (self.work / "klad.txt").write_text("lokaal")
        self.assertNotEqual(self.install().returncode, 0)
        self.assertEqual((self.work / "VERSION").read_text(), "start")
        self.assertEqual((self.work / "klad.txt").read_text(), "lokaal")

    def test_workspace_guide_and_external_dist(self):
        (self.remote / "docs").mkdir()
        (self.remote / "docs/cloud-start.md").write_text("Gids")
        self.commit(self.remote, "met gids")
        guide = self.work.parent / "AGENTS.md"
        guide.write_text("Ander project")
        self.install().check_returncode()
        self.assertEqual(guide.read_text(), "Ander project")
        guide.unlink()
        self.install().check_returncode()
        self.assertEqual(guide.read_text(), "Gids")
        (self.work / ".git/info/exclude").write_text("/dist\n")
        (self.work / "dist").symlink_to(self.remote)
        self.assertNotEqual(self.install().returncode, 0)

    def test_concurrent_start(self):
        result = subprocess.run(["flock", ".git", "bash", "tools/install.sh"], cwd=self.work,
                                timeout=10, capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"Andere installatie", result.stderr)
