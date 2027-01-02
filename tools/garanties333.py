"""Controleer de bronvolgorde en koppelingen van H-T02 zonder de oude campagne te herhalen."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs/meting-3.0/duur327/spelregels/garanties333.md'


def sources():
    for name, count, columns in [('behoud',49,6), ('gelijkheid',47,8), ('praktijk',20,3)]:
        path = ROOT / f'docs/archief/{name}-2.43.md'
        rows = []
        for n,line in enumerate(path.read_text().splitlines(),1):
            if not line.startswith('| ') or line.startswith(('| Onderdeel ','| Situatie ','| Handeling ')):
                continue
            fields = line.strip('|').split('|')
            assert len(fields)==columns, (path,n)
            i = len(rows)+1
            if name=='behoud':
                key = '1.5.%02d'%i if i<=31 else '1.6.%02d'%(i-31)
                assert fields[0].strip().startswith(key+' '), fields[0]
            else:
                key = str(i)
            rows.append(f'[{key}](../../../archief/{path.name}#L{n})')
        assert len(rows)==count, (name,len(rows))
        yield from rows


def titles(path):
    # De huidige gekoppelde Node-tests staan op eigen regels. Voor geparametriseerde
    # titels is één vaste tekst per declaratie controleerbaar, niet elke variant.
    tests = []
    for n,line in enumerate(path.read_text().splitlines(),1):
        m = re.search(r'(?:^|\)|\s)test\((.*)',line)
        if not m:
            continue
        words = re.findall(r"'((?:[^'\\]|\\.)*)'",m[1].split('=>')[0])
        key = max(words,key=len,default='')
        assert len(key)>=20, (path,n,'Titel handmatig controleren')
        tests.append(key)
    assert tests, path
    return tests


def links():
    text = DOC.read_text()
    for path in re.findall(r'\]\(([^)#]+)',text):
        assert (DOC.parent/path).is_file(), path
    tasks = set(re.findall(r'^- \[[ x]\] \*\*([^*]+)\*\*', (ROOT/'docs/werkopdracht.md').read_text(),re.M))
    refs, current, files = [],set(),set()
    for row in text.splitlines():
        if not row.startswith('| ['):
            continue
        ref, explanation, codes, proof = row.strip('| ').split(' | ')
        refs.append(ref)
        assert explanation.strip() and codes.strip(), ref
        for code in codes.split(', '):
            assert code in tasks, (ref,code)
            current.add(code)
        for link in proof.split(' · '):
            m = re.fullmatch(r'\[([\w.-]+)\]\(\.\./\.\./\.\./\.\./tests/([\w.-]+)\)',link)
            assert m and m[2]==(m[1] if m[1].endswith('.py') else m[1]+'.test.mjs'), link
            files.add(ROOT/'tests'/m[2])
    assert refs==list(sources()), 'Controleer de drie oorspronkelijke tabellen en de verwijzingen per rij.'
    browser = sorted(f.stem for f in files if f.suffix=='.py')
    node = sorted(f for f in files if f.suffix=='.mjs')
    names = [(file.name,t) for file in node for t in titles(file)]
    assert len({t for f,t in names})==len(names), 'Meer dan één declaratie met dezelfde vaste titel.'
    print(f'49 + 47 + 20 = {len(refs)} verwijzingen, {len(current)} verschillende opdrachten.')
    print(f'{len(node)} Node-bestanden met {len(names)} declaraties, {len(browser)} browserbestanden.')
    return names,browser


def execution(folder, names, browser):
    log = (folder/'testfinal.log').read_text().splitlines()
    successes = [line for line in log if line.startswith('✔ ')]
    missing = [(f,t) for f,t in names if not any(t in title for title in successes)]
    results = {}
    for line in (folder/'zip.res').read_text().splitlines():
        status,name = line.split()
        results[name] = int(status)
    absent = [name for name in browser if results.get(name)!=0]
    print('Gevonden declaraties',len(names)-len(missing),'van',len(names),'en browserproeven',len(browser)-len(absent),'van',len(browser))
    if missing:
        print('Ontbrekend in de geslaagde testnamen',len(missing),missing[:5])
    if absent:
        print('Laatste browserresultaat ontbreekt of is niet geslaagd',absent)
    status = folder/'testfinal.status'
    if missing or absent or not status.exists() or status.read_text().strip()!='0':
        raise SystemExit('De uitvoering is onvolledig of niet geslaagd. Controleer de logs.')
    assert any(line.startswith('ℹ fail 0') for line in log)
    assert not any(line.startswith(('✖ ','not ok ')) for line in log)
    print('Algemene proef afgerond. Alle genoemde controles in de aangeleverde resultaten gevonden.')


if __name__=='__main__':
    if not __debug__ or len(sys.argv)>2:
        raise SystemExit('Gebruik python3 -B tools/garanties333.py [map-met-testresultaten]')
    data = links()
    if len(sys.argv)==2:
        execution(Path(sys.argv[1]),*data)
