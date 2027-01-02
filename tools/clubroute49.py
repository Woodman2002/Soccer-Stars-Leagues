"""Vergelijk de beste vijf na het slotduel met opening, inschrijving en volgende afsluiting."""
from collections import Counter, defaultdict
from gzip import open as gzopen
from json import load
from pathlib import Path
from statistics import mean
from sys import argv

def measure(folder):
    def read(year,what):
        name=folder/f'season-{year}-{what}.json.gz'
        if name.exists():
            with gzopen(name) as source:
                result=load(source)
            assert result['year']==year and (result['seed'],result['build'])==source_id
            return result
    events=Counter()
    edges=Counter()
    groups=defaultdict(list)
    last_absent=set()
    files=sorted(folder.glob('step-*-*.json'),key=lambda f:tuple(map(int,f.stem.split('-')[1:])))
    source_id=None
    for p in files:
        with p.open() as f:
            step=load(f)
        if not step['finished']:
            continue
        y=step['year']
        with (folder/f'season-{y}.json').open() as meta:
            key=step['seed'],load(meta)['build']
        if source_id is None:
            source_id=key
            print('Bron',*key)
        assert source_id==key
        actual=read(y+1,'after-window')
        if not actual:
            print('Nog geen meting na markt voor S',y+1)
            continue
        last=read(y,'players')
        opening=read(y+1,'opening')['clubs']
        end=(read(y+1,'players') or {}).get('teams',{})
        absent=set(last['teams'])-set(step['standings'])
        events['geen eindstand']+=len(absent)
        events['terug na afwezigheid']+=len(last_absent-absent)
        last_absent=absent
        registered={}
        registration=folder/f'wacht-{y+1}-27.json.gz'
        if registration.exists():
            with gzopen(registration) as api:
                state=load(api)
            assert state['registered'] and (state['seed'],state['build'])==source_id
            registered={t['id']:t for t in state['clubs']}
        for id,r in step['standings'].items():
            old=last['teams'][id]
            new=actual['clubs'].get(id)
            club=registered.get(id)
            if r.get('admitted42') is False and club and not club['pending'] and not club['withdrawn']:
                events['alsnog ingeschreven']+=1
                print('Aanvankelijke afwijzing, later ingeschreven',y+1,id,old['name'])
                continue
            if (r.get('withdrawn11') or r.get('admitted42') is False or not new or
                club and (club['pending'] or club['withdrawn'])):
                events['uitgesloten of teruggetrokken']+=1
                continue
            origin=r['division']
            destination=new['division']-1
            right=r.get('sport42')
            movement='omhoog' if destination<origin else 'omlaag' if destination>origin else 'zelfde niveau'
            if right is None:
                events['ontbrekend sportief recht']+=1
                continue
            if destination!=right:
                events['administratief · '+movement]+=1
                continue
            edges[(origin+1,destination+1)]+=1
            if r.get('licence'):
                events['met uitspraak · '+movement]+=1
                continue
            events['sportief · '+movement]+=1
            if movement=='zelfde niveau':
                continue
            q0,q1,q2,q3=old['quality'],opening[id]['quality'],new['quality'],end.get(id,{}).get('quality')
            if None in [q0,q1,q2] or min(old['players'],len(opening[id]['roster']),len(new['roster']))<5:
                events['minder dan vijf']+=1
                continue
            starters=lambda club:set(x['id'] for x in sorted(club['roster'],key=lambda t:-t['rating'])[:5])
            top=starters(new)
            arrived=len(top-set(x['id'] for x in opening[id]['roster']))
            delta=round(q2-q0,3)
            groups[movement].append((delta,y,id,old['name'],origin+1,destination+1,q0,q1,q2,q3,arrived))
    print('Overgangen',events)
    print('Grenzen incl. uitspraken',sorted((k,n) for k,n in edges.items() if k[0]!=k[1]))
    for key,rows in groups.items():
        deltas=[r[0] for r in rows]
        later=[r[9]-r[6] for r in rows if r[9] is not None]
        print(key,len(deltas),'gemiddeld opening, na zomer, volgende afsluiting',
              round(mean(r[7]-r[6] for r in rows),3),round(mean(deltas),3),round(mean(later),3) if later else None,len(later))
        print('lager/gelijk/hoger',sum(x<0 for x in deltas),deltas.count(0),sum(x>0 for x in deltas))
        print(min(rows),max(rows))
if __name__=='__main__':
    measure(Path(argv[1]))
