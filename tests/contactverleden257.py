"""Herhaalbare broncontrole van de clubcontacten in S4–S5 en in een eerdere 2.48-opslag."""
from collections import Counter
import csv
import json
from pathlib import Path
import sys
from statistics import median

BEFORE = '9ba1ad9c2cf1bd582910fcc5664995e3ab319e2cd9c4d5d164f1194921daa521'
AFTER = 'd89d8a24a2338e2b57f26fbe4b6df13d7f03e72be66db242b363a8532981ce4e'
BRON = '95ab5d8a125d6cf5d4fa6fad88e7b31c5b4bc29f634b4146be269dc1f454370f'
OUD = '7f70e9ff40c99024f6b66766831e299449e46bfe81f6882f01b9986e8963a1f1'


def vergelijk(path, bron=BRON):
    with open(path, encoding='utf-8') as f:
        a, b = map(json.loads, f)
    assert a['bron'] == b['bron'] == bron
    assert (a['build'], b['build']) == (BEFORE, AFTER)
    return a, b


def schrijf(out, name, rows):
    with (out / (name + '.csv')).open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def herstel(pair, oud, out):
    out.mkdir(exist_ok=True, parents=True)
    voor, na = vergelijk(pair)
    old, restored = vergelijk(oud, OUD)
    assert old['gelijk'] and restored['gelijk'] and old['beeld'] == restored['beeld']
    assert [old['aantal'], old['zichtbaar'], old['onbekend']] == [495, 279, 216]
    assert restored['aantal'] == restored['zichtbaar'] == 495
    assert voor['gelijk'] and na['gelijk']
    assert voor['grenzen'] == na['grenzen'] and voor['stats'] == na['stats']
    mismatches = Counter()
    for x, y in zip(voor['rows'], na['rows'], strict=True):
        assert x.keys() == y.keys()
        mismatches.update(k for k in x if x[k] != y[k])
        assert x['zichtbaar'] == x['eigenaar']
        assert y['zichtbaar'] and y['eigenaar']
        assert x['life'] or x['usage'] or x['movement']
    assert mismatches == Counter(zichtbaar=103, eigenaar=103)
    rows = voor['rows']
    assert len({(x['id'], x['club']) for x in rows}) == 432
    assert len({(x['id'], x['club']) for x in rows if not x['zichtbaar']}) == 103
    report, details, status = [], [], []
    names = {'huur':'Huur bij slot', 'korter':'Overige huur', 'eigen':'Eigen speler bij slot', 'verkocht':'Verkoop of optie'}
    for key, name in names.items():
        group = [r for r in rows if r['type'] == key]
        for k in range(5):
            arm = [r for r in group if not k or r['groep'] == k]
            unseen = [r for r in arm if not r['zichtbaar']]
            report.append(dict(groep=name, vierde=k or 'alle',
                               ondergrens=voor['grenzen'][2*k-2] if k else '',
                               bovengrens=voor['grenzen'][2*k-1] if k else '',
                               contacten=len(arm), onbekend_voor=len(unseen), onbekend_na=0,
                               met_minuten=sum(x['duels'] > 0 for x in unseen),
                               tenminste_450=sum(x['minuten'] >= 450 for x in unseen),
                               huidige_trainer=sum(x['zelfdeTrainer'] > 0 for x in unseen),
                               op_huurlijst=sum(x['lijst'] for x in unseen),
                               bespreekbaar=sum(bool(x.get('verzoek')) for x in unseen)))
        for x in group:
            if x['zichtbaar']:
                continue
            details.append(dict(groep=name, vierde=x['groep'], club=x['oud'],speler=x['id'],naam=x['naam'],
                                nu=x['werkgever'], duels=x['duels'], minuten=x['minuten'],
                                zelfde_trainer=x['zelfdeTrainer'], eerdere_beoordelingen=x['herinnering'],
                                waardering=x['waardering'], aangeboden=int(x['lijst']),
                                bespreekbaar=int(x['verzoek']) if x.get('verzoek') is not None else '',
                                vorig_rapport=x['kennis'], minuten_s5=x.get('naSeizoen')))
        subset = {k.split(' ',1)[1]:v for k,v in voor['stats'].items() if k.startswith(key+' ')}
        status.append(dict(groep=name, totaal=sum(subset.values()), vergelijkbaar=subset['vergelijkbaar'],
                           herhaald_of_gebleven=subset.get('terug of gebleven', 0),
                           ander_contract=subset.get('nieuwe werkgever', 0), verhuurd=subset.get('nu verhuurd', 0),
                           vrij=subset.get('vrij', 0), overige=subset.get('buiten deze lijst', 0)))
    assert status[0]['totaal'] + status[1]['totaal'] == 259
    schrijf(out, 'herkenning', report)
    schrijf(out, 'gevallen', details)
    schrijf(out, 'routes', status)


