"""Controleer de keten op volgorde van de afzonderlijke gebeurtenissen in beide spelgeneraties."""
from pathlib import Path
import gzip,csv,json
src=Path('bewijs')
def read(name):return json.loads((src/(name+'.json')).read_text())
def details(name):return json.load(gzip.open(src/(name+'-detail.json.gz')))
def strict(name):
    raw=read(name)
    people={r['id']:r for r in raw['players']if 'signed' in r}
    data=details('v241'if name.startswith('v241')else name)
    if name.startswith('v241'):data=[q for q in data if q['seizoen']==int(name[-1])]
    assert {q['id']for q in data}==set(people)
    chain=['uitgenodigdLater','naUitnodigingOnderzocht','naUitnodigingBod','naUitnodigingGeldig']
    print(name,len(people),end=' ')
    for d in data:
        rawp=people[d['id']]
        links={k:set(v)for k,v in d['links'].items()}
        assert links['naUitnodigingGeldig']<=links['naUitnodigingBod']<=links['naUitnodigingOnderzocht']<=links['uitgenodigdLater']<=links['volger']
        for who in links['uitgenodigdLater']:
            E=[e for e in rawp['events']if e.get('c')==who]
            contact=next(e for e in E if e['k']=='c'and e['d']>d['eerste'])
            prior=[e for e in E if e['i']<contact['i'] and e['k']=='f']
            assert prior and prior[-1]['expiry']>=contact['d']
            valuation=[e for e in E if e['k']in 'ax'and e['i']>contact['i']]
            bid=[e for e in E if e['k']=='b'and e['i']>contact['i']]
            assert bool(valuation)==(who in links['naUitnodigingOnderzocht'])
            assert bool(bid)==(who in links['naUitnodigingBod'])
            if bid:
                assert any(v['ok'] and v['i']<bid[0]['i']for v in valuation),(name,d['naam'],who)
            if who in links['naUitnodigingGeldig']:
                final=next(e for e in reversed(rawp['events'])if e['k']=='r')
                assert final['d']==d['tekendag']and final['c']==d['club']and final['i']>bid[-1]['i']and [who,True]in final['trials']
    print([[sum(bool(d['links'][k])for d in data),sum(len(d['links'][k])for d in data)]for k in chain])
for name in ['v241s1','v241s2','6ec28b8','a654648','2b79a90','3715973','e653bd9','v257']:strict(name)
fresh=details('v257');original=read('v257-controle');totals=original['total']
assert original['afwijkingen']==0 and sum(original['velden'].values())==1014
assert totals['getekend']==len(fresh)==78
quick=[d for d in fresh if d['snelleKeuze']]
assert len(quick)==6 and [d['naam']for d in quick if d['links']['eerderDanKeuze']]==['Florian Fuchs']
labels=['volger','eerderDanBod','eerderDanKeuze','uitgenodigdLater','naUitnodigingOnderzocht','naUitnodigingBod','naUitnodigingGeldig','anderBod','inLaatsteRonde','geldig']
for key in labels:assert totals[key]==sum(bool(r['links'][key])for r in fresh)
with (src/'personen257.csv').open('w',encoding='utf-8-sig',newline='')as f:
    writer=csv.writer(f,delimiter=';',lineterminator='\n')
    writer.writerow(['Speler-ID','Speler','Club-ID','Nieuwe club','Eerste bieddag','Tekendag','Volgers','Vóór eerste bieddag','Vóór tekendag','Uitgenodigd na eerste bieddag','Daarna voorwaarden bekeken','Daarna ingediend','Daarna geldig','Alle andere bieders','Andere bieders in laatste ronde','Geldige andere bieders','Snel'])
    for p in fresh:
        writer.writerow([p['id'],p['naam'],p['club'],p['ploeg'],p['eerste'],p['tekendag'],*[len(p['links'][k])for k in labels],int(p['snelleKeuze'])])
