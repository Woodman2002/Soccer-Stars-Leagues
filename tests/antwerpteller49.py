"""H-M02. Test de rapporteur op synthetische, afzonderlijke brongevallen."""
import csv
import gzip
import json
from pathlib import Path
import subprocess
import sys
import tempfile


def write(folder, name, data, lines=False):
    with gzip.open(folder / name, 'wt', encoding='utf8') as out:
        if lines:
            for row in data:
                print(json.dumps(row), file=out)
        else:
            json.dump(data, out)


def inputs(folder):
    # De rapporteur van 2.43 verwacht 272 clubs, waaronder 39 met niveau onder 55.
    clubs = {}
    daily, games = [], []
    for i in range(272):
        club = f'k{i}'
        strength = 50 if i < 39 else 70
        roster = [dict(id=f'{club}_p{n}', name=f'Test {i}-{n}', weekly=1, rating=strength, contract=2)
                  for n in range(5)]
        clubs[club] = dict(name=f'Proefclub {i}', country='Land', division=1, quality=strength,
                           annualWages=len(roster)*52, annualCapacity=300, cash=200, roster=roster)
        for day, event in [(0, 'opening'), (17, 'registration')]:
            daily.append([1, day, event, club, 200, 0, 0, 0, 0, i < 6, 4 if i < 6 else 5, len(roster)] + [0]*10)
        if i >= 6 and i % 2:
            games.append(dict(teams=[dict(club=f'k{j}', available=70, starting=70, effective=70, entries=[])
                                     for j in (i-1, i)]))
    for phase in ['1-opening', '1-last-match', '1-after-window', '2-opening']:
        write(folder, 'season-'+phase+'.json.gz', dict(clubs=clubs, free=[], external42=[]))
    write(folder, 'season-1-players.json.gz', dict(rows=[]))
    write(folder, 'season-1-cash.json.gz', dict(issues=[], clubs={k:dict(ledger={}) for k in clubs}))
    write(folder, 'season-1-lineups.json.gz', dict(games=games))
    start = dict(available=200, credit=0, debt=0, interest=0, service=0, near=0, level=0)
    end = dict(money=[200,0,0,0,0,0,0])
    write(folder, 'dossiers.json.gz', [dict(clubs={k:dict(opening=start) for k in clubs}),
                                       dict(clubs={k:dict(prior=end) for k in clubs}, estates=[])])
    events = [dict(day=17, club='k1', event='follow', player='A'),
              dict(day=17, club='k2', event='negotiation', player='A', accepted=False, rejection='budget'),
              dict(day=18, club='k2', event='negotiation', player='B', accepted=True),
              dict(day=0, club='k3', event='free-proposal', player='B'),
              dict(day=16, club='k3', event='signed', player='B'),
              dict(day=14, club='k4', event='negotiation', player='A', accepted=False, rejection='player'),
              dict(day=17, club='k5', event='negotiation', player='B', accepted=True)]
    return daily, events


def run(script, folder, daily, events, error=None):
    write(folder, 'continuity-1.jsonl.gz', daily, True)
    write(folder, 'season-1-events.jsonl.gz', events, True)
    report = folder / 'financien.csv'
    if report.exists():
        report.unlink()
    job = subprocess.run([sys.executable, '-B', script, folder, folder],
                         text=True, capture_output=True)
    if error is not None:
        assert job.returncode and error in job.stderr and not report.exists(), job.stderr
        return
    assert job.returncode == 0, job.stderr
    with report.open(encoding='utf-8-sig') as source:
        rows = list(csv.DictReader(source, delimiter=';'))
    index = {x['id']:x for x in rows}
    assert len(index) == len(rows) == 272
    return index


def check(script, folder):
    daily, events = inputs(folder)
    for count in (1, 25):
        # Eén persoon, één dag, meerdere beoordelingen en géén bieding.
        data = events + [dict(day=17, club='k4', event='negotiation', player='A', accepted=True)]*count
        rows = run(script, folder, daily, data)
        def totals(club):
            fields = ('kandidaten','beoordeeld','positief','vroeg','vroeg_positief')
            return tuple(int(rows[club][field]) for field in fields)
        assert [x for x in rows if rows[x]['duels']=='0'] == [f'k{i}' for i in range(6)]
        assert totals('k0') == totals('k1') == totals('k3') == (0,0,0,0,0)
        assert totals('k2') == (2,2,1,1,0) and rows['k2']['budget']=='1'
        assert totals('k4') == (1,1+count,count,1+count,count) and rows['k4']['speler_nee']=='1'
        assert totals('k5') == (1,1,1,1,1)
    # Een niet-gelabeld akkoord valt weg. Een wel gelabelde onderhandeling
    # zonder uitkomst of een ontbrekende inschrijving levert een leesfout op.
    unassigned = {k:v for k,v in events[-1].items() if k!='club'}
    rows = run(script, folder, daily, events[:-1]+[unassigned])
    assert rows['k5']['vroeg_positief']=='0'
    no_result = {k:v for k,v in events[-1].items() if k!='accepted'}
    run(script, folder, daily, events[:-1]+[no_result], "KeyError: 'accepted'")
    run(script, folder, daily[:1]+daily[2:], events, 'StopIteration')


if __name__ == '__main__':
    source = Path(sys.argv[1] if len(sys.argv)>1 else 'tools/clubonderzoek43.py')
    with tempfile.TemporaryDirectory() as tmp:
        check(source, Path(tmp))
    print('H-M02 • Volledige rapporteur getoetst op afzonderlijke marktregels en ontbrekende gegevens.')
