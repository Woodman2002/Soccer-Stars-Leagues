"""Vergelijk eigen inschatting, persoonlijke route en nieuwe bezetting per huurder."""
from collections import Counter
import csv
import gzip
import io
import json
from pathlib import Path
from statistics import median
import sys
from koopgevolgen11 import date


def overview(file):
    with gzip.open(file) as h:
        data=json.load(h)
    clubs=data['closing']
    print(file, data['current'])
    print('Aantal transfers',Counter(m[7] for m in data['signed']))
    print('Kas onder nul op einddatum',sum(t['cash']<0 for t in clubs.values()),
          'Raming onder nul',sum(t['expected']<0 for t in clubs.values()),
          'Onder zeven',[t['name'] for t in clubs.values() if len(t['roster'])<7])
    transfers=[m for m in data['signed'] if m[7]=='Huur' and m[5] in clubs]
    assert len(data['rentals'])==len(transfers)
    stand=median(t['cash'] for t in data['initial'].values())
    rows=[]
    for r in data['rentals']:
        i=r.get('bid')
        assert i,('Geen koppeling',r['id'],r['club'],r['day'])
        assert i['score']>0
        assert r['from']!=r['to']
        alt=i.get('alternative')
        assert i['when']<=r['day']
        assert 0<=i['known']<=90*i['games']+.001 and 0<=i['personal']<=i['possible']+.001
        weeks=date(r.get('end') or 172)-date(r['day'])
        assert 0<weeks<=52
        rows.append(dict(jaar=r['year'],dag=r['day'],club=r['to'],huurder=r['club'],hoog=data['initial'][r['to']]['cash']>stand,
            id=r['id'],naam=r['name'],van=r['from'],buitenland=r['from'] not in clubs,prijs=round(1000*r['fee']),
            weken=round(weeks,4),deel=r['part'],weekloon=round(1000*r['part']*r['wage']),
            loonperiode=round(r['wage']*r['part']*1000*weeks),tot=r.get('end') or 172,optie=round(1000*(r.get('option') or 0)),verplicht=bool(r.get('must')),
            beoordeling=i['when'],niveau=r['ability'],schatting=i['estimate'],vertrouwen=i['confidence'],
            rang=i['rank']+1,gemeld=i['known'],duels=i['games'],aandeel=i['share'],na_de_zomer=i.get('next'),eigen=i['personal'],thuis=i['home'],
            later=r['after'],oordeel=i['score'],vacant=i.get('vacant',0),gereed=i.get('ready'),
            druk=i.get('pressure'),eerdere_biedingen=len(i['previous']),
            loon_eerdere_biedingen=round(1000*sum(o[4] for o in i['previous'])),waarde_bij_herweging=alt.get('score') if alt else None,
            positief_bij_herweging=(alt.get('score') or 0)>0 if alt else None,
            vraag=(alt or i).get('interest'),benutting=(alt or i).get('work'),ongebruikt=(alt or i).get('idle'),
            last=(alt or i).get('burden'),overlap=(alt or i).get('overlap'),
            plaatsverlies_bij_herweging=alt.get('opportunity') if alt else None))
    assert len({(r['club'],r['id']) for r in rows})==len(rows)
    assert Counter((r['club'],r['id'],r['dag'],r['prijs']) for r in rows)==Counter(
        (m[5],m[2],m[1],round(m[6]*1000)) for m in transfers)
    for group in [False,True]:
        loans=[r for r in rows if r['buitenland']==group]
        print('Buitenland',group,'huur/prijs',len(loans),sum(r['prijs'] for r in loans))
        for k in ['gemeld','eigen','later']:
            idle=[r for r in loans if r[k]<1]
            print(k,'onder een minuut',len(idle),sum(r['prijs'] for r in idle))
        for row in loans:
            if min(row['gemeld'],row['eigen'])<1:
                print(row['naam'],row['huurder'],row['beoordeling'],row['dag'],
                      'sterkte',row['schatting'],row['niveau'],'plek',row['rang'],
                      'minuten',*[round(row[k],2) for k in ['gemeld','eigen','later']],
                      'waardering',round(row['oordeel'],3),'eerdere biedingen',row['eerdere_biedingen'],
                      'open',round(row['vacant'],3),'gereed',row['gereed'])
    if data.get('compared'):
        changed=[r for r in rows if r['waarde_bij_herweging']!=r['oordeel']]
        print('Andere waardering bij hetzelfde bod',len(changed),'van',len(rows))
        for r in changed:
            if min(r['gemeld'],r['eigen'])<1:
                print(r['naam'],r['huurder'],'voor',r['oordeel'],'na',r['waarde_bij_herweging'],
                      'minuten',r['gemeld'],'duels',r['duels'],'aandeel volgend jaar',r['na_de_zomer'])
    else:
        contacts=data.get('arrivals',[])
        positive=[x for x in contacts if any((o['score'] or 0)>0 for o in x['options'])]
        print('Potentiële huur externe markt',len(contacts),'waarvan positief',len(positive),
              Counter(x['choice'] for x in positive),'ingediend',len(data.get('submissions',[])))
    return rows


