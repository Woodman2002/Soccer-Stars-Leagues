"""Herleid 40-31. Alleen de aangeleverde tabellen en de afgesloten archieven worden gelezen."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from csv import DictWriter
from hashlib import sha256
from pathlib import Path
from statistics import mean
from subprocess import check_output
from zipfile import ZipFile
import gzip
import json

OUT = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur241/herverdeling'
HTML = 'aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde'
NOTE = '6db6677258ae03bc32497ed3e7dcb4336d320060129665b6fd964206b12606cf'
BUILD = {241:'787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d',
         257:'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'}
STATE = {241:'da26816018de726edd9527d7e01947c2236509b85ef8fca02f492719a4e7280a',
         257:'677abf72b897ca2fc0c8b3ebf6f19cbe1d4d962b3fe02fadf62849b7538c0980'}

# Read only the original Node checkpoints, identified by SHA-256 before deserialization.
FINAL = """
const data=require('node:fs').readFileSync(process.argv[1]);
const assert=require('node:assert/strict');
assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex'),process.argv[2]);
const checkpoint=require('node:v8').deserialize(data),w=checkpoint.w;
assert.deepEqual([checkpoint.build,checkpoint.seed,checkpoint.half,w.seed,w.year,w.day],
 [process.argv[3],23901,20,23901,11,0]);
const retired={};
for(const [id,,,,,,,,,record] of w.globe20.retired){
 const r=JSON.parse(record);
 assert.ok(!retired[id]);
 retired[id]=[r.end26,!!r.outside,r.events?.at(-1)?.[2]];
}
console.log(JSON.stringify({retired,exits:w.estates22.map(e=>[e.id,e.year]),
 rosters:Object.fromEntries(Object.values(w.teams).map(t=>[t.id,t.roster.map(p=>p.id)])),
 free:w.free.map(p=>p.id)}));
