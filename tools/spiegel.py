"""Vergelijk drie spelsterktes per startwereld. Behoud telkens beide aftrappen en veldkanten."""
from pathlib import Path
from statistics import mean
from collections import Counter
import argparse,json
from niveauverslag import read,result,range95,line

def number(x):
    return f'{x:+.2f}'.replace('.',',')

def measure(src,old,out):
    info,groups,_=read(src)
    base,original,_=read(old)
    a,b,c='73–67','67–73','70–70'
    assert set(groups)=={a,b,c}
    assert info['amount']>=base['amount'] and info['first']==base['first']
    assert base['game']==info['game']
    fixed=info.get('mode')=='vast'
    if not fixed:
        for seed,data in original[a].items():
            same=[{k:v for k,v in m.items() if k!='opening'} for m in groups[a][seed]]
            assert data==same, (a,seed)
    changed=0
    controls={}
    for record in src.read_text().splitlines()[1:]:
        row=json.loads(record)
        check=row['control']
        assert len(check)==64 and controls.setdefault(row['seed'],check)==check
    assert len(controls)==info['amount']
    for seed in groups[a]:
        for x,y,z in zip(groups[a][seed],groups[b][seed],groups[c][seed]):
            assert all(len(row['opening'])==64 for row in (x,y,z))
            changed+=int(len({row['opening'] for row in (x,y,z)})!=1)
            if fixed:
                assert x['board49']==y['board49']==z['board49'] and len(x['board49'])==64
            for k in ('side','first','trainer'):
                assert x[k]==y[k]==z[k]
            assert x['initial']==y['initial'][::-1]
            assert x['initial']==[[73]*5,[67]*5]
            assert z['initial']==[[70]*5]*2
    n=info['amount']
    if fixed:
        assert changed==0
        reference={row['seed']:row['control'] for row in [json.loads(line) for line in old.read_text().splitlines()[1:]]}
        assert controls==reference
        note=f'In alle {n*4} groepen van drie zijn de coördinaten en stralen van de tien schijven en de bal gelijk. De spelers en de trainers komen uit dezelfde voorbereiding als in de [reeks met vrije aftrapkeuze](spiegel.md). De trainers mogen na de aftrap van tactiek veranderen.'
    else:
        note=f'In {changed} van de {n*4} groepen van drie kozen de trainers bij verschillende kwaliteiten een andere beginpositie voor minstens één speler. De volgorde van de schijven telt hierbij mee. Dit meet het gezamenlijke effect van kwaliteit en openingskeuze. De {base["amount"]*4} wedstrijden van de eerste variant zijn vergeleken met [de eerdere reeks]({old.name}). Ook de bordstanden na iedere beurt komen overeen. De extra controle op beginposities en rekentijden zijn apart gehouden.'
    report=['# Kleine kwaliteitsverschillen bij dezelfde clubs','',
        f'{n} startwerelden × 3 varianten × 4 combinaties van aftrap en veldkant. Alle {n*12} partijen duren twee keer 120 seconden. In elke groep spelen Roda en TOP met dezelfde trainers en spelers. Alle vier de vaardigheden van elke speler, ook van de reserves, krijgen in deze proef de aangegeven waarde. De uitslagen ontstaan op het veld.', '',note,'',
        '## Roda als eerste ploeg','',
        '| Kwaliteit | Duels | W–G–V | Voor–tegen | Saldo per duel | 95% interval | Pogingen | Op doel | Gescoord op eigen actie | Zonder balcontact |',
        '|---|---:|---|---|---:|---|---:|---:|---:|---:|']
    for k in (a,c,b):
        data=[v for items in groups[k].values() for v in items]
        w,d,l,m=result(data)
        totals=sum((Counter(t['rows'][0]) for t in data),Counter())
        gf,ga=(sum(r['score'][s] for r in data) for s in [0,1])
        report+=[line([k,len(data),f'{w}–{d}–{l}',f'{gf}–{ga}',number(m/len(data)),
            range95([result(s)[3]/4 for s in groups[k].values()]),totals['attack'],totals['on'],totals['goal'],totals['miss']])]
    report+=['','## Vergelijking per startwereld','',
        'Hetzelfde viertal duels staat aan beide kanten van elke vergelijking. In de eerste twee regels veranderen beide teams gelijktijdig van niveau. De laatste regel wisselt de sterkste selectie om. Een plus betekent dat Roda het gemiddeld beter doet in de eerstgenoemde variant.','',
        '| Varianten | Verschil saldo per duel | 95% interval | Verschil pogingen per duel | Verschil op doel per duel | Werelden beter / gelijk / slechter |',
        '|---|---:|---|---:|---:|---|']
    for left,right in [(a,c),(c,b),(a,b)]:
        diffs=[(result(groups[left][i])[3]-result(groups[right][i])[3])/4 for i in groups[left]]
        def delta(k):
            return sum(sum(x['rows'][0][k] for x in groups[group][i])*factor
                for i in groups[left] for group,factor in [(left,1),(right,-1)])/(4*n)
        report+=[line([left+' tegenover '+right,number(mean(diffs)),range95(diffs),number(delta('attack')),number(delta('on')),
            f'{sum(x>0 for x in diffs)} / {diffs.count(0)} / {sum(x<0 for x in diffs)}'])]
    report+=['','De intervallen zijn gebaseerd op 5.000 herhaalde steekproeven van volledige startwerelden. Ze gaan over deze twee clubs en deze spelinstellingen. Eén wereld levert vier samenhangende duels. De intervallen beschrijven de spreiding van de geschatte gemiddelden en voorspellen geen individuele uitslag.','',
        f'Startwaarden {info["first"]} t/m {info["first"]+n-1}, Node {info["version"]}, spelbundel `{info["game"]}`. [Wedstrijden en bordcontroles]({src.name}).']
    out.write_text('\n'.join(report)+'\n')

if __name__=='__main__':
    a=argparse.ArgumentParser()
    for arg in ('src','old','out'):a.add_argument(arg,type=Path)
    measure(**vars(a.parse_args()))