def load(file):
    with gzip.open(file) as h:
        return json.load(h)


def records(items):
    return len(items),sum(r['prijs'] for r in items)


def stage(file,mark):
    raw=load(file)
    clubs=raw['initial']
    rows=overview(file)
    assert all(r['positief_bij_herweging'] is not None if mark=='koop' else r['positief_bij_herweging'] is None for r in rows)
    print('Inschrijving',Counter(r['count'] for r in raw['registration'].values()),
          'geen deelname',[clubs[k]['name'] for k,r in raw['registration'].items() if r['pending'] or r['closed']])
    for foreign in [False,True]:
        same=[r for r in rows if r['buitenland']==foreign]
        if mark=='koop':
            lost=[r for r in same if not r['positief_bij_herweging']]
            print('Zelfde voorstel, buitenland',foreign,'afgevallen',records(lost),'onder minuut',
                  records([r for r in lost if r['gemeld']<1]))
            for r in same:
                if foreign or not r['positief_bij_herweging']:
                    print(r['naam'],r['huurder'],'persoonlijk',round(r['eigen'],2),'club',round(r['gemeld'],2),
                          'eerder',round(r['oordeel'],3),'nu',round(r['waarde_bij_herweging'],3) if r['waarde_bij_herweging'] is not None else 'afgewezen')
    for high in [False,True]:
        median_cash=median(t['cash'] for t in clubs.values())
        ids={k for k,t in clubs.items() if (t['cash']>median_cash)==high}
        post=[raw['closing'][k] for k in ids]
        print('Boven beginmediaan',high,len(ids),'negatieve raming',sum(t['expected']<0 for t in post))
        for kind in ['Transfer','Huur','Transfervrij']:
            for side in [5,4]:
                signed=[m for m in raw['signed'] if m[7]==kind and m[side] in ids]
                print(kind,'in' if side==5 else 'uit',len(signed),round(1000*sum(m[6] for m in signed)))
        for start,end in [(0,5),(5,7)]:
            rank=[sorted((p[1] for p in t['roster']),reverse=True)[start:end] for t in post]
            print('Kwaliteit op plek',start+1,end,round(sum(sum(q) for q in rank)/sum(len(q) for q in rank),4))
        for day in [86,172]:
            group=[r for r in rows if r['hoog']==high and r['tot']==day]
            print('Tot',day,records(group),'mediaan minuten',round(median(r['gemeld'] for r in group),3) if group else None,
                  'loonperiode',sum(r['loonperiode'] for r in group),
                  'optie',sum(bool(r['optie']) for r in group),'verplicht',sum(r['verplicht'] for r in group))
    for row in rows:
        row['proef']=mark
    external=raw['external']
    assert Counter((r['to'],r['id'],r['day'],r['fee']) for r in external)==Counter(
        (m[5],m[2],m[1],m[6]) for m in raw['signed'] if m[7]=='Huur' and m[5] not in clubs)
    for r in external:
        i=r['bid']
        assert i['day']<=r['day'] and 0<=i['known']<=i['games']*90+.001
        rows.append(dict(proef=mark,jaar=r['year'],dag=r['day'],club=r['to'],id=r['id'],naam=r['name'],
            van=r['from'],buitenland=r['from'] not in clubs,prijs=round(1000*r['fee']),
            weken=round(52-date(r['day']),4),deel=r['share'],weekloon=round(1000*r['share']*r['weekly']),
            loonperiode=round(r['weekly']*r['share']*1000*(52-date(r['day']))),tot=172,optie=0,verplicht=False,beoordeling=i['day'],
            schatting=i['estimate'],gemeld=i['known'],duels=i['games'],eigen=i['personal'],thuis=i['home'],oordeel=i['score']))
    print('Buitenlandse werkgevers',len(external),'onder minuut',sum(r['bid']['known']<1 for r in external),
          'mediaan minuten',round(median(r['bid']['known'] for r in external),3))
    own=[q for q in rows if q.get('huurder')]
    print('Huurcontracten',len(own),'deel',Counter(q['deel'] for q in own),
          'prijs',sum(q['prijs'] for q in own),'loon',sum(q['loonperiode'] for q in own),
          'mediaan geheel',median(q['prijs']+q['loonperiode'] for q in own))
    print('Na de markt onder een minuut',[(q['naam'],q['huurder'],q['prijs']) for q in own if q['later']<1])
    print('Duurste huur en loon',[(q['naam'],q['huurder'],q['prijs']+q['loonperiode'],round(q['gemeld'],2))
                                 for q in sorted(own,key=lambda q:q['prijs']+q['loonperiode'],reverse=True)[:3]])
    print('Externe inhuur',[(q['naam'],q['huurder'],q['prijs'],q['loonperiode'],round(q['gemeld'],2),round(q['eigen'],2))
                            for q in own if q['buitenland']])
    return raw,rows


