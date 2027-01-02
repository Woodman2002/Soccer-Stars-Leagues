"""Herleid de openingsgroepen, jaargrenzen, uitstroom en leeftijdsopbouw.

Gebruik de stand uit leeftijdsgolf49.mjs en de jaarbestanden uit dezelfde
meting. Oudere werknemers krijgen geen fictief nieuw contract. De laatste
tabel is een gevoeligheidsproef, geen extra gesimuleerd seizoen.
"""
import csv
import gzip
import json
from argparse import ArgumentParser
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path


def save(name, columns, rows):
    with (out / (name + '.csv')).open('w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f, delimiter=';', lineterminator='\n')
        header = columns.split()
        writer.writerow(header)
        for row in rows:
            assert len(row) == len(header), row
            writer.writerow(row)


def indexed(seq):
    items = {x['id']: x for x in seq}
    assert len(items) == len(seq)
    return items


def kind(p):
    if p.get('school'):
        return 'buitenopleiding' if p['school'][0].startswith('ext') else 'opleiding'
    return 'herstart' if p['id'].startswith('herstart-') else 'begin'


def member(p):
    return p['status'] in {'club', 'buitenclub', 'vrij'}


def totals(group):
    ages = [r['age'] for r in group]
    values = [r['rating'] for r in group]
    return [len(group), sum(ages), sum(values),
            *[sum(lo <= a < hi for a in ages) for lo, hi in zip((0,20,25,30,35),(20,25,30,35,100))],
            *[sum(kind(r) == k for r in group) for k in kinds],
            *[sum(v >= g for v in values) for g in levels],
            *[sum(v) for v in zip(*(p['attrs'] for p in group))]]


def trace(ids, first, last):
    group = [last[i] for i in sorted(ids)]
    return [len(group), sum(first[i]['rating'] for i in ids), sum(p['rating'] for p in group),
            *[sum(last[i]['attrs'][j] - first[i]['attrs'][j] for i in ids) for j in range(4)]]


def age_groups(hist, y):
    rows = hist[y]
    for age in sorted({p['age'] for p in rows.values()}):
        group = [p for p in rows.values() if p['age'] == age]
        yield [y, age, *totals(group)]


def compare(hist, last, h, start):
    # Direct H-season transitions of the same people by single year of
    # age. Do not silently import a rate for a missing reference group.
    current, old, through = hist[last], hist[start], hist[start+h]
    base = Counter(p['age'] for p in old.values())
    kept = Counter(old[i]['age'] for i in old.keys() & through.keys())
    target = Counter(r['age'] for r in current.values() if r['age']+h >= 35)
    for age, n in sorted(target.items()):
        rate = kept[age]/base[age] if base[age] else None
        actual = ''
        if last+h in hist:
            observed = hist[last+h]
            actual = sum(p['age'] == age and i in observed for i,p in current.items())
        yield [last, last+h, start, start+h, age, n, base[age], kept[age],
               round(n*rate, 6) if rate is not None else '', actual]


def run(source, folder, horizon):
    previous, seen, retired = {}, set(), {}
    series, birth, gen, first, youth = {}, {}, {}, {}, {}
    accounts, groups, changes, top, training, dropout, cohorts, graduates = [], [], [], [], [], [], [], []
    for y in range(1, horizon+2):
        data = json.loads(gzip.decompress((folder / f'{y}.json.gz').read_bytes()))
        if y == 1:
            seed, build, mmdd = data['seed'], data['build'], data['mmdd']
        assert (y, seed, build, mmdd) == (data['year'], data['seed'], data['build'], data['mmdd'])
        opened, ended = indexed(data['rows']), indexed(data['retired'])
        assert not opened.keys() & ended.keys()
        assert not retired.keys() & (opened.keys() | ended.keys())
        assert previous.keys() - opened.keys() <= ended.keys()
        if y > 1:
            # Independent end-of-season census, including the first intake
            # that did not exist on the first opening morning.
            raw = gzip.decompress((source / f'season-{y-1}-players.json.gz').read_bytes())
            closed = json.loads(raw)
            assert (closed['year'],closed['seed'],closed['build']) == (y-1,seed,build)
            prior = indexed(closed['rows'] + closed['external42'])
            assert previous.keys() <= prior.keys()
            assert ended.keys() <= prior.keys()
            assert prior.keys() - ended.keys() <= opened.keys()
            for i in prior.keys() - previous.keys():
                assert prior[i]['entry'] == y-1
            for i in opened.keys() - prior.keys():
                p = opened[i]
                if p.get('school'):
                    assert p['school'][1] == y
                else:
                    assert kind(p) == 'herstart'
            for i in ended:
                r = ended[i]
                assert r['year'] == y-1 and r['name'] == prior[i]['name']
                assert r['age'] == prior[i]['age'], (y, r['id'], r['age'], prior[i]['age'])
        for i, p in (opened | ended).items():
            born = p['birth']
            assert birth.setdefault(i, born) == born
            assert gen.setdefault(i, kind(p)) == kind(p)
            if p.get('school'):
                assert youth.setdefault(i, p['school']) == p['school']
            if i in previous:
                assert previous[i]['name'] == p['name']
                if i in opened:
                    assert p['age'] == previous[i]['age'] + 1
        retired.update(ended)
        assert len(retired) == data['exits']
        assert set(birth) == opened.keys() | retired.keys()
        world = {i:r for i,r in opened.items() if member(r)}
        series[y] = world
        for i, p in world.items():
            first.setdefault(i, y)
            assert i in seen or y == 1 or kind(p) != 'begin'
        seen.update(world)
        assert seen - retired.keys() == world.keys()
        accounts.append([y,seed,build,mmdd,data['snapshot'],data['opening'],
                         sha256(raw).hexdigest() if y>1 else '',len(opened),len(ended),len(retired)])
        grouped = defaultdict(list)
        for p in opened.values():
            grouped['plaats',p['status']].append(p)
            if not member(p):
                continue
            grouped['wereld','allen'].append(p)
            grouped['bron',kind(p)].append(p)
            grouped['paspoort',p['nat']].append(p)
            if p['status'] == 'club':
                grouped['competitie',data['countries'][p['club']]].append(p)
        for (axis,name), group in sorted(grouped.items()):
            groups.append([y,axis,name,*totals(group)])
        # One unbroken path per person. Youth exits without a professional
        # registration are not counted as professional retirements.
        out = Counter((kind(r),r['reason']) for r in ended.values())
        for k in kinds:
            dropout.append([y,k,*[out[k,x] for x in ('pensioen','ander werk','opleiding')]])
        members = defaultdict(list)
        for i, (origin, entry, rating) in youth.items():
            members[entry,gen[i]].append(i)
        for (entry, typ), ids in sorted(members.items()):
            cohort = Counter((opened[i]['status'] if i in opened else 'uit-'+retired[i]['reason']) for i in ids)
            cohorts.append([y,entry,typ,len(ids),*[cohort[x] for x in statuses]])
            profs = set(ids) & world.keys()
            if profs:
                start = {i:series[first[i]][i] for i in profs}
                graduates.append([y,entry,typ,sum(youth[i][2] for i in profs),
                                  *trace(profs,start,world),
                                  *[sum(world[i]['rating']>=g for i in profs) for g in levels]])
        if y > 1:
            for a in sorted({1,y-1}):
                old = series[a]
                stay = old.keys() & world.keys()
                gone, added = old.keys()-stay, world.keys()-stay
                assert gone <= retired.keys()
                changes.append([a,y,*trace(stay,old,world),len(gone),sum(old[i]['rating'] for i in gone),
                                len(added),sum(world[i]['rating'] for i in added)])
                for grade in levels:
                    then = {i for i in old if old[i]['rating']>=grade}
                    now = {i for i in world if world[i]['rating']>=grade}
                    top.append([a,y,grade,len(then),len(then&now),len(then&gone),
                                len((then-now)&stay),len((now-then)&stay),len(now&added),len(now)])
        for k in kinds:
            ids = {i for i in world if gen[i]==k}
            if ids:
                starts = {i:series[first[i]][i] for i in ids}
                training.append([y,k,*trace(ids,starts,world)])
        previous = opened
    fields = ('n leeftijd niveau tot19 van20 van25 van30 vanaf35 begin herstart opleiding buitenopleiding '
              'v70 v80 v85 v90 v93 v95 kracht precisie massa conditie')
    matched = 'behouden voor na kracht precisie massa conditie'
    save('bronnen','opening seed worker datum stand register jaarstaat personen vertrokken archief',accounts)
    save('groepen','opening indeling groep '+fields,groups)
    save('leeftijden','opening leeftijd_jaar '+fields,(row for y in series for row in age_groups(series,y)))
    save('verloop','van tot '+matched+' uit waarde_uit in waarde_in',changes)
    save('grenzen','van tot grens eerst behouden gestopt gedaald gestegen nieuw nu',top)
    save('ontwikkeling','opening bron '+matched,training)
    save('opleidingsniveau','opening lichting oorsprong instroom '+matched+' v70 v80 v85 v90 v93 v95',graduates)
    save('uitstroom','opening bron pensioen werk opleiding',dropout)
    save('lichtingen','opening lichting oorsprong personen club buitenclub vrij opleiding buitenopleiding pensioen werk gestopt',cohorts)
    last = max(series)
    cases = []
    # Backtest, then conditional examples for the seasons around year 15.
    if last >= 9:
        cases.extend(compare(series,5,4,1))
        for basis in range(9, min(11,last)+1):
            for future in (14,15,16):
                h = future-basis
                for start in range(1,basis-h+1):
                    cases.extend(compare(series,basis,h,start))
    save('gevoeligheid','vanaf doel van tot leeftijd nu referentie behouden berekend werkelijk',cases)
    print(build, len(series), len(birth), len(retired), len(series[last]))


kinds = ('begin','herstart','opleiding','buitenopleiding')
statuses = ('club','buitenclub','vrij','opleiding','buitenopleiding','uit-pensioen','uit-ander werk','uit-opleiding')
levels = (70,80,85,90,93,95)
if __name__ == '__main__':
    args = ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('register',type=Path)
    args.add_argument('uitvoer',type=Path)
    args.add_argument('voltooid',type=int)
    cfg = args.parse_args()
    out = cfg.uitvoer
    out.mkdir(parents=True,exist_ok=True)
    run(cfg.bron,cfg.register,cfg.voltooid)
