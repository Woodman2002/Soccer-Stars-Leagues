"""Herleid de verkoopkeuze in een reeks ochtenden en één heel marktvenster.

python3 tools/slotkeuze49.py OUD NIEUW OUD_VENSTER NIEUW_VENSTER UIT
Bronnen van dagbestuur49.mjs en slotmarkt49.mjs, steeds met dezelfde standen.
"""
from pathlib import Path
import json
import sys
from geldverloop49 import write

def read(path):
    return json.loads(path.read_text())

def group(c):
    if c['level']==5:return 'wachtkamer'
    if c['level'] is None:return 'geen indeling'
    if c['level']>c['division']:return 'overige dalers'
    if c['level']<c['division']:return 'stijgers'
    return 'overige blijvers'

def candidates(old,new):
    paths=sorted(old.glob('verkoop-*.json'))
    assert paths and {x.name for x in paths}=={x.name for x in new.glob('verkoop-*.json')}
    versions=set()
    for path in paths:
        a,b=read(path),read(new/path.name)
        assert a['build']!=b['build'] and a['clubs'].keys()==b['clubs'].keys()
        assert all(a[k]==b[k] for k in ('seed','year','archive','original'))
        versions.add((a['archive'],a['build'],b['build']))
        assert len(versions)==1
        for i,x in a['clubs'].items():
            z=b['clubs'][i]
            assert x.keys()==z.keys() and all(x[k]==z[k] for k in x if k!='new'),(a['year'],i)
            row=dict(jaar=a['year'],id=i,club=x['name'],groep=group(x),slot=x['yearEnd'],
                     loon=x['payroll'],kas=x['cash'],opening=x['dayOne'],huidig_slot=x['closing'],
                     advertenties=len(x['before']),verschil=int(set(x['new'])!=set(z['new'])))
            for side,c in [('oud',x),('nieuw',z)]:
                now=set(c['new'])
                past=set(c['before'])
                assert not now & past
                pay={p['id']:52*p['weekly']for p in c['players'] if p['years']>1}
                keys=now|past
                row['extra_'+side]=len(now)
                row['bevat_doorlopend_'+side]=int(bool(keys & pay.keys()))
                row['loon_extra_'+side]=sum(pay.get(k,0)for k in now)
                row['loon_aanbod_'+side]=sum(pay.get(k,0)for k in keys)
            yield row

def totals(data):
    for group in ('alle',*sorted({x['groep']for x in data})):
        selected=[x for x in data if group=='alle' or x['groep']==group]
        for tag,part in [('alle',selected),('tekort',[x for x in selected if x['slot']<0]),
                         ('alleen bij opening',[x for x in selected if x['opening']<0<=x['slot']])]:
            if not part:continue
            yield dict(groep=group,raming=tag,clubs=len(part),
                       **{k:sum(x[k] for x in part) for k in list(part[0])[9:]})

def compare(old,new):
    a=read(old/'start.json')
    b=read(new/'start.json')
    assert all(a[k]==b[k] for k in ('seed','y','archive','round','start'))
    assert a['build']!=b['build'] and a['clubs'].keys()==b['clubs'].keys()
    quotes=[]
    for i,x in a['clubs'].items():
        z=b['clubs'][i]
        assert all(x[k]==z[k] for k in x if k!='players')
        assert x['players'].keys()==z['players'].keys()
        for key,p in x['players'].items():
            q=z['players'][key]
            assert p.keys()==q.keys() and all(p[k]==q[k]for k in p if k not in ('ask','floor'))
            if 'ask' not in p:continue
            quotes.append(dict(club=x['name'],id=i,naam=p['name'],speler=key,te_koop=int(p['listed']),
               jaarloon=52*p['weekly'],waarde=p['value'],looptijd=p['years'],verwacht=x['expected'],
               prijs_oud=p['ask'],prijs_nieuw=q['ask']))
    return a,b,quotes

