"""Controleer de gepubliceerde jaargangen zonder de grote spelopnamen."""
import csv
from decimal import Decimal
from collections import Counter, defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/jaargangen'
grades = (70,80,85,90,93,95)


def get(axis, field):
    return sum(r[field] for r in axis)


def review(study, expected, build):
    def read(name):
        def parse(v):
            return int(v) if v.lstrip('-').isdigit() else v
        with (root / str(study) / (name+'.csv')).open(encoding='utf-8') as f:
            return [{k:parse(v) for k,v in row.items()} for row in csv.DictReader(f, delimiter=';')]

    source = read('bronnen')
    assert [s['opening'] for s in source] == list(range(1,expected+1))
    groups,ages = read('groepen'),read('leeftijden')
    world = {r['opening']:r for r in groups if r['indeling']=='wereld'}
    assert len(world)==expected
    fields = list(world[1])[3:]
    assert (world[1]['n'],world[1]['v90'],world[1]['v93'],world[1]['v95'])==(3485,49,23,13)
    for r in groups+ages:
        assert r['n']==sum(r[k] for k in ('tot19','van20','van25','van30','vanaf35'))
        assert r['n']==sum(r[k] for k in ('begin','herstart','opleiding','buitenopleiding'))
        assert r['n']>=r['v70']>=r['v80']>=r['v85']>=r['v90']>=r['v93']>=r['v95']>=0
    for s in source:
        y=s['opening']
        assert s['seed']==23901 and s['datum']==705 and s['worker']==build
        assert len(s['stand'])==len(s['register'])==64
        assert len(s['jaarstaat'])==(0 if y==1 else 64)
        assert s['archief']==s['vertrokken']+(source[y-2]['archief'] if y>1 else 0)
        rows=[r for r in groups if r['opening']==y]
        section=lambda key:[r for r in rows if r['indeling']==key]
        location={r['groep']:r for r in section('plaats')}
        status=[location[k] for k in ['club','buitenclub','vrij']]
        band=[r for r in ages if r['opening']==y]
        assert all(r['leeftijd_jaar']*r['n']==r['leeftijd'] for r in band)
        assert len({r['groep'] for r in section('competitie')})==8
        assert len({r['groep'] for r in section('paspoort')})==87
        assert get(section('plaats'),'n')==s['personen']
        for field in fields:
            assert world[y][field]==get(status,field)==get(band,field)==get(section('bron'),field)==get(section('paspoort'),field)
            assert location['club'][field]==get(section('competitie'),field)
        losses=[r for r in read('uitstroom') if r['opening']==y]
        assert sum(get(losses,f) for f in ('pensioen','werk','opleiding'))==s['vertrokken']
        cohort=[r for r in read('lichtingen') if r['opening']==y]
        assert all(r['personen']==sum(list(r.values())[4:]) for r in cohort)
        assert get(cohort,'opleiding')+get(cohort,'buitenopleiding')==s['personen']-world[y]['n']
        for r in read('ontwikkeling'):
            if r['opening']!=y:
                continue
            current=next(q for q in section('bron') if q['groep']==r['bron'])
            assert current['niveau']==r['na'] and current['n']==r['behouden']
            if 'opleiding' in r['bron']:
                subset=[q for q in read('opleidingsniveau') if q['opening']==y and q['oorsprong']==r['bron']]
                assert all(get(subset,f)==r[f] for f in list(r)[2:])
                assert all(get(subset,'v'+str(g))==current['v'+str(g)] for g in grades)
    proof,performance,band=read('duels'),read('clubminuten'),read('overlap')
    assert len(proof)==expected-1
    for p in proof:
        season=p['seizoen']
        assert p['jaarstaat']==source[season]['jaarstaat']
        assert len(p['opstellingen'])==64
        sample=[r for r in performance if r['seizoen']==season]
        assert sum(Decimal(r['minuten']) for r in sample)==Decimal(p['minuten'])
        assert get(sample,'basisduels')==p['duels']*10
        assert get(sample,'open')==world[season]['n']
        assert get(sample,'club')==next(r['n'] for r in groups if r['opening']==season and r['groep']=='club')
        assert all(r['spelers']==r['van_begin']+r['later'] and r['van_begin']<=r['open']
                   and r['basis']<=r['spelers'] for r in sample)
    for r in band:
        assert r['open']==r['club']+r['buitenclub']+r['vrij']
        assert r['leeftijd']==r['opening']+r['leeftijd_s1']-1
    for a in ages:
        ref=a['leeftijd_jaar']-a['opening']+1
        if not 15<=ref<=19:
            continue
        pop=[r for r in band if r['opening']==a['opening'] and r['leeftijd_s1']==ref]
        assert get(pop,'open')==a['n'] and get(pop,'niveau')==a['niveau']
        if a['opening']<expected:
            sample=[r for r in performance if r['seizoen']==a['opening'] and r['leeftijd_s1']==ref]
            for f in ('open','club'):
                assert get(pop,f)==get(sample,f)
    if study==121:
        assert sum(q['duels'] for q in proof[:8])==17234
        assert {r['lichting']:r['open'] for r in band if r['opening']==9 and r['leeftijd_s1']==17}=={
            'begin':77,1:114,2:60,3:60,'herstart':5}
        sample=[r for r in performance if r['seizoen']==8 and r['leeftijd_s1']==17]
        assert (get(sample,'open'),get(sample,'spelers'),get(sample,'basis'))==(319,172,163)
        assert sum(Decimal(r['minuten']) for r in sample)==Decimal('173675.421875')
        assert sum(q['duels'] for q in proof[:9])==19372 and sum(q['verstek'] for q in proof[:9])==3
        sample=[r for r in performance if r['seizoen']==9 and r['leeftijd_s1']==17]
        assert (get(sample,'open'),get(sample,'spelers'),get(sample,'basis'))==(316,170,156)
        assert sum(Decimal(r['minuten']) for r in sample)==Decimal('178620.490625')
        assert {r['lichting']:r['open'] for r in band if r['opening']==10 and r['leeftijd_s1']==17}=={
            'begin':77,1:114,2:60,3:60,'herstart':7}
        latest=[r for r in band if r['opening']==10 and r['leeftijd_s1']==17]
        assert [get(latest,k) for k in ('open','club','buitenclub','vrij')]==[318,241,61,16]
        all_exits=read('uitstroom')
        assert [get(all_exits,k) for k in ('pensioen','werk','opleiding')]==[1560,115,3853]
        cohort=[q for q in read('lichtingen') if q['opening']==10 and q['lichting']==1]
        assert [get(cohort,k) for k in ('personen','club','buitenclub','vrij','pensioen','werk','gestopt')]==[656,242,43,15,2,2,352]
        for axis,expected_up in [('competitie',8),('paspoort',75)]:
            old={r['groep']:r for r in groups if r['opening']==1 and r['indeling']==axis}
            now={r['groep']:r for r in groups if r['opening']==10 and r['indeling']==axis}
            assert old.keys()==now.keys()
            assert sum(now[k]['leeftijd']*old[k]['n']>old[k]['leeftijd']*now[k]['n'] for k in old)==expected_up
    for r in read('verloop'):
        past, now=world[r['van']],world[r['tot']]
        assert r['behouden']+r['uit']==past['n'] and r['behouden']+r['in']==now['n']
        assert r['voor']+r['waarde_uit']==past['niveau'] and r['na']+r['waarde_in']==now['niveau']
    for r in read('grenzen'):
        col='v'+str(r['grens'])
        assert r['eerst']==world[r['van']][col]==r['behouden']+r['gestopt']+r['gedaald']
        assert r['nu']==world[r['tot']][col]==r['behouden']+r['gestegen']+r['nieuw']
    return world,read('gevoeligheid'),ages


