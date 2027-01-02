"""Vergelijk de openingskas met exact dezelfde gegenereerde contracten."""
from collections import Counter
import csv,gzip,json,sys
from pathlib import Path

def read(f):
    with gzip.open(f)as source:return json.load(source)

def save(folder,name,rows):
    folder.mkdir(exist_ok=True,parents=True)
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.DictWriter(f,fieldnames=rows[0],delimiter=';',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

def compare(folder,out):
    summary=[];changes=[];sources=[];balances=[]
    for f in sorted(folder.glob('basis-*.json.gz')):
        a=read(f);b=read(folder/f.name.replace('basis','na'))
        assert a['seed']==b['seed']and len(a['rows'])==len(b['rows'])==272
        record=dict(seed=a['seed'],oud=a['digest'],nieuw=b['digest'],wereld_oud=a['hash'],wereld_nieuw=b['hash'])
        sources.append(record)
        r=Counter()
        for x,y in zip(a['rows'],b['rows']):
            assert all(x[k]==y[k]for k in 'id name country division people income overhead payroll'.split())
            assert x['after']==y['before']==y['after']
            p=x['people'];r['clubs']+=1;r['contracten']+=len(p)
            r['onbepaald']+=sum(len(z['candidates'])>1 for z in p)
            r['anders']+=sum(z['prior']!=z['age']for z in p)
            assert y['since']==[z['age']for z in p] and all(z is None for z in x['since'])
            d,e=x['start'],y['start']
            assert all(d[k]==e[k]for k in 'five fits wages licence due'.split())
            assert d['fits']>=5 and d['due']==3 and d['licence']==2000
            assert x['payroll']==sum(q['weekly']for q in p)*52
            assert d['wages']==sum(q['weekly']for q in p)
            assert all(q['age']in q['candidates'] and q['prior']in q['candidates']for q in p)
            assert d['coach']-e['coach']==d['total']-e['total']
            assert d['coachRate']==e['coachRate']
            r['ander_jaarcontract']+=int(d['signed']!=e['signed'])
            r['lager_jaarcontract']+=int(d['signed']>e['signed'])
            r['hoger_jaarcontract']+=int(d['signed']<e['signed'])
            r['ander_weekbedrag_zonder_contract']+=int(d['coach']!=e['coach']and d['signed']==e['signed'])
            r['ander_trainerloon']+=int(d['coach']!=e['coach'])
            r['andere_dekking']+=int(d['covered']!=e['covered'])
            one,two=x['before'],y['before']
            for row,dates,key in [(one,d,'voor'),(two,e,'na')]:
                assert dates['total']==dates['wages']+dates['coach']+dates['licence']
                assert row['opening']==row['reserve']+row['income']-row['overhead']-row['payroll']
                r['kas_'+key]+=row['opening']
                r['vergelijkbare_raming_'+key]+=int(dates['closing']<0)
                r['rood_'+key]+=int(row['opening']<0)
                r['raming_'+key]+=int(dates['prudent']<0)
                r['factuur_'+key]+=int(row['opening']-dates['licence']<0 or row['opening']+dates['covered']<dates['total'])
            delta=two['opening']-one['opening']
            r['gewijzigd']+=int(delta!=0)
            r['hersteld']+=int(one['opening']<0<=two['opening'])
            r['negatief']+=int(two['opening']<0<=one['opening'])
            r['hoger']+=int(delta>0)
            r['lager']+=int(delta<0)
            r['overige_raming']+=int(e['prudent']-d['prudent']!=delta)
            r['duur']+=one['payroll']-two['payroll']
            r['reserve']+=two['reserve']-one['reserve']
            if one['opening']<0<=two['opening'] or two['opening']<0<=one['opening']or a['seed']==23901:
                changes.append(dict(seed=a['seed'],id=x['id'],club=x['name'],klasse=x['division'],vorig=one['division'],
                    duurverschil=sum(z['prior']!=z['age']for z in p),loonlijst=x['payroll'],eerder=one['opening'],nieuw=two['opening'],
                    loonverschil=one['payroll']-two['payroll'],reserveverschil=two['reserve']-one['reserve'],
                    raming_voor=d['prudent'],raming_na=e['prudent'],licentie=d['licence'],spelers=d['wages'],trainer_voor=d['coach'],trainer_na=e['coach'],gedekt_voor=d['covered'],gedekt_na=e['covered']))
            if a['seed']==23901:
                balances.append(dict(id=x['id'],club=x['name'],klasse=x['division'],vorig=two['division'],eerdere_jaren=len(two['past']),
                    eerdere_verliesjaren=sum(z['result']<0 for z in two['past']),reserve=two['reserve'],oude_omzet=two['income'],
                    oude_lasten=two['overhead'],oude_lonen=two['payroll'],opening=two['opening'],nieuwe_lonen=x['payroll']))
        assert r['kas_na']-r['kas_voor']==r['duur']+r['reserve']
        assert r['rood_na']-r['rood_voor']==r['negatief']-r['hersteld']
        summary.append(dict(seed=a['seed'],**r))
    for k,data in [('paren',summary),('standen',sources),('omslagen',changes),('start23901',balances)]:save(out,k,data)
    print({k:sum(r[k]for r in summary)for k in summary[0]if k!='seed'})

if __name__=='__main__':compare(*(Path(s)for s in sys.argv[1:]))