def window(folder,side):
    opening=read(folder/'opening.json')
    start=read(folder/'start.json')
    days=sorted(folder.glob('dag-*.json'))
    assert days
    price=[]
    for j,path in enumerate(days,164):
        x=read(path)
        assert path.name==f'dag-{j}.json'
        assert (x['day']==j+1 and not x['finished']) or (x['day']==j and x['finished'])
        assert all(x[k]==start[k] for k in ('build','round','start','archive','seed','y'))
        p=x['clubs']['c271']['players'].get('p1je0wyb-5',{})
        price.append(dict(versie=side,na_dag=j,in_dienst=int(bool(p)),aangeboden=int(bool(p.get('listed'))),
                          vraag=p.get('ask'),belangstelling=len(p['contacts'])if 'contacts'in p else None))
    assert x['finished'] and opening['year']==start['year']+1 and opening['day']==0
    assert all(opening[k]==start[k] for k in ('build','round','start','archive','seed','y'))
    assert opening['clubs'].keys()==x['clubs'].keys()==start['clubs'].keys()
    rows=[]
    for i,t in start['clubs'].items():
        u,v=x['clubs'][i],opening['clubs'][i]
        market=opening['transfers']
        out=[m for m in market if m[4]==i]
        bought=[m for m in market if m[5]==i]
        rows.append(dict(versie=side,id=i,club=t['name'],groep=group({'level':t.get('projected'),'division':t['division']}),
                         niveau=t['division'],sportief=t.get('projected'),definitief=v['division'],
                         kas_voor=t['cash'],loon_voor=t.get('nextSalary'),loon_na=u.get('nextSalary'),
                         weg=len(out),heen=len(bought),kas_nieuw=v['cash'],eigen=v['contracts'],
                         achterstand=v['overdue'],licentie=v.get('licence')))
    return rows,price

def run(old,new,before,after,out):
    out.mkdir(exist_ok=True,parents=True)
    data=list(candidates(old,new))
    write(out/'ochtenden.csv',list(totals(data)))
    a,b,q=compare(before,after)
    change=[x for x in q if x['prijs_oud']!=x['prijs_nieuw']]
    print('Vraagprijs gewijzigd',len(change),'van',len(q))
    write(out/'vragen.csv',change)
    records=[];prices=[];sources=[];market=[]
    for d,tag,version in [(before,'oud',a),(after,'nieuw',b)]:
        mapping=read((old if tag=='oud' else new)/f"verkoop-{a['y']}.json")
        assert mapping['build']==version['build'] and mapping['original']==version['start']
        r,p=window(d,tag)
        for y,day,id_,name,left,right,fee,action,*_ in read(d/'opening.json')['transfers']:
            market.append(dict(versie=tag,jaar=y,dag=day,id=id_,speler=name,van=left,naar=right,
                               bedrag=round(1000*fee),soort=action))
        records.extend(r);prices.extend(p)
        sources.append({k:version[k]for k in ('seed','y','archive','build','round','start')})
    write(out/'markt.csv',market)
    write(out/'clubs.csv',records)
    write(out/'boavista.csv',prices)
    write(out/'bronnen.csv',sources)
    report=[]
    for tag in ('oud','nieuw'):
        for g in ('alle',*sorted({x['groep']for x in records})):
            part=[x for x in records if x['versie']==tag and (g=='alle'or x['groep']==g)]
            report.append(dict(versie=tag,groep=g,clubs=len(part),rood=sum(x['kas_nieuw']<0 for x in part),
                              onvoldoende=sum(x['eigen']<5 for x in part),
                              **{k:sum(x[k] or 0 for x in part)for k in ('kas_voor','loon_voor','loon_na','weg','heen','kas_nieuw','eigen','achterstand')}))
    write(out/'venster.csv',report)
    write(out/'voorbeelden.csv',[x for x in records if x['id']in ('c271','c164','c99','c33')])

if __name__=='__main__':run(*map(Path,sys.argv[1:]))
