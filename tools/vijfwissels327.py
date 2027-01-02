"""Herleid de kwaliteit op vier peildagen. Tel een speler per groep maar één keer."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json
import sys
from clubroutes327 import readings, five, save

TYPES = {'Transfervrij':'vrije markt', 'Huur':'huur', 'Koopoptie':'optie',
         'Voorcontract uitgevoerd':'voorcontract', 'Jeugdcontract':'jeugd',
         'Transfer':'koop', 'Doorstart':'doorstart', 'Terug na huur':'terugkeer', 'Einde huur':'terugkeer'}
END = {'Einde contract','Contract afgelopen','Contract ontbonden','Faillissement'}


def arrival(k, club, people, previous, year, phase):
    events = people[k]
    def in_phase(y, d):
        if phase=='markt':
            return y==year and d<27
        if phase=='speeljaar':
            return y==year and 27<=d<=172
        return (y,d) in [(year,172),(year+1,0)]
    source = previous.get(k,'')
    candidates=[]
    for y,d,kind,dst,other in events:
        if (y,d)>(year+1,0):
            continue
        if kind in END:
            source=dst
        elif in_phase(y,d) and kind in TYPES and dst==club:
            if kind in ('Transfer','Huur','Koopoptie','Terug na huur','Einde huur'):
                source=other or ''
            route=TYPES[kind]
            if route=='vrije markt' and candidates and candidates[-1][0]=='voorcontract':
                continue
            candidates.append((route,source))
    return candidates[-1] if candidates else ('?',source)


def run(root, hist, file, out):
    if not __debug__:
        raise RuntimeError('Voer de controle zonder -O uit.')
    out.mkdir(exist_ok=True, parents=True)
    data = json.loads(hist.read_text())
    with gzip.open(file) as h:
        log=json.load(h)
    assert log['seed']==data['seed']==23901 and data['build']==log['build'] and log['year']==data['year']==11
    people=log['people']
    def read(year, tag):
        return readings(root,year,tag,data['build'])
    start=read(1,'opening')
    origin={k:v['division'] for k,v in start['clubs'].items()}
    previous={v['id']:(v.get('previous') or {}).get('club','') for v in start['freeRegistration42']}
    sums=defaultdict(Counter)
    count=Counter()
    unsigned=[]
    rows=[]
    for h in data['years']:
        y=h['year']
        # Sommige metingen noemen de controle op inschrijving deadline,
        # andere de sluiting van de hele transfermarkt. Kijk naar de datum.
        market=read(y,'deadline')
        if market['day']!=27:
            market=read(y,'after-window')
        end=read(y,'last-match')
        after=read(y+1,'opening')
        assert [d['day'] for d in (start,market,end,after)]==[0,27,172,0]
        for phase,before,post in zip(('markt','speeljaar','jaarwisseling'),(start,market,end),(market,end,after)):
            a,b=before['clubs'],post['clubs']
            assert a.keys()==b.keys()==origin.keys() and len(a)==272
            for club, t in a.items():
                u=b[club]
                full=lambda team:{p['id']:p for p in team['roster']}
                x,z=full(t),full(u)
                assert len(x)==len(t['roster']) and len(z)==len(u['roster'])
                entries={}
                for k in z.keys()-x.keys():
                    cause,source=arrival(k,club,people,previous,y,phase)
                    external=(source or '').startswith('ext')
                    entries[k]=(cause,external)
                    if cause=='?':
                        unsigned.append((y,phase,k,club,z[k]['name'],[e for e in people[k] if y-1<=e[0]<=y+1]))
                count.update(r for r,e in entries.values())
                for group,aa,bb in [('vijf',five(t),five(u)),('hele selectie',x,z)]:
                    sa=sum(p['rating'] for p in aa.values())
                    sb=sum(p['rating'] for p in bb.values())
                    ok=bool(aa and bb and (group!='vijf' or len(aa)==len(bb)==5))
                    baseline=sa/len(aa) if ok else 0
                    gain=0
                    net=0
                    pieces=defaultdict(Counter)
                    for k in sorted(aa.keys() | bb.keys()):
                        if k in aa and k in bb:
                            route,ext='behouden',False
                            raw=delta=bb[k]['rating']-aa[k]['rating']
                        elif k in aa:
                            route,ext=('naar bank' if k in z else 'vertrek'),False
                            raw=-aa[k]['rating']
                            delta=raw+baseline
                        else:
                            route,ext=('uit bank',False) if k in x else entries[k]
                            raw=bb[k]['rating']
                            delta=raw-baseline
                        effect=delta/len(bb) if ok else 0
                        gain+=effect
                        net+=raw
                        q=pieces[route,ext]
                        q['aantal']+=1
                        q['som']+=raw
                        q['effect']+=effect
                    assert net==sb-sa
                    if ok:
                        assert abs(gain-(sb/len(bb)-sa/len(aa)))<1e-8
                    for (route,ext),v in pieces.items():
                        key=(origin[club],phase,group,route,int(ext),int(ok))
                        sums[key].update(v)
                    rows.append(dict(jaar=y,fase=phase,club=club,groep=group,voor=len(aa),na=len(bb),
                       som_voor=sa,som_na=sb,te_vergelijken=int(ok),verschil=round(gain,10) if ok else None))
        start=after
    print('Onbekend',len(unsigned), count)
    if unsigned:
        (out/'controle.json').write_text(json.dumps(unsigned))
        raise ValueError('Eerst de ontbrekende loopbanen herleiden.')
    assert len(rows)==272*10*3*2
    table=[dict(start=d,fase=phase,groep=g,route=r,extern=ext,vergelijkbaar=ok,
                aantal=v['aantal'],verschil_som=v['som'],bijdrage=round(v['effect'],10) if ok else None)
           for (d,phase,g,r,ext,ok),v in sorted(sums.items())]
    for g in ('vijf','hele selectie'):
        chosen=[v for v in table if v['groep']==g]
        parsed=[v for v in rows if v['groep']==g]
        assert sum(v['verschil_som'] for v in chosen)==sum(v['som_na']-v['som_voor'] for v in parsed)
        assert abs(sum(v['bijdrage'] or 0 for v in chosen)-sum(v['verschil'] or 0 for v in parsed))<1e-5
    save(out/'bijdragen.csv',table)
    save(out/'aansluiting.csv.gz',rows)


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
