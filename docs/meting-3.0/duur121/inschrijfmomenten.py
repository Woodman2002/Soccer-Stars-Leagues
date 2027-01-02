"""00-10. Toets de gepubliceerde cijfers, desgewenst ook de bronwaarnemingen van 121."""
import argparse
import csv
import gzip
import hashlib
import io
import json
from collections import Counter, defaultdict
from pathlib import Path

MOTOR = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
KOPIE = 'a4ce00b490763d71429718544a95e30cdc4d6d1d1137452f50c5893e9b78dc2b'
BASIS = Path(__file__).parent
JAREN = range(1, 11)
DAGEN = [round(172 * i / 52) for i in range(1, 53)]
assert DAGEN[:6] == [3, 7, 10, 13, 17, 20]
def euro(n):
    return round(n * 1000)

def tabel(pad):
    raw = gzip.decompress(pad.read_bytes()) if pad.suffix == '.gz' else pad.read_bytes()
    return list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig')), delimiter=';'))

def sleutel(r):
    return (int(r['jaar']), r['club'])

def risicogroep(r):
    return (int(r['verbod_open']) or int(r['verbod17']) or int(r['fit_open']) < 5
            or int(r['fit17']) < 5 or int(r['niet_ingeschreven']) or int(r['zelf_verstek']))

def prefix(map_, varianten):
    oud = map_.parent / 'landen/121'
    for naam, aantal in [('Inschrijving', 816), ('Aftrap', 96), ('Kruistelling', 12),
                         ('Verstek', 0), ('Inschrijfkeuzes', 294)]:
        klein = tabel(oud / (naam + '.csv'))
        groot = varianten if naam == 'Inschrijfkeuzes' else tabel(map_ / (naam + '.csv'))
        assert len(klein) == aantal
        if klein and naam == 'Inschrijfkeuzes':
            assert groot[0].keys() - klein[0].keys() == {'schuld_na'}
            klein = [dict(r, schuld_na='') for r in klein]
        assert klein == groot[:aantal], naam
        assert all(int(r.get('jaar', r.get('S'))) > 3 for r in groot[aantal:])

def keuzeproef(reg, varianten):
    per = defaultdict(dict)
    for r in varianten:
        y, k, d = int(r['S']), r['id'], int(r['kopie_dag'])
        assert d in (0, 17) and r['aanleiding'] == ('opening' if not d else 'inschrijving')
        assert r['bestand'] == f'before-{y}-{d}.v8.gz' and int(r['feitelijke_dag']) == d
        assert int(r['verschil_dagen']) == 0 and int(r['inschrijfjaar']) == y
        assert r['club'] == reg[y, k]['naam'] and r['keuze'] not in per[y, k, d]
        assert r['uitvoerbaar'] == str(int(not r['bezwaar']))
        per[y, k, d][r['keuze']] = r
    focus = {k for k, r in reg.items() if risicogroep(r)}
    assert len(focus) == 145 and set(per) == {(y, k, d) for y, k in focus for d in (0, 17)}
    assert len(varianten) == 3217
    over = Counter()
    for (y, k, d), keuzes in per.items():
        a = keuzes['inschrijvingsraming']
        for r in keuzes.values():
            assert list(r.values())[:list(r).index('keuze')] == list(a.values())[:list(a).index('keuze')]
        assert a['ban'] == reg[y, k]['voor_controle' if d else 'verbod_open']
        assert (int(a['verwacht_fit']) >= 5) == bool(int(a['uitvoerbaar']))
        if not d:
            assert int(a['verwacht_fit']) == int(reg[y, k]['fit_open'])
        assert int(a['eerste_loondag']) == (20 if d else 3)
        assert int(a['betaaldagen_tm']) == (20 if d else 17)
        pad = [s.split('/') for s in a['betaalpad'].split()]
        assert [int(r[0]) for r in pad if r[1] == 'pay'] == (DAGEN[4:6] if d else DAGEN[:5])
        assert all(sum(map(int, r[2:5])) == int(r[5]) for r in pad)
        rood = [r for r in pad if int(r[5]) < 0]
        assert (rood[0][:2] if rood else ['', '']) == [a['eerste_betalingsgat'], a['eerste_post']]
        assert int(a['piek_voor']) == max(0, -min(int(r[5]) for r in pad))
        over[d, 'tekort'] += bool(rood)
        opties = [r for n, r in keuzes.items() if n != 'inschrijvingsraming']
        open_ = [r for r in opties if r['uitvoerbaar'] == '1']
        dicht = [r for r in open_ if rood and int(r['piek_na']) == 0]
        over[d, 'aantal'] += len(opties)
        over[d, 'kan'] += len(open_)
        over[d, 'clubs'] += bool(open_)
        over[d, 'gedekt'] += len(dicht)
        over[d, 'geholpen'] += bool(dicht)
    # Een toegestaan alternatief is geen boeking. Vergelijk alleen dezelfde ochtend.
    hulp = {(y,k,n):int(v['piek_na']) for (y,k,d), opties in per.items() if d == 17
            and reg[y,k]['niet_ingeschreven']=='1' for n,v in opties.items() if v['uitvoerbaar']=='1'}
    assert hulp == {(6,'c19','omzetting'):0,(8,'c61','omzetting'):0,(9,'c253','verkoop stand'):0,
                    (9,'c253','verkoop en afkoop'):0,(9,'c253','verkoop commerce'):156771}
    for d, verwacht in [(0, [128,1469,215,64,90,34]), (17, [114,1458,233,65,129,43])]:
        assert [over[d, k] for k in ('tekort','aantal','kan','clubs','gedekt','geholpen')] == verwacht
    return per

