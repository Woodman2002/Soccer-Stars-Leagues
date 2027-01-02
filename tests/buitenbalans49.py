"""Herbereken de gepubliceerde externe stromen, bedragen, oproepen en vrijval."""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import json
import re
import sys

home=Path(__file__).resolve().parents[1]/'docs/meting-3.0'
proof=Path(sys.argv[1]) if len(sys.argv)>1 else home/'buiten121'
leagues={'NED','ENG','GER','ESP','ITA','FRA','BEL','POR'}


def read(name, folder=proof):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return [{key:int(x) if x.lstrip('-').isdigit() else x for key,x in row.items()}
            for row in csv.DictReader(f,delimiter=';')]


def index(table,*keys):
    out={tuple(row[k] for k in keys):row for row in table}
    assert len(out)==len(table)
    return out


def total(rows,keys):
    return [sum(r[k] for r in rows) for k in keys.split()]


def period(rows,start,end):
    return [r for r in rows if start<=r['S']<=end]


base=json.loads((proof/'basis.json').read_text())
ref=json.loads((home/'markt/aansluitingen/slot243.json').read_text())
assert (base['snapshot'],base['seed'],base['sources'][1])==(ref['summer'],23901,ref['build'])
assert base['AE']==base['eerste']=={'teams':87,'pro':1002,'leerlingen':104,'aflopend':225}
assert sum(base['gebleven'].values())==837
assert sum(base['naar'].values())==165 and sum(base['uit'].values())==82
assert base['derde']['pro']==919
sources=read('bronnen')
years=len(sources)
assert years==9
for y,record in enumerate(sources,1):
    assert (record['S'],record['worker'],record['startgetal'])==(y,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',23901)
    assert all(re.fullmatch('[a-f0-9]{64}',record[k]) for k in ['opening','spelers','waarnemingen','volgend'])
    if y>1:
        assert record['opening']==sources[y-2]['volgend']

jobs,moves,free=map(read,['werkgevers','mutaties','vrij'])
by=index(jobs,'S','werkgever')
assert len(by)==87*years
previous=read('werkgevers',home/'acht121')
budgets=read('kas-extern',home/'acht121')
assert len(previous)==len(budgets)==696
assert set(index(previous,'S','werkgever'))==set(index(budgets,'S','werkgever'))=={k for k in by if k[0]<=8}
for r in previous:
    t=by[r['S'],r['werkgever']]
    for old,new in zip('opening slot_eigen ingehuurd verhuurd terug_naar_werkgever naar_vrij gestopt volgende_opening'.split(),
                       'opening slot ingehuurd verhuurd terug vrij pensioen volgend'.split(),strict=True):
        assert r[old]==t[new],(r['S'],t['werkgever'],old)
for r in budgets:
    t=by[r['S'],r['werkgever']]
    for old,new in zip('kas_begin ontvangen handel vergoedingen lonen opleidingen scouting kas_slot verlengd geen_geld geen_behoefte perspectief geen_akkoord'.split(),
                       'kas_open inkomsten handel premies lonen opleiding_euro scouting kas_slot verlengd_slot geen_geld geen_behoefte perspectief geen_akkoord'.split(),strict=True):
        assert r[old]==t[new],(r['S'],t['werkgever'],old)

# Tel de spelersstromen helemaal opnieuw, nu vanuit de losse transacties.
incoming,outgoing=defaultdict(Counter),defaultdict(Counter)
released=index(free,'S','id')
observations=set()
for r in moves:
    y,pid,what,a,b=(r[k] for k in ['S','id','route','van','naar'])
    assert r['jaar']==y+int(what=='zomer') and 0<=r['dag']<=172
    assert (y,a) in by or (y,b) in by
    inn,out=incoming[y,b],outgoing[y,a]
    if what=='huur':
        inn['ingehuurd']+=1
        out['verhuurd']+=1
        out['terug']+=r['reden']=='terug'
    elif what in ('koop','zomer'):
        out[('verkocht' if what=='koop' else 'voor_uit')+('_intern' if (y,b) in by else '')]+=1
        inn[('gekocht' if what=='koop' else 'voor_in')+('_intern' if (y,a) in by else '')]+=1
        if what=='zomer':
            assert not r['dag']
    elif what in ('jeugd','vrij'):
        inn['opleiding' if what=='jeugd' else 'vrije_markt']+=1
        inn['eerste']+=r['eerste']
        inn['herintreding']+=r['herintreder']
        assert r['eerste']+r['herintreder']<=1
        if what=='vrij' and str(r['laatste']).startswith('ext'):
            row=released[r['vrij_sinds'],pid]
            assert (row['werkgever'],row['jaar'],row['dag'],row['naar'])==(r['laatste'],y,r['dag'],b)
            assert row['uitkomst']=='extern' and r['herintreder']
    elif what=='afloop':
        out['vrij']+=1
        out[dict(funds='geen_geld',notNeeded='geen_behoefte',perspective='perspectief',noDeal='geen_akkoord')[r['reden']]]+=1
        assert (y,pid) not in observations
        observations.add((y,pid))
        assert released[y,pid]['werkgever']==a and released[y,pid]['reden']==r['reden']
    else:
        assert what=='pensioen'
        out['pensioen']+=1
assert set(released)==observations
for key,t in by.items():
    y,org=key
    assert org=='ext'+t['land'] and t['extern_land']==int(t['land'] not in leagues)
    if y>1:
        q=by[y-1,org]
        assert (t['opening'],t['kas_open'],t['kas_op_d0'])==(q['volgend'],q['kas_slot'],q['kas_volgend'])
        assert q['premie_bij_verlenging']<=t['premies']
    for k in 'ingehuurd verhuurd terug gekocht gekocht_intern voor_in voor_in_intern verkocht verkocht_intern voor_uit voor_uit_intern opleiding vrije_markt eerste herintreding vrij geen_geld geen_behoefte perspectief geen_akkoord pensioen'.split():
        assert t[k]==incoming[key][k]+outgoing[key][k],(key,k)
    assert t['opening']+t['opleiding']+t['vrije_markt']+t['gekocht']+t['gekocht_intern']-t['verkocht']-t['verkocht_intern']==t['slot']
    assert t['slot']-t['pensioen']-t['vrij']-t['voor_uit']-t['voor_uit_intern']+t['voor_in']+t['voor_in_intern']==t['volgend']
    assert t['verlengd_voor']==t['d0_85']+t['d86_171']+t['d172_voor']
    assert t['aflopend']==t['pensioen']-t['pensioen_lopend']+t['vrij']+t['verlengd_slot']+t['voor_uit']+t['voor_uit_intern']
    assert t['kas_open']+t['inkomsten']+t['handel']-t['premies']-t['lonen']-t['opleiding_euro']-t['scouting']==t['kas_slot']
    assert t['kas_slot']-t['premie_bij_verlenging']==t['kas_volgend']

assert [sum(q['volgend'] for q in jobs if q['S']==y) for y in range(1,years+1)]==[970,889,809,691,682,677,672,699,732]
for y,z,expected,next_job in [
 (1,4,[67,38,19,129,23,129,121,291,71,25,992,510,338,414,8532000],(211,48,10)),
 (5,8,[147,266,49,198,16,111,192,333,202,120,1276,286,458,411,8532000],(196,95,11)),
]:
    assert total(period(jobs,y,z),'opleiding vrije_markt gekocht voor_in verkocht voor_uit pensioen vrij eerste herintreding aflopend verlengd_voor verlengd_slot instroom opleiding_euro')==expected
    outcomes=Counter(r['uitkomst'] for r in period(free,y,z) if r['jaar']==r['S']+1)
    assert (outcomes['club'],outcomes['extern'],outcomes['gestopt'])==next_job
assert Counter(r['uitkomst'] for r in free)==dict(club=439,extern=149,gestopt=34,**{'nog vrij':55})
assert Counter(r['reden']for r in moves if r['route']=='huur')==dict(terug=623,gestopt=3)
search=read('zoeken')
assert len(index(search,'S','werkgever'))==3*87
for y,values in [(4,[123,24,2,10,2]),(5,[136,25,5,14,4]),(9,[190,54,8,31,7])]:
    assert total(period(search,y,y),'contacten pogingen geen_bezwaar tegenprijs via_vrij')==values
for t in search:
    assert t['via_vrij']+t['via_werkgever']==t['pogingen']
    assert t['actief']==by[t['S'],t['werkgever']]['opening']
    if t['ook_in_jaar']:
        for text in t['ook_in_jaar'].split(','):
            p,k,d=text.split('/')
            assert p in t['kandidaten'].split(',')
            assert any(r['S']==t['S'] and (r['id'],r['route'],r['dag'],r['naar'])==(p,k,int(d),t['werkgever'])for r in moves)

countries=read('landen')
assert { (r['S'],'ext'+r['land']) for r in countries }==by.keys() and len(countries)==len(by)
for r in countries:
    assert r['extern_land']==int(r['land'] not in leagues)
    assert r['beschikbaar']==r['clubs']+r['extern']+r['vrij']+r['jeugd']
    if r['duels']:
        assert 5<=r['minste_gespeeld']<=r['minste_opgeroepen']<=r['minste_fit']
    else:
        assert r['minste_gespeeld']=='' and r['inzetten']==0
outsiders=[r for r in countries if r['extern_land']]
assert total(outsiders,'duels inzetten extern_inzet vrij_inzet jeugd_inzet verstek')==[2366,13635,5768,65,182,0]
assert total(countries,'duels inzetten verstek')==[2688,15600,0]
small=read('smal')
assert len(index(small,'S','duel','land','id'))==20
assert {r['dag'] for r in small}=={40,69,72,97}
assert all((r['S'],r['land'],r['fit'],r['opgeroepen'],r['minuten'])==(9,'PAN',5,1,90) for r in small)

# Bekijk de 79 overige landen ook als afzonderlijke arbeidsmarkt. Een overstap
# naar een van de acht externe werkgevers binnen de acht landen is dan vertrek.
outside={'ext'+r['land'] for r in outsiders}
assert len(outside)==79
for lo,hi,beg,enter,leave,end,brief in [(1,4,910,252,552,610,12),(5,8,610,638,610,638,45),(9,9,638,158,128,668,10)]:
    group=period(moves,lo,hi)
    own=[q for q in jobs if q['werkgever'] in outside]
    assert sum(q['opening']for q in own if q['S']==lo)==beg
    assert sum(q['volgend']for q in own if q['S']==hi)==end
    found,lost=set(),set()
    incoming=outgoing=0
    for m in group:
        if m['route']=='huur':
            continue
        a='' if m['route']=='jeugd' else m['van']
        b=m['naar']
        incoming+=a not in outside and b in outside
        outgoing+=a in outside and b not in outside
        if not a.startswith('ext') and b.startswith('ext') and m['route']!='zomer':
            found.add((m['S'],m['id']))
        if a.startswith('ext') and not b.startswith('ext'):
            lost.add((m['S'],m['id']))
    assert (incoming,outgoing,len(found&lost))==(enter,leave,brief)
assert min(sum(q['duels']for q in outsiders if 'ext'+q['land']==country)for country in outside)==8
print(len(by),'werkgeverjaren,',len(moves),'mutaties,',len(free),'vrije periodes,',len(outsiders),'landjaren buiten de acht landen')
