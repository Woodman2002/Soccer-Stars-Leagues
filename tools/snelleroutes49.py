"""Koppel de vijf vroege verkopen uit proef 121 aan beide beslismomenten en een onafhankelijke herhaling."""
from argparse import ArgumentParser
import csv,gzip,json
from pathlib import Path


def load(root,y,d,p):
    x=json.loads((root/f'{y}-{d}-controle.json').read_text())
    assert x['year']==y and x['before']==d
    return {**x,**{k:[row for row in x[k] if row['player']==p]
                     for k in ('signs','responses','plans','prices','bids','reviews')}}


def rows(source,table):
    with table.open(encoding='utf-8-sig') as file:
        data=list(csv.DictReader(file,delimiter=';'))
    years={}
    for record in data:
        if int(record['dagen'])<=26:years.setdefault(int(record['seizoen']),{})[record['speler']]=record
    assert len(data)==20 and sum(map(len,years.values()))==5
    for y,cases in years.items():
        events={p:[] for p in cases}
        needles=[p.encode() for p in cases]
        with gzip.open(source/f'season-{y}-events.jsonl.gz','rb') as f:
            for raw in f:
                if not any(n in raw for n in needles):continue
                event=json.loads(raw)
                if event['year']!=y:continue
                p=event.get('player')
                if p in cases and event['day']<=int(cases[p]['verkocht']):events[p].append(event)
                if event['day']>26:break
        for p,row in cases.items():yield y,p,row,events[p]


def single(data):
    data=list(data)
    assert len(data)==1,data
    return data[0]


def dossier(y,p,row,events,original,new):
    first,last=row['verkoper'],row['koper']
    start,end=int(row['getekend']),int(row['verkocht'])
    first_log=load(original,y,0,p)
    second=load(original,y,22 if end>=22 else 0,p)
    assert first_log['original'] and first_log['build']==second['build']
    def profile(log,owner,club,day,kind):
        proof=single(x for x in log['responses'] if x['club']==club and x['owner']==owner and x['when']=='proposal')
        assert proof['live'] and not proof['low'] and proof['accepted'] and proof['willing'] and proof['underpaid']
        deal=single(x for x in log['signs'] if x['club']==club and x['day']==day)
        assert deal['accepted'] and deal['paidDemand']
        signed=single(x for x in events if x['event']=='signed' and x['club']==club and x['day']==day)
        for k in ('weekly','signing','role'):assert signed[k]==deal[k],(p,k)
        offer=single(x for x in events if x['event']==kind and x['club']==club and x['day']==proof['day'])
        talks=[x for x in events if x['event']=='negotiation' and x.get('club')==club and x['day']==offer['day'] and x.get('accepted')]
        estimate=next(x['report'] for x in talks if x['weekly']==offer['weekly'])
        assert any(x['club']==club and x['day']==offer['day'] and x['estimated']==estimate[0] and x['confidence']==estimate[1]
                   for x in log['reviews'])
        return dict(club=club,dag_bod=offer['day'],dag_komst=day,schatting=estimate[0],informatie=estimate[1],rol=deal['role'],
          loon=round(1000*deal['weekly']),tekengeld=deal['signing']*1000,jaren=deal['contract'],akkoord=proof['live'],een_euro=proof['low']),deal
    a,signed=profile(first_log,'free',first,start,'free-proposal')
    b,sale=profile(second,first,last,end,'transfer-proposal')
    bid=single(x for x in events if x['event']=='transfer-proposal' and x['club']==last)
    # This series contains neither deferred payments nor payable former
    # rights on those five purchases. Stop if that ever ceases to be true.
    assert not bid['sellOn'] and not bid['split'] and not sale['before'].get('share')
    assert sale['before']['minutes']==signed['before']['minutes']
    assert not any(x[1]==p for log in (first_log,second) for x in log['costs'])
    duration=sale['weeks']-signed['weeks']
    wages=duration*a['loon']
    price=1000*bid['fee']
    net=price-a['tekengeld']-wages
    package=price+b['tekengeld']+(52*b['jaren']-sale['weeks'])*b['loon']
    for k,n in [('som',price),('som_meteen',price),('verschuldigd_loon',wages),('saldo_vast',net),('tweede_pakket',package)]:
        assert abs(float(row[k].replace(',','.'))-n)<.01,(k,p,n,row[k])
    first_contacts=[e['day'] for e in events if e.get('club')==last and e['event'] in ('follow','negotiation','fee-opening')]
    rivals=[e['club'] for e in events if e['event']=='free-proposal']
    earlier=[{'dag':x['day'],'geldig':x['live'],'een_euro':x['low'],'beslisdag':x['due'],'getekend':x['signed'] if x['due']==x['day'] else None}
       for x in first_log['responses'] if x['when']=='earlier' and x['club']==last]
    branch=load(new,y,second['before'],p)
    assert not branch['original']
    def grading(log):
        return [{'dag':g['day'],'sport':round(g['sport'],3),'aftrek':round(g['penalty'],3),'totaal':round(g['score'],3)}
         for g in log['plans'] if g['club']==last and g['fee']>0 and g['score'] is not None]
    after=single(x for x in branch['closing'] if x['day']==end)
    alternative=single(x for x in after['after'] if x[0]==p)
    return dict(naam=row['naam'],id=p,jaar=y,eerste=row['eerste_club'],tweede=row['tweede_club'],vrij=a,koop=b,
      bieders=sorted(set(rivals)),zichtbaar_vanaf=min(first_contacts),eerder=earlier,afkoop=1000*signed['terms'].get('buyout',0),
      som=price,loonweken=round(duration,6),loon=round(wages,2),netto=round(net,2),speler_tot_verkoop_met_tweede_premie=round(wages+a['tekengeld']+b['tekengeld'],2),
      koper_vast=round(package,2),beoordeling=grading(second),andere_beoordeling=grading(branch),andere_club=alternative[1],
      andere_start=branch['before'],bron=first_log['build'],vergelijking=branch['build'])


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    for key in ('bron','tabel','origineel','vergelijking','doel'):args.add_argument(key,type=Path)
    opt=args.parse_args()
    out=[dossier(*entry,opt.origineel,opt.vergelijking) for entry in rows(opt.bron,opt.tabel)]
    assert len({r['bron'] for r in out})==len({r['vergelijking'] for r in out})==1
    opt.doel.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    print(len(out),'routes. Netto vaste afspraken',round(sum(x['netto'] for x in out),2))