"""


def original(path):
    with ZipFile(path) as z:
        page, note = (z.read(n) for n in ('Onderzoek-2.41.html','SSL-2.42AE-Overdracht.md'))
    assert sha256(page).hexdigest()==HTML and sha256(note).hexdigest()==NOTE
    assert '14,83 punten in beide versies' in note.decode()
    data = json.JSONDecoder().raw_decode(page.decode().split('const data=',1)[1])[0]['clubs']
    assert len(data)==272
    for t in data.values():
        assert len(t['old'])==len(t['open'])==11
        assert t['old'][0]['q']==t['open'][0]['q']
    return data


def top(scores):
    return sorted(scores, key=lambda p:(-scores[p],p))[:5]


def quality(scores):
    if len(scores)>=5:
        return sum(scores[p] for p in top(scores))/5


def read(v, folder, archive, out):
    digest = sha256()

    def frame(y, suffix):
        name = f'season-{y}-{suffix}.json.gz'
        raw = (folder/name).read_bytes()
        digest.update(name.encode())
        digest.update(sha256(raw).digest())
        x = json.loads(gzip.decompress(raw))
        assert x['year']==y and x['seed']==23901
        if suffix=='opening' or v==257:
            assert x['build']==BUILD[v]
        return x

    final = json.loads(check_output(['node','-e',FINAL,folder/'after-10.v8',STATE[v],BUILD[v]]))
    estates = defaultdict(list)
    for c, year in final['exits']:
        estates[c].append(year)
    assert len(final['exits']) == (5 if v==241 else 22)
    history, names, base, school, prof = {}, {}, {}, {}, {}
    observations, world = [], []
    for y in range(1,12):
        state = frame(y, 'opening')
        clubs = state['clubs']
        assert state['day']==0 and len(clubs)==272
        here = {}
        for k,t in clubs.items():
            name = t['country'],t['name']
            assert names.setdefault(k,name)==name
            score = {}
            for p in t['roster']:
                i,r = p['id'],p['rating']
                assert not p.get('owner') and i not in here and isinstance(r,int)
                score[i] = r
                here[i] = (k,r)
            assert t['quality']==quality(score)
            if v==241:
                original = archive[k]
                assert (original['country'],original['name'])==name
                assert original['open'][y-1]['q']==t['quality']
            history.setdefault(k,[]).append(t['quality'])
        for i,r,*_ in state['free']:
            assert i not in here and isinstance(r,int)
            here[i] = ('vrij',r)
        ext = {p['id']:p['rating'] for p in state.get('external42',[])}
        assert not here.keys() & ext.keys()
        if v==257:
            paid = {p['id']:('extern',p['rating']) for p in state['external42'] if not p.get('young42')}
            world.append(({**here, **paid}, {}))
        if y==1:
            base.update(ext)
            base.update((i,r) for i,(_,r) in here.items())
        for i,(_,r) in here.items():
            prof.setdefault(i,r)
        observations.append((here,ext))
        if y<=10:
            log = frame(y, 'players')
            for p in log['rows']+log.get('external42',[]):
                if p.get('entryRating') is not None:
                    i = p['id']
                    assert base.setdefault(i,p['entryRating'])==p['entryRating']
                    assert school.setdefault(i,p['origin'])==p['origin']
    assert len(history)==len(names)==272 and set(estates)<=names.keys()
    assert {k:sorted(p['id'] for p in t['roster']) for k,t in clubs.items()} == {
        k:sorted(ids) for k,ids in final['rosters'].items()}
    assert set(final['free'])=={i for i,(k,r) in here.items() if k=='vrij'}
    unknown = here.keys()-base.keys()
    assert not unknown or (v==257 and all(i.startswith('herstart-') for i in unknown))
    base.update((i,prof[i]) for i in unknown)
    out['bronnen'].append(dict(proef=v,worker=BUILD[v],jaararchieven=digest.hexdigest(),
        na_tien=STATE[v],html=HTML if v==241 else '',overdracht=NOTE if v==241 else ''))
    flows(v, observations, final['retired'], out, 'clubs_en_vrij')
    if world:
        flows(v, world, final['retired'], out, 'ook_externe_profs')
    ratings, sources, exits = players(v, observations, final['retired'], base, prof, school, history)
    return dict(history=history, names=names, estates=estates, ratings=ratings, sources=sources, exits=exits)


def fate(retired, i, year=None):
    y, outside, event = retired[i]
    if year is not None:
        assert y==year
    if outside:
        assert event in ('Kiest voor ander werk','Buiten het profvoetbal')
    return 'ander_werk' if outside else 'pensioen'


def flows(v, observations, retired, out, scope):
    # The measured population is the union of club rosters and the free pool.
    # Departure from this set does not automatically mean retirement.
    count, total, change = Counter(), Counter(), Counter()
    for year, ((old,abroad0),(new,abroad1)) in enumerate(zip(observations, observations[1:]),1):
        m0,m1 = (mean(r for _,r in s.values()) for s in (old,new))
        c,s,diff = Counter(),Counter(),Counter()
        for i in sorted(old.keys() | new.keys()):
            if i in old and i in new:
                raw = delta = new[i][1]-old[i][1]
                category = 'gestegen' if delta>0 else 'gedaald' if delta<0 else 'gelijk'
            elif i in old:
                raw = -old[i][1]
                delta = m0+raw
                category = 'naar_extern' if i in abroad1 else fate(retired,i,year)
            else:
                raw = new[i][1]
                delta = raw-m0
                category = ('van_extern' if i in abroad0 else 'doorstart' if i.startswith('herstart-')
                            else 'instroom_vrij' if new[i][0]=='vrij' else
                            'instroom_extern' if new[i][0]=='extern' else 'instroom_club')
            c[category] += 1
            s[category] += raw
            diff[category] += delta/len(new)
        assert abs(sum(diff.values())-(m1-m0))<1e-8
        assert sum(s.values())==sum(r for _,r in new.values())-sum(r for _,r in old.values())
        count.update(c)
        total.update(s)
        change.update(diff)
        for k in sorted(c):
            out['jaarstromen'].append(dict(proef=v,populatie=scope,jaar=year,begin=len(old),eind=len(new),
                gemiddelde_voor=round(m0,6),gemiddelde_na=round(m1,6),groep=k,
                personen=c[k],punten=s[k],bijdrage=round(diff[k],8)))
    if v==241:
        assert [count[k] for k in ('gestegen','gelijk','gedaald','pensioen','ander_werk',
                                    'instroom_club','instroom_vrij')]==[6887,13122,5099,1124,547,890,816]
        assert sum(total.values())==9319
    for k in sorted(count):
        out['stromen'].append(dict(proef=v,populatie=scope,groep=k,persoonjaren=count[k],punten=total[k],
                                   bijdrage=round(change[k],8)))


def players(v, observations, retired, base, prof, school, history):
    first,external0 = observations[0]
    last,external1 = observations[-1]

    def by_club(values):
        clubs = defaultdict(dict)
        for i,(c,r) in values.items():
            clubs[c][i] = r
        return clubs

    initial, final = by_club(first), by_club(last)
    start_five = {i for k in history for i in top(initial[k])}
    end_five = {i for k in history if len(final[k])>=5 for i in top(final[k])}
    ratings, sources, exits = {}, defaultdict(list), defaultdict(list)
    for k, series in history.items():
        old, new = initial[k], final[k]
        assert quality(old)==series[0] and quality(new)==series[-1]
        for i in top(old):
            if i in last:
                club,r = last[i]
                target = 'vrij' if club=='vrij' else ('eigen_' if club==k else 'andere_') + (
                    'vijf' if i in end_five else 'onvolledig' if len(final[club])<5 else 'bank')
            elif i in external1:
                target='extern'
            else:
                target=fate(retired,i)
            exits[k].append((target,old[i]))
        if len(new)<5:
            continue
        fixed = top(new)
        # Re-rank the entire final squad at two fixed reference dates. The
        # alternative decomposition retains exactly the five final players.
        ratings[k] = (quality({i:base[i] for i in new}), quality({i:prof[i] for i in new}),
                      sum(base[i] for i in fixed)/5)
        for i in fixed:
            if i in first:
                club = first[i][0]
                origin = 'vrij' if club=='vrij' else ('eigen_' if club==k else 'andere_') + (
                    'vijf' if i in start_five else 'bank')
            elif i in external0:
                origin = 'extern_bij_start'
            elif i in school:
                origin = ('eigen_opleiding' if school[i]==k else 'externe_opleiding'
                          if school[i].startswith('ext') else 'andere_opleiding')
            else:
                assert v==257 and i.startswith('herstart-')
                origin='doorstart'
            sources[k].append((origin,base[i],new[i],series[0]))
    return ratings,sources,exits


def tier(q):
    return '<55' if q<55 else '55-<70' if q<70 else '70-<85' if q<85 else '85+'


def avg(values):
    return round(mean(values),6) if values else None


def analyse(v, run, shared, out):
    history, names = run['history'], run['names']
    all_ids = sorted(history)
    subsets = {'eigen':all_ids, 'doorlopend':[c for c in all_ids if None not in history[c]]}
    if v!=257:
        subsets['gemeenschappelijk'] = sorted(shared)
    if v!=240:
        subsets['zonder_faillissement'] = [c for c in all_ids if c not in run['estates']]
    for c in all_ids:
        values = history[c]
        land, team = names[c]
        a,p,f = run.get('ratings',{}).get(c,(None,None,None))
        out['clubs'].append(dict(proef=v,id=c,land=land,club=team,groep=tier(values[0]),opening1=values[0],
            opening11=values[-1],gemiste_openingen=','.join(str(i) for i,x in enumerate(values,1) if x is None),
            faillissementen=','.join(map(str,run['estates'][c])) if v!=240 else None,
            gedeeld=int(c in shared) if v!=257 else None,eerste=a,eerste_prof=p,vast=f))

    for variant, sample in subsets.items():
        means = {}
        for label in ('alle','<55','55-<70','70-<85','85+'):
            start = [c for c in sample if label=='alle' or tier(history[c][0])==label]
            ids = [c for c in start if history[c][-1] is not None]
            x = [history[c][0] for c in ids]
            y = [history[c][-1] for c in ids]
            d = [round(b*5)-round(a*5) for a,b in zip(x,y)]
            change = means[label] = sum(d)/(5*len(d))
            result = dict(proef=v,selectie=variant,groep=label,start=len(start),meetbaar=len(ids),
                mist_eind=len(start)-len(ids),ooit_onvolledig=sum(None in history[c] for c in start),
                failliet=sum(bool(run['estates'][c]) for c in start) if v!=240 else None,
                hoger=sum(z>0 for z in d),gelijk=d.count(0),lager=sum(z<0 for z in d),
                begin=avg(x),eind=avg(y),verschil=round(change,6))
            out['groepen'].append(result)
            if v==240:
                continue
            a,p,f = (mean(run['ratings'][c][j] for c in ids) for j in range(3))
            begin, end = mean(x), mean(y)
            assert abs((a-begin)+(p-a)+(end-p)-change)<1e-8
            out['vijftallen'].append(dict(proef=v,selectie=variant,groep=label,meetbaar=len(ids),
                start=avg(x),op_instroom=round(a,6),op_profopening=round(p,6),eind=avg(y),
                samenstelling=round(a-begin,6),tot_profopening=round(p-a,6),
                daarna=round(end-p,6),ontwikkeling=round(end-a,6),
                op_vaste_vijf=round(f,6),vaste_samenstelling=round(f-begin,6),
                vaste_groei=round(end-f,6),totaal=round(change,6)))
            if v==241 and label=='alle':
                if variant=='eigen':
                    assert [round(r,3) for r in (begin,a,p,f,end)]==[66.312,67.583,67.949,67.238,70.315]
                if variant=='gemeenschappelijk':
                    assert [round(p-begin,2),round(end-p,2)]==[1.58,2.35]
            if variant not in ('eigen','gemeenschappelijk'):
                continue
            # Fixed final people. Attribute their initial surplus relative to
            # their actual destination's five and their own observed change.
            sources, exits = defaultdict(list), defaultdict(list)
            for c in ids:
                for category,r0,r1,ref in run['sources'][c]:
                    sources[category].append((r0,r1,ref))
            for c in start:
                for category,r in run['exits'][c]:
                    exits[category].append(r)
            slots = len(ids)*5
            assert sum(map(len,sources.values()))==slots and sum(map(len,exits.values()))==5*len(start)
            check = 0
            for key, rows in sorted(sources.items()):
                team = sum(a-ref for a,b,ref in rows)/slots
                growth = sum(b-a for a,b,ref in rows)/slots
                check += team+growth
                out['herkomst'].append(dict(proef=v,selectie=variant,groep=label,herkomst=key,
                    plaatsen=len(rows),eerste=avg([a for a,b,ref in rows]),eind=avg([b for a,b,ref in rows]),
                    samenstelling=round(team,6),groei=round(growth,6)))
            assert abs(check-change)<1e-8
            for key, rows in sorted(exits.items()):
                out['bestemming'].append(dict(proef=v,selectie=variant,groep=label,bestemming=key,
                    plaatsen=len(rows),start_rating=avg(rows)))
        gap = means['<55']-means['85+']
        out['afstand'].append(dict(proef=v,selectie=variant,laag=round(means['<55'],6),
            hoog=round(means['85+'],6),verschil=round(gap,6),hele_groep=round(means['alle'],6)))
        if variant=='gemeenschappelijk':
            assert round(gap,2)==14.83
        if variant in ('eigen','gemeenschappelijk'):
            print(v,variant,round(gap,6))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('bronnen', type=Path, help='SSL-originele-bronnen.zip')
    parser.add_argument('proef241', type=Path, help='sim-23901-20 van versie 2.41')
    parser.add_argument('proef257', type=Path, help='sim-23901-20 van proef 257')
    parser.add_argument('--uit', type=Path, default=OUT)
    options = parser.parse_args()
    if not __debug__:
        parser.error('Gebruik Python zonder -O voor de controles.')
    archive = original(options.bronnen)
    shared = {c for c,t in archive.items() if t['old'][-1]['q'] is not None and t['open'][-1]['q'] is not None}
    assert len(shared)==255
    older = dict(history={c:[u['q'] for u in t['old']] for c,t in archive.items()},
                 names={c:(t['country'],t['name']) for c,t in archive.items()})
    out = defaultdict(list)
    analyse(240, older, shared, out)
    for v,folder in [(241, options.proef241), (257, options.proef257)]:
        analyse(v, read(v, folder, archive, out), shared, out)
    options.uit.mkdir(parents=True,exist_ok=True)
    for file, rows in out.items():
        with (options.uit / (file+'.csv')).open('w',encoding='utf8',newline='') as f:
            writer = DictWriter(f, fieldnames=rows[0], lineterminator='\n')
            writer.writeheader()
            writer.writerows(rows)


if __name__ == '__main__':
    main()
