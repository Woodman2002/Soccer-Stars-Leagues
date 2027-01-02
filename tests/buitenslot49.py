"""Toets de overgang S10–11 los van de negen afgesloten seizoenen."""
from collections import Counter
import csv
import gzip
import json
from pathlib import Path
import sys

first=Path(__file__).resolve().parents[1]/'docs/meting-3.0/buiten121'
last=Path(sys.argv[1]) if len(sys.argv)>1 else first/'slot10'
leagues={'NED','ENG','GER','ESP','ITA','FRA','BEL','POR'}


def read(name,folder=last):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return [{k:int(v) if v.lstrip('-').isdigit() else v for k,v in r.items()} for r in csv.DictReader(f,delimiter=';')]


def total(rows,keys):
    return [sum(r[k] for r in rows) for k in keys.split()]


def key(rows,field):
    result={r[field]:r for r in rows}
    assert len(result)==len(rows)
    return result


before=read('bronnen',first)[-1]
[now]=read('bronnen')
assert (now['S'],now['startgetal'],now['worker'],now['opening'])==(10,before['startgetal'],before['worker'],before['volgend'])
jobs,flow,country,search,free=map(read,['werkgevers','mutaties','landen','zoeken','vrij'])
for rows in jobs,flow,country,search:
    assert all(r['S']==10 for r in rows)
prev=key([t for t in read('werkgevers',first) if t['S']==9],'werkgever')
teams=key(jobs,'werkgever')
looking=key(search,'werkgever')
assert set(prev)==set(teams)==set(looking) and len(teams)==87
assert {'ext'+t for t in key(country,'land')}==set(teams)
for org,t in teams.items():
    p=prev[org]
    assert (t['opening'],t['kas_op_d0'],t['kas_open'])==(p['volgend'],p['kas_volgend'],p['kas_slot'])
    assert looking[org]['actief']==t['opening']
    assert t['kas_open']+t['inkomsten']+t['handel']-t['premies']-t['lonen']-t['scouting']-t['opleiding_euro']==t['kas_slot']
    assert t['kas_slot']-t['premie_bij_verlenging']==t['kas_volgend']
    new=Counter(r['route']for r in flow if r['naar']==org)
    gone=Counter(r['route']for r in flow if r['van']==org and r['route']!='jeugd')
    assert new=={k:v for k,v in dict(huur=t['ingehuurd'],vrij=t['vrije_markt'],jeugd=t['opleiding'],koop=t['gekocht']+t['gekocht_intern'],zomer=t['voor_in']+t['voor_in_intern']).items() if v}
    assert gone=={k:v for k,v in dict(huur=t['verhuurd'],afloop=t['vrij'],pensioen=t['pensioen'],koop=t['verkocht']+t['verkocht_intern'],zomer=t['voor_uit']+t['voor_uit_intern']).items() if v}
    assert t['slot']==t['opening']+new['vrij']+new['jeugd']+new['koop']-gone['koop']
    assert t['volgend']==t['slot']+new['zomer']-gone['zomer']-gone['afloop']-gone['pensioen']
    assert t['aflopend']==gone['zomer']+gone['afloop']+gone['pensioen']-t['pensioen_lopend']+t['verlengd_slot']
    assert t['vrij']==t['geen_geld']+t['geen_behoefte']+t['geen_akkoord']+t['perspectief']
    assert t['eerste']==sum(r['eerste']for r in flow if r['naar']==org)
    assert t['herintreding']==sum(r['herintreder']for r in flow if r['naar']==org)

pending=key([r for r in read('vrij',first) if r['uitkomst']=='nog vrij'],'id')
review=key([r for r in free if r['S']<10],'id')
assert pending.keys()==review.keys() and len(pending)==55
for pid,row in review.items():
    start=pending[pid]
    assert all(start[k]==row[k] for k in ('S','werkgever','reden'))
    assert row['jaar']==10 or row==start
    if row['uitkomst']=='extern':
        [match]=[r for r in flow if r['route']=='vrij' and r['id']==pid]
        assert match['herintreder'] and match['laatste']==row['werkgever'] and match['naar']==row['naar'] and match['dag']==row['dag']
assert key([r for r in free if r['S']==10],'id').keys()=={r['id'] for r in flow if r['route']=='afloop'}
assert Counter(q['status'] for q in search)=={'geen zoekactie':48,'gezocht':28,'bod loopt':10,'geen ruimte':1}
assert total(search,'pogingen via_werkgever via_vrij geen_bezwaar')==[44,39,5,9]
for r in search:
    if r['ook_in_jaar']:
        for entry in r['ook_in_jaar'].split(','):
            pid,route,day=entry.split('/')
            assert pid in r['kandidaten'].split(',')
            assert any(q['id']==pid and q['route']==route and q['dag']==int(day) and q['naar']==r['werkgever'] for q in flow)
outside=[r for r in country if r['land'] not in leagues]
assert len(outside)==79
for r in country:
    assert r['beschikbaar']==r['clubs']+r['extern']+r['vrij']+r['jeugd']
    if r['duels']:
        assert r['minste_gespeeld']<=r['minste_opgeroepen']<=r['minste_fit']
    else:
        assert r['minste_gespeeld']=='' and r['inzetten']==0