def controle_dag(reg, per, regels, verstek):
    assert len(reg) == 2720
    assert {sleutel(z) for z in regels} == set(reg)
    assert len({(r['jaar'],r['club']) for r in regels}) == len(regels) == len(reg)
    assert Counter((int(r['verbod_open']), int(r['verbod17']), int(r['niet_ingeschreven']))
                   for r in reg.values()) == {(0,0,0):2595,(0,1,0):61,(1,1,0):29,(1,0,0):17,
                                             (1,1,1):13,(0,1,1):3,(1,0,1):2}
    assert Counter((int(r['fit_open']) < 5, int(r['fit17']) < 5) for r in reg.values()) == {
        (False, False):2681, (True, False):21, (True, True):18}
    assert Counter(z['termijn_toezicht'] for z in regels) == {'':2510,'28':94,'35':74,'42':42}
    assert not any(z['hersteltermijn'] for z in regels)
    assert sum(int(z['betaald_d17']) for z in regels)==216872875
    assert sum(int(z['loonkosten_d17']) for z in regels)==218954644
    assert len(verstek) == 49
    assert [r['persoon'] for r in verstek if int(r['geblesseerd'])] == [
        'Willian Gomes','Noussair Ben Romdhane','Dion Sno']
    tellen = Counter()
    gaten = []
    for z in regels:
        y,k = sleutel(z)
        r = reg[y,k]
        assert z['naam'] == r['naam']
        assert int(z['klasse_ochtend']) == int(r['klasse_start'])
        assert (int(r['fit17']) < 5) == bool(int(r['niet_ingeschreven'])) == (r['wedstrijddagen']=='0')
        assert int(r['fit17']) + int(r['letsel17']) == int(r['selectie17'])
        assert not int(r['schorsing17']) and not r['mist_voorziening']
        assert int(z['klasse_na']) == int(z['klasse_d19'])
        assert int(r['verbod17']) == int(r['voor_controle'])
        assert int(z['open_vóór']) + int(z['loonkosten_d17']) == int(z['betaald_d17']) + int(z['open_na'])
        if (y,k,17) in per:
            a = per[y,k,17]['inschrijvingsraming']
            assert int(a['verwacht_fit']) == int(z['fit_ochtend'])
            assert int(a['kas']) == int(z['kas_ochtend'])
            assert int(a['achterstand']) == int(z['open_vóór']) + int(z['trainer_vóór'])
            assert int(a['eigendom']) == int(z['contracten_ochtend']) - int(z['gehuurd']) + int(z['uitgeleend'])
            assert int(a['uitvoerbaar']) + int(r['niet_ingeschreven']) == 1
        tellen['mutatie'] += int(z['fit_ochtend']) != int(r['fit17'])
        tellen['mutatie_na'] += int(z['fit_d19']) != int(r['fit17'])
        tellen['letsel'] += int(r['letsel17'])
        tellen['los'] += int(z['verbod_d19']) < int(r['verbod17'])
        tellen['pending'] += int(z['nog_niet_ingeschreven'])
        assert int(z['verbod_d19']) <= int(r['verbod17'])
        if int(z['nog_niet_ingeschreven']):
            assert k=='c28' and y in (9,10)
        if int(r['letsel17']):
            assert y==10 and r['naam']=='Sheffield United' and int(r['fit17'])==6
        if int(r['niet_ingeschreven']):
            assert int(z['verbod_d19']) == int(r['verbod17'])
        assert (int(z['fit_ochtend']) < 5) == (int(r['fit17']) < 5) == (int(z['fit_d19']) < 5)
        assert (int(z['fit_d21']) < 5) == (int(r['fit17']) < 5)
        if int(r['niet_ingeschreven']):
            assert z['termijn_toezicht']=='28' and r['selectie17']==r['fit17']
        if int(z['ontbrekende_loondagen']):
            gaten.append((y,k,int(z['failliet_vóór_slot_vanaf']),int(z['ontbrekende_loondagen'])))
    assert tellen == dict(mutatie=177, mutatie_na=185, letsel=1, los=53, pending=2)
    assert gaten == [(5,'c232',35,37),(6,'c271',91,22),(10,'c28',35,37)]
    sprongen = Counter((int(z['klasse_ochtend']),int(z['klasse_na'])) for z in regels
                        if z['klasse_ochtend'] != z['klasse_na'])
    assert sprongen == {(2,5):2,(3,5):2,(4,5):7,(3,2):2,(4,3):4,(5,4):5}
    print('2.720 clubjaren · 145 risicogevallen · 290 ochtenden bij 3.217 regels')
    print('39 tekorten bij opening · 21 hersteld · 18 gemist · 3 latere uitslagen door verstek')
    print('Geen ontbrekende loonregels tot en met dag 20 · 96 na faillissement')

