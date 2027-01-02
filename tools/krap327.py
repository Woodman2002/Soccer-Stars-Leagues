"""Herleid de krapte zonder nieuwe simulatie. Bedragen in hele euro's, op één clubdatum."""
from collections import Counter, defaultdict
from pathlib import Path
import argparse
import csv
import gzip
import json

DOC = Path(__file__).resolve().parents[1] / 'docs/meting-3.0'
SHA = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
LIVE = 'f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b'
DAYS = (0, 1, 7, 17, 18, 27)


def table(name, sep=';'):
    path = DOC / 'duur257' / name
    with (gzip.open if path.suffix == '.gz' else open)(path, 'rt', encoding='utf-8-sig') as f:
        yield from csv.DictReader(f, delimiter=sep)


def save(path, rows):
    with path.open('w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=rows[0], delimiter=';', lineterminator='\n')
        w.writeheader()
        w.writerows(rows)


def read(path, sha, year):
    with gzip.open(path) as f:
        x = json.load(f)
    assert x['build'] == sha and x['year'] == year and x.get('seed', 23901) == 23901
    return x


def summers():
    groups = defaultdict(dict)
    with gzip.open(DOC / 'duur327/zomers/contacten/waarnemingen.jsonl.gz') as f:
        for x in map(json.loads, f):
            pair = x['build'][:8], x['tips']
            key = x['seed'], x['year'], x['day']
            assert key not in groups[pair]
            data = dict(x['small'])
            assert len(data) == len(x['small']) and all(0 <= n < 7 for n in data.values())
            groups[pair][key] = data
    keys = {(23901, y, d) for y in range(1, 11) for d in DAYS}
    keys.update((s, 1, d) for s in (717, 64113) for d in DAYS)
    assert len(groups) == 4 and all(set(g) == keys for g in groups.values())
    return groups


def continuity(root, y):
    out = {}
    with gzip.open(root / f'continuity-{y}.jsonl.gz') as f:
        for raw in f:
            if b'"day"' in raw[:27]:
                continue
            row = json.loads(raw)
            if row[2] not in ('opening', 'before-close', 'registration'):
                continue
            assert row[0] == y and (row[2], row[3]) not in out
            out[row[2], row[3]] = row
    assert len(out) == 272 * 3
    return out


def eur(value):
    return round(1000 * value)


def classify(k):
    return '<5' if k < 5 else '7+' if k >= 7 else str(k)


def link(archive, groups, out):
    current = groups['8ad180ca', True]
    before = {(int(r['jaar']), r['club']): r for r in table('huurinstap/clubs.csv', ',')}
    finance = {(int(r['jaar']), r['club']): r for r in table('negen/jaren.csv.gz') if r['proef'] == '257'}
    assert len(finance) == 2720
    history = {(int(r['jaar']), r['id']): int(r['omvang']) for r in table('breedte/clubs.csv')}
    assert len(history) == 2720
    cases, complete = [], []
    previous = continuity(archive, 1)
    for y in range(2, 11):
        old = continuity(archive, y)
        opening = read(archive / f'season-{y}-opening.json.gz', SHA, y)['clubs']
        assert len({t['name'] for t in opening.values()}) == len(opening) == 272
        assert all(set(current[23901, y, d]) <= {t['name'] for t in opening.values()} for d in DAYS)
        for club, t in opening.items():
            name = t['name']
            op, reg = old['opening', club], old['registration', club]
            last = previous['before-close', club]
            assert op[1] == 0 and reg[1] == 17 and last[1] == 172
            roster = {a['id'] for a in t['roster']}
            assert roster == {p[0] for p in op[21]} and len(roster) == len(t['roster'])
            assert eur(t['cash']) == eur(op[4]) and eur(t['arrears']) == eur(op[5]+op[6])
            seq = [current[23901, y, d].get(name, 7) for d in DAYS]
            assert seq[0] == min(len(roster), 7)
            f, prev = finance[y, club], finance[y-1, club]
            assert f['naam'] == name and eur(t['cash']) == int(f['begin_kas'])
            prior = {p[0]:p for p in last[21]}
            gone = [prior[i] for i in prior.keys()-roster]
            moves = Counter('huur' if p[4] else 'afloop' if p[2] == 1 else 'overige' for p in gone)
            assert len(prior)-sum(moves.values())+len(roster-prior.keys()) == len(roster)
            z = before.get((y, club))
            if z:
                assert name == z['naam'] and int(z['inzetbaar']) == reg[10]
            def size(version, tips):
                return groups[version, tips][23901, y, 27].get(name, 7)
            row = dict(jaar=y, id=club, club=name, land=t['country'],
                       vorig_raming=int(prev['kasraming']), vorig_max_loon_open=int(prev['loon_open']),
                       vorig_inkopen=int(prev['inkopen']), vorig_huur=int(prev['huur']), vorig_vrij=int(prev['vrije']),
                       vorig_aanwinsten=int(prev['aanwinsten']), vorig_premies=int(prev['premies']),
                       slot_spelers=len(prior), slot_loon_open=eur(last[5]+last[6]),
                       weg_afloop=moves['afloop'], weg_huur=moves['huur'], weg_overig=moves['overige'],
                       erbij=len(roster-prior.keys()), start_spelers=len(roster),
                       start_kas=eur(op[4]), start_loon_open=eur(op[5]+op[6]), start_toezicht=op[8],
                       start_raming=int(f['kasraming']), start_tegenvaller=int(f['tegenvaller']),
                       oud_fit_inschrijving=reg[10], oud_verbod_ochtend17=z['verbod'] if z else '',
                       oud_selectie27=history[y, club], **{'fit'+str(d):v for d,v in zip(DAYS, seq)},
                       zonder27=size('8ad180ca',False), eerder27=size('a8fadd22',True),
                       eerder_zonder27=size('a8fadd22',False))
            complete.append(row)
            if seq[-1]<7:
                cases.append(row)
        previous = old
    assert len(complete) == 2448 and len(cases) == 62
    assert all(not current[s,1,27] for s in (23901,717,64113))
    low = [r for r in cases if r['fit27'] < 5]
    assert len(low) == 29 and all(r['start_spelers'] < 5 for r in low)
    assert {(r['jaar'],r['id']) for r in low} == set(before) | {(10, 'c167')}
    end = {(23901,r['jaar'],r['club']) for r in low}
    for (version,tips),g in groups.items():
        ids = {(s,y,n) for (s,y,d),x in g.items() if d==27 for n,v in x.items() if v<5}
        assert ids == (end-{(23901,7,'Real Oviedo')} if version=='a8fadd22' and tips else end)
        assert not any(v<7 for (s,y,d),x in g.items() if d==0 and y==1 for v in x.values())
    assert {(23901,r['jaar'],r['club']) for r in complete if r['fit17']<5} == end
    print('Krapte onder vijf per toezichtniveau bij opening en eerder verbod op dag 17',
          Counter((r['start_toezicht'],r['oud_verbod_ochtend17']) for r in low))
    print('Vorige raming negatief', sum(r['vorig_raming']<0 for r in low))
    assert all(r['start_tegenvaller']<0 for r in low)
    save(out/'gevallen.csv',cases)
    agg = defaultdict(Counter)
    for r in complete:
        band = classify(r['fit0'])
        profile = ('loon open' if r['start_loon_open'] else 'kas niet positief' if r['start_kas']<=0
                   else 'negatieve raming' if r['start_raming']<0 else 'overige')
        for category in ('alle', profile):
            a = agg[band,category]
            a['n'] += 1
            a[classify(r['fit27'])] += 1
    save(out/'begin.csv',[dict(begin=k[0],situatie=k[1],**{c:a[c] for c in ('n','<5','5','6','7+')})
                          for k,a in sorted(agg.items())])
    for n in (4,5,6,7):
        sample = [r for r in complete if max(4,r['fit27']) == n]
        print(classify(n),len(sample),'clubs',len({r['id'] for r in sample}),'toezicht',Counter(r['start_toezicht'] for r in sample))
        print({k:sum(r[k] for r in sample) for k in ('slot_spelers','weg_huur','weg_afloop','weg_overig','erbij','start_spelers')})
        print({k:sum(r[k]>0 for r in sample) for k in ('slot_loon_open','start_loon_open','vorig_max_loon_open','vorig_inkopen','vorig_huur','vorig_vrij','vorig_aanwinsten','vorig_premies')})


def notable(archive, out):
    # Dit zijn de oorspronkelijke dagen van 257, niet de latere zomerproeven.
    rows = []
    for y,club in ((10,'c167'),(10,'c222')):
        for d in (0,14,17,18,22,28):
            x = read(archive / f'wacht-{y}-{d}.json.gz', SHA, y)
            t, = [t for t in x['clubs'] if t['id']==club]
            rows.append(dict(club=t['name'], jaar=y, dag=d, contracten=len(t['contracts']),
                             kas=eur(t['cash']), open_loon=eur(t['arrears']),
                             verbod=int(t['ban']), toezicht=t.get('watch', 0)))
    save(out/'oorspronkelijk.csv', rows)
    m = read(archive / 'season-10-players.json.gz', SHA, 10)
    deals = [r for r in reversed(m['market']) if r[1]<27 and 'c167' in r[4:6]]
    assert all(r[0]==10 for r in deals)
    assert [(r[1], r[3], r[6], r[7]) for r in deals if r[4]=='c167'] == [
        (0,'Marco Wagner',90,'Huur'), (7,'Francesco Gentile',165,'Huur')]
    snapshot = read(archive / 'season-10-deadline.json.gz', SHA, 10)
    registered = {p['id'] for p in snapshot['clubs']['c167']['roster']}
    arrivals = {r[2] for r in deals if r[5]=='c167'}
    graduates = {i for i,_,club in m['graduates'] if club=='c167'}
    assert len(registered)==10 and len(arrivals)==6 and len(graduates)==2
    assert len(registered-arrivals-graduates)==2
    save(out/'bari.csv',[dict(dag=r[1], id=r[2], speler=r[3], van=r[4], naar=r[5], bedrag=eur(r[6]), soort=r[7])
                         for r in deals])
    # Het laatste eigen contract met meer dan één jaar is bij pensioen toch vervallen.
    found = {(r['jaar'],r['club'],r['id']):r for r in table('negen/spelers.csv.gz')
             if r['proef']=='257' and r['id'] in ('p108719-7','p1g71npr-4')}
    assert found['6','c231','p108719-7']['gestopt']=='1'
    assert found['8','c101','p1g71npr-4']['volgende_club']=='c101'


def matchdays(archive, out):
    # Het echte team bij aftrap. Alleen de afwezige partij krijgt een eigen verstek.
    stats = defaultdict(Counter)
    flags = defaultdict(set)
    for y in range(1,11):
        d = read(archive / f'season-{y}-deadline.json.gz', SHA, y)
        assert d['day']==27
        bands = {}
        for club, t in d['clubs'].items():
            band = max(4, min(9, len(t['roster'])))
            bands[club] = band
            stats[band]['clubjaren'] += 1
        report = read(archive / f'season-{y}-lineups.json.gz', SHA, y)
        assert not report['missing'] and report['perHalf']==20
        played = {g['id']:g for g in report['games']}
        assert len(played)==report['recorded']
        forfeits = 0
        for match in read(archive / f'duels-{y}.json.gz', SHA, y)['results']:
            if match['type']=='intl':
                continue
            if 'forfeit' in match:
                forfeits += 1
                for i,k in enumerate(('h','a')):
                    if match['forfeit']['absent'][i]:
                        stats[bands[match[k]]]['eigen_verstek'] += 1
                continue
            g = played.pop(match['id'])
            assert [v['club'] for v in g['teams']]==[match['h'],match['a']]
            if match['type']=='friendly':
                continue
            for t in g['teams']:
                club = t['club']
                band = bands[club]
                count = stats[band]
                flags[band,'actief'].add((y, club))
                count['aftrappen'] += 1
                assert len(t['entries'])==t['bench']+5
                if t['bench']<=1:
                    flags[band,'krap'].add((y, club))
                    count['geen_bank' if t['bench']==0 else 'een_wissel'] += 1
                    if t['bench']==0:
                        flags[band,'zonder'].add((y, club))
                    for key in ('injured','suspended','duty'):
                        count[key] += int(any(a[key] for a in t['unavailable']))
        assert not played and forfeits==report['forfeits']
    rows = []
    for n, s in sorted(stats.items()):
        row = dict(selectie27={4:'<5',9:'9+'}.get(n,n), clubjaren=s['clubjaren'],
                   actief=len(flags[n,'actief']), ooit_zonder=len(flags[n,'zonder']),
                   ooit_hoogstens_een=len(flags[n,'krap']))
        for key in ('aftrappen','geen_bank','een_wissel','injured','suspended','duty','eigen_verstek'):
            row[key] = s[key]
        rows.append(row)
    save(out/'aftrap257.csv',rows)


def followup(archive, out):
    rows, narrow = [], []
    for y in (1,2):
        def clubs(d):
            x = read(archive / f'{y}-{d}.json.gz', LIVE, y)
            data = {t['id']:t for t in x['clubs']}
            assert len(data)==272 and x['day']==d
            return data
        start, abroad, back = map(clubs, (27,41,55))
        day27 = read(archive / f'season-{y}-after-window.json.gz', LIVE, y)
        day0 = read(archive / f'season-{y}-opening.json.gz', LIVE, y)
        moves = read(archive / f'{y}-27.json.gz', LIVE, y)['moves']
        assert day27['day']==27 and day0['day']==0
        assert all(m[0]==y and m[1]<27 and m[7]=='Huur' for m in moves)
        outgo = defaultdict(set)
        for m in moves:
            outgo[m[4]].add(m[2])
        initial = {k:{p['id']:p for p in t['roster']} for k,t in day0['clubs'].items()}
        assert all(t['size']>=t['ready']>=7 for t in start.values())
        for k,t in start.items():
            if t['ready']!=7:
                continue
            roster = day27['clubs'][k]['roster']
            assert len(roster)==7 and set(t['roster'])=={p['id'] for p in roster}
            a,b,c = sorted([p['rating'] for p in roster],reverse=True)[4:]
            gone = initial[k].keys()-set(t['roster'])
            lent = gone & outgo[k]
            narrow.append(dict(jaar=y, id=k, club=t['name'], kas=eur(t['cash']),
                               loonruimte=eur(day27['clubs'][k]['annualCapacity']-day27['clubs'][k]['annualWages']),
                               eigen=t['own'], start=len(initial[k]), verhuurd=len(lent),
                               verhuurd_beter_dan_zeven=sum(initial[k][p]['rating']>c for p in lent),
                               vertrek_overig=len(gone-lent), erbij=len(set(t['roster'])-initial[k].keys()),
                               vijf=a, zes=b, zeven=c, verval=a-c, fit41=abroad[k]['ready'], fit55=back[k]['ready']))
        for band in sorted(set(min(t['ready'],8) for t in start.values())):
            ids = [k for k,t in start.items() if min(t['ready'],8)==band]
            row = dict(jaar=y, inzetbaar27='8+' if band==8 else band, aantal=len(ids),
                       met_verhuur=sum(bool((initial[k].keys()-set(start[k]['roster'])) & outgo[k]) for k in ids))
            for d, group in ((41,abroad),(55,back)):
                for threshold in (5,7):
                    row[f'onder{threshold}_dag{d}'] = sum(group[k]['ready']<threshold for k in ids)
                row[f'selectie_onder7_dag{d}'] = sum(group[k]['size']<7 for k in ids)
            rows.append(row)
        k, = [k for k,t in start.items() if t['name']=='Inter']
        assert [x[k]['ready'] for x in (start,abroad,back)]==[7,0,7]
        assert start[k]['roster']==abroad[k]['roster']==back[k]['roster']
    save(out/'peildagen.csv', rows)
    save(out/'zeven.csv', narrow)


def sample(root, out, old):
    """Controle op een andere startwaarde en op de geactualiseerde eerste zomer."""
    updates = '4727f2572a1111a0e274dee5c4c4a52124612a5efe9e56f7f9d6e34edf8951fb'
    panel, details, starts, measured, reserves = [], [], {}, defaultdict(Counter), []
    def key(t):
        return [(p['id'],p['rating'],p['contract'],p['weekly']) for p in t['roster']]
    def match(sub, start, end):
        # Vergelijk contracten op beide datums. De tijdelijke inzetbaarheid is apart geteld.
        for cid, t in start.items():
            first = sorted((p['rating'] for p in t['roster']),reverse=True)
            final = sorted((p['rating'] for p in end[cid]['roster']),reverse=True)
            if len(first)<5:
                band = 'onvolledig'
            else:
                band = '85+' if sum(first[:5])>=425 else '<85'
            narrow = len(final)<=7
            category = 'tot 7' if len(first)<=7 else '11+' if len(first)>=11 else str(len(first))
            for label in ('alle', category):
                group = measured[sub,band,label]
                group['aantal']+=1
                group['hoogstens7']+=narrow
                group['onder7']+=len(final)<7
                group['onder5']+=len(final)<5
                group['versmald']+=len(final)<len(first)
                group['krap_verval10']+=narrow and len(final)>5 and final[4]-final[-1]>=10
    for sub, seed, off, ver, years in [('huidig',23901,False,LIVE,2), ('duur717-met',717,False,LIVE,2),
                                       ('duur717-zonder',717,True,LIVE,2), ('finale',23901,False,updates,1)]:
        for y in range(1,years+1):
            def read_one(suffix):
                with gzip.open(root/sub/f'{suffix}.json.gz') as f:
                    x = json.load(f)
                assert x['year']==y and x['build']==ver and x['seed']==seed
                return x
            start = read_one(f'season-{y}-opening')['clubs']
            end = read_one(f'season-{y}-after-window')['clubs']
            if y==1:
                # Dezelfde startwaarde levert alleen binnen de proef vergelijkbare contracten op.
                positions = {k:key(t) for k,t in start.items()}
                assert starts.setdefault(seed,positions)==positions
            if ver==LIVE and not off:
                match('f5e7e4cf S1–2',start,end)
                if y==1 and seed==23901:
                    match('f5e7e4cf S1 23901',start,end)
                season = read_one(f'season-{y}-players')
                at_end = {p['id']:p for p in season['rows']}
                assert len(at_end)==len(season['rows'])
                changed = {m[2] for m in season['market'] if m[0]==y and m[1]>=27}
                changed.update(pid for pid,x in read_one(f'{y}-172-slot')['settled'] if x[1]>=27)
            final = read_one(f'{y}-27')
            assert final.get('ingreep')==('zonder-tips' if off else None)
            assert final['day']==27 and len(final['clubs'])==len(start)==len(end)==272
            loans = defaultdict(set)
            for m in final['moves']:
                assert m[7]=='Huur' and m[0]==y and m[1]<27
                loans[m[4]].add(m[2])
            bands = defaultdict(Counter)
            def line(q,band):
                values = bands[band]
                values['aantal']+=1
                for field in ('onder7','zeven','acht_plus','vijf_eigen','vier_gehuurd','drie_verhuurd','ruimte',
                              'krap_verhuurd','krap_ruimte','krap_groot_verval'):
                    values[field] += int(q[field])
            for t in final['clubs']:
                k=t['id']
                first,last=start[k],end[k]
                original={p['id']:p for p in first['roster']}
                assert set(t['roster'])=={p['id'] for p in last['roster']}
                assert t['size']==len(t['roster']) and t['ready']<=t['size']
                gone=original.keys()-set(t['roster'])
                lost=gone & loans[k]
                ratings=sorted((p['rating'] for p in last['roster']),reverse=True)
                initial=sorted((p['rating'] for p in original.values()),reverse=True)
                strength=sum(initial[:5])/5 if len(initial)>=5 else None
                band=('onvolledig' if strength is None else '<55' if strength<55 else '55-69' if strength<70
                      else '70-84' if strength<85 else '85+')
                room=eur(last['annualCapacity']-last['annualWages'])
                available=room>=0 and last['cash']>0 and not last['arrears']
                gap=ratings[4]-ratings[-1] if len(ratings)>=5 else None
                small=t['ready']<=7
                q=dict(onder7=t['ready']<7,zeven=t['ready']==7,acht_plus=t['ready']>=8,
                       vijf_eigen=t['own']>=5,vier_gehuurd=t['size']-t['own']>=4,drie_verhuurd=len(lost)>=3,
                       ruimte=available,krap_verhuurd=small and bool(lost),krap_ruimte=small and available,
                       krap_groot_verval=small and gap is not None and gap>=10)
                for label in ('alle',band):
                    line(q,label)
                if band=='85+' and ver==LIVE and not off:
                    for p in last['roster']:
                        # Alleen ondubbelzinnige rangnummers. Houd een gelijke rating zichtbaar.
                        low=1+sum(v>p['rating'] for v in ratings)
                        high=sum(v>=p['rating'] for v in ratings)
                        if low>7 or high<6:
                            continue
                        a=at_end.get(p['id'])
                        stable=bool(a and a['team']==k and p['id'] not in changed and p['id'] in original
                                    and not p.get('owner') and not a.get('owner') and not a.get('loanMinutes'))
                        minutes=a.get('actualClubMinutes') if a else None
                        reserves.append(dict(seed=seed,jaar=y,club=t['name'],id=p['id'],naam=p['name'],
                            selectie=len(ratings),plaats_van=low,plaats_tot=high,sterkte=p['rating'],
                            vijfde=ratings[4],eigen_hele_jaar=int(stable),minuten=minutes if stable else None))
                if small:
                    assert len(ratings)==t['ready']
                    details.append(dict(proef=sub,jaar=y,club=t['name'],id=k,groep=band,
                        begin=len(initial),verhuurd=len(lost),weg_overig=len(gone-lost),
                        erbij=len(set(t['roster'])-original.keys()),selectie=t['size'],eigen=t['own'],
                        beste_vijf=sum(ratings[:5])/5 if len(ratings)>=5 else None,bank=','.join(map(str,ratings[5:])),
                        verval=gap,beginkas=eur(first['cash']),beginruimte=eur(first['annualCapacity']-first['annualWages']),
                        begin_open=eur(first['arrears']),kas=eur(last['cash']),jaarverschil=room,loon_open=eur(last['arrears'])))
            for band, counts in bands.items():
                assert counts['onder7']+counts['zeven']+counts['acht_plus']==counts['aantal']
                panel.append(dict(proef=sub,seed=seed,jaar=y,versie=ver[:8],tips=int(not off),groep=band,**counts))
    save(out/'steekproef.csv',panel)
    save(out/'smal.csv',details)
    save(out/'wissels.csv',reserves)
    for y in range(1,11):
        start = read(old/f'season-{y}-opening.json.gz',SHA,y)['clubs']
        end = read(old/f'season-{y}-deadline.json.gz',SHA,y)['clubs']
        assert len(start)==len(end)==272
        if y==1:
            assert starts[23901]=={k:key(t) for k,t in start.items()}
            match('257 S1 23901',start,end)
        match('257 S1–2' if y<=2 else '257 S3–10',start,end)
    save(out/'beginomvang.csv',[dict(proef=sub,vijf=band,begin=label,**counts)
                                for (sub,band,label),counts in sorted(measured.items())])
    source=root/'duur717-zonder'
    with gzip.open(source/'season-1-players.json.gz') as f:
        psg=json.load(f)
    assert psg['year']==1 and psg['seed']==717 and psg['build']==LIVE
    with gzip.open(source/'1-41.json.gz') as f:
        after=json.load(f)
    with gzip.open(source/'1-27.json.gz') as f:
        before=json.load(f)
    def players(x):
        return set(next(t for t in x['clubs'] if t['id']=='c170')['roster'])
    assert players(after)-players(before)=={'px93mor-2'}
    assert ['px93mor-2','c170','c170'] in psg['graduates']
    player=next(p for p in psg['rows'] if p['id']=='px93mor-2')
    assert player['name']=='Sofiane Jemal' and player['actualClubMinutes']==0 and player['firstContractRating']==81


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('proef257', type=Path)
    args.add_argument('proef_f5e7e4cf', type=Path)
    args.add_argument('--uit', type=Path, default=DOC/'duur327/krap')
    args.add_argument('--reeksen', type=Path)
    a = args.parse_args()
    a.uit.mkdir(parents=True,exist_ok=True)
    link(a.proef257, summers(), a.uit)
    notable(a.proef257, a.uit)
    matchdays(a.proef257, a.uit)
    followup(a.proef_f5e7e4cf, a.uit)
    if a.reeksen:
        sample(a.reeksen, a.uit, a.proef257)
