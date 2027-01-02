"""Kopieer uitsluitend de koopafweging naar een eigen, nieuwe meetmap.

De opgeslagen werelden blijven bij de oorspronkelijke motor. De proef gebruikt
daarnaast een kopie en een tussenvariant om twee effecten te scheiden.
"""
from pathlib import Path
from hashlib import sha256
import json
import re
import sys


def split(text, begin, end):
    if text.count(begin) != 1:
        raise ValueError(f'Geen uniek begin van {begin}')
    a = text.index(begin)
    b = text.index(end, a) + len(end)
    return text[a:b]


def workers(folder, current, out):
    worker = Path('world/game-worker.js')
    original = folder.resolve().parent / 'site'
    archived = current == Path('--meting-121')
    current = original if archived else current.resolve()
    out = out.resolve()
    for site in [original, current]:
        if site.parts[-2:] != ('dist', 'site') or out.is_relative_to(site.parent):
            raise ValueError('Gebruik twee builds onder dist/site en een nieuwe map buiten dist.')
    if out.exists():
        raise FileExistsError(out)
    def manifest(site):
        return site.parent.parent / 'src/bundles.json'
    def modules(site):
        return json.loads(manifest(site).read_text())[str(worker)]
    source, target = modules(current), modules(original)
    old = (original / worker).read_text()
    def strategy(text):
        return split(text, 'function strategy42(w,t,p,need,sport,offer){', '\n}\n')
    prior = strategy(old)
    current_text = (current / worker).read_text()
    recent = strategy(current_text)
    # A direct comparison with a build in which both offices use the
    # same coverage calculation must bring that local method along.
    # Nest it in the instrumented copy only, preserving every other byte.
    if 'overlap49(' in recent:
        method = split(current_text, 'function overlap49(', '\n}\n')
        header,body = recent.split('\n',1)
        local = ''.join(' '+line for line in method.splitlines(keepends=True))
        recent = header+'\n'+local+body
    def match_module(m):
        return 'module' + str(target.index(source[int(m[1])]))
    changed = re.sub(r'\bmodule(\d+)\b', match_module, recent)
    if archived:
        if sha256(old.encode()).hexdigest() != "99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510":
            raise ValueError("Voor deze vergelijking is de oorspronkelijke bron van proef 121 nodig.")
        # Keep the 121 comparison reproducible after more changes to
        # strategy42. Replace only the documented lines of that method.
        artifact = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/koop/afweging-f.json'
        edits = json.loads(artifact.read_text())
        lines = prior.splitlines(keepends=True)
        for edit in reversed(edits):
            lines[edit['van']:edit['tot']] = edit['regels']
        changed = ''.join(lines)
        fingerprint = sha256(old.replace(prior, changed).encode()).hexdigest()
        if fingerprint != '3e0ade23a24a6d84649766caa15e3c26afcfcd08f340bba5ebb22993911e6a51':
            raise ValueError('Deze bron of meetvariant wijkt af van de vergelijking bij 121.')
    if prior == changed:
        raise ValueError('De koopafweging is in beide spellen gelijk.')
    # Neem uitsluitend inzet, groei en de uitleenroute over. Gebruik voor
    # de meerjarige begroting eerst de volledige eerdere berekening.
    def ledger(text):
        return split(text, ' let exposed=0,other=0,uncovered=0,paid=terms.fee',
                     '\n // Compare with one place on this club')
    partial = changed.replace(ledger(changed), ledger(prior))
    out.mkdir(parents=True)
    (out / 'src').mkdir()
    (out / 'src/bundles.json').write_bytes(manifest(original).read_bytes())
    for name, method in [('dist/site', changed), ('inzet', partial)]:
        path = out / name / worker
        path.parent.mkdir(parents=True)
        path.write_text(old.replace(prior, method))
        print(name, sha256(path.read_bytes()).hexdigest())
    round_worker = Path('world/game-round.js')
    (out / 'dist/site' / round_worker).write_bytes((original / round_worker).read_bytes())


if __name__ == '__main__':
    workers(*map(Path, sys.argv[1:]))