def bronnen(sim, naam, jaar):
    with gzip.open(sim / f'{naam}-{jaar}.jsonl.gz','rb') as f:
        for regel in f:
            yield json.loads(regel)

def bronjaar(sim, jaar, reg, ochtenden, per, verstek):
    with gzip.open(sim / f'season-{jaar}-opening.json.gz','rb') as f:
        start = json.load(f)
    assert (start['year'],start['seed'],start['build']) == (jaar,23901,MOTOR)
    clubs = start['clubs']
    assert len(clubs) == 272 and set(clubs) == {k for y,k in reg if y == jaar}
    # Eigendom verifiëren bij twee huurclubs en één buitenlandse werkgever.
    voorbeelden = {6:('c19','c269','p1v6380s-4','Riechedly Floranus'),
                   7:('c251','extQAT','p1r4cxj0-4','Salvatore Colombo'),
                   8:('c61','c93','p9oe2o1-0','Ben White')}
    if jaar in voorbeelden:
        eigenaar, huurder, speler, naam = voorbeelden[jaar]
        assert any(p['id']==speler and p['name']==naam for p in clubs[eigenaar]['roster'])
        if huurder in clubs:
            assert any(p[0]==speler and p[2]==eigenaar for p in ochtenden[jaar,huurder,17]['people'])
        else:
            assert [speler,huurder] in ochtenden[jaar,eigenaar,17]['abroad']
    opening, inschrijving, voor = {}, {}, {}
    dag = defaultdict(dict)
    for r in bronnen(sim, 'continuity', jaar):
        y,d,soort,k = r[:4]
        assert y == jaar and k in clubs
        if soort == 'day':
            assert d not in dag[k]
            dag[k][d] = r
        elif soort in ('opening','registration'):
            groep = opening if soort == 'opening' else inschrijving
            assert k not in groep and d == (0 if soort == 'opening' else 17)
            groep[k] = r
    for r in bronnen(sim, 'herstel', jaar):
        if r['day'] > 17:
            break
        if r['event'] == 'entry':
            assert r['day'] == 17 and r['year'] == jaar and r['id'] not in voor
            voor[r['id']] = r
    assert opening.keys() == clubs.keys() == inschrijving.keys() == voor.keys()
    with gzip.open(sim / f'duels-{jaar}.json.gz','rb') as f:
        duels = json.load(f)
    assert duels['year'] == jaar and duels['build'] == MOTOR
    gespeeld = Counter()
    vast = []
    for f in duels['results']:
        if f['type'] in ('intl','friendly'):
            continue
        gespeeld.update([f['h'],f['a']])
        if not f.get('forfeit'):
            continue
        for i, t in enumerate(f['absence']):
            spelers = t['roster']
            assert len(spelers) == len({p['id'] for p in spelers})
            if f['forfeit']['absent'][i]:
                assert len(spelers) == 5 and sum(p['available'] for p in spelers) == 4
                assert {p['id'] for p in spelers} == {p[0] for p in inschrijving[t['id']][21]}
            for p in spelers:
                ziek = (p.get('injury') or 0) > f['day']
                assert p['contract'] > 0 and not p['duty'] and (p.get('suspension') or 0) <= f['day']
                assert p['available'] != ziek
                vast.append((f['id'],t['id'],p['id'],p['name'],int(ziek),p['contract']))
    assert vast == [(r['duel'],r['club'],r['speler'],r['persoon'],int(r['geblesseerd']),int(r['contract']))
                    for r in verstek if int(r['jaar']) == jaar]
    # De verhuurder houdt het arbeidscontract, de huurder schrijft de speler in.
    uit = Counter(p[2] for k in clubs for p in ochtenden[jaar,k,17]['people'] if p[2])
    for d in (17,19):
        personen = [p[0] for k in clubs for p in ochtenden[jaar,k,d]['people'] + ochtenden[jaar,k,d]['abroad']]
        assert len(set(personen)) == len(personen)
    for k in clubs:
        r,o,a,b = reg[jaar,k],opening[k],voor[k],inschrijving[k]
        logs = dag[k]
        s,t = (ochtenden[jaar,k,d] for d in (17,19))
        assert set(range(0,173,7)) <= logs.keys() and 17 in logs
        assert all(logs[d][21] is not None for d in range(0,173,7))
        dicht = min((d for d,x in logs.items() if x[14]), default=None)
        gaten = [d for d in DAGEN if d not in logs]
        assert all(d > 20 and dicht and d > dicht and logs[max(i for i in logs if i<d)][14] for d in gaten)
        assert all(x[28]['pay'] == (d in DAGEN) for d,x in logs.items())
        # Het spelersloon op een termijn kan deels een oudere schuld aflossen.
        # Controleer verschuldigd, betaald en nog open als drie aparte posten.
        laatste = o
        for d in DAGEN[:6]:
            nu = logs[d]
            assert euro(laatste[5] + nu[28]['wages'] - laatste[28]['wages']) == euro(nu[5] + nu[23] - laatste[23])
            laatste = nu
        assert int(r['wedstrijddagen']) == gespeeld[k]
        assert int(r['selectie_open']) == len(o[21]) and int(r['fit_open']) == o[10]
        assert {x[0]:x[2] for x in o[21]} == {p['id']:p['contract'] for p in clubs[k]['roster']}
        assert int(r['niveau_open']) == o[8] and int(r['bedrag_open']) == euro(o[4])
        assert int(r['voor_controle']) == s['ban'] and int(r['verbod17']) == (b[8] == 6)
        assert int(r['niveau17']) == a['watch'] == b[8] == s['watch']
        assert not set(a.get('venues') or []).intersection(['stand','medical','training'])
        assert s['division'] == a['division']+1 and s['pending'] == a['pending']
        assert t['division'] == b[28]['division']+1 and t['pending'] == b[9] == bool(int(r['niet_ingeschreven']))
        assert int(r['bedrag17']) == euro(a['cash']) == euro(b[4])
        assert [euro(a[x]) for x in ('players','coach')] == [euro(b[5]),euro(b[6])]
        contracts = {p[0]:(p[1],p[4],max(p[2] or 0,p[3] or 0)<=17) for p in a['roster']
                     if p[1] > 0 and p[5] is None and p[4]!=k}
        assert contracts == {p[0]:(p[2],p[4],p[5]) for p in b[21]}
        assert len(contracts) == len(b[21]) == int(r['selectie17'])
        assert int(r['fit17']) == b[10] == sum(p[2] for p in contracts.values())
        assert sum((p[2] or 0)>17 for p in a['roster']) == int(r['letsel17'])
        assert not any((p[3] or 0)>17 for p in a['roster'])
        for m in (s,t):
            slot = logs[max(d for d in logs if d < m['day'])]
            assert [m['cash'],m['players'],m['coach']] == [euro(x) for x in slot[4:7]]
            assert [m['watch'],m['pending'],m['division']] == [slot[8],slot[9],slot[28]['division']+1]
        if (jaar,k,0) in per:
            advies = per[jaar,k,0]['inschrijvingsraming']
            assert int(advies['kas']) == euro(o[4]) and int(advies['achterstand']) == euro(o[5]+o[6])
        voor17 = logs[max(d for d in logs if d < 17)]
        fit = lambda ploeg: sum(not(p[3] or p[4]) for p in ploeg['people'])
        yield dict(jaar=jaar,club=k,naam=r['naam'],klasse_ochtend=s['division'],klasse_na=b[28]['division']+1,
            klasse_d19=t['division'],nog_niet_ingeschreven=int(s['pending']),contracten_ochtend=len(s['people']),
            gehuurd=sum(p[2] is not None for p in s['people']),uitgeleend=uit[k]+len(s['abroad']),fit_ochtend=fit(s),
            fit_d19=fit(t),contracten_d19=len(t['people']),verbod_d19=int(t['ban']),
            kas_ochtend=s['cash'],open_vóór=s['players'],trainer_vóór=s['coach'],
            loonkosten_d17=euro(b[28]['wages']-voor17[28]['wages']),betaald_d17=euro(b[23]-voor17[23]),
            open_na=euro(b[5]),trainer_na=euro(b[6]),termijn_toezicht=b[27] or '',hersteltermijn=b[12] or '',
            kas_d19=t['cash'],open_d19=t['players'],trainer_d19=t['coach'],kas_d20=euro(logs[20][4]),
            open_d20=euro(logs[20][5]),trainer_d20=euro(logs[20][6]),fit_d21=logs[21][10],
            failliet_vóór_slot_vanaf=dicht or '',ontbrekende_loondagen=len(gaten))

