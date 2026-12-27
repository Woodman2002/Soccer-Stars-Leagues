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
def gate(d):
 probes=d/'controles'/'definitief'
 log=probes.parent
 assert not (home/'dist/sim-23901-20').exists()
 def results(file):
  return {x:int(q) for x,q in (s.split() for s in (probes/(file+'.log')).read_text().splitlines())}
 web=results('browser-reeks')
 assert set(web)==set('upgrade continuity43 snel44 vensters44 huur44 markt44 verhuur44 owner_office finance_plan coach_owner doorstroom42 international42 richting42 voorcontract42 mobile smal44 scout44 toezicht44 sponsors42 facilities stadium_limit coach_talk heritage42'.split())
 diagnostics=results('proeven')
 retest=results('pariteit-herhaling')
 assert set(retest)=={'basis-pariteit','pariteit44','daggrens44'}
 tests={**diagnostics,**retest}
 assert set(tests)==set('engine basis-pariteit pariteit44 daggrens44 inschrijving43 indeling43 restart-probe marktproef43 marktproef44 marktplan44 pakketten44 keuzepad44 matrix kort archief trainer'.split())
 assert not any([*web.values(),*tests.values()]),{**web,**tests}
 for name in ['basis-pariteit','pariteit44']:
  readings=[json.loads(s) for s in (probes/(name+'.log')).read_text().splitlines() if s.startswith('{"stage"')]
  assert len(readings)==6 and all(len(r['hash'])==64 for r in readings)
 for proof in ['belangstelling44.json','keuzepad44.log','veldpad44.log']:
  assert json.loads((probes/proof).read_text())
 assert len(json.loads((probes/'veldpad44.log').read_text()))==10
 assert len(set(re.findall(r"'([a-f0-9]{64})'",(probes/'vrij44.log').read_text())))==3
 assert (probes/'vrij44.log').read_text().count('] [')==3
 assert (log/'volledige-test.txt').read_text().splitlines()[-1]=='0'
 for m in ['gebouwd.txt','meting.sha256','bronnen.sha256','versie43.txt']:
  subprocess.run(['sha256sum','--check','--quiet',str(log/m)],cwd=home,check=True)
 checksum=(log/'gebouwd.txt').read_text().splitlines()[-1].split()[0]
 content=(log/'definitief.log').read_text()
 assert checksum in content and 'Ran 18 tests' in content and 'ℹ fail 0' in content and 'ℹ skipped 0' in content and 'ℹ cancelled 0' in content
 size=re.findall(r'ℹ pass (\d+)',content)[-1]
 for name,n in [('behoud44',49),('bevoegdheden44',47),('praktijk44',20)]:
  with open(d/'data'/(name+'.csv'),encoding='utf-8-sig') as f:assert len(list(csv.reader(f,delimiter=';')))==n+1
 return f"""De installatie met 535 bestanden is opnieuw opgebouwd en vergeleken. Alle 18 verpakkingsproeven, {size} Node-proeven en de ingebouwde browsercontrole slaagden. Daarbovenop zijn {len(web)} browserreeksen en {len(tests)} gerichte controles afgerond. Er is overlap. De 49 eerdere functies, 47 bevoegdheden en 20 praktijksituaties hebben afzonderlijke koppeltabellen.

**SHA-256 van het geteste archief** `{checksum}`

De eerdere poging op 7e1d3b4 eindigde bij S1 dag 28. De 144 uitslagen zijn uitgesloten. Nieuwe gerichte proeven toonden onder meer een fout in de openingsraming, onterecht doorwerkende toestemming van een verkoper, een verouderde huurofferte, schorsingen over de jaargrens en verlies bij verwijderen vanuit een oud venster.

Bij een extra aanroep tussen twee dagen liep alleen de bijwerkdatum van het trainersarchief uiteen. In daggrens44 is elk veld vergeleken vóór en na een gelijke archiefdatum. In pariteit44 is de gehele toestand direct vergeleken bij dezelfde aanroepgrenzen, zonder velden uit te sluiten. De historische verschillen en de hertest zijn apart bewaard.
"""
if __name__=='__main__':
 a=joined()
 print(len(a),Counter(t['dossier'] for t in a),Counter(t['voor'] for t in a))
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
 for f in [d/'Hercontrole-223.md',d/'data'/'hercontrole-223.json']:
  print(hashlib.sha256(f.read_bytes()).hexdigest(),f)
