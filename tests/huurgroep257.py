"""Controleer de financiële, sportieve en persoonlijke drempels in de twee opgenomen builds."""
import csv
import json
from pathlib import Path
import sys

WERKERS = {257: 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',
           306: 'bb360ea8548c0bdf2ccf42becb0389c45db9a1bf5ed2c068c7e9ec0750db44e2'}
OCHTEND = '95ab5d8a125d6cf5d4fa6fad88e7b31c5b4bc29f634b4146be269dc1f454370f'


def lees(path):
    with open(path, encoding='utf-8') as f:
        return [json.loads(line) for line in f]


def schrijf(out, name, rows):
    with (out / (name + '.csv')).open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def kies(rows, build, **vals):
    x, = [r for r in rows if r['build'] == build and all(r[k] == v for k, v in vals.items())]
    return x


def controle(status, offertes, dagen, uitwegen, out):
    out.mkdir(exist_ok=True, parents=True)
    records, partijen, vragen = [], [], []
    for versie, build in WERKERS.items():
        opening = kies(status, build, day=0)
        voor = kies(status, build, day=17)
        na = kies(status, build, day=19)
        offers = kies(offertes, build)
        dag = kies(dagen, build)
        wegen = kies(uitwegen, build, year=5)
        eerder = kies(uitwegen, build, year=4)
        assert all(x['gelijk'] for x in (opening, voor, na, offers, wegen, eerder))
        assert all(x['bron'] == OCHTEND for x in (voor, offers, dag, wegen))
        assert all(x['level'] == 6 and x['ban'] for x in opening['rows'])
        assert all(x['wacht'] for x in na['rows'])
        assert [x['gap'] for x in voor['rows']] == [3, 1, 3, 4]
        for x in voor['rows']:
            assert not x['eigenaar'] and not x['bank'][0]
            assert x['toets'] == [False, x['club'] == 'c19', False, False, True]
        assert [voor['offers'][k] for k in ('aantal', 'minste', 'nul')] == [1521, 1000, 0]
        assert [x['financieel'] for x in wegen['dossier']] == [5, 6, 6, 6]
        for x in wegen['dossier']:
            assert not x['eerste'] and not x['aankoop'] and not x['uitlenen']
            for speler in x['contracten']:
                assert not speler['meer'] and not speler['tekenen']
                assert speler['zelfde'] == (x['id'] != 'c32')
        assert not wegen['route']['bekend'] and not wegen['route']['terugbelverzoek']
        assert wegen['route']['eerder'] == [[4, 'c19', 1350, 1350]]
        assert wegen['route']['band']['n'] == 1 and wegen['route']['band']['trust'] > 0
        assert wegen['buitenland'] == {'aantal':232, 'nul':0, 'min':3000}
        assert sum(x['aantal'] for x in offers['first']) == 1521
        assert sum(x['nul'] for x in offers['first']) == (10 if versie == 257 else 8)
        assert sum(x['minuten']['lang 1260'] for x in offers['first']) == 1038
        assert sum(x['minuten']['kort 630'] for x in offers['first']) == 483
        rows = [r for g in offers['first'] for r in g['rows']]
        willig = [r for r in rows if r['huur']]
        assert len(willig) == (6 if versie == 257 else 5)
        assert all(r['speler'] and r['fit'] and r['pact'] and r['toets'] and r['score'] > 0 and not r['fee'] for r in willig)
        assert all(r['reden'] and not r['speler'] for r in rows if not r['huur'] and not r['fee'])
        by_id = {r['id']:r for r in rows}
        assert len(by_id) == len(rows)
        calls = {x[0] for x in dag['na']}
        assert len(dag['voor']) == 6 and len(calls) == 9
        assert [len(x['keuze']) for x in dag['zoek']] == [3]
        assert dag['zoek'][0]['seen'] == 224
        assert dag['zoek'][0]['pool'] == (182 if versie == 257 else 183)
        assert dag['beeld'] == [2, True, 5, 0, 88059]
        assert not dag['voorstel'] and not dag['gehuurd'] and len(dag['contact']) == 3
        assert {x[0] for x in dag['voor']} == {r['id'] for r in rows if r.get('gezien')}
        assert not calls.intersection(x['id'] for x in willig)
        assert {x['id'] for x in wegen['laatste']} == {r[0] for r in dag['na'] if r[2] == 17}
        for pid, owner, day in dag['na']:
            if day < 17:
                x = by_id[pid]
                fee = next(r['fee'] for r in voor['offers']['possible'] if r['id'] == pid)
                laag = x['fee']
            else:
                x = next(r for r in wegen['laatste'] if r['id'] == pid)
                fee, laag = x['fee'], x['vijf']
            assert fee > 0 and laag > 0
            vragen.append(dict(versie=versie, benaderd_op=day, id=pid, speler=x['naam'], werkgever=owner,
                               dag17_met_twee=fee, dag17_met_vier=laag))
        for g in offers['comparison']:
            x, = g['rows']
            assert x['huur'] and x['pact'] and x['toets'] and x['speler'] and x['minutes'] == 1260
            assert set(g['groep'] + [x['id']]) == {'p171de7o-6','pusmcls-0','poih543-0'}
            assert [x['fee'], x['doel'], x['rechten']] == [0, 83, 1]
            assert len(x['kantoren']) == 2
            for y in x['kantoren']:
                assert y['gewoneOfferte'] and not y['gewoneToets'] and y['onbelast'] and y['akkoord']
                assert y['bekend'] == (x['id'] == 'poih543-0')
            partijen.append(dict(versie=versie,id=x['id'],speler=x['naam'],werkgever=x['werkgever'],
                                 rol=['Basisspeler','Sleutelspeler','Sterspeler'][x['rol']-5],
                                 thuis=x['thuis'],uit=x['minutes'],doel=x['doel'],terughalen=x['rechten'],
                                 bekend=int(x['bekend']),weekaandeel=0,huursom=x['fee']))
        assert [(g['rows'][0]['minutes'],g['rows'][0]['fee'],g['rows'][0]['huur']) for g in offers['progression']] == [
            (0, 8000, False), (0, 8000, False), (1260, 0, True)]
        for x in rows:
            if x['fee'] == 0:
                records.append(dict(versie=versie,id=x['id'],speler=x['naam'],werkgever=x['werkgever'],
                                    bekend=int(x['bekend']),fit=int(x['fit']),bereid=int(x['speler']),
                                    akkoord=int(x['huur']),reden=x.get('reden','')))
    schrijf(out, 'aanvragen', vragen)
    schrijf(out, 'nuloffertes', records)
    schrijf(out, 'gezamenlijk', partijen)


if __name__ == '__main__':
    controle(*map(lees, sys.argv[1:5]), Path(sys.argv[5]))
