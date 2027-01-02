"""Lees clubbanden per peildatum, ook bij nul huur of zonder partnerschap."""
import csv
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json
import sys


def save(path,rows,columns=None):
    with path.open('w') as stream:
        writer=csv.DictWriter(stream,fieldnames=columns or rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def rates(pairs,clubs):
    # The rating bands describe the clubs and never enter a game decision.
    counts=Counter()
    for key in pairs:
        left,right=key.split('/')
        assert left<right
        counts.update([left,right])
    assert len(clubs)==272 and 2*len(pairs)==sum(counts.values())
    home=close=far=missing=0
    for key in pairs:
        a,b=[clubs[k] for k in key.split('/')]
        home+=a['country']==b['country']
        if min(a.get('quality') or 0,b.get('quality') or 0)<=0:
            missing+=1
        else:
            gap=abs(a['quality']-b['quality'])
            close+=gap<=3
            far+=gap>=10
    return dict(paren=len(pairs),nationaal=home,over_de_grens=len(pairs)-home,
                tot_drie_punten=close,vanaf_tien_punten=far,onbekend=missing,
                zonder=272-len(counts),een=sum(n==1 for n in counts.values()),
                meerdere=sum(n>1 for n in counts.values()),meeste=max(counts.values(),default=0))


def shifts(previous,current):
    rows=[]
    for parent,t in current.items():
        for other,link in t.get('links',{}).items():
            old=previous[parent].get('links',{}).get(other)
            if link==old:continue
            if old and link[3]<=old[3]:continue # Restarted clubs never count as recovery.
            assert abs(link[1])<=link[2]+.001
            rows.append((parent,other,old[1] if old else 0,link[1],link[3]-(old[3] if old else 0)))
    return rows


def main(root,out,*,write=True):
    info=json.loads((root/'jaren.json').read_text())
    def data(tag):
        a=json.load(gzip.open(root/(tag+'.json.gz')))
        assert (a['seed'],a['build'])==(info['seed'],info['build'])
        return a
    def read(name,sep=';'):
        with (out/(name+'.csv')).open() as stream:return list(csv.DictReader(stream,delimiter=sep))
    def snapshot(y,day):
        a=data(f'{y}-{day}')
        assert a.get('ingreep')==info.get('ingreep') and a['year']==y
        pairs=dict(a['pairs'])
        assert len(pairs)==len(a['pairs'])
        assert all(p['start']<=y<=p['until'] for p in pairs.values())
        return pairs,{r['id']:r for r in a['clubs']}
    def pair(a,b):return '/'.join(sorted((a,b)))
    years=info['year']-1
    assert years==len(info['years']) and years>=1
    network,episodes,turns=[],[],[]
    frequency=defaultdict(list)
    hires=read('huurclubs')
    contracts=read('afspraken',',')
    links=read('partners',',')
    assert len(hires)==272*years and len(links)==years
    for y in range(1,years+1):
        teams=data('season-%s-opening'%y)['clubs']
        initial,before=snapshot(y,'0')
        early,_=snapshot(y,27)
        finish=next(root.glob(f'{y}-*-slot.json.gz'))
        end,_=snapshot(y,finish.name[len(str(y))+1:-8])
        following,nextclubs=snapshot(y+1,'0')
        partners=links[y-1]
        assert all(len(group)==int(partners[k]) for k,group in
                   [('begin',initial),('markt',early),('einde',end),('volgende',following)])
        if info.get('ingreep')=='zonder-partners':assert not initial and not early and not end and not following
        row=rates(end,teams)
        changes=shifts(before,nextclubs)
        details=defaultdict(list)
        for h in contracts:
            if int(h['jaar'])!=y:continue
            key=pair(h['club'],h['verhuurder'])
            assert int(h['partner_op_dag27'])==int(key in early)
            details[h['club']].append(h)
        used={pair(h['club'],h['verhuurder']) for v in details.values() for h in v}
        up=down=0
        for parent,tenant,old,new,n in changes:
            if old*new>=0:continue
            up+=new>0
            down+=new<0
            turns.append(dict(jaar=y,van=teams[parent]['name'],naar=teams[tenant]['name'],
                         voor=old,na=new,ervaringen=n,partners_dag27=int(pair(parent,tenant) in early),
                         spelers_dag27=', '.join(h['speler'] for h in details[tenant] if h['verhuurder']==parent)))
        for t in hires:
            if int(t['jaar'])!=y:continue
            own,rent=int(t['eigen']),int(t['huur'])
            assert len(details[t['id']])==rent
            frequency[t['id']].append(rent)
            if rent<4 and (not rent or own>rent):continue
            episodes.append({**t,'partnerhuur':sum(int(h['partner_op_dag27']) for h in details[t['id']]),
                'onder_kwart':sum(4*float(h['minuten'])<float(h['inzetbaar']) for h in details[t['id']]),
                'spelers':', '.join(h['speler'] for h in details[t['id']])})
        network.append(dict(jaar=y,**row,partners_dag27=len(early),met_huur_dag27=len(used&early.keys()),
              nieuw=len(end.keys()-initial.keys()),verlengd=sum(end[k]['until']>initial[k]['until'] for k in end.keys()&initial.keys()),
              gestopt=len((initial.keys()|end.keys())-following.keys()),
              nieuwe_ervaringen=sum(c[4] for c in changes),positief=sum(c[3]>0 for c in changes),
              negatief=sum(c[3]<0 for c in changes),hersteld=up,verslechterd=down))
    assert len(frequency)==272 and all(len(v)==years for v in frequency.values())
    if not write:return network,episodes,turns,frequency
    save(out/'clubbanden.csv',network)
    save(out/'huurfrequentie.csv',[dict(club=k,naam=teams[k]['name'],zonder=v.count(0),hoogste=max(v),
         minstens_vier=sum(n>=4 for n in v),verloop=' '.join(map(str,v))) for k,v in sorted(frequency.items())])
    save(out/'omslag.csv',turns,('jaar','van','naar','voor','na','ervaringen','partners_dag27','spelers_dag27'))
    save(out/'veelhuur.csv',episodes,(*hires[0],'partnerhuur','onder_kwart','spelers'))
    print(info['seed'],years,'jaren',len(episodes),'groepen',len(turns),'omslagen')


if __name__=='__main__':
    if not __debug__:raise ValueError('Gebruik geen -O')
    main(*map(Path,sys.argv[1:]))
