"""Onderzoek de herkomst van de 1.148 verlengingen uit 26-18.

Een bovengrens onder de gevraagde daling sluit een herkomst uit.
Een grens erboven bewijst geen overeenkomst.
"""
import argparse
from collections import defaultdict
from contextlib import redirect_stdout
import csv
from decimal import Decimal
from io import StringIO
from itertools import accumulate
from pathlib import Path
import re
import runpy
import subprocess

ROOT = Path(__file__).resolve().parents[1]
AANTAL = 1148
# Twee op € 10.000 afgeronde totalen. Laat beide grensgevallen toe.
MIN_DALING = (460_110_000 - 5_000) - (415_120_000 + 5_000)


def records(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream, delimiter=';'))


def bovengrens(pairs):
    """Alle dalingen samen, met elke stijging voor nul geteld."""
    return sum(max(0, old-new) for old, new in pairs)


def schuivend(dagen, n):
    """Grootste daling in n opeenvolgende afspraken, twee volgordevarianten.

    Eerst in bestandsvolgorde. Daarna mogen alle afspraken op dezelfde
    kalenderdag in willekeurige volgorde staan. De tussenliggende dagen
    tellen dan nog steeds volledig mee. Dagen zonder afspraken doen er
    niet toe. Een stijging is een negatieve daling.
    """
    if n < 1:
        raise ValueError('Kies minstens één afspraak')
    values = [[*dagen[d]] for d in sorted(dagen) if dagen[d]]
    prefix = list(accumulate((x for row in values for x in row), initial=0))
    windows = [b-a for a,b in zip(prefix, prefix[n:])]
    ordered = [sorted(row, reverse=True) for row in values]
    candidates = []
    for i, first in enumerate(ordered):
        if len(first) >= n:
            candidates.append(sum(first[:n]))
        middle = total = 0
        for last in ordered[i+1:]:
            needed = n-middle
            if needed < 2:
                break
            if len(first)+len(last) >= needed:
                # Neem steeds minstens één uit de eerste en laatste dag.
                rest = sorted(first[1:]+last[1:], reverse=True)
                candidates.append(total+first[0]+last[0]+sum(rest[:needed-2]))
            middle += len(last)
            total += sum(last)
    return (len(windows), max(windows, default=None),
            len(candidates), max(candidates, default=None))


def laat_zien(label, n, limit):
    status = ('te weinig' if n < AANTAL else
              'uitgesloten' if limit < MIN_DALING else 'onbeslist')
    print(label, n, limit, status)


def kas240(path, bron):
    known = {(int(r['jaar']), int(r['dag'])):
             (int(r['aantal']), int(r['voor']), int(r['na']))
             for r in records(bron/'kas240'/'tekendagen.csv')}
    data = records(path)
    for group in ('alle', '0', '1'):
        daily = defaultdict(list)
        for row in data:
            if row['slot'] not in ('0','1'):
                raise ValueError('Onbekend moment van tekenen')
            if group == 'alle' or group == row['slot']:
                daily[int(row['jaar']),int(row['dag'])].append(
                    (int(row['vroeger']),int(row['getekend'])))
        if group == 'alle':
            actual = {date:(len(rows),sum(a for a,b in rows),sum(b for a,b in rows))
                      for date,rows in daily.items()}
            if known != actual:
                raise ValueError('De bron verschilt van de bewaarde dagtotalen van 2.40')
        series = {date:[a-b for a,b in pairs] for date,pairs in daily.items()}
        print('2.40',group,'reeksen, grens, dagparen, grens',*schuivend(series,AANTAL))


def proef243(root):
    # De archiefcontrole koppelt elk loopbaanbericht aan de echte loonregel.
    # Gebruik ook de al ingelezen registraties van externe werkgevers.
    with redirect_stdout(StringIO()):
        archive = runpy.run_path(str(root/'tools'/'looncontrole243.py'))
    euro = archive['euro']
    groups = defaultdict(list)
    by_club = {}
    for key, records_on_day in sorted(archive['events'].items()):
        year,day,player,club = key
        for kind,pay,*_ in records_on_day:
            if kind != 'Verlenging':
                continue
            row, = archive['scans'][key]
            if not row[6] or row[9] != pay or row[5][0] != club:
                raise ValueError(f'Gekoppelde verlenging wijkt af voor {key}')
            old,new = 52*euro(row[5][3]),52*euro(pay)
            groups['inclusief extern'].append((old,new))
            if club not in archive['clubs']:
                continue
            groups['acht landen'].append((old,new))
            start = archive['starts'].get((year,player))
            if start and start[0] == club and start[2]:
                initial = 52*euro(start[2])
                groups['zelfde werkgever bij opening, openingsloon'].append((initial,new))
                if year == 1:
                    by_club[player,club] = (initial,new)
    for group,pairs in groups.items():
        laat_zien('2.43 S1+S2 '+group, len(pairs), bovengrens(pairs))
    print('2.43 S1 van openingsloon tot laatste verlenging bij dezelfde werkgever',
          len(by_club), sum(a for a,b in by_club.values()), sum(b for a,b in by_club.values()))


