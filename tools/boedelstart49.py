"""Vergelijk de eerste twintig ochtenden en controleer beide boedels."""
import csv
import json
from pathlib import Path
import sys


def euro(amount):
    return round(1000 * amount)


def schrijf(dest, naam, rows):
    with (dest / f'{naam}.csv').open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def lees(pad):
    return json.loads(pad.read_text(encoding='utf-8'))


def vergelijk(een, paar, afweging, dest):
    d, reeks = lees(een), lees(paar)
    dest.mkdir(parents=True, exist_ok=True)
    assert d['seed'] == 23901 and [c['day'] for c in reeks] == list(range(20))
    assert d['next'] == reeks[-1]['raw']
    assert all(c[k] == d[k] for c in reeks for k in ('build', 'round', 'start') if k in c)
    assert all(c['ok'] and not c['diff'] for c in reeks)
    ids = {e['id'] for e in d['debts']}
    assert ids == {'c230', 'c232'}
    boedel, opening, opslag = [], [], []
    for e in d['debts']:
        assert e['names'] == len(e['released'])
        assert all(bool(p.get('retired')) != bool(p.get('free')) for p in e['released'])
        assert e['shortfall'] > e['coverage']
        assert e['debt'] >= e['owedPlayers'] + e['manager']
        boedel.append(dict(id=e['id'], spelers=e['names'], erkend=e['rights'], spelersloon=e['owedPlayers'],
                           trainersloon=e['manager'], tekort_na_verkoop=e['shortfall'], overige_dekking=e['coverage'] - e['amount'],
                           spelerwaarde=e['amount'], boedelschuld=e['debt'], archief=sum('retired' in p for p in e['released'])))
    assert len(d['after']) == len(ids) * len(reeks)
    assert {(t['id'], t['day']) for t in d['after']} == {(k, c['day']) for k in ids for c in reeks}
    for t in d['after']:
        opening.append(dict(id=t['id'], club=t['club'], ochtend=t['day'], klasse=t['level'], ontbreekt=int(t['missing']),
                            kern=t['joined'], loonjaar=t['wages'], raming=t['capacity'], kas=t['cash'], schuld=t['loan'],
                            onbetaald=t['overdue']))
    for c in reeks:
        opslag.append(dict(ochtend=c['day'], inhoud_gelijk=int(c['ok']), tekst_gelijk=int(c['raw'] == c['loaded']),
                            direct=c['raw'], geladen=c['loaded'], wereldcode=d['build'], wedstrijdcode=d['round'],
                            zitting=d['start']))
    eerste = lees(afweging)
    assert all(eerste[k] == d[k] for k in ('start', 'round', 'build', 'seed'))
    assert eerste['next'] == reeks[1]['raw']
    assert len(eerste['orders']) == len(eerste['signed']) == 1
    gekocht = eerste['signed'][0]['id']
    offers, agenda, sensitivity = [], [], []
    opties = eerste['decisions']
    for q in opties:
        a, b = q['grade'], q['check']
        timing = b['timing'] or {}
        voorwaarden = q['deal']['options20']
        gekozen = q['id'] == gekocht
        vast = q['fee'] + euro(q['deal']['fee'])
        assert b['permitted'] and q['grade']['timing'] == b['timing']
        assert vast + euro(q['deal']['weekly']) * a['weeks'] == euro(a['cost'])
        offers.append(dict(id=q['id'], naam=q['name'], gekozen=int(gekozen), koopsom=q['fee'],
                           tekengeld=euro(q['deal']['fee']), nu=vast - euro(a['instalment']),
                           volgend=euro(a['instalment']), bij_promotie=euro(voorwaarden['extra']),
                           week=euro(q['deal']['weekly']), jaren=q['deal']['years'], vast=euro(a['cost']),
                           eerste_tekort=timing.get('first'), diepste_tekort=euro(timing.get('extra', 0)),
                           sport=a['sport'], last=a['penalty'], betaling=timing.get('penalty', 0), waarde=a['score']))
        if gekozen:
            for e in b['event']['events']:
                actual = next(r for r in d['after'] if r['id'] == 'c232' and r['day'] == e['day'] + 1)
                verschil = actual['cash'] - actual['overdue'] - euro(e['cash'])
                assert verschil == 0
                agenda.append(dict(dag=e['day'], soort=e['kind'], vooraf=euro(e['cash']), zonder=euro(e['without']),
                                   ochtend=e['day'] + 1, kas=actual['cash'], open=actual['overdue'], verschil=verschil))
    for k, board in enumerate(eerste['boards']):
        scores = {q['id']: q['grade']['score'] + (q['check']['timing'] or {}).get('penalty', 0)
                  - q['check']['sensitivity'][k] for q in opties}
        top = max(scores, key=scores.get)
        if board['id'] == 'c232':
            assert top == gekocht
        sensitivity.append(dict(club=board['id'], risico=board['risk'], financieel=board['finance'],
                                voorkeur=top if scores[top] > 0 else '', **scores))
    schrijf(dest, 'afweging', offers)
    schrijf(dest, 'betaaldag', agenda)
    schrijf(dest, 'gevoeligheid', sensitivity)
    schrijf(dest, 'boedel', boedel)
    schrijf(dest, 'herstart', opening)
    schrijf(dest, 'opslag', opslag)


if __name__ == '__main__':
    vergelijk(*(Path(x) for x in sys.argv[1:]))
