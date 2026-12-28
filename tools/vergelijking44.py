import json,sys,hashlib
from pathlib import Path
from statistics import median
r=Path('../Onderzoek-2.44/controles')
version=Path('VERSION').read_text().strip()
def read(name):return (r/name).read_text().splitlines()
def count(a):return sum(1 for _ in a)
def test(label):
 raw=read('definitief/'+label+'.log')
 return [json.loads(s) for s in raw if s.startswith('{"stage"')]
def ms(t):return str(round(t)).replace('.',',')
old=test('basis-pariteit');new=test('pariteit44')
assert len(old)==len(new)==6
s=['# Prestaties op gelijke invoer','Alle tijden zijn gemeten in deze cloudomgeving. De twee reeksen gebruiken dezelfde testdatums. Een andere spelversie kan tijdens het rekenen andere besluiten nemen. Dezelfde versie moet met en zonder metingen exact dezelfde toestand opleveren. De waarnemer gebruikt geen willekeurige getallen.',f'| Moment | 2.43 ms | {version} ms | 2.43 JSON bytes | {version} JSON bytes | 2.43 piek MiB | {version} piek MiB |','|---|---:|---:|---:|---:|---:|---:|']
for a,b in zip(old,new):
 assert a['stage']==b['stage']
 s.append('| '+' | '.join([a['stage'],ms(a['ms']),ms(b['ms']),str(a['bytes']),str(b['bytes']),ms(a['peakKiB']/1024),ms(b['peakKiB']/1024)])+' |')
s+=['','Het geheugen is de oplopende piek van het gezamenlijke Node-proces met beide proefwerelden. De tijd in de spelregels betreft de gewone verwerking op die datum. De twee wedstrijden en de uitval zijn inclusief de vergelijking met parallelle uitvoering. De proef van de jaarwisseling verwerkt dezelfde geïsoleerde roosterinvoer. Tijd en geheugen hangen ook af van belasting door andere processen.','','## Eerste gebruik en offline openen','','Drie nieuwe browserprofielen per versie op 360 × 800. De installaties wisselden van volgorde. De mediaan van de drie metingen is weergegeven. De browser leest de echte ZIP via een lokale server. De offline herstart moet uit de serviceworker komen. De opslag is de schatting van de browser. Resultaten van een fysiek toestel ontbreken.','','| Versie | ZIP bytes | Ruw | Opslag | Eerste weergave ms | Offline gereed ms | Herstart ms |','|---|---:|---:|---:|---:|---:|---:|']
for v in ['2.43',version]:
 items=[t for t in map(json.loads,read('laadtijd44.jsonl')) if t['versie']==v]
 assert len(items)==3
 s.append('| '+v+' | '+' | '.join(str(median(t[k] for t in items)) for k in ('bytes','ruw','opslag','pagina_ms','gereed_ms','offline_ms'))+' |')
s+=['','## Dezelfde speler opnieuw benaderen','','MVV Maastricht heeft in deze losse proef twee spelers. Bij elk bedrag start dezelfde invoer opnieuw. Vijf achtereenvolgende dagen, vijf CPU-metingen na opwarmen. De laatste kolommen tellen afzonderlijke personen, inclusief wie al in dienst was. Een afgenomen aantal contacten betekent op zichzelf geen betere beslissing.','',f'| Kas € | 2.43 beoordelingen | {version} beoordelingen | 2.43 CPU ms | {version} CPU ms | 2.43 selectie | {version} selectie |','|---|---:|---:|---:|---:|---:|---:|']
def market(name):return json.loads((r.parent/'data'/('marktproef44-'+name+'.json')).read_text())
for a,b in zip(market('voor'),market('na')):
 assert a['cash_eur']==b['cash_eur']
 s.append('| '+' | '.join(str(x) for x in [a['cash_eur'],a['calls'],b['calls'],a['median_ms'],b['median_ms'],a['players'],b['players']])+' |')
s+=['','De controles op nieuwe informatie wijzigen steeds één invoer. Dezelfde naam kan na een veranderd bod, ander speelperspectief, gewijzigd saldo of een nieuwe bedenktijd wel weer ter beoordeling komen. Zie de gerichte proeven markt-hercontrole44, open-places42 en zoekkrediet44.']
(r.parent/'data/prestaties44.md').write_text('\n'.join(s).replace('invoer.\n| Moment','invoer.\n\n| Moment').replace('opleveren. De waarnemer gebruikt geen willekeurige getallen.\n|','opleveren. De waarnemer gebruikt geen willekeurige getallen.\n\n|')+'\n')
print('\n'.join(s[-5:]))