def standaard(bron):
    def jaar(value):
        amount = Decimal(value.replace(',','.'))*52
        if amount != int(amount):
            raise ValueError('Jaarloon niet in hele euro’s')
        return int(amount)
    for label in ('basis48','proef35'):
        rows = records(bron/(label+'-verlengingen.csv'))
        for external in (True,False):
            pairs = [(jaar(r['oud_weekloon']),jaar(r['nieuw_weekloon'])) for r in rows
                     if external or not r['club'].startswith('ext')]
            laat_zien(label+(' inclusief extern' if external else ' acht landen'),
                      len(pairs),bovengrens(pairs))
    for label,sub in [('controle68',''),('controle121','controle121')]:
        years = defaultdict(list)
        for row in records(bron/'loon'/sub/'loonverschil.csv'):
            if (row.get('reeks',label)==label and row['maatstaf']=='totaal'
                    and row['groep']=='alle'):
                years[int(row['jaar'])].append(row)
        for year,rows in sorted(years.items()):
            if sorted(r['loon'] for r in rows) != ['gelijk','hoger','lager']:
                raise ValueError('Onvolledige onderverdeling')
            if year%2 or year-1 not in years:
                continue
            period = years[year-1]+rows
            pairs = [(int(r['voor']),int(r['na'])) for r in period]
            laat_zien(f'{label} S{year-1}+S{year}',
                      sum(int(r['aantal']) for r in period), bovengrens(pairs))


def bronnen(root):
    """Letterlijke zoekcontrole tot en met de ongewijzigde 2.48."""
    commit = 'b4d956afcf1b800042e0b48221356738945f4e1b'
    git = ['git','-C',str(root)]
    entries = subprocess.check_output(git+['rev-list','--objects',commit,'--','docs',
        'tools','tests','src','README.md'],text=True)
    pattern = re.compile(r'(?<!\d)(?:1[.,\s]?148(?!\d)|460[.,\s]?1(?:0[5-9]|1\d?)|415[.,\s]?1(?:1[5-9]|2\d?))')
    scanned = hits = 0
    with subprocess.Popen(git+['cat-file','--batch'],stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as proc:
        for entry in entries.splitlines():
            sha,_,path = entry.partition(' ')
            if Path(path).suffix not in {'.md','.txt','.mjs','.py','.sh','.json','.html','.js','.csv','.jsonl','.ts'}:
                continue
            proc.stdin.write(sha.encode()+b'\n')
            proc.stdin.flush()
            _,kind,length = proc.stdout.readline().split()
            text = proc.stdout.read(int(length)).decode(errors='replace')
            if proc.stdout.read(1) != b'\n' or kind != b'blob':
                raise ValueError('Onverwacht antwoord uit Git')
            scanned += 1
            if pattern.search(text):
                print(sha,path)
                hits += 1
        proc.stdin.close()
        if proc.wait():
            raise ValueError('Kon de geschiedenis niet volledig doorzoeken')
    print('Bestandsversies',scanned,'met zoekterm',hits)


def main(root=ROOT):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--kas240',type=Path,help='handtekeningen.csv uit de herhaling van 2.40')
    parser.add_argument('--archief243',action='store_true',help='gebruik de 26 dagblokken via HIST')
    parser.add_argument('--bronnen',action='store_true',help='zoek in de Git-geschiedenis tot 2.48')
    args = parser.parse_args()
    base = root/'docs'/'meting-3.0'/'markt'
    print('Minimale daling in jaareuro’s',MIN_DALING)
    standaard(base)
    if args.kas240:
        kas240(args.kas240, base)
    if args.archief243:
        proef243(root)
    if args.bronnen:
        bronnen(root)


if __name__ == '__main__':
    main()
