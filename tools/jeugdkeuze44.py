"""Onderzoek herhaalde aanbiedingen voor een eerste profcontract, na spelers44.mjs.
python3 tools/jeugdkeuze44.py dist/sim-23901-20 ../Onderzoek-2.44/data
Geen spelinvoer, simulatie of nieuwe waardering. Lees in de oorspronkelijke volgorde.
"""
import argparse
import csv
import gzip
import json
from collections import Counter
from math import floor
from pathlib import Path
from opvolgers44 import check, csvfile, table

SAME, TERM, RIVAL = 'zelfde duur', 'andere duur', 'andere club'
WEAK, UNKNOWN = 'zonder wezenlijke verbetering', 'ontbrekende toets'
ROLE, TIME = 'nieuwe rol', 'minstens 15 minuten extra'
MET, PAY = 'looneis voor het eerst gehaald', 'minstens één week extra tegen het gevraagde loon'


def euro(x):
    return round(x*1000) if x is not None else None


def terms(q):
    # Source: toets/keuze. Use JS Math.round for the nonnegative forecast.
    minutes=floor(q[9]+.5) if q[9] is not None else None
    return [q[4],q[5],euro(q[6]),euro(q[7]),q[8],minutes,euro(q[14]) if len(q)>14 else None]


def guarantee(q):
    return 52*q[1]*q[2]+q[3] if None not in q[1:4] else None


def gain(old,new):
    # Express both packages in weeks at their own public asking wage.
    # No player preference or confidential minimum enters the comparison.
    if not old[6] or not new[6] or None in (guarantee(old),guarantee(new)):
        return None
    return guarantee(new)/new[6]-guarantee(old)/old[6]


def reasons(old,new):
    if None in (old[4],new[4]):
        return UNKNOWN
    if new[4]!=old[4]:
        return ROLE
    out=[]
    known_minutes=None not in (old[5],new[5])
    if known_minutes and new[5]>=old[5]+15:
        out.append(TIME)
    delta=gain(old,new)
    if delta is not None:
        if old[2]<old[6] and new[2]>=new[6] and guarantee(new)>=guarantee(old):
            out.append(MET)
        if delta>=1-1e-8:
            out.append(PAY)
    if out:
        return ', '.join(out)
    return WEAK if known_minutes and delta is not None else UNKNOWN


def inspect(stream,year):
    previous,by_club,by_term,by_role,checks,pending={},{},{},{},{},{}
    repeats=[]
    totals=Counter()
    refused=set()
    day=-1
    for line in stream:
        r=json.loads(line)
        y,d,tag,i,*_=r
        if tag not in ('toets','bod','keuze','antwoord'):
            continue
        check(y==year and d>=day, 'Onjuiste volgorde bij '+i)
        if day!=d:
            checks.clear()
            day=d
        c=r[4]
        if tag=='toets' and not r[10]:
            checks[i,c,r[5],r[6],r[7]]=terms(r)
        if tag=='keuze':
            totals['keuzes']+=1
            if (i,c) in pending:
                item=pending[i,c]
                item.update(besluit=d,beoordeling=r[10] or ('aanvaardbaar' if r[11] else 'persoonlijke weigering'))
            if not r[10] and r[11] is False:
                refused.add(i)
                totals['weigeringen']+=1
                previous[i]=by_club[i,c]=by_term[i,c,r[5]]=by_role[i,c,r[5],r[8]]=(d,terms(r))
        if tag=='antwoord':
            for key in [k for k in pending if k[0]==i]:
                item=pending.pop(key)
                item.update(winnaar=r[5],getekend=r[5]==key[1])
        if tag!='bod' or r[9]:
            continue
        totals['voorstellen']+=1
        if i not in previous:
            continue
        wage,term,due,fee=r[6],r[7],r[8],r[10]
        # Admission uses the day's submitted quote, not the later decision.
        # Independently index the same job, even after an intervening role.
        quote=checks.get((i,c,term,wage,fee))
        new=quote or [c,term,euro(wage),euro(fee),None,None,None]
        kind=SAME if (i,c,term) in by_term else TERM if (i,c) in by_club else RIVAL
        reference=by_term.get((i,c,term),by_club.get((i,c),previous[i]))
        prior,old=by_role.get((i,c,term,new[4]),reference)
        why=reasons(old,new) if kind==SAME else kind
        if (i,c) in pending:
            pending[i,c]['beoordeling']='vervangen vóór besluit'
        item=dict(y=y,id=i,dag=d,prior=prior,old=old,new=new,kind=kind,why=why,due=due,
                  besluit=None,beoordeling='geen antwoord vastgelegd',winnaar=None,getekend=False)
        repeats.append(item)
        pending[i,c]=item
    return totals,refused,repeats


