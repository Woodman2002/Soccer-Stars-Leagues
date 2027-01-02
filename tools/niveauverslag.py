"""Vergelijk twee externe meetreeksen. Gebruik de startwaarde als onafhankelijke eenheid."""
import csv, json, statistics, random, argparse
from pathlib import Path
from collections import Counter, defaultdict

def read(path):
    head,*records=map(json.loads,path.read_text().splitlines())
    n=head['amount']
    keys=[x[0] for x in head['cases']]
    groups={k:{} for k in keys}
    timings=defaultdict(list)
    for row in records:
        name,seed=row['name'],row['seed']
        assert seed not in groups[name]
        data=groups[name][seed]=row['results']
        assert len(data)==4 and {(x['side'],x['first']) for x in data}=={(0,0),(0,1),(1,0),(1,1)}
        assert len({x['teams'] for x in data})==1
        for match in data:
            first,second=match['rows']
            timings[name].append(sum(t.pop('ms') for t in (first,second)))
            assert match['score']==[first['goal']+second['own'],second['goal']+first['own']]
            for t in match['rows']:
                assert 0<=t['on']<=t['attack']<=t['shots']
    assert all(set(g)==set(range(head['first'],head['first']+n)) for g in groups.values())
    return head,groups,timings

def result(data,side=0):
    a=[m['score'][side]-m['score'][1-side] for m in data]
    return (sum(x>0 for x in a),a.count(0),sum(x<0 for x in a),sum(a))

def range95(samples):
    rng=random.Random(1011)
    draws=sorted(statistics.mean(rng.choices(samples,k=len(samples))) for _ in range(5000))
    return ' tot '.join(f'{draws[i]:+.2f}'.replace('.',',') for i in [125,4874])

def line(a):
    return '| '+' | '.join(str(s) for s in a)+' |'