assert len(flow)==398
assert total(jobs,'opening opleiding vrije_markt gekocht verkocht slot voor_in voor_uit pensioen vrij volgend')==[732,28,30,14,5,799,46,26,52,68,699]
assert total(jobs,'eerste eigen_opleiding aflopend verlengd_voor verlengd_slot pensioen_lopend herintreding geen_geld geen_behoefte geen_akkoord instroom opleiding_euro')==[36,13,311,93,114,10,13,29,22,17,98,2133000]
assert Counter(r['reden'] for r in flow if r['route']=='huur')==dict(terug=65,gestopt=1)
assert Counter(q['uitkomst'] for q in review.values())=={'club':39,'extern':10,'gestopt':2,'nog vrij':4}
assert total(outside,'duels inzetten extern_inzet vrij_inzet jeugd_inzet verstek')==[163,916,248,3,7,0]
assert total(country,'duels verstek')==[204,0]
assert sum(q['duels']==0 for q in outside)==41
assert {(q['land'],q['duels']) for q in outside if q['beschikbaar']<=5}=={('PAN',0),('UZB',0)}
others={'ext'+q['land'] for q in outside}
assert total([q for q in jobs if q['werkgever'] in others],'opening volgend')==[668,635]
assert sum(q['route']!='huur' and (q['van'] not in others or q['route']=='jeugd') and q['naar'] in others for q in flow)==111
assert sum(q['route'] not in ('huur','jeugd') and q['van'] in others and q['naar'] not in others for q in flow)==144

# Onafhankelijke koppeling tussen handtekening, transferregister en de
# externe jaarrekening. Pensioen raakt de oorspronkelijke werkgever.
evidence=json.loads((last/'zomer.json').read_text())
assert [evidence[k] for k in ('build','year','seed','early','dawn','end','checks')]==[now['worker'],10,23901,226,242,245,2243]
rows=[dict(zip(evidence['fields'],r,strict=True)) for r in evidence['rows']]
agreements=key(rows,'id')
assert len(agreements)==245
external=key([q for q in flow if q['route']=='zomer'],'id')
assert len(external)==133
replay=evidence['replay']
assert len(set(evidence['workers']))==2 and replay['build']==now['worker']
assert [replay[x] for x in ('agreements','signed','employers','checked','registered')]==[245,21374000,156,2,241]
retired=key(replay['lost'],'id')
assert len(retired)==4 and total(retired.values(),'bonus')==[19000]
assert total(rows,'pending onLastDay atEnd bonus')==[226,242,245,21374000]
for i,r in agreements.items():
    assert r['start']==173 and r['pending']==(r['day']<164) and r['onLastDay']==(r['day']<172)
    crossing=r['from'] in teams or r['to'] in teams
    assert (i in external)==(crossing and i not in retired)
    if i in retired:
        assert r['status']=='gestopt' and r['registration'] is None and r['expired']==[10,172]
        assert r['reason']==retired[i]['reason']=='Speler met pensioen' and retired[i]['bonus']==r['bonus']
        assert evidence['cases'][i]['events'][-1]==[10,172,'Voorcontract vervallen',r['to'],0,r['reason']]
    else:
        assert r['registration']==[11,0] and not r['expired'] and r['reason']=='aangesloten' and r['status']==r['to']
        if crossing:
            assert (external[i]['van'],external[i]['naar'],external[i]['jaar'],external[i]['dag'])==(r['from'],r['to'],11,0)
a=evidence['cases']['p18iqkqb-1']
assert a['name']=='Antoine Abubakar' and a['current']=='c172'
assert [r[2] for r in a['events']]==['Voorcontract','Voorcontract blijft geldig','Faillissement','Contract','Voorcontract uitgevoerd','Transfervrij']
assert a['events'][1]==[10,172,'Voorcontract blijft geldig','c172',0,'Faillissement oude werkgever']
assert [agreements[a['id']][k]for k in ('day','from','to','weekly','bonus','years')]==[87,'c131','c172',8070,45000,3]
p=evidence['cases']['p1t52ekv-1']
assert p['id'] not in agreements and p['name']=='Ilias Michiels' and p['current']=='extSOL'
assert [r[2] for r in p['events']]==['Contract','Transfervrij','Verlenging']
assert p['events'][0][:5]==[10,7,'Contract','extSOL',.541]
assert p['events'][-1][:5]==[10,172,'Verlenging','extSOL',.459]
assert replay['player']['events']==p['events'][:2]+[[10,172,'Verlenging','extSOL',.46,'Basisspeler · 2 jr']]
old=first.parent/'markt/aansluitingen'
summary=[]
for source in ['68','121']:
    with gzip.open(old/f'{source}.jsonl.gz','rb') as f:
        summary.extend(json.loads(row) for row in f)
prior=json.loads((old/'slot121.json').read_text())
for season in prior['summers']+[evidence]:
    summary.append({**season,'rows':[dict(zip(prior['fields'],r,strict=True)) for r in season['rows']]})
assert len(summary)==14 and total(summary,'early dawn end')==[2779,2960,2983]
all_rows=[q for sea in summary for q in sea['rows']]
assert Counter(q['reason'] for q in all_rows)=={'aangesloten':2956,'Speler met pensioen':27}
assert total(all_rows,'bonus')==[244075000] and total([r for r in all_rows if r['expired']],'bonus')==[994000]
print('87 afsluitingen, 398 mutaties en 245 voorcontracten gecontroleerd. De veertien zomers sluiten op 2.983 toezeggingen.')
