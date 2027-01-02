"""Vergelijk d164 per club en d172 per doorlopend contract in afzonderlijke proeven."""
from collections import Counter
import csv,gzip,json
from pathlib import Path
import sys


def save(folder,name,rows):
    folder.mkdir(exist_ok=True,parents=True)
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def historical(sample):
    yesterday,today=sample['halves'][-2:]
    assert (yesterday['day'],today['day'])==(172,0)
    old={x['id']:x['level']for x in yesterday['clubs']}
    new={x['id']:x['level']for x in today['clubs']}
    current={x['id']:x for x in today['positions']}
    sums=Counter()
    for p in yesterday['positions']:
        k=p.get('owner')or p['club']
        if k not in old or k not in new or new[k]==old[k] or p['years']<=1 or not(p.get('terms')or{}).get('adjust'):continue
        n=current.get(p['id'])
        if not n or n['club']!=k or n.get('signed')!=p.get('signed'):
            sums['gewijzigd']+=1
            continue
        promoted=new[k]<old[k]
        amount=(p['rate']*(112 if promoted else 88)+50)//100
        assert n['rate']==amount,(p['name'],n['rate'],amount)
        action='omhoog'if promoted else 'omlaag'
        sums[action]+=1
        sums[action+'_loon']+=52*(amount-p['rate'])
    return {k:sums[k]for k in 'omhoog omhoog_loon omlaag omlaag_loon gewijzigd'.split()}


def proposed(r):return r and (r.get('weekly'),r.get('fee'),r.get('duration'),r.get('adjust'))
def signed(r):return r and r.get('signed')


def output(source,people,folder):
    sources=[];moves=[];changes=[];details=[];history=[]
    for file in sorted(source.glob('opening-*.json')):
        j=json.loads(file.read_text())
        year=j['year']
        with gzip.open(people/f'contractbasis-{year}.json.gz')as f:book=json.load(f)
        assert j['archive']==book['build'] and j['seed']==23901
        sources.append({k:j[k]for k in ('year','archive','before','after','round','hash')})
        history.append(dict(jaar=year,**historical(book)))
        groups={}
        assert j['original'].keys()==j['trial'].keys()and len(j['trial'])==272
        for k,r in j['trial'].items():
            old=j['original'][k]
            assert all(old[z]==r[z] for z in ('name','country','division','level','rank','turnover','operations','terms','room','current','end'))
            delta=r['payroll']-old['payroll']
            assert delta==(r.get('level49')or{}).get('change',0)==old['close']-r['close']
            a,b=r['division'],r['level']
            label='onbeslist' if not b else 'gelijk'if a==b else 'promotie'if a>b else 'wachtkamer'if b==5 else 'degradatie'
            assert not delta or (delta>0 and b<a or delta<0 and b>a)
            s=groups.setdefault(label,Counter())
            s['clubs']+=1;s['ander_loon']+=int(delta!=0);s['verschil']+=delta
            s['lager_dan_nul']+=int(old['close']>=0>r['close'])
            s['hersteld']+=int(old['close']<0<=r['close'])
            if delta:
                details.append(dict(jaar=year,id=k,club=r['name'],van=a,naar=b,afspraken=r['level49']['count'],
                  loon_voor=old['payroll'],loon_na=r['payroll'],verschil=delta,slot_voor=old['close'],slot_na=r['close']))
            current,trial=[{p['id']:p for p in x['decisions']}for x in (old,r)]
            for field,rows in zip(('voor','na'),(current,trial)):
                s['getekend_'+field]+=sum(bool(signed(x))for x in rows.values())
            for pid in sorted(current.keys()|trial.keys()):
                x=current.get(pid);y=trial.get(pid)
                if not(signed(x)or signed(y))or (signed(x)and signed(y)and proposed(x)==proposed(y)):continue
                kind='anders'if signed(x)and signed(y)else 'weg'if signed(x)else 'nieuw'
                s[kind]+=1
                row=dict(jaar=year,id=k,club=r['name'],van=a,naar=b,speler=(x or y)['name'],code=pid,keuze=kind)
                for field,p in (('voor',x),('na',y)):
                    for name,v in zip(('loon','som','duur','clausule'),proposed(p)if signed(p)else [None]*4):
                        row[field+'_'+name]=v
                changes.append(row)
        keys='clubs ander_loon verschil lager_dan_nul hersteld getekend_voor getekend_na anders weg nieuw'.split()
        for label,s in sorted(groups.items()):
            assert s['getekend_voor']-s['weg']+s['nieuw']==s['getekend_na']
            moves.append(dict(jaar=year,groep=label,**{k:s[k]for k in keys}))
    for name,rows in (('bronnen',sources),('bewegingen',moves),('tekensessies',changes),('clubramingen',details),('uitvoering',history)):
        save(folder,name,rows)


if __name__=='__main__':output(*(Path(x)for x in sys.argv[1:]))