def koppeling(kopie, sim, meting, regels, varianten):
    for naam in ['Inschrijving','Verstek','Aftrap','Kruistelling']:
        assert tabel(kopie / f'{naam}.csv') == tabel(meting / f'{naam}.csv')
    selectie = json.loads((kopie / 'keuzeclubs.json').read_text())
    assert (selectie['seed'],selectie['years'],selectie['build']) == (23901,10,MOTOR)
    assert selectie['focus'] == [list(sleutel(r)) for r in regels if risicogroep(r)]
    bron = []
    for y in JAREN:
        proef = json.loads((kopie / f'inschrijving-kopie-{y}.json').read_text())
        assert proef['analysis'] == KOPIE and proef['build'] == MOTOR
        with (sim / f'after-{y}.v8').open('rb') as f:
            assert hashlib.file_digest(f,'sha256').hexdigest() == proef['after']
        assert json.loads(proef['names']) == [k for n,k in selectie['focus'] if n==y]
        bron.extend(proef['data'])
    assert len(bron) == len(varianten)
    for x,r in zip(bron,varianten):
        assert x.keys() <= r.keys()
        assert {k:'' if x.get(k) is None else str(x[k]).replace('\n',' ') for k in r} == r

def toets(args):
    map_ = args.meting
    regels = tabel(map_ / 'Inschrijving.csv')
    reg = {sleutel(r):r for r in regels}
    assert len(reg) == len(regels)
    verstek = tabel(map_ / 'Verstek.csv')
    opties = args.kopie / 'Inschrijfkeuzes.csv' if args.kopie else args.data / 'Inschrijfkeuzes.csv.gz'
    # De historische CSV bevat eurobedragen en geciteerde verklaringen.
    # Vergelijk de inhoud na uitpakken, onafhankelijk van tijdstempels in gzip.
    ruwe_keuzes = opties.read_bytes() if args.kopie else gzip.decompress(opties.read_bytes())
    assert hashlib.sha256(ruwe_keuzes).hexdigest() == '7327a6728bddc5c72f9de0a1f4a81d92da0d6c4e8f8134f32e1dc3f968c33d38'
    varianten = tabel(opties)
    prefix(map_, varianten)
    per = keuzeproef(reg, varianten)
    pad = args.data / 'Inschrijfmomenten.csv.gz'
    if args.sim:
        koppeling(args.kopie, args.sim, map_, regels, varianten)
        with args.ochtenden.open() as f:
            ochtenden = {}
            for m in map(json.loads,f):
                key = (m['year'],m['id'],m['day'])
                assert key not in ochtenden
                ochtenden[key] = m
        assert len(ochtenden) == 5440
        uit = [z for jaar in JAREN for z in bronjaar(args.sim,jaar,reg,ochtenden,per,verstek)]
        buffer = io.StringIO()
        schrijver = csv.DictWriter(buffer, fieldnames=list(uit[0]), delimiter=';',lineterminator='\n')
        schrijver.writeheader()
        schrijver.writerows(uit)
        data = buffer.getvalue().encode('utf-8-sig')
        if args.schrijf:
            pad.write_bytes(gzip.compress(data,mtime=0))
            (args.data / 'Inschrijfkeuzes.csv.gz').write_bytes(gzip.compress(opties.read_bytes(),mtime=0))
        assert gzip.decompress(pad.read_bytes()) == data
        assert tabel(args.data / 'Inschrijfkeuzes.csv.gz') == varianten
    assert hashlib.sha256(gzip.decompress(pad.read_bytes())).hexdigest() == '0f0d86ef1bac676623fe40b9da30c23544aa42734a0b4b0bf6d815c065363b5e'
    controle_dag(reg,per,tabel(pad),verstek)
    # De oudere kruistelling groepeert op het verbod bij de opening.
    for kruis in tabel(map_ / 'Kruistelling.csv'):
        sub = [r for (y,_),r in reg.items() if y==int(kruis['jaar']) and
               r['verbod_open']==kruis['verbod'] and (int(r['fit17'])<5)==bool(int(kruis['onder_vijf']))]
        assert int(kruis['clubs'])==len(sub)
        assert int(kruis['geweigerd'])==sum(int(r['niet_ingeschreven']) for r in sub)
        assert int(kruis['verbod_opgeheven'])==sum(r['verbod_open']>r['verbod17'] for r in sub)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--meting', type=Path, default=BASIS)
    parser.add_argument('--data', type=Path, default=BASIS)
    parser.add_argument('--sim', type=Path)
    parser.add_argument('--kopie', type=Path)
    parser.add_argument('--ochtenden', type=Path)
    parser.add_argument('--schrijf', action='store_true')
    args = parser.parse_args()
    if not __debug__:
        parser.error('Toets zonder -O zodat de controles actief zijn.')
    if not (bool(args.sim)==bool(args.kopie)==bool(args.ochtenden)) or (args.schrijf and not args.sim):
        parser.error('Geef voor de broncontrole --sim, --kopie en --ochtenden samen op.')
    toets(args)
