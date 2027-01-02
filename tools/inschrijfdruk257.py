"""Vergelijk de vier gemiste registraties in S5 met de voorafgaande contracten."""
from collections import Counter
import csv
import gzip
import json
from pathlib import Path
import sys

CLUBS = ('c19', 'c32', 'c236', 'c268')
BUILD = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def bron(root, naam):
    with (root / (naam + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        yield from csv.DictReader(f, delimiter=';')


def stuk(root, naam, rows):
    with (root / (naam + '.csv')).open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def gebeurtenissen(source, yr):
    # De gewone compacte JSONL bevat ook de afrekening van het vorige jaar.
    keys = tuple(('"'+t+'"').encode() for t in CLUBS)
    with gzip.open(source / f'season-{yr}-events.jsonl.gz') as f:
        for line in f:
            if not any(k in line for k in keys):
                continue
            r = json.loads(line)
            if r.get('club') in CLUBS and r['year'] == yr:
                yield r


def analyse(source, root, out, events=gebeurtenissen):
    out.mkdir(exist_ok=True, parents=True)
    records = {year: list(events(source, year)) for year in (4, 5)}
    snapshots = {}
    for year in (4, 5):
        with gzip.open(source / f'season-{year}-opening.json.gz') as f:
            opening = json.load(f)
        assert opening['build'] == BUILD and (opening['year'], opening['seed']) == (year, 23901)
        snapshots[year] = {t: opening['clubs'][t]['roster'] for t in CLUBS}
    cash = {(int(x['S']), x['id']): x for x in bron(root, 'clubjaren44') if x['id'] in CLUBS}
    scenario = {(x['id'], x['scenario']): x for x in bron(root, 'inschrijfkas44') if x['S'] == '5'}
    decisions = [x for x in bron(root, 'toezicht44') if x['id'] in CLUBS and x['S'] in ('4', '5')]
    omzet = [x for x in bron(root, 'overgangen49') if x['seizoen'] == '5' and
             any(x[k] in CLUBS for k in ('verkoper', 'koper', 'doorverkoop'))]
    assert len(omzet) == 1 and omzet[0]['doorverkoop'] == 'c32' and omzet[0]['aandeel'] == '200'
    eerder = [x for x in bron(root, 'overgangen49') if x['speler'] == omzet[0]['speler'] and x['verkoper'] == 'c32']
    assert len(eerder) == 1 and eerder[0]['koper'] == omzet[0]['verkoper']
    assert (int(omzet[0]['bedrag']) - int(eerder[0]['bedrag'])) * 20 == 100 * int(omzet[0]['aandeel'])
    acties = [x for x in bron(root, 'alternatieven44') if x['S'] == '5' and x['id'] in CLUBS and x['voorstel'] == '1']
    assert len(acties) == 6 and all(x['type'] == 'serviceQuote' and x['bezwaar'] for x in acties)
    boedel = Counter()
    for x in bron(root, 'schuldeisers44'):
        if x['S'] == '5' and x['id'] in CLUBS:
            boedel[(x['id'], x['soort'])] += int(x['vordering'])
    rollen, uitkomst = [], []
    for t in CLUBS:
        voor, na = cash[4, t], cash[5, t]
        ploeg = snapshots[4][t]
        nieuw = {p['id']: p for p in snapshots[5][t]}
        assert len(ploeg) == int(voor['omvang']) and len(nieuw) == int(na['omvang'])
        assert sum(round(p['weekly'] * 1000) * 52 for p in nieuw.values()) == int(na['loon_verschuldigd'])
        assert set(nieuw) <= {p['id'] for p in ploeg}
        vorig = [x for x in records[4] if x['club'] == t]
        nu = [x for x in records[5] if x['club'] == t and 0 <= x['day'] <= 17]
        calls = Counter(x['event'] for x in nu)
        voorbesluit = [x for x in decisions if x['id'] == t and x['S'] == '5']
        assert voorbesluit[0]['dag'] == '0'
        assert not any(calls[k] for k in ('loan-list', 'loan', 'market', 'signed', 'negotiation'))
        assert int(na['fit17']) == len(nieuw) < 5 and int(na['deelname']) == 0
        assert int(voor['fit17']) >= 5 and int(voor['deelname']) == 1
        for p in ploeg:
            r = [x for x in vorig if x.get('player') == p['id']]
            ret = [x for x in r if x['event'] == 'retention']
            ren = [x for x in r if x['event'] == 'renewal']
            mark = [x for x in r if x['event'] == 'signed']
            sig = mark[0] if mark else None
            left = nieuw.get(p['id'])
            if sig:
                assert len(mark) == 1 and left and left['contract'] + 1 == sig['years']
                assert left['weekly'] == sig['weekly']
            elif left:
                assert left['contract'] == p['contract'] - 1
            variants = Counter(v['decision'] for x in ren for v in x['review']['variants44'])
            rollen.append(dict(club=voor['club'], id=p['id'], speler=p['name'], jaren4=p['contract'],
                week4=round(p['weekly']*1000), behoud=len(ret), vertrek=sum(bool(x['exit']) for x in ret),
                brug=sum(bool(x['bridge']) for x in ret), begin=ret[0].get('cause', '') if ret else '',
                einde=ret[-1].get('cause', '') if ret else '', verlengonderzoek=len(ren),
                met_budgetbezwaar=sum(bool(x['review'].get('funding')) for x in ren),
                varianten=sum(variants.values()), ongedekt=variants['funding'], mogelijk=variants['possible'],
                tekendag=sig['day'] if sig else '', tekenbedrag=round(sig['signing']*1000) if sig else '',
                jaren5=left['contract'] if left else '', week5=round(left['weekly']*1000) if left else ''))
        entered, absent = (int(scenario[t, k]['uitkomst']) for k in ('entered', 'absent'))
        extra = entered - absent
        assert extra == int(na['verlies_bij_uitval'])
        delta = int(na['toets']) + absent
        assert delta == -int(na['verkoop'])
        tekort = int(na['toets']) - int(na['dekking'])
        failliet = na['jaarbesluit'] == 'bankrupt'
        assert (tekort > 0) == failliet
        bank, staf, spelers = (boedel[(t, k)] for k in ('overdraft', 'salary', 'players'))
        if failliet:
            assert bank + staf + spelers == int(na['toets'])
        uitkomst.append(dict(id=t, club=voor['club'], divisie4=voor['opening'], groep4=voor['omvang'], fit4=voor['fit17'],
            loon4=voor['loon_verschuldigd'], betaald4=voor['loon_betaald'], gewoon4=voor['gewoon_opbouw'],
            beslissing4=voor['jaarbesluit'], divisie5=na['opening'], kas5=na['kas'], open5=voorbesluit[0]['loon_open'],
            loon5=na['loon_verschuldigd'], fit5=na['fit17'], tekort_aan_spelers=5-len(nieuw),
            zittingen=' / '.join(x['dag']+' '+x['niveau'] for x in voorbesluit), volgacties=calls['follow'],
            huurvoorstellen=calls['loan-list'], met=entered, zonder=absent, verschil=extra,
            verkooprecht=na['verkoop'], toets=na['toets'], dekking=na['dekking'], ongedekt=tekort,
            boedel_rood=bank or '', boedel_trainer=staf or '', boedel_spelers=spelers or '', beslissing5=na['jaarbesluit']))
    stuk(out, 'rollen', rollen)
    stuk(out, 'uitkomst', uitkomst)
    stuk(out, 'spelerAandeel', eerder + omzet)
    stuk(out, 'maatregelen', decisions)
    stuk(out, 'alternatieven', acties)


if __name__ == '__main__':
    analyse(*(Path(x) for x in sys.argv[1:]))
