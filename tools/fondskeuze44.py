"""Reconcile targeted fund tests. These are isolated copies and never part of the career."""
from pathlib import Path
from collections import Counter
import json,re,sys
folder=Path(sys.argv[1]) if len(sys.argv)>1 else Path('../Onderzoek-2.44')
data=folder/'data'
probe=folder/'controles'/'definitief'
offers=[json.loads(line) for line in (probe/'verhouding44.log').read_text().splitlines()]
assert (probe/'verhouding44.log').read_bytes()==(data/'verhouding44.jsonl').read_bytes()
journal=(probe/'fondsen.log').read_text().splitlines()
first=int(next(line for line in journal if line.startswith('Kas fonds in euro')).split()[-1])
second=json.loads(journal[-1])
signed=json.loads(next(line for line in journal if line.startswith('Overdracht ')).split(' ',1)[1])
contracts=signed['sales']
def eur(x):return round(x*1000)
def fmt(v):return '€ '+f'{v:,}'.replace(',','.')
def money(x):return fmt(eur(x))
paid=sum(eur(r[2]) for r in contracts)
forecast=sum(eur(r[4]) for r in contracts)
assert len(contracts)==second['n'] and signed['declined']==second['declined']
assert second['n']+second['declined']==len(offers)
assert paid+eur(second['old'])==first
assert eur(second['proceeds'])+eur(second['old'])==eur(second['total'])
for r in contracts:
 a,=[q for q in offers if q['id']==r[0]]
 assert a['stake']==r[3] and eur(a['advance'])==eur(r[2])
stages=json.loads((data/'fondsdag44.json').read_text())
hashes={v['stage']:v['hash'] for v in map(json.loads,[r for r in journal if r.startswith('{"stage"')])}
assert len(stages['stages'])==6 and all(t['hash']==hashes['markt '+str(t['day'])] for t in stages['stages'])
def read(day,when):
 return {q['id']:q for rec in stages['audit'] if rec['day']==day and rec['stage']==when for q in rec['clubs']}
before,after,last=read(3,'vóór dag'),read(3,'na verkoop'),read(10,'na verkoop')
assert all(before[q['id']]['risk']==q['riskChoice'] for q in offers)
assert {x[0] for x in contracts}=={k for k,q in last.items() if q['status']=='signed'}
# A fixed number of reversals says nothing about the correctness of a
# contract. Reconcile all parties, including refusals and expired offers.
parties={q['id'] for q in offers}
assert len(parties)==len(offers)
assert set(before)==set(after)==set(last)==parties
assert len({r[0] for r in contracts})==len(contracts)
for stage in stages['audit']:
 people=stage['clubs']
 assert len(people)==len(parties) and {q['id'] for q in people}==parties
 for q in people:
  assert eur(q['amount'])==eur(before[q['id']]['amount'])
  if q['status'] in {'signed','refused'}:
   final=last[q['id']]
   assert q['status']==final['status'] and q.get('day')==final.get('day')
assert all(q['status'] in {'signed','refused'} for q in last.values())
assert all((q['risk']=='rechten')==(q['status']=='signed') for q in after.values())
actual=Counter(q['risk'] for q in after.values())
changed=[]
for key,old in before.items():
 q=after[key]
 final=last[key]
 if (old['risk']=='rechten')==(final['status']=='signed') and q['risk']==old['risk']:continue
 names={r[0] for r in q['candidates']}
 exit_names=[r[1] for r in old['candidates'] if r[0] not in names]
 move=' Op die marktdag vertrok '+', '.join(exit_names)+'.' if exit_names else ''
 end='tekende op dag '+str(final['day'])+' voor '+money(final['amount']) if final['status']=='signed' else 'sloeg het aanbod af'
 changed.append(f"**{old['name']}**. Vóór de markt koos het bestuur voor {old['risk']}. Na de marktronde op dag 3 was dat {q['risk']}.{move} De kas veranderde van {money(old['cash'])} naar {money(q['cash'])}. Het verwachte eindsaldo bij de drie beoordelingen was achtereenvolgens {money(old['forecast'])}, {money(q['forecast'])} en {money(final['forecast'])}. De club {end}.")
group=Counter(q['riskChoice'] for q in offers)
early=sum(bool(q.get('early')) for q in offers)
o=data/'keuze-belegger.md'
text=o.read_text().split('Een afzonderlijke boekproef')[0]
text+=f"""Een afzonderlijke boekproef begon met een aandelenverkoop van {fmt(first)}. Het fonds reserveerde voor {len(offers)} van de 272 clubs een concreet bedrag. De afweging betreft twee kopieën van dezelfde beginsituatie. In de eerste kopie krijgt het bestuur op de ochtend van dag 3 direct de keuze. In de tweede kopie loopt eerst de gebruikelijke marktronde van die dag. Daarna gaat de proef rechtstreeks naar dag 10, dag 11 en dag 17. De proef omvat ook twee gespeelde testduels, één reglementair resultaat en twee geïsoleerde jaarafrekeningen. De indeling bij die afrekeningen is een testinvoer.

| Moment of keuze | Beslissen vóór de markt | Eerst de markt |
|---|---:|---:|
| Al getekend op dag 2 | {early} | {early} |
| Tekenen op dag 3 | {group['rechten']-early} | {actual['rechten']-early} |
| Lenen op dag 3 | {group['lenen']} | {actual['lenen']} |
| Wachten op dag 3 | {group['wachten']} | {actual['wachten']} |

{(chr(10)*2).join(changed) if changed else "De marktronde veranderde deze keer geen keuze tussen tekenen en weigeren."}

De registratie in fondsdag44.json volgt elke keuze. De zes controlesommen van de spelwereld zijn gelijk aan de onafhankelijke kopie met dezelfde volgorde. Van alle biedingen zijn de club, het voorschot, het percentage en de eindstatus vergeleken. Ook na sluiting van de termijn bleef een genomen besluit staan. De eerdere afzonderlijke proef op 5611852, met de verkoop van Jelle Mertens door Dender en het latere aanbod voor La Louvière, staat apart in controles/voor-tekening/data/keuze-belegger.md.

Aan het eind van het venster hadden {second['n']} besturen getekend en {second['declined']} geweigerd. De voorschotten kostten het fonds {fmt(paid)}. Er bleef {money(second['old'])} over. Bij de afrekening kwam {money(second['proceeds'])} binnen. Het fonds eindigde op {money(second['total'])}. Een andere indeling, uitval of een ander aanbod kan de opbrengst veranderen.

"""
for q in offers:
 if q['riskChoice']!='lenen':continue
 text+=f"{q['name']} had in deze vergelijking een direct tekort van {money(q['imminent'])}. Het hoogste verwachte tekort vóór de kaartverkoop bedroeg {money(q['peak44'])}. Het bod van {money(q['advance'])} bleek onvoldoende. De club leende {money(q['borrowed'])}.\n\n"
text+="De afzonderlijke proef VHB3 voor RWDM met andere fondsvermogens laat de eerdere marktdagen weg. Daar bedroeg het tekort € 41.867 bij een aanbod van € 8.518. De proef van Cádiz met 4% gebruikt ook een andere financieringsvraag. De afzonderlijke stappen staan in media44.test.mjs, verhoudingen44.test.mjs, verhouding44.jsonl en pariteit44.mjs met de optie --fondsen. Geen van deze gevallen telt mee bij de carrièregegevens.\n"
o.write_text(text)
print('Uitgangsbedrag',first,'keuzes',group,'vroeg',early,'uitbetaald',paid,'verwacht',forecast,'geboekt',eur(second['proceeds']),'over',eur(second['total']))