def compare(first,second,output):
    before,a=stage(first,'koop')
    after,b=stage(second,'koop en huur')
    for k in ['original','year','first','last','initial']:
        assert before[k]==after[k],k
    assert before['compared']==after['current'] and 'compared' not in after
    assert before['current']!=after['current']
    for group in [a,b]:
        assert len({(r['club'],r['id']) for r in group})==len(group)
    fixed,changed=({(q['club'],q['id']):q for q in rows if q.get('huurder')} for rows in [a,b])
    for keys in (['van'],['van','dag','tot','optie','verplicht']):
        same=[k for k in fixed.keys()&changed.keys() if all(fixed[k][field]==changed[k][field] for field in keys)]
        print('Zelfde speler, huurder en',keys,len(same),
              'waarvan ander loonaandeel',sum(fixed[k]['deel']!=changed[k]['deel'] for k in same))
        for field in ['prijs','loonperiode']:
            delta=sum(changed[k][field]-fixed[k][field] for k in same)
            print('Verschil',field,delta)
    clubs=before['initial']
    for day in range(before['first'],before['last']):
        old,new=([o for o in run['signed'] if o[1]==day] for run in (before,after))
        if old!=new:
            print('Eerste andere transactiedag',day,'eerder',[o[:8] for o in old if o not in new][:4],
                  'nu',[o[:8] for o in new if o not in old][:4])
            break
    print('Eerste andere kalenderstand',next((x for x,y in zip(before['daily'],after['daily']) if x!=y),None))
    changes={k:before['registration'][k] for k in clubs if before['registration'][k]!=after['registration'][k]}
    print('Inschrijving gewijzigd',len(changes))
    def strength(team,part):
        group=sorted((value for _,value in team['roster']),reverse=True)[part]
        return sum(group)/len(group)
    rich=median(t['cash'] for t in clubs.values())
    for higher in [False,True]:
        ids=[id for id,t in clubs.items() if (t['cash']>rich)==higher]
        for metric in ['expected','cash']:
            count=lambda a,b: sum((before['closing'][k][metric]<0)==a and (after['closing'][k][metric]<0)==b for k in ids)
            print('Boven beginmediaan',higher,metric,'naar negatief',count(False,True),'hersteld',count(True,False))
        for part in [slice(5),slice(5,7)]:
            delta={k:strength(after['closing'][k],part)-strength(before['closing'][k],part) for k in ids}
            print('Sterkte',part,higher,'lager',sum(x<0 for x in delta.values()),
                  'hoger',sum(x>0 for x in delta.values()),
                  'uitersten',[(clubs[k]['name'],round(delta[k],2)) for k in
                              (min(delta,key=delta.get),max(delta,key=delta.get))])
        for data in [before,after]:
            sizes=Counter(len(data['closing'][k]['roster']) for k in ids)
            print('Bezetting',higher,data['current'][:8],dict(sorted(sizes.items())))
    with output.open('xb') as f, gzip.GzipFile(filename='',mode='wb',fileobj=f,mtime=0) as compressed, \
            io.TextIOWrapper(compressed,encoding='utf-8-sig',newline='') as h:
        writer=csv.DictWriter(h,fieldnames=['proef']+[k for k in a[0] if k!='proef'],delimiter=';')
        writer.writeheader()
        writer.writerows(a+b)


if __name__=='__main__':
    if not __debug__:raise SystemExit('Deze controle vereist actieve assertions.')
    if len(sys.argv)==4:
        compare(*map(Path,sys.argv[1:]))
    else:
        for file in sys.argv[1:]:
            stage(Path(file),'koop' if load(file).get('compared') else 'koop en huur')
