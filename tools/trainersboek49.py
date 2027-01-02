"""Herlees tien afgesloten jaren uit proef 121 en de uitvoer van jaarboeken49.sh."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import json
from pathlib import Path

MOTOR = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
UIT = set('payroll operating maintenance interest fine signings fees projects coach'.split())
OVERIG = set(('income merit transition prizes gate sales liquidation clubEvents rescue investor '
              'catering37 repairs37 depot14 event9 licence9 merch9 goods9 registration9 stadium9 writeoff22 '
              'coach21 ownerCapital21 dividend21 sponsor20 staff20 finance20 bonus term20 principal20 '
              'takeover20 loan20').split())
REGISTER = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/signalen121'


def tabel(pad):
    with pad.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def index(pad, jaar='jaar'):
    rows = tabel(pad)
    data = {(int(x[jaar]), x['id']): x for x in rows}
    assert len(rows) == len(data), pad
    return data


def euro(v):
    return round(1000 * (v or 0))


def jaarboek(pad, jaar):
    with (gzip.open(pad) if pad.suffix == '.gz' else pad.open()) as f:
        data = json.load(f)
    assert (data['year'], data['seed'], data['build']) == (jaar, 23901, MOTOR)
    assert not data.get('issues')
    return data


def momenten(src, jaar):
    # De gewone dagstand komt na de markt. Openstaande bedragen bij de
    # ochtend en vlak voor een verkoop of zitting kunnen al betaald zijn.
    loon, bank, einde = {}, {}, {}
    with gzip.open(src / f'herstel-{jaar}.jsonl.gz') as f:
        for line in f:
            e = json.loads(line)
            assert e['year'] == jaar
            i, event, d = e['id'], e['event'], e['day']
            if event in ('opening', 'sale', 'hearing'):
                a = e if event == 'opening' else e.get('before')
                if a and a['players'] + a['coach'] > 0:
                    loon.setdefault(i, (str(d), euro(a['players']), euro(a['coach']), euro(a['cash'])))
            if event == 'opening':
                tekort = euro(e['players'] + e['coach'] - e['cash'])
                if tekort > 0 and not e['bank']['ok']:
                    bank.setdefault(i, ('0', tekort, e['bank']['reason']))
            if event == 'review' and e['report']['shortfall'] > 0 and not e['credit']['ok']:
                bank.setdefault(i, (str(d), euro(e['report']['shortfall']), e['credit']['reason']))
    with gzip.open(src / f'continuity-{jaar}.jsonl.gz') as f:
        for line in f:
            y, dag, fase, i, _, p, t, *_ = json.loads(line)
            assert y == jaar
            if fase == 'day' and euro(p+t) > 0:
                einde.setdefault(i, (str(dag), euro(p+t)))
    return loon, bank, einde


def controles(src, mapje):
    b = mapje / 'bronnen'
    versie = index(mapje / 'vergelijking/clubs.csv')
    boek = index(b / 'clubkas49.csv', 'seizoen')
    eerder = index(b / 'aansluiting44.csv', 'S')
    toezicht = index(b / 'toezicht/clubjaren.csv')
    bank = index(b / 'toezicht/kredieten.csv')
    vroeg = index(REGISTER / 'clubjaren.csv')
    assert set(versie) == set(boek) == set(eerder) == set(toezicht)
    assert len(versie) == 2720 and len(vroeg) == 558 and vroeg.keys() <= versie.keys()
    posten = defaultdict(Counter)
    for r in tabel(b / 'bronposten49.csv'):
        p = posten[int(r['seizoen']), r['id']]
        assert r['post'] not in p
        p[r['post']] = int(r['euro'])
    overgenomen = set()
    for r in tabel(b / 'toezicht/perioden.csv'):
        einde = int(r['tot'].split()[0][1:]) if r['tot'] else 10
        overgenomen.update((y, r['id']) for y in range(int(r['jaar']) + 1, einde + 1))
    duel, = [r for r in tabel(b / 'publiek49.csv')
             if (r['jaar'],r['id'],r['duel'],r['dag']) == ('4','c19','f1284','96')]
    clubs, jaren, afwijkend = [], [], []
    vorige = {}
    for y in range(1, 11):
        kas = jaarboek(src / f'season-{y}-cash.json.gz', y)['clubs']
        start = jaarboek(b / f'opening-{y}.json', y)
        volgende = jaarboek(b / f'opening-{y+1}.json', y+1)
        assert not start.get('appointments') and not volgende.get('appointments'), 'Andere versie met tekengeld bij opening'
        boedels = jaarboek(b / f'returns-{y}.json', y)['estates']
        afkoop = jaarboek(b / f'trainerbetaling-{y}.json', y)
        assert len(kas) == 272 and kas.keys() == start['clubs'].keys() == volgende['clubs'].keys() == afkoop['clubs'].keys()
        ontvangen, betaald, gezien = Counter(), Counter(), set()
        for r in afkoop['records']:
            a, z = r['betaler'], r['ontvanger']
            ref = a, z, r['trainer'], r['dag']
            assert r['jaar'] == y and ref not in gezien and a != z and a in kas and z in kas and r['afkoop'] > 0
            gezien.add(ref)
            ontvangen[z] += r['afkoop']
            betaald[a] += r['afkoop']
        gemist, geweigerd, dagslot = momenten(src, y)
        totaal = Counter()
        for i in sorted(kas):
            k = y, i
            nieuwe, oud, a = versie[k], eerder[k], boek[k]
            record, p = kas[i]['ledger'], posten[k]
            kenmerk = dict(jaar=y, id=i, club=kas[i]['name'])
            assert kenmerk['club'] == nieuwe['club'] == oud['club'] == a['club'] == toezicht[k]['club']
            opening = start['clubs'][i]
            begin = euro(opening['coachDue'])
            slot = euro(record['balance9']['salaryDue'])
            boedel = euro(boedels.get(i, {}).get('coach'))
            assert begin == int(nieuwe['loon_open']) - int(a['loon_achter_open'])
            assert slot == int(a['trainer_achter_slot']) == euro(volgende['clubs'][i]['coachDue'])
            assert boedel == int(a['trainer_boedel'])
            assert int(a['loon_achter_open']) == euro(opening['playerDue'])
            assert int(a['loon_achter_slot']) == euro(volgende['clubs'][i]['playerDue'])
            assert euro(boedels.get(i, {}).get('players')) == int(a['loon_boedel'])
            assert euro(opening['cash']) == int(a['opening']) == euro(record['opening'])
            assert euro(record['closing']) == int(a['slot']) == euro(volgende['clubs'][i]['cash'])
            alle = {n: euro(record.get(n)) * (-1 if n in UIT else 1) for n in UIT | OVERIG}
            assert p == {n: v for n, v in alle.items() if v} and not record.get('other')
            assert sum(p.values()) == int(a['slot']) - int(a['opening'])
            assert [euro(x['debt']) for x in (opening, volgende['clubs'][i])] == [
                int(a['schuld_open']), int(a['schuld_slot'])]
            assert int(oud['investeringen']) == (
                p['registration9'] + p['stadium9'] + p['projects'] + p['coach'] - euro(record.get('serviceExit44')))
            if vorige:
                assert vorige[i] == (int(a['opening']), begin, int(a['loon_achter_open']), int(a['schuld_open']))
            kosten = euro(record.get('coach'))
            netto = -euro(record.get('coach21'))
            assert kosten == -p['coach'] == int(nieuwe['aanstellingen_betaald'])
            assert netto == -p['coach21'] == int(oud['trainer'])
            salaris = euro(record.get('coachPaid11'))
            aan_trainer = netto + ontvangen[i] - betaald[i]
            assert aan_trainer == afkoop['clubs'][i]['uitbetaald']
            assert salaris == int(nieuwe['trainer_salaris']) and aan_trainer - salaris == int(nieuwe['trainer_overig'])
            assert ontvangen[i] == int(nieuwe['trainer_ontvangen']) and betaald[i] == int(nieuwe['trainer_afkoop'])
            last = aan_trainer + kosten + slot + boedel - begin
            assert last == int(nieuwe['trainer']), k
            assert int(a['loon_achter_open']) + int(a['loonlast']) - int(a['loonbetaald']) == int(a['loon_achter_slot']) + int(a['loon_boedel'])
            regulier = int(nieuwe['regulier'])
            assert regulier == int(nieuwe['baten']) - int(nieuwe['lasten'])
            assert int(nieuwe['lasten']) == last + sum(int(nieuwe[n]) for n in (
                'spelersloon', 'staf', 'onderhoud', 'exploitatie', 'rente', 'licentie'))
            meting = dict(netto21=netto, afkoop_in=ontvangen[i], afkoop_uit=betaald[i],
                          salaris=salaris, overig=aan_trainer-salaris, aanstelling=kosten,
                          open_begin=begin, open_eind=slot, open_boedel=boedel, arbeidskosten=last,
                          met_aanstelling=int(kosten > 0), omslag=int(regulier < 0 <= regulier + kosten))
            r = vroeg.get(k, {})
            if slot or int(a['loon_achter_slot']):
                gemist.setdefault(i, ('172', int(a['loon_achter_slot']), slot, int(a['slot'])))
            if i in gemist:
                assert gemist[i] == (r['loon'], int(r['spelers']), int(r['trainer']), int(r['kas_loon'])), k
            else:
                assert not r.get('loon')
            if i in geweigerd:
                assert geweigerd[i] == (r['krediet'], int(r['tekort']), r['reden']), k
            else:
                assert not r.get('krediet')
            assert dagslot.get(i, ('', 0))[0] == nieuwe['eerste_dag']
            if k == (4, 'c19'):
                omzet = int(duel['omzet']) + int(duel['handel']) - int(duel['organisatie'])
                assert omzet == int(duel['netto']) - int(duel['vrijval']) == 2665
                assert sum(gemist[i][1:3]) == dagslot[i][1] + omzet == 6357
            signalen(k, kenmerk, r, nieuwe, toezicht[k], bank.get(k, {}), overgenomen,
                     meting, afwijkend)
            totaal.update(meting)
            clubs.append(dict(**kenmerk, **meting, regulier=regulier, zonder_aanstelling=regulier + kosten))
        assert totaal['afkoop_in'] == totaal['afkoop_uit'] and totaal['netto21'] == totaal['salaris'] + totaal['overig']
        if jaren:
            assert jaren[-1]['open_eind'] == totaal['open_begin']
        jaren.append(dict(jaar=y, afkopen=len(gezien), **totaal))
        vorige = {i: tuple(int(boek[y, i][n]) for n in ('slot','trainer_achter_slot','loon_achter_slot','schuld_slot')) for i in kas}
    assert len(clubs) == 2720
    assert sum(r['afkopen'] for r in jaren) == 176
    return jaren, afwijkend, clubs


def signalen(k, club, r, boek, toezicht, toets, eerder, meting, verschillen):
    dag = boek['eerste_dag']
    loon = r.get('loon', '')
    register = toezicht['loon_eerst_dag']
    assert bool(dag) == bool(int(boek['te_laat']))
    assert dag == '' or int(loon) <= int(dag)
    assert register == toets.get('eerste_loondag_open', '')
    assert register == '' or int(loon) <= int(register)
    maatregel = r.get('maatregel', '')
    assert maatregel == toezicht['uitspraak_eerst'] == toets.get('eerste_maatregel', '')
    assert r.get('grond', '') == toezicht['reden_eerst']
    assert bool(int(boek['toezicht'])) == bool(maatregel or k in eerder)
    krediet = r.get('krediet', '')
    bank = toets.get('eerste_negatieve_offerte', '')
    assert bank == '' or int(krediet) <= int(bank)
    voor = r.get('tekort', '')
    later = toets.get('opeisbaar', '')
    if krediet != bank or voor != later:
        assert krediet == '0' and r['toets'] == 'opening'
        assert int(voor) == int(boek['loon_open']) - int(boek['kas_dag0'])
    elif bank:
        assert r['reden'] == toets['reden']
    meting.update(loondag=int(bool(dag)), loonregister=int(bool(register)), loon=int(bool(loon)),
                  bank=int(bool(bank)), krediet=int(bool(krediet)), actief=int(boek['toezicht']),
                  maatregel=int(bool(maatregel)))
    eerste = int(r['spelers']) + int(r['trainer']) if loon else ''
    achter = toezicht['loon_eerst']
    if (loon, loon, str(eerste), krediet, voor, bool(maatregel)) != (
            dag, register, achter, bank, later, bool(int(boek['toezicht']))):
        verschillen.append(dict(**club, loon=loon, bron=r.get('bron',''), open_eerst=eerste,
                                bij_toezicht=register, open_toezicht=achter, dagslot=dag,
                                krediet=krediet, tekort=voor, bank_later=bank, later_tekort=later,
                                nieuw_besluit=maatregel, toezicht=boek['toezicht']))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bron', type=Path)
    parser.add_argument('jaarboeken', type=Path)
    parser.add_argument('uit', type=Path)
    parser.add_argument('--detail', action='store_true')
    args = parser.parse_args()
    years, diff, clubs = controles(args.bron, args.jaarboeken)
    args.uit.mkdir(parents=True, exist_ok=True)
    for name, rows in [('trainersjaren',years), ('verschillen',diff), ('trainerclubs',clubs)]:
        if name == 'trainerclubs' and not args.detail:
            continue
        with (args.uit / (name + '.csv')).open('w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=rows[0], delimiter=';', lineterminator='\n')
            writer.writeheader()
            writer.writerows(rows)
    print(len(clubs), 'clubjaren,', len(diff), 'clubjaren met verschillende meetmomenten of definities.')


if __name__ == '__main__':
    main()
