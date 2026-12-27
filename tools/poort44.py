"""Controleer de vooraf vastgelegde beoordeling en alle toelatingsbewijzen."""
import json,re,sys,hashlib,subprocess,csv
from pathlib import Path
from collections import Counter
home=Path(__file__).resolve().parents[1]
def rows(doc):
 for line in doc.read_text().splitlines():
  if not re.match(r'^\|\s*[A-Z0-9]\d\d\s*\|',line):continue
  r=[x.strip() for x in line.strip().strip('|').split('|')]
  assert len(r)==5 and all(r), (doc,line)
  yield r
def joined():
 root=home/'docs'/'44'
 a=json.loads((root/'nulmeting.json').read_text())
 assert len(a)==223 and len(set(t['code'] for t in a))==223
 expected={f'{g}{i:0{2 if g else 3}d}' for g,n in zip(['F','E','M','P','C','K','A','T',''],[17,8,15,15,10,8,15,12,123]) for i in range(1,n+1)}
 assert {t['code'] for t in a}==expected
 by={}
 for group,n in [('hoofd',84),('fin',65),('markt',43),('spelers',31)]:
  tests=list(rows(root/f'hercontrole-{group}.md'))
  assert len(tests)==n
  for k,stage,fix,test,todo in tests:
   assert k not in by and len(fix)>30 and len(test)>24 and '[meting]' not in (stage+fix+test),k
   by[k]=dict(dossier=group,stand=stage,aanpak=fix,proef=test,aanvullend=todo)
 assert set(by)==expected,expected.symmetric_difference(by)
 return [dict(t,**by[t['code']]) for t in a]
def priorities():
 root=home/'docs'/'44'
 expected={f'{g}.{i:02}' for g,n in enumerate([11,9,14,9,10,10,9],start=1) for i in range(1,n+1)}
 rows={}
 for group,n in [('hoofd',24),('fin',11),('markt',19),('spelers',9),('krediet',9)]:
  doc=root/f'prioriteit-{group}.md'
  count=0
  for line in doc.read_text().splitlines():
   if not re.match(r'^\|\s*[1-7]\.\d\d\s*\|',line):continue
   cells=[x.strip() for x in line.strip().strip('|').split('|')]
   assert len(cells)==7 and all(cells),(group,line)
   ident,eis,goed,probleem,actie,toets,grens=cells
   assert ident not in rows and len(actie)>18 and len(toets)>16,(ident,line)
   rows[ident]=dict(code=ident,eis=eis,goed=goed,probleem=probleem,actie=actie,toets=toets,grens=grens)
   count+=1
  assert n==count,(group,n,count)
 assert expected==set(rows),expected.symmetric_difference(rows)
 return [rows[k] for k in sorted(rows)]
