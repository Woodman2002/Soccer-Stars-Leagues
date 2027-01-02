"""Toets de korte herhaling en desgewenst ook de oorspronkelijke opnamen."""
import csv
import gzip
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys

hier = Path(__file__).resolve().parent
bron = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
toets = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def euro(x):
    return round(x * 1000)


def club(naam):
    with (hier.parent / (naam + '.csv')).open(encoding='utf-8', newline='') as f:
        return [r for r in csv.DictReader(f, delimiter=';') if r['jaar'] == '6' and r['id'] == 'c19']


def herkomst(src):
    # De wereld uit de vertrouwde lokale proef bevat ook het bestuursprofiel.
    start = src / 'before-6-0.v8.gz'
    assert sha256(start.read_bytes()).hexdigest() == '2fe709955cc2cc444a12032962c345932d2246926eb70e4f175d2ea6f963aade'
    code = """
    const raw = require('fs').readFileSync(process.argv[1]);
    const {w,build} = require('v8').deserialize(require('zlib').gunzipSync(raw));
    const {risk,debt,finance,immediate} = w.teams.c19.board20;
    const names = ['Rasmus Lehtinen','Elias Verstraete'];
    const free = w.free.filter(p=>names.includes(p.name)).map(p=>[p.id,p.name,p.age]);
    const other = Object.values(w.teams).some(t=>t.roster.some(p=>names.includes(p.name)));
    console.log(JSON.stringify([build,w.seed,w.year,w.day,risk,debt,finance,immediate,free,other]));
    """
    assert json.loads(subprocess.check_output(['node', '-e', code, str(start)])) == [
        bron, 23901, 6, 0, risico, schuld, financieel, direct,
        [['p8op6wz-9', 'Elias Verstraete', 32], ['p1k9h4d7-4', 'Rasmus Lehtinen', 33]], False]
    with gzip.open(src / 'season-6-players.json.gz') as f:
        markt = json.load(f)
    assert (markt['build'], markt['year'], markt['seed']) == (bron, 6, 23901)
    assert [x[:8] for x in markt['market'] if x[1] <= 17 and 'c19' in x[4:6]] == [
        [6, 5, 'p1v6380s-4', 'Riechedly Floranus', 'c19', 'c269', 81, 'Huur']]
    with gzip.open(src / 'spelers44-6.jsonl.gz') as f:
        jeugd = {}
        for line in f:
            if b'"c19"' not in line:
                continue
            row = json.loads(line)
            if row[1] > 7:
                break
            if row[1] == 0 and row[2] == 'leerling' and row[4] == 'c19':
                jeugd[row[3]] = row[6]
        assert [jeugd[i] for i in plan['players']] == ['Niels Verhoeven', 'Dirk Prins']
        assert jeugd['p1kf77pj-2'] == 'Koen Meijer'
    with gzip.open(src / 'herstel-6.jsonl.gz') as f:
        getoetst = []
        for line in f:
            if b'"c19"' not in line:
                continue
            x = json.loads(line)
            if x['day'] > 17:
                break
            if x['id'] != 'c19':
                continue
            if x['event'] == 'review':
                getoetst.append(x['day'])
                assert [x['board'][i] for i in (0, 2, 3)] == [risico, financieel, schuld]
                if x['day'] == 7:
                    assert all(q[k] == v for k, v in x['credit'].items())
                    assert euro(x['payroll']['players']) == 2955 and euro(x['payroll']['coach']) == 77
                if x['day'] == 14:
                    assert x['credit']['amount'] == 37 and euro(x['credit']['salary']) == 36175
            if x['event'] == 'entry':
                assert x['day'] == 17 and len(x['roster']) == 3
                assert euro(x['players'] + x['coach']) == 31923
                break
        else:
            raise AssertionError('Geen inschrijvingscontrole')
        assert getoetst == [0, 7, 14] and x['id'] == 'c19' and x['event'] == 'entry'


def stand(row):
    return [int(row[k]) for k in ('kas', 'spelers', 'trainer', 'schuld')]


risico, schuld, financieel, direct = .77125, .378, .008, .707
assert schuld + financieel < risico
oud = club('dagstappen')
assert [int(r['dag']) for r in oud] == [0, 0, 1, 3, 5, 7, 10, 13, 14, 17]
assert stand(oud[0]) == [-15874, 82943, 27692, 0]
assert int(oud[3]['tekort']) - int(oud[4]['tekort']) == 81000
assert stand(oud[-1]) == [0, 3846, 28077, 0] and int(oud[-1]['fit']) == 3
assert [[int(r[k]) for k in ('dag', 'tekort', 'bedrag')] for r in club('bank') if r['fase'] == 'review'] == [
    [0, 126509, 0], [7, 44679, 45000], [14, 36175, 37000]]
