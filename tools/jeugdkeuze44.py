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
WEAK, UNKNOWN = 'zonder verbetering', 'ontbrekende toets'
def euro(x):
    return round(x*1000) if x is not None else None


def terms(q):
    # Source: toets/keuze. Use JS Math.round for the nonnegative forecast.
    return [q[4],q[5],euro(q[6]),euro(q[7]),q[8],floor((q[9] or 0)+.5),euro(q[14]) if len(q)>14 else None]


def reasons(old,new):
    if new[4] is None:
        if new[2]>old[2]:
            return 'meer loon'
        return 'meer tekengeld' if new[3]>old[3] else UNKNOWN
    flags=['meer loon','meer tekengeld','andere rol','meer minuten','lagere looneis']
    out=[s for s,v in zip(flags,[new[2]>old[2],new[3]>old[3],new[4]!=old[4],new[5]>old[5],
                                 None not in (new[6],old[6]) and new[6]<old[6]]) if v]
    if out:
        return ', '.join(out)
    return UNKNOWN if None in (new[6],old[6]) else WEAK


def inspect(stream,year):
    previous,by_club,by_term,checks,pending={},{},{},{},{}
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
                previous[i]=by_club[i,c]=by_term[i,c,r[5]]=(d,terms(r))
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
        # The desk retains one refusal per term until a signature or school
        # review on the year boundary. Never count an improved draft as a win.
        kind=SAME if (i,c,term) in by_term else TERM if (i,c) in by_club else RIVAL
        prior,old=by_term.get((i,c,term),by_club.get((i,c),previous[i]))
        quote=checks.get((i,c,term,wage,fee))
        new=quote or [c,term,euro(wage),euro(fee),None,None,None]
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
        records.append([a['y'],a['id'],p['naam'],p['lichting'],p['niveau opleiding'],p['opleider'],
            a['prior'],*a['old'],a['dag'],*a['new'],a['kind'],a['why'],a['due'],a['besluit'],
            a['beoordeling'],a['winnaar'],int(a['getekend']),p['contractjaar'],p['eerste club'],p['route'],p['eindstatus']])
    def columns(prefix):
        return '|'.join(prefix+' '+t for t in ['club','jaren','weekloon euro','premie euro','rol','minuten','looneis euro'])
    csvfile(output,'jeugdherhaling44','S|speler|naam|lichting|begin|opleider|dag afwijzing|'+columns('eerder')+
        '|dag nieuw|'+columns('nieuw')+'|route nieuw|verschil|deadline toen|beslisdag|beoordeling|gekozen club|getekend bij deze poging|eerste contract S|eerste club|eerste contract via|slotstatus',records)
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
        table('S|Jeugdbiedingen|Pakketten geweigerd|Leerlingen met weigering|Andere club|Andere duur|Zelfde duur|Zonder verbetering|Onbekend|Nieuw bod getekend',
            [counts(yr,s) for s,yr in enumerate(yearly,1)]+[counts((totals,refused,rows),'Samen')]),
        'Alleen geldig ingediende opleidingsbiedingen tellen mee. Een speler kan meerdere pakketten afwijzen. Een leerling kan in meerdere jaren terugkomen. Samen telt iedere leerling één keer. '
        'Een nieuw bod telt vanaf een persoonlijke weigering in hetzelfde seizoen, ook als het later vervalt. Per contractduur vergelijken we met de laatste weigering bij dezelfde club. Is die er niet, dan geldt de laatste bij die club en anders de laatste bij een andere club. Een gewijzigde rol of hogere beloning kan samengaan met andere wijzigingen. We schrijven de club geen beweegreden toe.',
        f"Bij {len(same)} herhalingen met dezelfde duur en club vergelijken we het nieuwe voorstel bij indiening met het oude bij afwijzing. "
        f"Bij {sum(a['why']==WEAK for a in same)} bleven rol en looptijd gelijk, gingen loon, premie en verwachte minuten geen van alle omhoog en daalde de genoemde looneis evenmin. "
        f"Bij {sum(a['why']==UNKNOWN for a in same)} is die vergelijking onvolledig. Een verschil in voorwaarden garandeert geen akkoord. Bij andere looptijden en clubs kunnen rol en looneis op de bieddag ontbreken. Een vervallen aanbod telt niet als persoonlijke weigering."]
    picks=[]
    for pred in (lambda a:a['why']==WEAK,lambda a:a['why']=='lagere looneis',lambda a:a['kind']==TERM and a['getekend'],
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
    print(len(refused),'leerlingen met weigering,',len(rows),'vervolgvoorstellen,',sum(a['why']==WEAK for a in rows),'zonder verbetering')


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