def gate(d):
 probes=d/'controles'/'definitief'
 log=probes.parent
 assert not (home/'dist/sim-23901-20').exists()
 def results(file):
  return {x:int(q) for x,q in (s.split() for s in (probes/(file+'.log')).read_text().splitlines())}
 web=results('browser-reeks')
 assert set(web)==set('upgrade continuity43 snel44 media44 krediet44 prioriteit-markt44 vensters44 huur44 markt44 verhuur44 owner_office finance_plan coach_owner doorstroom42 international42 richting42 voorcontract42 mobile smal44 scout44 toezicht44 sponsors42 facilities stadium_limit coach_talk heritage42'.split())
 diagnostics=results('proeven')
 tests=diagnostics
 assert set(tests)==set('engine basis-pariteit pariteit44 grensdagen44 daggrens44 inschrijving43 indeling43 begroting44 doorstart-prioriteit44 spelers44-ontwikkeling spelers44-archief restart-gewoon restart-scouting marktproef43 marktproef44 marktplan44 pakketten44 keuzepad44 veldpad44 belangstelling44 vrij44 verhouding44 fondsen matrix kort archief trainer'.split())
 assert not any([*web.values(),*tests.values()]),{**web,**tests}
 assert [json.loads(row)["d"] for row in (probes/"grensdagen44.log").read_text().splitlines()]==[18,21,26,27,85,86,163,164,171,172]
 series=[json.loads(line) for line in (probes/'fondsen.log').read_text().splitlines() if line.startswith('{"')]
 assert len([r for r in series if r.get('stage')])==10
 assert series[-1]['n']>0 and series[-1]['declined']>0
 assert round((series[-1]['total']-series[-1]['old']-series[-1]['proceeds'])*1000)==0
 for name in ['basis-pariteit','pariteit44']:
  readings=[json.loads(s) for s in (probes/(name+'.log')).read_text().splitlines() if s.startswith('{"stage"')]
  assert len(readings)==6 and all(len(r['hash'])==64 for r in readings)
 proof=json.loads((d/'data'/'beleidproef44.json').read_text())
 assert proof==json.loads((log/'beleidproef44.json').read_text())
 assert not (log/'beleidproef44.err').stat().st_size
 assert [z['settled']['quality'] for z in proof['individual']]==[54,52.2]
 assert proof['individual'][1]['settled']['cash']-proof['individual'][0]['settled']['cash']==52183
 assert [z['day2']['after']['quality'] for z in proof['regular']['branches']]==[81.6,81,81.6]
 assert proof['regular']['selected']['id']=='c44' and proof['regular']['branches'][0]['day2']['after']['cash']-proof['regular']['branches'][1]['day2']['after']['cash']==393000
 for proof in ['belangstelling44.log','keuzepad44.log','veldpad44.log']:
  assert json.loads((probes/proof).read_text())
 assert len(json.loads((probes/'veldpad44.log').read_text()))==10
 assert len(set(re.findall(r"'([a-f0-9]{64})'",(probes/'vrij44.log').read_text())))==3
 assert (probes/'vrij44.log').read_text().count('] [')==3
 assert (log/'volledige-test.txt').read_text().splitlines()[-1]=='0'
 assert (log/'gelijk.txt').read_text().strip()
 installs=[json.loads(line) for line in (log/'laadtijd44.jsonl').read_text().splitlines()]
 assert Counter(r['versie'] for r in installs)=={'2.43':3,'2.44':3}
 assert all(r['bestanden']==535 and r['offline_ms']>0 for r in installs)
 assert (log/'laadtijd44.err').stat().st_size==0
 assert not (log/'kort-journaal.err').stat().st_size and (log/'kort-journaal.log').stat().st_size>0
 assert not (log/'vergelijking.err').stat().st_size and (log/'vergelijking.log').stat().st_size>0
 for m in ['gebouwd.txt','meting.sha256','bronnen.sha256','versie43.txt']:
  subprocess.run(['sha256sum','--check','--quiet',str(log/m)],cwd=home,check=True)
 checksum=(log/'gebouwd.txt').read_text().splitlines()[-1].split()[0]
 content=(log/'definitief.log').read_text()
 assert checksum in content and 'Ran 18 tests' in content and 'ℹ fail 0' in content and 'ℹ skipped 0' in content and 'ℹ cancelled 0' in content
 size=re.findall(r'ℹ pass (\d+)',content)[-1]
 for name,n in [('behoud44',49),('bevoegdheden44',47),('praktijk44',20)]:
  with open(d/'data'/(name+'.csv'),encoding='utf-8-sig') as f:assert len(list(csv.reader(f,delimiter=';')))==n+1
 return f"""De installatie met 535 bestanden is opnieuw opgebouwd en vergeleken. Alle 18 verpakkingsproeven, {size} Node-proeven en de ingebouwde browsercontrole slaagden. Daarbovenop zijn {len(web)} browserreeksen en {len(tests)} gerichte controles afgerond. Bovendien volgde beleidproef44 de echte contractkeuze en eerste loonbetaling bij Roda en drie gewone marktdagen bij Brentford onder drie verschillende bestuursvoorkeuren. Er is overlap. De 49 eerdere functies, 47 bevoegdheden en 20 praktijksituaties hebben afzonderlijke koppeltabellen.

**SHA-256 van het geteste archief** `{checksum}`

De eerdere poging op 7e1d3b4 eindigde bij S1 dag 28. De 144 uitslagen zijn uitgesloten. Nieuwe gerichte proeven toonden onder meer een fout in de openingsraming, onterecht doorwerkende toestemming van een verkoper, een verouderde huurofferte, schorsingen over de jaargrens en verlies bij verwijderen vanuit een oud venster.

De tweede poging op d57551b eindigde op verzoek vóór de aanvullende prioriteitencontrole bij de laatste volledige meting op S1 dag 14, zonder wedstrijden. Ook hiervan gaat niets mee naar de nieuwe carrière. De 63 prioriteiten en negen extra kredietvragen zijn apart uitgewerkt.

Bij een extra aanroep tussen twee dagen liep alleen de bijwerkdatum van het trainersarchief uiteen. In daggrens44 is elk veld vergeleken vóór en na een gelijke archiefdatum. In pariteit44 is de gehele toestand direct vergeleken bij dezelfde aanroepgrenzen, zonder velden uit te sluiten. De historische verschillen en de hertest zijn apart bewaard.

Opnieuw hersteld vóór deze start zijn onder andere de te vroege lezing van een kredietbedrag bij het zoeken, het gebruik van een eerdere kasstand na betaling, de rente bij verkoop via het postvak en het blokkeren van een termijnbod op grond van € 1 gedekte roodstand bij de verkoper. De bond weegt ook bij herhaalde achterstand een recent uitvoerbaar bod mee. Voor de koper telt de werkelijke beschikbare ruimte. Voor de verkoper ontstaat geen ontvangst zonder een verkoop.

Ook de daaropvolgende bouw e068031 met 1.051 geslaagde speltests bleef buiten de duurproef. Op verzoek is de financiering veranderd. Nieuwe bondsdiensten betreffen facturen. De eerdere loonbijdrage loopt alleen uit bij een bestaande afspraak. De gemeente koopt vrije velduren en beleggers kunnen een aandeel in één jaar vaste mediarechten kopen met daadwerkelijk beschikbaar vermogen. De boekingen, voorlichting en verplichte keuzes van de eigenaar zijn opnieuw gecontroleerd. De oudere uitkomsten staan apart onder voor-gemeente.

De twaalf uitspraken, zeventien clubjaren zonder duel en elf reglementaire uitslagen uit de vorige rapportage blijven historische gegevens. De oorspronkelijke individuele bestanden waren niet aanwezig. Ook een gemeten werking in de huidige bundel is geen bewijs van de destijds afgewezen alternatieven. De mobiele controles gebruikten Chromium met aanraakemulatie.
"""
if __name__=='__main__':
 a=joined()
 print(len(a),Counter(t['dossier'] for t in a),Counter(t['voor'] for t in a))
 b=priorities()
 print(len(b),Counter(x['code'][0] for x in b))
 if '--controle' in sys.argv:sys.exit(0)
 d=home.parent/'Onderzoek-2.44'
 pre=gate(d)
 s="""# Soccer Stars Leagues 2.44 · Hercontrole vóór de tien seizoenen

De 223 beoordelingen hieronder gaan vooraf aan de nieuwe wereld. Het is een tussenstand. De kolom aanvullend bewijs maakt onderscheid tussen een ontbrekende historische bron, een controle die de echte tien seizoenen vergt en een controle van het uiteindelijke rapport. De nulmeting op bron cf67acc is vóór de spelwijzigingen vastgelegd in 3c2fc3d. De tekst bij 001–123 onder de eerdere grond is de onderbouwing van destijds uit de projectdocumentatie. De aanduiding verdieping staat bij nieuw toegevoegde vragen.

"""+pre
 s+='\n## Inhoud\n\n'+' · '.join(f'[{r["code"]}](#punt-{r["code"].lower()})' for r in a)+'\n'
 for r in a:
  s+="""
## Punt {code}

{eis}

**Eerder** {oud} · **Eigen nulmeting** {voor}

{grond}

**Hercontrole** {stand}

{aanpak}

**Gerichte toets** {proef}

**Aanvullend bewijs** {aanvullend}
""".format(**r)
 (d/'Hercontrole-223.md').write_text(s)
 (d/'data'/'hercontrole-223.json').write_text(json.dumps(a,ensure_ascii=False,indent=1))
 q='# Aanvullende hercontrole voor de start · 63 prioriteiten en 9 kredietvragen\n\n'+pre
 for r in b:
  q+="""
## {code} · {eis}

**Al goed** {goed}

**Gedeeltelijk of onvoldoende** {probleem}

**Uitgevoerd** {actie}

**Verificatie** {toets}

**Onzekerheid** {grens}
""".format(**r)
 (d/'Prioriteiten-72.md').write_text(q)
 (d/'data'/'prioriteiten-72.json').write_text(json.dumps(b,ensure_ascii=False,indent=1))
 for f in [d/'Hercontrole-223.md',d/'data'/'hercontrole-223.json',d/'Prioriteiten-72.md',d/'data'/'prioriteiten-72.json']:
  print(hashlib.sha256(f.read_bytes()).hexdigest(),f)