def report(output,pupils,yearly):
    totals=sum((r[0] for r in yearly),Counter())
    refused=set().union(*(r[1] for r in yearly))
    rows=[a for r in yearly for a in r[2]]
    check(refused<=pupils.keys(), 'Ontbrekende leerling in spelers44-opleiding.csv')
    records=[]
    for a in rows:
        p=pupils[a['id']]
        delta=gain(a['old'],a['new']) if a['kind']==SAME else None
        records.append([a['y'],a['id'],p['naam'],p['lichting'],p['niveau opleiding'],p['opleider'],
            a['prior'],*a['old'],a['dag'],*a['new'],a['kind'],a['why'],a['due'],a['besluit'],
            a['beoordeling'],a['winnaar'],int(a['getekend']),p['contractjaar'],p['eerste club'],p['route'],p['eindstatus'],
            guarantee(a['old']),guarantee(a['new']),
            format(delta,'.6f').replace('.',',') if delta is not None else None])
    def columns(prefix):
        return '|'.join(prefix+' '+t for t in ['club','jaren','weekloon euro','premie euro','rol','minuten','looneis euro'])
    csvfile(output,'jeugdherhaling44','S|speler|naam|lichting|begin|opleider|dag afwijzing|'+columns('eerder')+
        '|dag nieuw|'+columns('nieuw')+'|route nieuw|verschil|deadline toen|beslisdag|beoordeling|gekozen club|getekend bij deze poging|eerste contract S|eerste club|eerste contract via|slotstatus|eerder totaal euro|nieuw totaal euro|verschil in weken tegen gevraagd loon',records)
    def counts(yr,index):
        t,ids,seq=yr
        return [index,t['voorstellen'],t['weigeringen'],len(ids),*[sum(a['kind']==k for a in seq) for k in (RIVAL,TERM,SAME)],
            sum(a['why']==WEAK for a in seq),sum(a['why']==UNKNOWN for a in seq),sum(a['getekend'] for a in seq)]
    winners=Counter(pupils[i]['route'] or 'zonder' for i in refused)
    same=[a for a in rows if a['kind']==SAME]
    check(set(winners)<=set(('opleiding','vrij','zonder')), 'Onbekende eerste contractroute')
    signed={a['id'] for a in rows if a['getekend']}
    text=['## Eerste profbaan na een eerdere weigering',
        f"Van {len(pupils)} leerlingen uit de gevolgde lichtingen weigerden {len(refused)} ten minste één geldig aanbod persoonlijk. "
        f"Bij {len(signed)} leidde een nieuw aanbod na een weigering in hetzelfde seizoen tot de eerste handtekening. Tot het einde van de meting tekenden van alle {len(refused)} weigeraars {winners['opleiding']} via de opleiding en {winners['vrij']} via de vrije markt. Voor {winners['zonder']} is geen eerste contract vastgelegd.",
        table('S|Jeugdbiedingen|Pakketten geweigerd|Leerlingen met weigering|Andere club|Andere duur|Zelfde duur|Geen wezenlijk verschil|Onbekend|Nieuw bod getekend',
            [counts(yr,s) for s,yr in enumerate(yearly,1)]+[counts((totals,refused,rows),'Samen')]),
        'Alleen geldig ingediende opleidingsbiedingen tellen mee. Een speler kan meerdere pakketten afwijzen. Een leerling kan in meerdere jaren terugkomen. Samen telt iedere leerling één keer. '
        'Een nieuw bod telt vanaf een persoonlijke weigering in hetzelfde seizoen, ook als het later vervalt. Een vervallen aanbod telt zelf niet als weigering. '
        'Het vergelijkingspunt is de laatste weigering bij dezelfde club voor dezelfde looptijd én rol, ook na een tussentijds gesprek over een andere rol. Bij een nieuwe rol staat de eerdere afwijzing voor dezelfde duur ernaast. Bij een andere duur of club tonen we de recentste afwijzing bij die club of anders de laatste bij een andere club.',
        f"Bij {len(same)} vervolgbiedingen met dezelfde duur en club vergelijken we het nieuwe voorstel bij indiening met het oude bij afwijzing. "
        f"De rol was nieuw bij {sum(a['why']==ROLE for a in same)}. Voor een eerder afgewezen rol groeide de raming bij {sum(TIME in a['why'] for a in same)} met minstens 15 minuten. "
        f"Bij {sum(MET in a['why'] for a in same)} kwam het bod van onder de meegedeelde looneis op of boven de nieuwe eis zonder dat de totale vergoeding daalde. "
        f"Bij {sum(PAY in a['why'] for a in same)} steeg de relatieve vergoeding met minstens één week. We rekenen tweemaal het totale loon over de hele duur plus tekengeld uit, telkens gedeeld door het toen gevraagde weekloon. Meer dan één verschil kan tegelijk optreden. "
        f"Bij {sum(a['why']==WEAK for a in same)} was er geen van deze veranderingen en bij {sum(a['why']==UNKNOWN for a in same)} ontbreekt bewijs. Een eerste bod voor een andere duur of club kan zonder geregistreerde rol en looneis zijn vastgelegd. De cijfers tonen de voorstellen en de beslissingen. De beweegreden van de club blijft onzeker."]
    picks=[]
    for pred in (lambda a:a['why']==WEAK,lambda a:PAY in a['why'],lambda a:TIME in a['why'],lambda a:MET in a['why'],lambda a:a['why']==ROLE,lambda a:a['kind']==TERM and a['getekend'],
                 lambda a:a['kind']==RIVAL and a['getekend'],lambda a:a['kind']==SAME and a['getekend'],
                 lambda a:a['beoordeling']=='persoonlijke weigering'):
        item=next((a for a in rows if pred(a) and a not in picks),None)
        if item:picks.append(item)
    if picks:
        text.append(table('S|Leerling|Afwijzing|Club|Jaren|Loon per week|Nieuw bod|Club|Jaren|Loon per week|Verschil|Besluit',
            ([a['y'],pupils[a['id']]['naam'],a['prior'],*a['old'][:3],a['dag'],*a['new'][:3],a['why'],
             'getekend' if a['getekend'] else a['beoordeling']] for a in picks)))
    text.append('jeugdherhaling44.csv geeft per vervolgvoorstel ook het tekengeld, de rol, de afgeronde minuten, de meegedeelde looneis, de toenmalige deadline, de uiteindelijke beslissing en het latere eerste contract. Lonen en looneisen zijn in euro per week. De laatste lichtingen zijn korter gevolgd. Een ontbrekend contract bij de laatste opening is geen bewijs dat een leerling definitief afhaakt.')
    (output/'jeugdherhaling44.md').write_text('\n\n'.join(text)+'\n',encoding='utf-8')
    print(len(refused),'leerlingen met weigering,',len(rows),'vervolgvoorstellen,',sum(a['why']==WEAK for a in rows),'zonder wezenlijke verbetering,',sum(a['why']==UNKNOWN for a in rows),'onvolledig')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bron',type=Path)
    parser.add_argument('data',type=Path)
    args=parser.parse_args()
    with (args.data/'spelers44-wereld.csv').open(encoding='utf-8-sig') as f:
        end=max(int(r['opening']) for r in csv.DictReader(f,delimiter=';'))
    check(2<=end<=11,'Ongeldige laatste opening')
    with (args.data/'spelers44-opleiding.csv').open(encoding='utf-8-sig') as f:
        pupils={r['speler']:r for r in csv.DictReader(f,delimiter=';')}
    years=[]
    for year in range(1,end):
        check((args.bron/f'after-{year}.v8').is_file(), 'Seizoen nog niet afgesloten')
        with gzip.open(args.bron/f'spelers44-{year}.jsonl.gz','rb') as f:
            years.append(inspect(f,year))
    report(args.data,pupils,years)
