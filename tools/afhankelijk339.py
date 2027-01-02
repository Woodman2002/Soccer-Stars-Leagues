"""Alleen lezen. Geef een vrije meetmap en eventueel de map zonder partners."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip, json, sys

def load(path):
    with gzip.open(path) as f:
        return json.load(f)
def percentage(x,n):
    return round(x*100/n,2) if n else None
def euro(x):
    return round(1000*x)
def index(rows):
    return {r['id']:r for r in rows}

args=sys.argv[1:] or ['../slot337','../zonder337']
paths=[Path(s.split('@')[0]) for s in args]
base=load(paths[0]/'1-0.json.gz')
for i,path in enumerate(paths):
    through=args[i].partition('@')[2]
    limit=tuple(map(int,through.split('-'))) if through else (10**6,320)
    def get(label,optional=False):
        f=path/(label+'.json.gz')
        if optional and not f.is_file():return {}
        z=load(f)
        assert all(z[k]==base[k] for k in ('build','seed'))
        if label[0].isdigit():
            assert z.get('ingreep')==('zonder-partners' if i else None)
            assert all(z[k]==base[k] for k in ('ui','round','journaal332','opstellingen'))
        return z
    assert get('1-0')['clubs']==base['clubs']
    print(path,base['build'],base['seed'])
    repeated=Counter()
    for f in sorted(path.glob('*-27.json.gz'), key=lambda p:int(p.name.split('-')[0])):
        y=int(f.name.split('-')[0])
        if (y,27)>limit:continue
        summer=get(f'{y}-27')
        day=lambda p:int(p.name.split('.')[0].split('-')[1])
        final=max((p for p in path.glob(f'{y}-*.json.gz') if (y,day(p))<=limit),key=day)
        last=get(final.name.split('.')[0])
        old=get(f'season-{y}-opening')['clubs']
        market=get(f'season-{y}-after-window')['clubs']
        next_year=get(f'season-{y+1}-opening',True).get('clubs',{})
        starts=get(f'{y+1}-0',True)
        if not last['finished']:next_year=starts={}
        clubs=index(summer['clubs'])
        pairs={key:info for key,info in summer['pairs'] if info.get('start') and info['until']>=y}
        assert len(clubs)==272 and (i==0 or not pairs)
        loan=summer['loans']
        key=lambda r:(r['id'],r['club'],r['owner'])
        active={key(r):r for r in last['loans']}
        done={(idx,v[5],v[3]):v for idx,v in last['settled']}
        usages={}
        for r in loan:
            k=key(r)
            assert r['partner']==('/'.join(sorted((r['owner'],r['club']))) in pairs)
            if k in active:
                q=active[k]
                usages[k]=(q['minutes'],q['available'],'actief',q['change'])
            elif k in done:
                a=done[k][6]
                usages[k]=(a[1],a[2],a[4],a[3])
            else:usages[k]=(None,None,'onbekend',None)
        counts=Counter(r['club'] for r in loan)
        dist=Counter(counts[c] for c in clubs)
        many=[c for c in clubs if counts[c]>=3]
        repeated.update(many)
        print(f'S{y} t/m d{last["day"]}, gesloten={last["finished"]}. D27 huur per club',sorted(dist.items()),
              'hoogstens een',dist[0]+dist[1],'huur totaal',len(loan),'partners',len(pairs),
              'bij partner',sum(r['partner'] for r in loan),'waarvan bij veelhuurders',sum(r['partner'] for r in loan if r['club'] in many))
        print('3 of meer in meerdere zomers:',[(clubs[c]['name'],n) for c,n in repeated.items() if n>1])
        outgoing=Counter(r[4] for r in summer['moves'])
        print('uitleningen incl buitenwereld per club',sorted(Counter(outgoing[c] for c in clubs).items()))
        print('afloop',dict(Counter(v[2] for v in usages.values())),'doelen',dict(Counter(
            'open' if not b else 'onder' if a<r['target']*b else 'gehaald' for r in loan if r['target'] for a,b,*_ in [usages[key(r)]])))
        all_min=Counter();rental_min=Counter();use=Counter();games=Counter()
        line=defaultdict(list)
        data=get(f'season-{y}-lineups',True) if last['finished'] else {}
        for g in data.get('games',[]):
            for t in g['teams']:
                c=t['club'];games[c]+=1
                line[c].append((t['bench'],sum(q['owner']!=c and q['start'] for q in t['entries'])))
                for p in t['entries']:
                    use[(c,p['id'])]+=p['minutes']
                    all_min[c]+=p['minutes']
                    if p['owner']!=c:rental_min[c]+=p['minutes']
        if data:print('aandeel huurminuten',percentage(rental_min.total(),all_min.total()),'ploegduels',games.total())
        for c in many:
            z=clubs[c];q=market[c];out=[r for r in summer['moves'] if r[4]==c]
            incoming=[r for r in loan if r['club']==c]
            print(' ',z['name'],'aantal d27 eigen/gehuurd/uit',z['own'],counts[c],len(out),
                  'beste vijf start/d27/d27-eigen',old[c]['quality'],z['quality'],z['ownQuality'],
                  'huurminuten',round(rental_min[c],2) if data else None,percentage(rental_min[c],all_min[c]),
                  'volgende opening',len(next_year[c]['roster']) if c in next_year else None)
            print('   huursom betaald/ontvangen, jaarloon/ruimte, kas d27',*[euro(a) for a in
                  (sum(v['fee'] for v in incoming),sum(v[6] for v in out),q['annualWages'],q['annualCapacity'],q['cash'])])
            if c in next_year:
                next_club=next_year[c]
                print('    volgend jaar kwaliteit, jaarloon/ruimte, kas, schuld, achterstand',next_club['quality'],
                    *[euro(next_club[k]) for k in ('annualWages','annualCapacity','cash','debt','arrears')])
            if line[c]:
                print('    duels, bank minimaal, 3+ en 4+ huurlingen in de basis',len(line[c]),
                      min(a for a,b in line[c]),sum(b>=3 for a,b in line[c]),sum(b>=4 for a,b in line[c]))
            for r in incoming:
                a,b,end,growth=usages[key(r)];player=next(p for p in q['roster'] if p['id']==r['id'])
                print('   ',r['name'],r['start'],player['rating'],'doel',round(r['target']*100) or 'geen',
                      'inzet',round(a,2) if a is not None else None,round(b,2) if b is not None else None,percentage(a,b),end,'groei',growth)
            for p in q['roster']:
                if p.get('owner') or p['age']>22:continue
                print('    eigen',p['name'],p['age'],p['rating'],'minuten',round(use[c,p['id']],2) if data else None)
        if starts and y==1:
            # S1 heeft geen overgenomen huurervaring. Bij meerdere plaatsingen
            # van één clubpaar is de gezamenlijke uitslag niet aan één toe te wijzen.
            fresh=index(starts['clubs'])
            pair_count=Counter((k[2],k[1]) for k in {*active,*done})
            scores=Counter()
            for r in loan:
                c,o=r['club'],r['owner'];a,b,_,_=usages[key(r)]
                if not r['target'] or not b or o not in fresh or pair_count[o,c]!=1:continue
                mark=fresh[o].get('links',{}).get(c,[0,0])[1]
                scores['onder' if a<b*r['target'] else 'gehaald','negatief' if mark<0 else 'positief' if mark>0 else 'neutraal']+=1
            print('S1, één huur tussen clubs met speeldoel, ervaring volgende opening',dict(scores))
        follow=Counter()
        for r in last['loans']:
            if not r.get('promise'):continue
            base_m,base_a,target=r['promise']
            if not base_a and target==round(100*r['target']):continue
            available=r['available']-base_a
            follow['open' if available<=0 else 'onder' if 100*(r['minutes']-base_m)<available*target else 'gehaald']+=1
        for v in done.values():
            if v[6][5]:follow['afgewikkeld, alleen afgerond bekend']+=1
        print('vervolgdoelen, aparte toezeggingen bij lopende huur op de meetdag',dict(follow))
        if y>1:
            for r in loan:
                if key(r) in done and done[key(r)][6][4]=='recall':
                    print('   teruggehaald',r['name'],r['owner'],r['club'],done[key(r)][1],
                          index(last['clubs']).get(r['owner'],{}).get('links',{}).get(r['club']))
            for r in last['loans']:
                if r.get('promise') or (r['owner'] in repeated and r['age']<=22):
                    print('  vervolg',r['name'],clubs[r['club']]['name'],r.get('promise'),r['target'],
                          round(r['minutes'],2),r['available'],percentage(r['minutes'],r['available']),
                          round(100*r['follow'],2) if r.get('follow') is not None else None,r['change'])