def dag(path, out):
    a, b = vergelijk(path)
    assert not a['na'] and b['na']
    assert not a['eigen'] and b['vragen'] >= b['vergelijkingen'] >= b['eigen'] > 0
    assert b['herkenning']
    assert len(a['acties']) == len(b['acties'])
    result = []
    for case in (a,b):
        result.append(dict(regel='met' if case['na'] else 'zonder', ms_cpu=round(case['ms']['cpu']),
                           ms_verstreken=case['ms']['wall'], naamsvragen=case['vragen'],
                           raadplegingen=case['vergelijkingen'], opgebouwd=case['eigen'],
                           herkend=len(case['herkenning']), partijen=len({tuple(x[:2]) for x in case['herkenning']}),
                           gezien=sum(x[0] for x in case['acties'].values()), huurcontacten=len(case['huur']),
                           voorstellen=len(case['ontvangen']), huurafspraken=len(case['afspraak']),
                           transacties=len(case['transfers']), tenders=len(case['tenders']), extern=len(case['buitenland'])))
    schrijf(out, 'werkdag', result)
    verschil = {k for k in set(a['acties']) | set(b['acties']) if a['acties'].get(k) != b['acties'].get(k)}
    herkend = {x[0] for x in b['herkenning'] if x[0] in b['acties']}
    assert verschil == herkend and len(verschil) == 15
    assert {k for k in a['verandering'] if a['verandering'][k] != b['verandering'][k]} == {'c29'}
    for k in ('transfers','buitenland','tenders','ontvangen','afspraak','volendam'):
        assert a[k] == b[k], k
    assert a['volendam'] == [2, True, 5, 0, 88059]
    assert set(b['acties']['c19'][2]) - set(a['acties']['c19'][2]) == {'pisojzq-9'}
    assert not set(a['acties']['c19'][2]) - set(b['acties']['c19'][2])
    assert [x for x in a['huur'] if x[0] == 'c19'] == [x for x in b['huur'] if x[0] == 'c19']
    assert [x[3] for x in a['huur'] if x[0] == 'c29'][-1] == 'Tomás Lopes'
    assert [x[3] for x in b['huur'] if x[0] == 'c29'][-1] == 'Koen de Groot'
    vergelijkingen = []
    for club in sorted(verschil):
        assert a['oproep'][club][0] == b['oproep'][club][0]
        vergelijkingen.append(dict(club=club,herkend=', '.join(sorted({x[2] for x in b['herkenning'] if x[0]==club})),
            gezien_voor=a['acties'][club][0],gezien_na=b['acties'][club][0],gesprekslimiet=a['oproep'][club][0],
            huurkeuze_voor=a['oproep'][club][1],huurkeuze_na=b['oproep'][club][1]))
    schrijf(out, 'zoeklijsten', vergelijkingen)
    print('Ander clubdossier', [k for k in a['verandering'] if a['verandering'][k] != b['verandering'][k]])
    print('Andere wereldvelden', [k for k in set(a['velden'])|set(b['velden']) if a['velden'].get(k) != b['velden'].get(k)])


if __name__ == '__main__':
    source, old, moment, timing, target = map(Path, sys.argv[1:])
    herstel(source, old, target)
    dag(moment, target)
    a, b = vergelijk(timing)
    assert a['gelijk'] and b['gelijk'] and a['paren'] == b['paren']
    assert a['n'] <= b['n'] and len(a['cpu']) == len(b['cpu']) == 6
    schrijf(target, 'kostentijd', [dict(regel=k, paren=x['paren'], bekend=x['n'], ms_mediaan=round(median(x['cpu']),3),
            ms_min=min(x['cpu']), ms_max=max(x['cpu']), ms_per_ronde=' / '.join(map(str,x['cpu'])))
            for k,x in [('zonder',a),('met',b)]])
