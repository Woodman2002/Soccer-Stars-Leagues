"""Vergelijk drie verschillende begrotingskeuzen bij verder gelijke omstandigheden."""
import json
from pathlib import Path
from statistics import mean
d=Path(__file__).resolve().parents[2]/'Onderzoek-2.44/data'
report=d/'bestuursproef44.md'
raw=json.loads((d/'beleidproef44.json').read_text())
case=raw['regular']
branches=case['branches']
team=case['before']['club']
def money(q):return ('−' if q<0 else '')+'€ '+f'{abs(q):,}'.replace(',','.')
def amount(q):return str(q).replace('.',',')
def assess(q):return str(round(float(q),1)).replace('.',',')
def roster(b):return {p['id']:p for p in b['day2']['after']['roster']}
assert all(len(roster(b))==len(b['day2']['after']['roster']) for b in branches)
original,eager,careful=branches
assert [eager['finance'],careful['finance']]==[.05,.95]
a,b=roster(eager),roster(careful)
r,s=eager['day2']['after'],careful['day2']['after']
intro=report.read_text().split('**Brentford heeft')[0].split('## Drie besturen')[0]
text=intro.rstrip()+f"""

## Drie besturen bij {team}

Voor deze gewone openingsproef is op dag 0 de club met de meeste verschillende bereidwillige kandidaten gekozen uit de clubs die al een speler hadden aangetrokken. Dat was {team} met {case['selected']['n']} kandidaten. De keuze lag vast vóór de alternatieven. Na terugzetten van de financiële voorkeur was de controlewaarde van de hele begintoestand gelijk. Daarna namen de 272 besturen in elke kopie zelfstandig drie dagen beslissingen.

| Financiële voorkeur | Nieuwe spelers t/m dag 2 | Spelers | Beste vijf | Loon per week | Saldo | Verwacht saldo eind S1 met verkoop van kaarten |
|---|---|---:|---:|---:|---:|---:|
"""
for i,x in enumerate(branches):
 z=x['day2']['after']
 text+='| '+' | '.join(map(str,[amount(x['finance'])+(' oorspronkelijk' if i==0 else ''),', '.join(p['name'] for p in x['day2']['changes']) or 'Geen',z['players'],assess(z['quality']),money(z['weekly']),money(z['cash']),money(z['forecast'][0][1])]))+' |\n'
text+='\n'
if set(a)==set(b):text+='Beide aangepaste besturen kwamen uit bij dezelfde spelers. '
else:
 for who,one,other in [('0,05',a,b),('0,95',b,a)]:
  if one.keys()-other.keys():text+='Alleen bij '+who+' bleven of kwamen '+', '.join(p['name'] for i,p in one.items() if i not in other)+' in de selectie. '
for p,q in [(p,b[p['id']]) for p in eager['day2']['changes'] if p['id'] in b][:1]:
 text+=f"Met voorkeur 0,05 kreeg {p['name']} {money(p['weekly'])} per week voor {p['years']} jaar. Bij 0,95 kreeg hij {money(q['weekly'])} voor {q['years']} jaar. "
text+=f"Het absolute verschil in weekloon voor de hele groep bedroeg {money(abs(s['weekly']-r['weekly']))}. Het saldo verschilde {money(abs(s['cash']-r['cash']))}. Alle gesloten afspraken tellen mee. De latere verdiensten en het sportieve rendement van een langer contract zijn nog onzeker."
text+='\n\nDeze korte vergelijkingen tellen nergens mee als extra carrière. De langetermijngevolgen van de niet-gekozen alternatieven blijven onbekend. De volledige spelerslijsten, voorstellen, salarissen en ramingen staan in `beleidproef44.json`. Herhalen kan met `node tools/beleidproef44.mjs`.\n'
report.write_text(text)
print(team,case['selected'],len(a.keys()^b.keys()),s['weekly']-r['weekly'],s['cash']-r['cash'])