assert all(r['schuld'] == '0' for r in oud)
assert [int(r['toezicht']) for r in oud] == [6] * 5 + [5] * 5
oorspronkelijke, = club('samenloop')
assert oorspronkelijke['gemist'] == oorspronkelijke['failliet'] == '1'
kop, *rijen = [json.loads(r) for r in (hier / 'volendam.jsonl').read_text(encoding='utf-8').splitlines()]
assert kop == dict(bron=bron, toets=toets, club='c19', vanaf=7)
dagen = {x['dag']: x for x in rijen if 'dag' in x}
overleg = {x['zitting']: x for x in rijen if 'zitting' in x}
assert list(dagen) == list(range(19)) and list(overleg) == [7, 14] and len(rijen) == 21
for d in range(8):
    # De opgeslagen dag is na afloop, de nieuwe waarneming op de volgende ochtend.
    laatste = [r for r in oud if r['fase'] == 'opening' or int(r['dag']) < d][-1]
    assert stand(dagen[d]) == stand(laatste)
    assert len(dagen[d]['ploeg']) == int(laatste['fit']) == 5 - dagen[d]['vandaag']
assert dagen[5]['ploeg'][0] == 'Riechedly Floranus'
assert dagen[6]['ploeg'] == dagen[5]['ploeg'][1:] == overleg[7]['groep']
assert [overleg[7][k] for k in ('kas', 'spelers', 'trainer')] == stand(oud[5])[:3]
q = overleg[7]['offerte']
assert q['ok'] and q['term'] == 9
assert [euro(q[k]) for k in ('amount', 'salary', 'due', 'interest', 'totalInterest')] == [
    45000, 44679, 12000, 2374, 8039]

e = q['entry49']
plan = overleg[7]['afweging']
verschil = euro(e['entered']) - euro(e['absent'])
assert verschil == 526897 and e['gap'] == 2 and e['remaining'] == 10 and not e['missing']
assert euro(plan['liquid']) == euro(q['amount']) - euro(q['salary']) == 321
assert plan['players'] == ['p1ryrov0-0', 'p1gtq28d-0']
assert plan['day'] == 8 and plan['fee'] == 0 and euro(plan['wages']) == 16142
marge = verschil - euro(plan['fee']) - euro(plan['wages']) - euro(q['totalInterest'])
assert marge == euro(plan['margin']) == 502716
assert schuld + financieel + direct * marge / verschil > risico and plan['accept']
for d in range(8, 19):
    assert stand(dagen[d])[1:] == [0, 0, 45000] and not dagen[d]['verbod']
    assert dagen[d]['ingeschreven'] == (d == 18)
assert dagen[8]['kas'] == dagen[9]['kas'] == dagen[10]['kas'] == 321
assert dagen[8]['ploeg'] == dagen[9]['ploeg'] == overleg[7]['groep']
assert dagen[10]['ploeg'] == dagen[9]['ploeg'] + ['Rasmus Lehtinen', 'Elias Verstraete']
assert dagen[11]['ploeg'] == dagen[10]['ploeg'] + ['Niels Verhoeven']
assert dagen[12]['ploeg'] == dagen[11]['ploeg'] + ['Koen Meijer']
assert all(dagen[d]['vandaag'] == 0 for d in range(10, 19))
assert not overleg[14]['offerte']['ok'] and 'lening' in overleg[14]['offerte']['reason']
assert all(dagen[d]['verbod'] for d in range(8))
assert len(dagen[17]['ploeg']) == 9 and dagen[17]['kas'] == 3275
assert dagen[18]['ploeg'] == dagen[17]['ploeg'] and dagen[18]['kas'] == 4812
assert not dagen[18]['wacht'] and dagen[18]['duels'] == 14
assert min(dagen[d]['kas'] for d in range(8, 19)) == dagen[13]['kas'] == 83
if len(sys.argv) > 1:
    herkomst(Path(sys.argv[1]))
    print('Opening, huur, jeugd en drie banktoetsen gelijk aan de historische bron.')
print('FC Volendam S6, krediet op dag 7, vijf spelers op ochtend 10 en negen bij inschrijving.')