def export(old,new,location,board):
    h,a,ta=read(old)
    k,b,tb=read(new)
    assert h['cases']==k['cases'] and h['first']==k['first'] and h['amount']==k['amount'] and h['amount']>=16
    assert a==b,'Een veldactie, beginstand of uitslag veranderde. Onderzoek vóór samenvoegen.'
    report=['# Duels bij verschillende krachtsverhoudingen','',
        'Afzonderlijke vergelijking voor 05-19 en N-06, N-13, N-14 en N-15. Elke combinatie is per spelversie gespeeld met beide veldkanten en beide aftrappen. Een vrije wedstrijd van 2 × 120 seconden zonder verlenging, strafschoppen of administratieve uitslag. Geen versnelde testregels. De eigen invoer in [vier andere duels](veld/README.md) is afzonderlijk vastgelegd.','',
        f"Startwaarden {h['first']} t/m {h['first']+h['amount']-1}. De wereld en de selecties mogen per startwaarde verschillen. Per viertal blijven alle spelers, coaches en kwaliteiten identiek. Bij 73–67 en 70–70 kregen alle spelers, ook invallers, de genoemde vier gelijke vaardigheden. De trainer, identiteit en onderliggende ploeg komen uit Roda–TOP. Ook bij identieke vaardigheden kunnen bediening, opstelling, spelinzicht en keuzes verschillen. Geen vooraf gekozen winnaar.",'',
        '## Vanuit de eerstgenoemde ploeg','',
        '| Tegenstelling | Duels per versie | W–G–V | Voor–tegen | Saldo | Saldo per duel | 95%-interval saldo per duel |',
        '|---|---:|---|---|---:|---:|---|']
    details=['| Groep | Kant | Zetten | Pogingen | Op doel | Gescoord | Per 100 pogingen | Via band | Directe tegenaanval | Geen balcontact | Eigen doel |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
    table=['| Groep | Aftrap zelf | Aftrap ander | Links | Rechts | Trainer gemiddeld | Zoektijd 2.48 / 3.0 in ms |','|---|---|---|---|---|---|---|']
    for name,g in b.items():
        rows=sum(g.values(),[])
        won,draw,lost,margin=result(rows)
        goals=[sum(x['score'][s] for x in rows) for s in range(2)]
        report+=[line([name,len(rows),f'{won}–{draw}–{lost}',f'{goals[0]}–{goals[1]}',f'{margin:+}',f'{margin/len(rows):+.2f}'.replace('.',','),range95([result(d)[3]/4 for d in g.values()])])]
        for s in [0,1]:
            totals=sum((Counter(x['rows'][s]) for x in rows),Counter())
            details+=[line([name,['eerste','tweede'][s],totals['shots'],totals['attack'],totals['on'],totals['goal'],round(100*totals['goal']/totals['attack'],1),totals['bank'],totals['counter'],totals['miss'],totals['own']]).replace('.',',')]
        cells=[]
        for key in ['first','side']:
            for pos in [0,1]:
                sub=[x for x in rows if x[key]==pos]
                cells.append('–'.join(map(str,result(sub)[:3])))
        table.append(line([name,*cells,' / '.join(str(round(statistics.mean(x['trainer'][s] for x in rows),1)).replace('.',',') for s in [0,1]),' / '.join(str(round(statistics.median(t[name]))) for t in [ta,tb])]))
    report+=['','Het interval is een verkennende bootstrap met 5.000 trekkingen van de gekoppelde viertallen. De vier duels per startwaarde zijn verwant. De twee versies leveren dezelfde uitkomsten en tellen maar één keer mee. Zestien verschillende starts zijn weinig om de kans op een uitzonderlijke score nauwkeurig te schatten.','',
        '## Kansen en afwerking','',*details,'',
        'Pogingen zijn de aanvalsacties van de motor. Op doel is een deel daarvan en dient hier als afzonderlijke maat voor gevaar. Gescoord telt een doelpunt voor de actieve kant bij die actie. Eigen doelen staan apart en tellen wel mee voor de eindstand. Een directe tegenaanval is een poging na een poging van de ander in dezelfde helft. Een zet zonder balcontact kan positioneel nuttig zijn. Het is geen bewezen fout. XG is buiten de beoordeling gehouden.','',
        '## Beginpositie en rekenwerk','',*table,'','De vier deelscores tonen W–G–V. Ze overlappen. Zoektijd is de mediaan per duel voor keuze, automatisch wisselen en uitvoering van beide ploegen samen. De computer voerde tegelijk andere tests uit. De tijden meten geen apparaatprestatie en rechtvaardigen geen claim over snelheidswinst.','',
        '## Herhaling van de meting','',
        'De ruwe meetbestanden staan naast dit verslag. Gebruik op beide gebouwde mappen `SSL_SITE=/pad/naar/dist/site node tools/niveaureeks.mjs 23901 16`. De invoer is vergeleken inclusief trainer, aftrap, spelerskenmerken en controlegetal van de onderliggende spelers. Alle gekozen acties, posities na uitrollen, scores en gespeelde tijd zijn in de volgorde van de zetten gehasht. De meting controleert tevens vijf complete duels met de ongewijzigde simulatiefunctie. Het vergelijkingsscript stopt bij elk verschil buiten rekentijd en versiemetadata.','',
        f"2.48 rondeworker `{h['game']}`. 3.0 proefbouw `{k['game']}`. Node {h['version']} en {k['version']}.",
        '','## Drie onafhankelijke herhalingen met beslisgegevens','']
    for src in sorted(board.glob('keuze-*.json')):
        trial=json.loads(src.read_text())
        seed=trial['seed']
        target=next(row for row in b['Real–MVV'][seed] if row['motion']==trial['motion'])
        assert target['score'][::1 if target['side']==0 else -1]==trial['score']
        (location/src.name).write_text(src.read_text())
        report.append(f"- [{trial['home']} – {trial['away']}, start {seed}]({src.name}) met {len(trial['turns'])} beurten. Het controlegetal en de score zijn gelijk.")
    (location/'niveau.md').write_text('\n'.join(report)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    for arg in ('oud','nieuw','doel','controle'):parser.add_argument(arg,type=Path)
    opt=parser.parse_args()
    export(opt.oud,opt.nieuw,opt.doel,opt.controle)
