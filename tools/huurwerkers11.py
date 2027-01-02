"""Vergelijk de huurwaardering los van andere wijzigingen in de markt.

Geef de map met de eerdere koopmeting (--meting-121), een eigen dist/site
en een lege uitvoerlocatie. Neem uitsluitend de gewijzigde onderdelen mee.
"""
from pathlib import Path
from hashlib import sha256
import re
import json
import sys


def fragment(text, name):
    key = f'function {name}('
    if text.count(key) != 1:
        raise ValueError(f'Welke definitie van {name}?')
    pos = text.index(key)
    return text[pos:text.index('\n}\n',pos)+3]


def workers(earlier, site, output):
    worker = Path('world/game-worker.js')
    old = (earlier/'dist/site'/worker).read_text()
    if sha256(old.encode()).hexdigest() != '3e0ade23a24a6d84649766caa15e3c26afcfcd08f340bba5ebb22993911e6a51':
        raise ValueError('Gebruik de geïsoleerde koopvergelijking van 121.')
    if output.exists():
        raise ValueError('Gebruik een nieuwe uitvoermap.')
    old_manifest=earlier/'src/bundles.json'
    if str(site) in ('--meting-121','--dubbele-prijs','--tussenproef','--eerste'):
        artifact=Path(__file__).resolve().parents[1]/'docs/meting-3.0/koop/afweging-huur.json'
        data=json.loads(artifact.read_text())
        def restore(text,edits,expected):
            lines=text.splitlines(keepends=True)
            for edit in reversed(edits):
                lines[edit['van']:edit['tot']]=edit['regels']
            result=''.join(lines)
            if sha256(result.encode()).hexdigest()!=expected:
                raise ValueError('De meetversie is niet volledig hersteld.')
            return result
        new=old
        new=restore(new,data['huur'],'637e8b1a266e92deadcc75da88501421f01e137d302f016b592607cc5b81f711')
        if str(site) in ('--dubbele-prijs', '--tussenproef', '--eerste'):
            new=restore(new,data['dubbel'],'4cc8e4fe352e4beda860b477c0f22c76b3df8e7b3f4c3ea38d7a1ccb1a59c1ec')
        if str(site) in ('--tussenproef', '--eerste'):
            new=restore(new,data['tussen'],'b1174c83e3f9f95f6aa59662d546595c7e97ef5cea48f95f1128a5954d0246be')
        if str(site) in ('--eerste',):
            new=restore(new,data['eerste'],'247aa4e6df5b973fd8073fb444dc2da3f32e2b06c5ebfdc19fd656f0b44ba36c')
    else:
        if site.parts[-2:]!=('dist','site'):
            raise ValueError('Gebruik een eigen build onder dist/site of --meting-121.')
        new=replace(old,site,worker,old_manifest)
    output.mkdir(parents=True)
    (output/'src').mkdir()
    (output/'src/bundles.json').write_bytes(old_manifest.read_bytes())
    built=output/'dist/site/world'
    built.mkdir(parents=True)
    (built/'game-worker.js').write_text(new)
    (built/'game-round.js').write_bytes((earlier/'dist/site/world/game-round.js').read_bytes())
    print(sha256(new.encode()).hexdigest())


def replace(old,site,worker,old_manifest):
    target=json.loads(old_manifest.read_text())[str(worker)]
    source=json.loads((site.parent.parent/'src/bundles.json').read_text())[str(worker)]
    def module(m):
        return 'module' + str(target.index(source[int(m[1])]))
    current=(site/worker).read_text()
    def revised(name):
        return re.sub(r'\bmodule(\d+)\b',module,fragment(current,name))
    def change(original, before, after):
        if original.count(before)!=1:
            raise ValueError('Niet uniek: '+before[:120])
        return original.replace(before,after)
    def replace_in(text,part,replacement,start,end):
        first=text.index(start)
        second=text.index(end,first)
        left=replacement.index(part)
        right=replacement.index(end,left)
        return change(text,text[first:second],replacement[left:right])
    # Nieuwe afweging voor al lopende biedingen, ook bij nul loon.
    strategy=fragment(old,'strategy42')
    altered=replace_in(strategy,' // The other bid',revised('strategy42'),
                       ' // A second binding offer',' // The annual headroom')
    new=change(old,strategy,revised('overlap49')+altered)
    new=change(new,'resale45,strategy42,','resale45,overlap49,strategy42,')
    # Geen wijziging in de voorwaarden of afrekening van koop en huur.
    new=change(new,fragment(old,'interest42'),revised('interest42'))
    new=change(new,fragment(old,'review42'),revised('borrower49')+revised('review42'))
    new=change(new,'interest42,review42,','interest42,borrower49,review42,')
    tenant=fragment(old,'tenant42')
    changed=replace_in(tenant,' const {idle,overlap,work}=',revised('tenant42'),
                       ' const score=(interest+pact.priority)',' // Like a permanent signing')
    changed=change(changed,'review.future={conviction,uncertainty};','review.future={conviction,uncertainty,access};')
    changed=change(changed,'unfunded,timing};','unfunded,timing,idle,overlap,work};')
    new=change(new,tenant,revised('service49')+changed)
    new=change(new,fragment(old,'candidate42'),revised('candidate42'))
    return new


if __name__=='__main__':
    workers(*map(Path,sys.argv[1:]))
