"""Reproduce the Pages site directly from public/ and src/. Python 3.10+."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import tempfile
from zipfile import BadZipFile, ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
DIST = ROOT / "dist"
SITE = DIST / "site"
VERSION = (ROOT / "VERSION").read_text().strip()
if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9.-]*", VERSION):
    raise ValueError("Ongeldige VERSION")
NAME = f"Soccer-Stars-Leagues-{VERSION}-Pages.zip"
BUNDLES = json.loads((SRC / "bundles.json").read_text())
REFERENCE = re.compile(r"\bmod[A-Z][A-Za-z0-9]*\b")


def symbol(path):
    # A target-specific suffix (.round.js or .worker.js) keeps the same API.
    return "mod" + "".join(word.capitalize() for word in re.split(r"[/\-]", path.split(".")[0]))


def bundle(target, modules, line_map):
    ids = {symbol(path): f"module{i}" for i, path in enumerate(modules)}
    if len(ids) != len(modules):
        raise ValueError(f"{target}: dubbele modulenaam")
    parts = ["shared/coaching.js"]
    if target != "world/game-round.js":
        parts.append("shared/history.js")
    parts.append("shared/calendar.js")
    result = []
    line = 1
    for path in parts + modules:
        text = (SRC / path).read_text(encoding="utf-8")
        refs = set(REFERENCE.findall(text))
        if unknown := refs - ids.keys():
            raise ValueError(f"{target}, {path}: onbekende module {unknown}")
        if path in modules and f"const {symbol(path)}=" not in text:
            raise ValueError(f"{path}: ontbrekende modulenaam {symbol(path)}")
        line_map.append([target, line, path, sorted(refs - {symbol(path)})])
        text = REFERENCE.sub(lambda m: ids[m[0]], text)
        if target == "world/game-worker.js":
            text = text.replace("new URL('../world/game-", "new URL('./game-")
        result.append(text)
        line += text.count("\n")
    return ("".join(result) + "\n").encode()


def offline_script(files):
    # The cache ID depends on the exact JSON serialization used by build 32.1.
    integrity = {"./" + key: hashlib.sha256(files[key]).hexdigest()
                 for key in sorted(files) if key != "_headers"}
    data = json.dumps(integrity)
    cache = hashlib.sha256(data.encode()).hexdigest()[:16]
    manifest = (f"const CACHE=PREFIX+'{cache}';\n"
                f"const ASSETS={json.dumps(list(integrity))};\n"
                f"const integrity={data};")
    template = (SRC / "sw.js").read_text(encoding="utf-8")
    marker = "// GENERATED OFFLINE MANIFEST"
    if template.count(marker) != 1:
        raise ValueError("Ongeldig serviceworker-sjabloon")
    return template.replace(marker, manifest).encode()


def compile_site():
    public = ROOT / "public"
    files = {}
    for item in public.rglob("*"):
        key = item.relative_to(public).as_posix()
        if item.is_symlink() or (item.name.startswith(".") and key != ".nojekyll"):
            raise ValueError(f"Onverwacht publiek bestand: {key}")
        if item.is_file():
            if key in BUNDLES or key == "sw.js" or item.suffix == ".zip":
                raise ValueError(f"Geen bouwuitvoer in public/: {key}")
            files[key] = item.read_bytes()
    for key in ("index.html", "manifest.webmanifest", "_headers", ".nojekyll"):
        if key not in files:
            raise ValueError(f"Ontbreekt: {key}")
    sources = {p.relative_to(SRC).as_posix() for p in SRC.glob("*/*.js") if p.parent.name != "shared"}
    listed = set().union(*BUNDLES.values())
    if sources != listed:
        raise ValueError(f"Controleer bundles.json: {sources ^ listed}")
    lines = []
    for target, modules in BUNDLES.items():
        if target not in {"ui/game.js", "world/game-worker.js", "world/game-round.js"}:
            raise ValueError(f"Onbekend bundelpad: {target}")
        files[target] = bundle(target, modules, lines)
    files["sw.js"] = offline_script(files)
    return files, lines


def check_zip(path, files):
    with ZipFile(path) as archive:
        names = archive.namelist()
        if sorted(names) != sorted(files):
            raise ValueError(f"{path.name}: afwijkende of dubbele paden {set(names) ^ files.keys()}")
        for key in names:
            if archive.read(key) != files[key]:  # also verifies CRC
                raise ValueError(f"{path.name}: inhoud verschilt bij {key}")


def matches(path, files):
    try:
        check_zip(path, files)
        return True
    except (BadZipFile, ValueError, FileNotFoundError):
        return False


def build(check_release=False, release=False):
    files, lines = compile_site()
    mirror = ROOT / NAME
    mapping = DIST / "modules.json"
    for path in (DIST, SITE, mapping, DIST / NAME, mirror):
        if path.is_symlink():
            raise ValueError(f"Onverwachte koppeling: {path}")
    if check_release or release:
        extra = set(ROOT.glob("*.zip")) - {mirror}
        if extra:
            raise ValueError(f"Controleer extra ZIP's in de projectmap: {extra}")
    if check_release:
        check_zip(mirror, files)
    map_text = json.dumps(lines, indent=2) + "\n"
    DIST.mkdir(exist_ok=True)
    existing = {}
    for path in SITE.rglob("*"):
        if path.is_symlink():
            raise ValueError(f"Onverwachte koppeling: {path}")
        if path.is_file():
            existing[path.relative_to(SITE).as_posix()] = path.read_bytes()
    if existing == files and not release and matches(DIST / NAME, files):
        if not mapping.exists() or mapping.read_text() != map_text:
            mapping.write_text(map_text)
        print(f"{len(files)} bestanden opnieuw gecontroleerd · {DIST / NAME}")
        return files
    if existing and existing != files and not any(
        matches(z, existing) for z in DIST.glob("Soccer-Stars-Leagues-*-Pages.zip") if not z.is_symlink()
    ):
        raise ValueError("Onbekende inhoud in dist/site. Inspecteer en bewaar die eerst apart.")
    with tempfile.TemporaryDirectory(dir=DIST) as temp:
        site = Path(temp) / "site"
        output = Path(temp) / NAME
        with ZipFile(output, "w") as archive:
            for key, data in sorted(files.items()):
                path = site / key
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(data)
                info = ZipInfo(key, (2026, 1, 1, 0, 0, 0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
        check_zip(output, files)
        previous = Path(temp) / "previous"
        if SITE.exists():
            SITE.rename(previous)
        try:
            site.rename(SITE)
        except OSError:
            if previous.exists():
                previous.rename(SITE)
            raise
        output.replace(DIST / NAME)
    mapping.write_text(map_text)
    print(f"{len(files)} bestanden · {DIST / NAME}")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check-release", action="store_true", help="Vergelijk de GitHub-ZIP met de bron")
    mode.add_argument("--release", action="store_true", help="Werk de ZIP in de projectmap bij")
    args = parser.parse_args()
    files = build(args.check_release, args.release)
    if args.release or args.check_release:
        mirror = ROOT / NAME
        if args.release:
            with tempfile.TemporaryDirectory(dir=DIST) as temp:
                candidate = Path(temp) / NAME
                shutil.copyfile(DIST / NAME, candidate)
                check_zip(candidate, files)
                candidate.replace(mirror)
        print(f"GitHub-export gelijk aan de gebouwde bron · {NAME}")


if __name__ == "__main__":
    main()
