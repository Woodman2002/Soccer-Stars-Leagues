"""Vergelijk de drie overgangen en de afzonderlijke inschrijf- en huurproeven van 121."""
from argparse import ArgumentParser
import csv
import gzip
import json
from pathlib import Path
from eerstesignalen27 import tabel,schrijf,gelezen,geld


def rows(p):
    return [json.loads(l) for l in p.read_text().splitlines()]


def onderzoek(bron,metingen,out):
    codes=[];phases=[];offertes=[];choices=[];entry=[];closing=[]
    boedels={(int(q['jaar']),q['id']):q for q in tabel(out/'boedels.csv')}
    for y in range(3,6):
        basis=None
        for mode in ('basis','vergelijk'):
            d,=rows(metingen/f'bewaar-{mode}-{y}.json')
            assert d['season']==y
            if mode=='basis':
                assert d['same'] and d['source']==d['build']
                basis={x['id']:x for x in d['rows']}
                assert all(i in basis for s,i in boedels if s==y)
            codes.append(dict(proef='afrekening',versie=mode,jaar=y,dag=172,bron=d['source'],spel=d['build'],gelijke_wereld=int(d['same'])))
            for x in d['rows']:
                default=mode=='basis'
                if default:
                    estate=boedels.get((y,x['id']))
                    assert bool(estate)==bool(x.get('estate'))
                    if estate:
                        assert x['estate']['claims']==int(estate['vorderingen']) and x['estate']['newCredit']==int(estate['krediet_nieuw'])
                same=x==basis.get(x['id'])
                row=dict(jaar=y,id=x['id'],club=x['club'],versie=mode,gelijk=int(same),premies_open=', '.join(f'{a} {b}' for a,b in x['unpaid']))
                for phase,q in x['phases'].items():
                    row[phase+'_kas']=q['cash']
                    row[phase+'_trainer']=q['coach']
                    row[phase+'_speler']=q['players']
                    if phase=='zitting':row['uitspraak']=q['licence']
                for k,v in [('dag','day'),('vordering','claims'),('nieuwe_lening','newCredit'),('aantal','contracts')]:
                    row[k]=x.get('estate',{}).get(v,'')
                phases.append(row)
        kas=json.loads(gzip.decompress((bron/f'season-{y}-cash.json.gz').read_bytes()))
        for (z,i),estate in boedels.items():
            if z!=y:continue
            dag=int(estate['dag'])
            b=kas['clubs'][i]['ledger']
            find=lambda k:geld(b.get(k,0))
            before=next((x for x in gelezen(bron,y,'herstel') if x['id']==i and x['day']==dag and x['event']=='review'),None)
            if dag<172:
                r=before['report']
                assert geld(r['shortfall'])==int(estate['tekort'])
                assert geld(r['current44']['total'])==int(estate['dekking'])
                returned=find('fixed11')-find('income')
                addition=int(estate['vorderingen'])-int(estate['tekort'])
                p=int(estate['spelers'])-geld(r['playerDue'])
                t=int(estate['trainer'])-geld(r['coachDue'])
                assert addition==p+t+returned+find('operating')+find('maintenance')+find('interest')-find('staff20')
            else:
                returned=addition=p=t=''
            closing.append(dict(jaar=y,id=i,club=estate['club'],dag=dag,kas_opening=find('opening'),rechten=find('income'),
                eerder_betaald=find('fixed11'),loon_verschuldigd=find('playerCost11'),loon_betaald=find('playerPaid11'),
                premies=-find('bonus'),verkoop=find('sales'),exploitatie=find('operating'),onderhoud=find('maintenance'),rente=find('interest'),
                staf=-find('staff20'),bij_intrekking_terug=returned,extra_spelers=p,extra_trainer=t,verschil=addition))
    for mode in ['basis','vergelijk','gekoppeld22']:
        for d in rows(metingen/f'huur-{mode}.jsonl'):
            codes.append(dict(proef='huur',versie=mode,jaar=3,dag=d['day'],bron=d['source'],spel=d['build'],gelijke_wereld=''))
            best=next((x for x in d['selected'] if x['id']==d['target']),{})
            for n,x in enumerate(d['offers']):
                r=x.get('risk',{})
                offertes.append(dict(versie=mode,dag=d['day'],nummer=n+1,id=d['target'],naam=x['name'],kas=x['cash'],
                   huur=x['fee'],loonfractie=x['share'],optie=x['option'],beding=x.get('trigger',''),vooruit=x['advance'],
                   borg=x['deposit'],te_betalen=x['due'],later=x['later'],raming_slot=x['closing'],raming_dag_een=x['opening'],
                   andere_facturen=x['firstPayment'],voorwaardelijk=x['conditional'],kans=x['chance'],
                   eerdere_koop=geld(r['other']) if 'other' in r else '',daarvan_later=geld(r['otherLater']) if 'otherLater' in r else '',
                   extra_tekort=geld(r['gap']) if 'gap' in r else '',risicoaftrek=r.get('penalty',''),waardering=x['score']))
            choices.append(dict(versie=mode,dag=d['day'],id=d['target'],huur=best.get('fee'),optie=best.get('option'),
              koop_bij=best.get('trigger',''),kas_erna=d['cash'],aantal_waarderingen=len(d['offers'])))
    old=rows(metingen/'toelating.jsonl')
    latest=rows(metingen/'nu-inschrijving.jsonl')
    for before,after in zip(old,latest,strict=True):
        assert {k:v for k,v in before.items() if k not in ('pool','build')}=={k:v for k,v in after.items() if k not in ('pool','build')}
        if before.get('pool'):
            a,b=before['pool'],after['pool']
            assert {k:v for k,v in a.items() if k!='check'}=={k:v for k,v in b.items() if k!='check'}
            checked,=a['check'];now,=b['check']
            assert checked['id']==now['id'] and not checked['approval'] and now['approval']
        if after['id']=='c26':codes.append(dict(proef='inschrijving',versie='na_huur',jaar=after['year'],dag=after['day'],
            bron=after['source'],spel=after['build'],gelijke_wereld=''))
    for d in old:
        if d['id']=='c26':codes.append(dict(proef='inschrijving',versie='opnieuw',jaar=d['year'],dag=d['day'],bron=d['source'],spel=d['build'],gelijke_wereld=''))
        pool=d.get('pool',{})
        entry.append(dict(jaar=d['year'],dag=d['day'],id=d['id'],club=d['club'],kas=d['cash'],loon_open=d['salary'],
            beslist=int(d['registered']),wacht_op_inschrijving=int(d['pending']),tekort=d['gap'],namen=', '.join(k[1] for k in d['roster']),
            verbod=int(d['ban']),bank=d['bank'],huur=d['rent'],vrij=d['transfer'],jeugd=len(d['youth']),
            jeugd_beschikbaar=sum(not x for x in d['youth']),jeugdreden=', '.join(sorted(set(x for x in d['youth'] if x))),
            raming_verschil=d['difference'],binnenland=pool.get('all'),zonder_kosten=pool.get('zero'),bekend=pool.get('known'),
            toegelaten=pool.get('allowed'),eindlijst=pool.get('shortlist'),
            huurcontrole=json.dumps(pool['check'],ensure_ascii=False) if pool else ''))
    assert len({q['bron'] for q in codes})==1
    for name,table in [('proefcode',codes),('slotstappen',phases),('bedragen',closing),('inschrijving',entry),
                       ('koopafspraken',choices),('koopafwegingen',offertes)]:schrijf(out,name,table)


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('metingen',type=Path)
    args.add_argument('uitvoer',type=Path)
    options=args.parse_args()
    onderzoek(options.bron,options.metingen,options.uitvoer)