short,empty,_=review(68,5,'d4ede470668f3ab5aa01de540b22fe5dcb7bcd2855ff663a388a206de0d6de79')
long,scenarios,ages=review(121,10,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510')
assert short[1]==long[1] and not empty
assert (short[5]['vanaf35'],long[5]['vanaf35'])==(325,332)
assert (long[9]['n'],long[9]['vanaf35'],long[9]['begin'],long[9]['herstart'])==(3694,402,2074,83)
assert max(r['leeftijd_jaar'] for r in ages if r['opening']==9 and r['opleiding']+r['buitenopleiding'])==27
assert (long[10]['n'],long[10]['vanaf35'],long[10]['begin'],long[10]['herstart'])==(3655,423,1853,111)
assert max(r['leeftijd_jaar'] for r in ages if r['opening']==10 and r['opleiding']+r['buitenopleiding'])==28
age={(r['opening'],r['leeftijd_jaar']):r['n'] for r in ages}
totals=defaultdict(float)
actual=Counter()
for r in scenarios:
    start,end,prev,then=(r[k] for k in ('vanaf','doel','van','tot'))
    assert then<=start and end-start==then-prev
    assert r['leeftijd']+end-start>=35
    assert age[start,r['leeftijd']]==r['nu']
    assert age.get((prev,r['leeftijd']),0)==r['referentie']>=r['behouden']
    if not r['referentie']:
        assert r['berekend']==''
        continue
    trial=r['nu']*r['behouden']/r['referentie']
    assert abs(float(r['berekend'])-trial)<.000001
    totals[start,end,prev]+=trial
    if r['werkelijk']!='':
        actual[start,end,prev]+=r['werkelijk']
assert round(totals[5,9,1],2)==487.12 and actual[5,9,1]==401
assert [round(totals[9,15,i],2) for i in (1,2,3)]==[381.03,360.18,351.38]
assert [round(totals[10,15,i],2) for i in range(1,6)]==[430.84,383.16,359.11,352.01,366.63]
print('Personen, groepen, leeftijden, kwaliteit, uitstroom en terugtoets sluiten aan.')
