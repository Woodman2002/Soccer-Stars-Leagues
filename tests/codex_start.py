"""Check Codex CLI project discovery offline without sending a model request."""
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / ".agents/skills/soccer-stars-start/SKILL.md"


def verify_context(directory, expected, home):
    # Use an empty CLI profile. Never print or save the complete prompt.
    raw = subprocess.check_output(
        ["codex", "debug", "prompt-input"], cwd=directory,
        env={**os.environ, "CODEX_HOME": home}, timeout=30,
    )
    prompt = json.dumps(json.loads(raw), ensure_ascii=False)
    for label, text in expected.items():
        if not text.strip() or json.dumps(text.strip(), ensure_ascii=False)[1:-1] not in prompt:
            raise SystemExit(f"{directory} · {label} ontbreekt of is onvolledig")
        print(f"OK {directory} · {label}")


def main():
    instructions = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    skill = SKILL.read_text(encoding="utf-8")
    description = next(line.removeprefix("description: ") for line in skill.splitlines()
                       if line.startswith("description: "))
    expected = {"volledige AGENTS.md": instructions, "beschrijving startskill": description}
    with TemporaryDirectory(dir=ROOT / "dist") as home:
        for directory in (ROOT, ROOT / "src/core"):
            verify_context(directory, expected, home)
        guide_path = ROOT / "docs/cloud-start.md"
        if ROOT == Path("/workspace/Soccer-Stars-Leagues") or (
            ROOT.parent / "AGENTS.md"
        ).resolve() == guide_path:
            guide = guide_path.read_text(encoding="utf-8")
            verify_context(ROOT.parent, {"projectverwijzing": guide}, home)


if __name__ == "__main__":
    main()
