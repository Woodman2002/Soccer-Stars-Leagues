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
assert {x[0] for x in contracts}^{q['id'] for q in offers if q['paid']}=={'c220','c223'}
assert eur(after['c223']['cash']-before['c223']['cash'])==137000
assert len(before['c223']['candidates'])==1+len(after['c223']['candidates'])
assert [r[1] for r in before['c223']['candidates'] if r not in after['c223']['candidates']]==['Jelle Mertens']
assert before['c223']['risk']=='rechten' and last['c223']['status']=='refused'
assert before['c220']['risk']=='wachten' and last['c220']['day']==10 and last['c220']['status']=='signed'
assert before['c220']['forecast']>0 and last['c220']['forecast']<0
actual=Counter(q['risk'] for q in after.values())
assert actual['rechten']==26 and actual['wachten']==12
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

**Dender** zou vóór de markt {money(before['c223']['amount'])} aannemen voor een deel van het tv-geld. Bij de normale volgorde vertrok eerst Jelle Mertens. De kas steeg van {money(before['c223']['cash'])} naar {money(after['c223']['cash'])}. Het verwachte seizoenstekort van {money(-before['c223']['forecast'])} sloeg om in een positief saldo van {money(after['c223']['forecast'])}. Het bestuur liet de verkoop van rechten vervolgens lopen.

**La Louvière** wachtte op dag 3. De club verwachtte nog {money(before['c220']['forecast'])} over te houden. Op de laatste beslisdag was de vooruitblik al negatief en viel de eerdere leenoptie weg. Na het vernieuwen van het contract van Clément Mercier voor twee jaar verwachtte het bestuur {money(-last['c220']['forecast'])} tekort. De club ontving {money(last['c220']['amount'])} en staat volgend seizoen een deel van het tv-geld af. Een deel van het verwachte tekort blijft bestaan.

Bij de twee vergelijkingen leken de aantallen handtekeningen gelijk als we de vroege berekening naast het einde van het venster legden. Er gingen twee verschillende clubbesluiten achter schuil. De aanvullende registratie in fondsdag44.json volgt elke keuze. De zes controlesommen van de spelwereld zijn gelijk aan de al gemeten kopie met dezelfde volgorde.

Aan het eind van het venster hadden {second['n']} besturen getekend en {second['declined']} geweigerd. De voorschotten kostten het fonds {fmt(paid)}. Er bleef {money(second['old'])} over. Bij de afrekening kwam {money(second['proceeds'])} binnen. Het fonds eindigde op {money(second['total'])}. Een andere indeling, uitval of een ander aanbod kan de opbrengst veranderen.

"""
for q in offers:
 if q['riskChoice']!='lenen':continue
 text+=f"{q['name']} had in deze vergelijking een direct tekort van {money(q['imminent'])}. Het hoogste verwachte tekort vóór de kaartverkoop bedroeg {money(q['peak44'])}. Het bod van {money(q['advance'])} bleek onvoldoende. De club leende {money(q['borrowed'])}.\n\n"
text+="De afzonderlijke proef VHB3 voor RWDM met andere fondsvermogens laat de eerdere marktdagen weg. Daar bedroeg het tekort € 41.867 bij een aanbod van € 8.518. De proef van Cádiz met 4% gebruikt ook een andere financieringsvraag. De afzonderlijke stappen staan in media44.test.mjs, verhoudingen44.test.mjs, verhouding44.jsonl en pariteit44.mjs met de optie --fondsen. Geen van deze gevallen telt mee bij de carrièregegevens.\n"
o.write_text(text)
print('Uitgangsbedrag',first,'keuzes',group,'vroeg',early,'uitbetaald',paid,'verwacht',forecast,'geboekt',eur(second['proceeds']),'over',eur(second['total']))
