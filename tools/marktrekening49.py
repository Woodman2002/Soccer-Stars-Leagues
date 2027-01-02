"""Reconcile observer outputs, preserving separate spells and grouping repeated renewals."""
from pathlib import Path
import csv,sys,json
from decimal import Decimal
from collections import Counter,defaultdict
from shutil import copyfile
D=Path('docs/meting-3.0/markt')
def money(x):return '€ '+f'{x:,.0f}'.replace(',','.')
def amount(s):return Decimal(s.replace(',','.'))
def compare(name,source,sim):
    season=json.loads((sim/'season-1.json').read_text())
    assert season['year']==1 and season['seed']==23901 and season['finished'] and season['matches']['missing']==0
    def rows(k):
        file=source/('markt43-'+k+'.csv')
        with file.open(encoding='utf-8-sig') as f:
            data=list(csv.DictReader(f,delimiter=';'))
        if k in ('vrijgave','transacties','verlengingen'):
            copyfile(file,D/(name+'-'+k+'.csv'))
        return data
    tx,free,r=rows('transacties'),rows('vrijgave'),rows('verlengingen')
    moves=Counter(row['route'] for row in tx)
    assert all(e['route'] in ['vrij','voorcontract','huur','koop'] for e in tx)
    start=[row for row in free if row['bron']=='Startvoorraad']
    assert len({row['speler'] for row in start})==len(start)
    signed=Counter((q['speler'],q['tekent_seizoen'],q['tekent_dag'],q['naar']) for q in free if q['status']=='getekend')
    assert signed==Counter((q['speler'],q['seizoen'],q['dag'],q['naar']) for q in tx if q['route'] in ['vrij','voorcontract'])
    assert all((int(q['tekent_seizoen']),int(q['tekent_dag']))>=(int(q['seizoen']),int(q['dag'])) for q in free if q['status']=='getekend')
    counts=Counter(q['bron'] for q in free)
    inplay=[q for q in r if q['club'].startswith('c')]
    groups=defaultdict(list)
    for q in inplay:groups[q['speler'],q['club']].append(q)
    duplicates=[]
    for group in groups.values():
        group.sort(key=lambda q:int(q['dag']))
        if len(group)>1:
            for a,b in zip(group,group[1:]):
                assert int(a['dag'])<int(b['dag'])
                assert amount(a['nieuw_weekloon'])==amount(b['oud_weekloon'])
            duplicates.extend(group)
    with (D/(name+'-opnieuw.csv')).open('w',encoding='utf-8-sig') as f:
        out=csv.DictWriter(f,fieldnames=inplay[0],delimiter=';',lineterminator='\n');out.writeheader();out.writerows(duplicates)
    lower=[q for q in inplay if amount(q['nieuw_weekloon'])<amount(q['oud_weekloon'])]
    def total(items,key):return money(sum(amount(row[key])*52 for row in items))
    return {'Rekenversie van de wereld':season['build'][:12],'Wedstrijden':season['matches']['games'],'Alle registraties':len(tx),
        'Koop':moves['koop'],'Huur':moves['huur'],'Vrij overeengekomen':moves['vrij'],'Vooraf getekend en aangesloten bij de nieuwe opening':moves['voorcontract'],
        'Waarvan aansluiting bij een externe werkgever':sum(q['route']=='voorcontract' and q['naar'].startswith('ext') for q in tx),
        'Perioden met vrije registratie, inclusief overstappen via voorcontract':sum(counts.values()),
        'Vrij bij aanvang':len(start),'Van hen getekend voor het einde van het eerste seizoen':sum(q['status']=='getekend' for q in start),
        'Door wederzijdse ontbinding':counts['Contract ontbonden'],'Door einde opleiding':counts['Uit opleiding'],
        'Door contractafloop zonder voorcontract in acht landen':counts['Contractafloop'],'Door afloop bij externe werkgever':counts['Extern afgelopen'],
        'Door faillissement':counts['Faillissement'],'Nog vrij bij de volgende opening':sum(q['status']=='nog vrij' for q in free),
        'Verlengingen in de acht landen':len(inplay),'Lagere weekbeloning':len(lower),
        'Daarvan ook lager met toegerekend tekengeld':sum(amount(q['loon_met_premie'])<amount(q['oud_weekloon']) for q in lower),
        'Oude vaste jaarlonen per handtekening':total(inplay,'oud_weekloon'),'Nieuwe vaste jaarlonen per handtekening':total(inplay,'nieuw_weekloon'),
        'Unieke speler en werkgever':len(groups),'Meer dan één akkoord bij dezelfde club':sum(len(v)>1 for v in groups.values()),
        'Vast jaarloon vóór het eerste akkoord':total([g[0] for g in groups.values()],'oud_weekloon'),
        'Vast jaarloon na het laatste akkoord':total([g[-1] for g in groups.values()],'nieuw_weekloon')}
if __name__=='__main__':
    a,b=[compare(label,Path(source),Path(sim)) for label,source,sim in [('basis48',*sys.argv[1:3]),('proef35',*sys.argv[3:5])]]
    (D/'jaar1.md').write_text("""# Twee eerste seizoenen bij startwaarde 23901

Beide werelden startten met dezelfde duur en zonder controle over een club. De kolom 3.0 gaat over de tussenversie met de aangegeven rekenversie. Wijzigingen na deze meting zijn hierin nog niet verwerkt.

| Waarneming | 2.48 | 3.0 proef 35 |
| --- | ---: | ---: |
"""+''.join(f'| {key} | {v} | {b[key]} |\n' for key,v in a.items())+"""
Een koop, huur, vrije overstap of uitgevoerd voorcontract valt onder één route. Een buitenlandse werkgever is een tweede kenmerk. Een eerste profcontract bij de eigen opleiding is geen wisseling van werkgever. Een vooraf getekend contract kan technisch langs de vrije lijst gaan zonder dat de speler op dat moment nog vrij kan kiezen.

Iedere vrijgave met een handtekening is gekoppeld aan exact één registratie op dezelfde dag bij dezelfde werkgever. De sluitende vergelijking telt per werknemer en club ook het eerste en laatste akkoord afzonderlijk. Zo telt een tussenliggend loon niet dubbel mee. Alle bedragen bij loonvergelijkingen zijn 52 weeklonen. Dit zijn contractvergelijkingen. De feitelijke uitgaven volgen de ingangsdatum, tijd bij de werkgever, bonussen en eventuele huur.

Ruwe cijfers staan naast deze pagina in de bestanden met transacties, vrijgave, verlengingen en opnieuw getekende afspraken. De varianten verschillen op meerdere punten. De verschillen zijn geen bewijs dat één ingreep ze heeft veroorzaakt. De eerdere historische groep van 1.148 afspraken is hiermee niet teruggevonden.
""")
