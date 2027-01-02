"""Controleer elke nieuwe advertentie en leg de reacties op Boavista vast.

python3 tools/controlekoop49.py VOOR NA EXTRA_37 EXTRA_121 STANDEN VRAAG TOETS UIT
VOOR en NA bevatten elk de vier verkoop-*.json-bestanden van reeks 68.
EXTRA_37 en EXTRA_121 zijn de padvoorvoegsels zonder -oud en -nieuw.
"""
from pathlib import Path
import sys
import shutil
from slotkeuze49 import read,candidates,totals,write


def crosswalk(before,after,extra37,extra121,days,trace,bids,out):
    base=read(days/'start.json')
    checks=read(bids)
    route=read(trace)
    assert base['build']==checks['build']==route['build']
    assert base['archive']==route['source'] and base['round']==route['round']
    assert all(base[k]==route[k] for k in ('seed','y'))
    rows=[]
    for number,left,right in [(68,before,after),
        *((n,Path(str(f)+'-oud'),Path(str(f)+'-nieuw')) for n,f in [(37,extra37),(121,extra121)])]:
        data=list(candidates(left,right))
        write(out/('ochtenden'+('' if number==68 else str(number))+'.csv'),list(totals(data)))
        for p in sorted(left.glob('verkoop-*.json')):
            a,b=read(p),read(right/p.name)
            assert b['build']==base['build']
            rows.append(dict(reeks=number,zaad=a['seed'],jaar=a['year'],clubs=len(b['clubs']),
                             bron=a['archive'],sleutel=a['original'],oud=a['build'],nieuw=b['build']))
    write(out/'ochtendbron.csv',rows)
    tests=[]
    for row in rows:
        if row['reeks']!=68:continue
        y=row['jaar']
        subset=[x for x in checks['rows'] if x['y']==y]
        assert all(x['seed']==row['zaad'] and x['archive']==row['bron'] for x in subset)
        expected=read(after/f'verkoop-{y}.json')['clubs']
        actual={(x['club'],x['id']) for x in subset}
        assert len(actual)==len(subset)
        assert actual=={(k,p)for k,v in expected.items() for p in v['new']}
        tests.append(dict(jaar=y,advertenties=len(subset),direct_tekort=sum(x['due']>0 for x in subset),
                     individueel_geblokkeerd=sum(not x['own'] for x in subset),
                     gezamenlijk_geblokkeerd=sum(not x['listed'] for x in subset)))
    assert len(checks['rows'])==sum(x['advertenties']for x in tests)
    write(out/'aanbod.csv',tests)
    bid=next(x for x in checks['rows']if x['id']==route['id'] and x['y']==route['y'])
    t=base['clubs'][bid['club']]
    p=t['players'][route['id']]
    assert not p['listed'] and bid['player']==p['name']
    player=dict(club=t['name'],naam=p['name'],wekelijks=p['weekly'],jaarloon=p['weekly']*52,
                loon_groep=t['nextSalary'],contract=p['years'],waarde=p['value'],vooraf=p['ask'],
                inschrijfbaar=t['registered'],beschikbaar_bij_verkoop=bid['available'],
                raming_volgend_slot=t['expected'])
    write(out/'aanleiding.csv',[player])
    question=[]
    for club,v in route['item'].items():
        for visit in v['visits']:
            question.append(dict(club=v['club'],vraag=visit['ask'],limiet=visit['limit'],
                                 eerste=visit['first'],varianten=len(visit['terms']),
                                 laagste=min((x['min']for x in visit['terms']),default=None),
                                 spelersgesprek=len(visit['talks'])))
    assert len(question)>0
    write(out/'bezoeken.csv',question)
    shutil.copyfile(trace,out/'route.json')


if __name__=='__main__':crosswalk(*map(Path,sys.argv[1:]))
