"""Controleer de vooraf vastgelegde beoordeling en alle toelatingsbewijzen."""
import json,re,sys,hashlib,subprocess,csv,zipfile,io,gzip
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
 root=home/'docs'/'archief'/'44'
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
 root=home/'docs'/'archief'/'44'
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
 # The first historical test fixed an old wage. An updated independent
 # check covers both wages and the unchanged site. Keep both exit codes.
 if web.get('international42'):
  assert results('browser-hertest')=={'international42':0}
  q=log/'werkweek'
  assert (q/'weekbedragen-voor-slot.mjs').read_bytes()==(home/'tests/weekbedragen44.test.mjs').read_bytes()+b'\n'
  assert 'ℹ fail 0' in (q/'weekbedragen-slot.log').read_text()
  def inputs(file):return {line.split(maxsplit=1)[1]:line.split()[0] for line in (q/file).read_text().splitlines()}
  before=inputs('bronnen-voor-hertest.sha256')
  after=inputs('bronnen-hertest.sha256')
  frozen={line.split(maxsplit=1)[1]:line.split()[0] for line in (log/'bronnen.sha256').read_text().splitlines()}
  assert after.keys()==frozen.keys() and {f for f in after if after[f]!=frozen[f]}=={'tests/weekbedragen44.test.mjs'}
  assert hashlib.sha256((q/'weekbedragen-voor-slot.mjs').read_bytes()).hexdigest()==after['tests/weekbedragen44.test.mjs']
  assert before.keys()==after.keys() and {f for f in before if before[f]!=after[f]}=={'tests/international42.py'}
  for f,group in [('international42-oud.py',before),('international42.py',after)]:
   assert hashlib.sha256((q/f).read_bytes()).hexdigest()==group['tests/international42.py']
  counter,quote=[json.loads(line) for line in (q/'hertest-minuten.log').read_text().splitlines()]
  assert counter['wage']==3.342 and quote['wage']==3.353 and quote['annual']==174356 and quote['minutes']<counter['minutes']
  assert quote['version']==counter['version']==hashlib.sha256((home/'dist/site/world/game-worker.js').read_bytes()).hexdigest()
  assert 'Actual value: 3.353' in (probes/'international42.log').read_text()
  assert 'herladen, transfer en registratie' in (probes/'international42-hertest.log').read_text()
  web.update(results('browser-hertest'))
 assert set(web)==set('upgrade continuity43 snel44 media44 krediet44 prioriteit-markt44 vensters44 huur44 markt44 verhuur44 owner_office finance_plan coach_owner doorstroom42 international42 richting42 voorcontract42 mobile smal44 scout44 toezicht44 sponsors42 facilities stadium_limit coach_talk heritage42 bondscoach44 vormtest44 noodmachtiging44 jeugdvolgen44 jeugddubbel44 coefficienten44 bekertickets44 tvmarkt44 trainingsbudget44 jeugdkeuze44 eurobegroting44 werkweek44 leeslast44 bouwrij45 thuiskaart45 verkoop45 jeugdplaatsing45 licenties46'.split())
 # A streefdatum is not the date of the binding review. Check all three routes in the exported ZIP.
 licence=log/'licenties46'
 assert [line for line in (probes/'licenties46.log').read_text().splitlines() if line.startswith('OK ')]==[
  'OK '+mode+' 320, 568 en 390 pixels. Toezicht en betaaldata offline.' for mode in ('rood','plan','zitting')]
 assert {f.name for f in (licence/'definitief').glob('*.png') if f.stat().st_size>10000}=={
  f'{mode}-{width}.png' for mode in ('rood','plan','zitting') for width in (320,568,390)}
 def build_files(name):
  return {x.split()[1]:x.split()[0] for x in name.read_text().splitlines()}
 previous_files=build_files(log/'voor-licentie/gebouwd.txt')
 current_files=build_files(log/'voor-huur/gebouwd.txt')
 for component in ('world/game-round.js','world/game-worker.js','ui/game.js'):
  key='dist/site/'+component
  assert (previous_files[key]==current_files[key])==component.startswith('world/')
 for name,old in build_files(licence/'tussen2454/stijl.txt').items():
  assert hashlib.sha256((home/name).read_bytes()).hexdigest()!=old
 assert (licence/'archief-invoer/hertest.log').read_text().splitlines()==['tekening44 0','minutenraming44 0','loonherstel44 0']
 initial=log/'voor-betaaldag'
 assert 'Tekort zonder inschrijving' in (initial/'definitief/media44.log').read_text()
 assert 'Zonder inschrijving verwacht de bank een tekort op dag 7' in (initial/'definitief/media44.log').read_text()
 first_version=build_files(initial/'gebouwd.txt')
 for name in ('world/game-round.js','world/game-worker.js','ui/game.js'):
  key='dist/site/'+name
  assert (first_version[key]==current_files[key])==name.startswith('world/')
 assert 'ℹ fail 1' in (licence/'waarnemer-voor2.log').read_text()
 assert 'ℹ pass 17' in (licence/'waarnemer-na2.log').read_text()
 assert '✔ De waarnemer onderscheidt de prijs van een betaling bij het openen' in (log/'definitief.log').read_text()
 version=(home/'VERSION').read_text().strip()
 for name,n in [('bevoegdheden44',47),('behoud44',49),('praktijk44',20)]:
  with (d/'data'/(name+'.csv')).open(encoding='utf-8-sig') as file:
   table=list(csv.reader(file,delimiter=';'))
   assert len(table)==n+1 and table[0][-1]=='Hercontrole '+version
 for text in [' ms',' beoordelingen',' CPU ms',' selectie']:
  assert version+text in (d/'data/prestaties44.md').read_text()
 # The two UI-only comparisons above end at the signed 2.46 ZIP.
 # The loan fix changes the world and UI bundles, without changing match rules.
 signed=build_files(log/'gebouwd.txt')
 assert current_files['dist/site/world/game-worker.js']=='0528ed38a62e20baf48f68729293470f8f9b4af82405846fe074c15668b263c3'
 assert current_files['dist/Soccer-Stars-Leagues-2.46-Pages.zip']=='65461f07e59d86b3b3a773e88442881d183725ffcb643c7d72e651c196ec47da'
 for key in ['ui/game.js','world/game-round.js','world/game-worker.js']:
  assert (current_files['dist/site/'+key]==signed['dist/site/'+key])==(key=='world/game-round.js')
 rent=log/'huur46'
 previous_rent=(rent/'voor.log').read_text()
 assert 'ℹ fail 3' in previous_rent and 'ℹ pass 5' in previous_rent
 assert set(re.findall(r'^✖ Huur vóór inschrijving (\d+)\.',previous_rent,re.M))=={'1','3','7'}
 for result in ((rent/'na.log').read_text(),(log/'definitief.log').read_text()):
  assert set(re.findall(r'^✔ Huur vóór inschrijving (\d+)\.',result,re.M))>=set('12345678')
 assert 'ℹ pass 35' in (rent/'gericht.log').read_text()
 assert 'ℹ fail 1' in (rent/'initiatief-voor.log').read_text()
 assert 'ℹ pass 1' in (rent/'initiatief-na.log').read_text()
 assert '✔ Gewone AI-marktronde. Plymouth kan zijn vijfde speler huren' in (log/'definitief.log').read_text()
 for f in ('initiatief-voor.log','initiatief-na.log'):
  choices=[json.loads(line) for line in (rent/f).read_text().splitlines() if line.startswith('{"past"')]
  assert len(choices)==2 and all(c['seen']==175 for c in choices)
  assert [c['chosen'] for c in choices]==[False,True] and not choices[0]['joined']
  assert choices[1]['joined']==(f=='initiatief-na.log')

 attempts=[json.loads(line) for line in (d/'poging12/logs/sim.jsonl').read_text().splitlines()]
 assert attempts[0]['build']==current_files['dist/site/world/game-worker.js']
 assert [(x['year'],x['games']) for x in attempts[1:] if x['finished']]==[(1,2252),(2,2269)]
 assert (attempts[-1]['year'],attempts[-1]['day'],attempts[-1]['games'])==(3,28,144)
 verified=(probes/'media44.log').read_text()
 assert all(s in verified for s in ['(7, 320, 3, 1, 86)','(8, 390, 3, 1, 1921)','(12, 320, 7, 1, 757)','(13, 390, 1, 2, 656)','piek € 21.262','Lening € 11.000','0 uur'])
 diagnostics=results('proeven')
 tests=diagnostics
 assert set(tests)==set('engine slotposten45 slotbouw45 slotkas45 contractkeuze45 bedingtoets45 koopruimte45 voorrecht45 betaling45 terugbellen45 loonpiek44 huurweging44 bankminuten44 basis-pariteit pariteit44 grensdagen44 daggrens44 inschrijving43 indeling43 begroting44 doorstart-prioriteit44 spelers44-ontwikkeling spelers44-archief restart-gewoon restart-scouting marktproef43 marktproef44 marktplan44 pakketten44 keuzepad44 veldpad44 belangstelling44 vrij44 verhouding44 leenproef44 leenrapport44 rol-sponsor rol-vergelijking sanering fondsen fondsdag44 fondskeuze44 tvmarkt44 tekening44 jeugdgeld jeugdmeting44 loonherstel44 eindloon44 minutenraming44 heroverweging lozano herstelcasus waarnemer matrix kort archief trainer'.split())
 assert not any([*web.values(),*tests.values()]),{**web,**tests}
 assert [json.loads(row)["d"] for row in (probes/"grensdagen44.log").read_text().splitlines()]==[18,21,26,27,85,86,163,164,171,172]
 with open(log/'rol-sponsor/rolverschillen.csv',encoding='utf-8-sig') as f:roles=list(csv.DictReader(f,delimiter=';'))
 assert len(roles)==816 and len({(x['id'],x['toestand']) for x in roles})==816
 assert all(v==x[k.replace('na_ai_','na_eigenaar_')] for x in roles for k,v in x.items() if k.startswith('na_ai_'))
 assert (log/'rol-sponsor/rolverschillen.csv').read_bytes()==(d/'data/rolverschillen.csv').read_bytes()
 assert (probes/'sanering.log').read_text().splitlines()==['unpaid 0 []','variable 0 []']
 worker=hashlib.sha256((home/'dist/site/world/game-worker.js').read_bytes()).hexdigest()
 for name in ['bankminuten44','loonpiek44','huurweging44']:
  suffix='.jsonl' if name=='bankminuten44' else '.json'
  assert (probes/(name+'.log')).read_bytes()==(d/'data'/(name+suffix)).read_bytes()
 lp=json.loads((probes/'loonpiek44.log').read_text())
 assert lp['worker']==worker and lp['negative']==23 and lp['borrowers']==5 and not lp['exposed']
 assert all(x['loan']==x['exact']['amount'] for x in lp['rows'] if x['loan'])
 old=json.loads((log/'loonpiek/voor.json').read_text())
 assert old['input']==lp['input'] and len(old['exposed'])==2
 rent=json.loads((probes/'huurweging44.log').read_text())
 assert rent['worker']==worker and rent['loans']==173 and rent['short']==20
 assert rent['calendarMismatches']==rent['consentConflicts']==0
 assert all(not x['accepted'] for x in rent['negative']) and len(rent['negative'])==10
 assert {x['name'] for x in rent['negative']} >= {'Iván Cruz','Henrique Ribeiro','Jamie Simpson'}
 b,*deals=[json.loads(line) for line in (probes/'bankminuten44.log').read_text().splitlines()]
 assert b['spel']==worker and len(deals)==75 and b['transfers']==77
 assert lp['source']==b['bron']==rent['source']==old['worker']
 subset={q['speler']:q['offerte'] for q in deals}
 assert subset['Moussa Touré']>0 and all(subset[p]<0 for p in ['Tommaso Ferrari','Carlos Gómez','Fabian Maier','Marko Kostić'])
 loans=json.loads((probes/'leenproef44.log').read_text())
 assert loans['sha256']==(log/'gebouwd.txt').read_text().splitlines()[-1].split()[0]
 assert loans==json.loads((d/'data/leenproef44.json').read_text())
 for section in ['opening','day3','stressed']:
  totals=loans[section]['totals']
  assert totals['clubs']==(272 if section!='stressed' else sum(r['route']=='koop' and r['limit']>0 for r in loans['day3']['rows']))
  for code in ('differentQuotes','unserviceableBorrow','unserviceablePurchase','unserviceableAITake','dueStillUncovered','uncoveredButServiceable'):
   assert totals[code]==0,(section,code,totals[code])
 assert loans['stressed']['totals']['offers']>0 and loans['stressed']['totals']['permittedReal']==0
 quotes=[json.loads(z) for z in (probes/'verhouding44.log').read_text().splitlines()]
 assert (probes/'verhouding44.log').read_bytes()==(d/'data/verhouding44.jsonl').read_bytes()
 assert len({q['id'] for q in quotes})==len(quotes) and {q['riskChoice'] for q in quotes}=={'rechten','lenen','wachten'}
 for q in quotes:
  assert (q['riskChoice']=='rechten')==bool(q['paid']) and not (q['paid'] and q['borrowed'])
  if q['riskChoice']=='lenen':assert q['borrowed']==q['funding']['amount'] and q['funding']['serviceable']
 series=[json.loads(line) for line in (probes/'fondsen.log').read_text().splitlines() if line.startswith('{"')]
 assert len([r for r in series if r.get('stage')])==10
 assert series[-1]['n']>0 and series[-1]['declined']>0
 assert round((series[-1]['total']-series[-1]['old']-series[-1]['proceeds'])*1000)==0
 funding=json.loads((d/'data'/'fondsdag44.json').read_text())
 assert len(funding['stages'])==6 and len(funding['audit'])==10
 assert all(any(e.get('stage')=='markt '+str(day['day']) and e['hash']==day['hash'] for e in series) for day in funding['stages'])
 assert (log/'fondskeuze44.log').read_bytes()==(probes/'fondskeuze44.log').read_bytes()
 for file in ('fondsdag44','tekening44'):
  assert (probes/(file+'.log')).read_bytes()==(d/'data'/(file+'.json')).read_bytes()
 sign=json.loads((d/'data/tekening44.json').read_text())
 assert sign['observedBuild']==worker and sign['snapshotBuild']=='c74361c1949cbde053e11d9efd9c690e74e80cb73664eb430eb490ff40f10c06'
 assert sign['mirandes']['scouts'][1]['afterAt17']==-.094 and '94' in sign['mirandes']['scouts'][1]['warning']
 assert sign['dijon']['chosenOffer']['fee']==0
 assert sign['dijon']['choices'][0]['calendar']['pressure']['extra']==.522
 assert sign['dijon']['chosenCalendar']['events'][-1]['cash']==.489
 assert sign['dijon']['choices'][0]['calendar']['pressure']['day']==17
 assert sign['dijon']['choices'][1]['calendar']['pressure'] is None
 assert sign['mirandes']['comparisons'][0]['fixedPressure']['extra']==1.675
 assert len((d/'data/tvopening44.csv').read_text().splitlines())==41
 assert 'Jaarboek en nieuwe verdeling gescheiden' in (probes/'coefficienten44.log').read_text()
 assert all((probes/(n+'.log')).stat().st_size>0 for n in ('bekertickets44','tvmarkt44','coefficienten44','fondskeuze44'))
 actual=[z for z in funding['audit'][-1]['clubs'] if z['status']=='signed']
 assert len(actual)==series[-1]['n'] and all(2<=z['day']<=10 for z in actual)
 assert round(sum(z['amount'] for z in actual)+series[-1]['old'],3)==2920
 assert all(s in (probes/'media44.log').read_text() for s in ['Advies invullen','wijzigen en annuleren'])
 assert (probes/'jeugdvolgen44.log').stat().st_size>0
 for name in ['basis-pariteit','pariteit44']:
  readings=[json.loads(s) for s in (probes/(name+'.log')).read_text().splitlines() if s.startswith('{"stage"')]
  assert len(readings)==6 and all(len(r['hash'])==64 for r in readings)
 proof=json.loads((d/'data'/'beleidproef44.json').read_text())
 assert proof==json.loads((log/'beleidproef44.json').read_text())
 assert not (log/'beleidproef44.err').stat().st_size
 assert [z['settled']['quality'] for z in proof['individual']]==[54,52.2]
 bold,careful=proof['individual']
 assert careful['signed']['cash']-bold['signed']['cash']==50000
 assert careful['settled']['cash']-bold['settled']['cash']==50000+bold['settled']['weekly']-careful['settled']['weekly']==52196
 regular=proof['regular']
 team=regular['before']['club']
 assert regular['selected']['signed'] and regular['selected']['id']==regular['id']
 assert [branch['finance'] for branch in regular['branches'][1:]]==[.05,.95]
 for branch in regular['branches']:
  t=branch['day2']['after']
  assert t['club']==team and t['players']==len(t['roster'])
  assert sorted([p['rating'] for p in t['roster']],reverse=True)[:5] and t['quality']==sum(sorted([p['rating'] for p in t['roster']],reverse=True)[:5])/5
  assert t['weekly']==sum(p['weekly'] for p in t['roster'])
 assert '## Drie besturen bij '+team in (d/'data/bestuursproef44.md').read_text()
 for proof in ['belangstelling44.log','keuzepad44.log','veldpad44.log']:
  assert json.loads((probes/proof).read_text())
 assert len(json.loads((probes/'veldpad44.log').read_text()))==10
 assert len(set(re.findall(r"'([a-f0-9]{64})'",(probes/'vrij44.log').read_text())))==3
 assert (probes/'vrij44.log').read_text().count('] [')==3
 assert (log/'volledige-test.txt').read_text().splitlines()[-1]=='0'
 assert (log/'gelijk.txt').read_text().strip()
 installs=[json.loads(line) for line in (log/'laadtijd44.jsonl').read_text().splitlines()]
 assert Counter(r['versie'] for r in installs)=={'2.43':3,(home/'VERSION').read_text().strip():3}
 assert all(r['bestanden']==535 and r['offline_ms']>0 for r in installs)
 assert (log/'laadtijd44.err').stat().st_size==0
 assert not (log/'kort-journaal.err').stat().st_size and (log/'kort-journaal.log').stat().st_size>0
 assert not (log/'vergelijking.err').stat().st_size and (log/'vergelijking.log').stat().st_size>0
 for m in ['gebouwd.txt','meting.sha256','bronnen.sha256','versie43.txt']:
  subprocess.run(['sha256sum','--check','--quiet',str(log/m)],cwd=home,check=True)
 previous=log/'voor-tribune45'
 if previous.is_dir():
  for filename in ['gebouwd.txt','meting.sha256']:
   assert (log/filename).read_bytes()==(previous/filename).read_bytes()
  def check_sources(folder):
   return {f:s for s,f in (line.split(None,1) for line in (folder/'bronnen.sha256').read_text().splitlines())}
  old_sources,new_sources=map(check_sources,[previous,log])
  assert old_sources.keys()==new_sources.keys()
  item='tests/ground-dialogue.test.mjs'
  assert {x for x in old_sources if old_sources[x]!=new_sources[x]}=={item}
  for label,values in [('eerder',old_sources),('actueel',new_sources)]:
   assert hashlib.sha256((previous/f'{label}.mjs').read_bytes()).hexdigest()==values[item]
  assert 'ℹ fail 1' in (previous/'definitief.log').read_text()
  assert 'ℹ pass 14' in (previous/'combinatie.log').read_text()
 before_dijon=log/'voor-dijon'
 if before_dijon.is_dir():
  for filename in ['gebouwd.txt','meting.sha256']:
   assert (log/filename).read_bytes()==(before_dijon/filename).read_bytes()
  def digests45(folder):
   return {f:s for s,f in (line.split(None,1) for line in (folder/'bronnen.sha256').read_text().splitlines())}
  old_files=digests45(before_dijon)
  new_files=digests45(log)
  assert old_files.keys()==new_files.keys()
  item='tests/marktbetalingen44.test.mjs'
  assert {x for x in old_files if old_files[x]!=new_files[x]}=={item}
  for label,files in [('oud',old_files),('nieuw',new_files)]:
   assert hashlib.sha256((log/'plaatsgeld'/f'dijon-combinatie-{label}.mjs').read_bytes()).hexdigest()==files[item]
  assert 'ℹ fail 1' in (before_dijon/'definitief.log').read_text()
  assert 'ℹ pass 8' in (log/'plaatsgeld/dijon-bevestigd.log').read_text()
 checksum=(log/'gebouwd.txt').read_text().splitlines()[-1].split()[0]
 content=(log/'definitief.log').read_text()
 assert checksum in content and 'Ran 18 tests' in content and 'ℹ fail 0' in content and 'ℹ skipped 0' in content and 'ℹ cancelled 0' in content
 size=re.findall(r'ℹ pass (\d+)',content)[-1]
 history=log/'na-herstel/waarnemer'
 # Keep the older instrumentation comparison tied to its own game.
 oldlog=log/'voor-opleiding'
 prior=(oldlog/'spelcommit.txt').read_text().strip()
 assert prior=='9f01413ca5c12662bf4512a50780e2b191f8c92a'
 def saved(name):
  return subprocess.check_output(['git','show',prior+':'+name],cwd=home)
 priorzip=saved('Soccer-Stars-Leagues-2.44-Pages.zip')
 assert hashlib.sha256(priorzip).hexdigest()==(oldlog/'gebouwd.txt').read_text().splitlines()[-1].split()[0]
 with zipfile.ZipFile(io.BytesIO(priorzip)) as oldgame:
  for line in (history/'waarnemer.sha256').read_text().splitlines():
   sha,path=line.split()
   raw=oldgame.read(path.removeprefix('dist/site/')) if path.startswith('dist/site/') else saved(path)
   assert hashlib.sha256(raw).hexdigest()==sha,path
 assert hashlib.sha256(gzip.decompress((oldlog/'stand-48-dag14.v8.gz').read_bytes())).hexdigest() in (history/'vergelijking.log').read_text()
 assert (home/'dist/sim-48-20/world.v8').stat().st_size>0
 assert 'Eigen weigering terug na offline laden' in (probes/'jeugdkeuze44.log').read_text()
 assert 'OK eigen afwijzing met speeltijd' in (probes/'voorcontract42.log').read_text()
 assert 'Na een echte afwijzing voor speeltijd' in content
 rechecks=[json.loads(line) for line in (probes/'heroverweging.log').read_text().splitlines()]
 waited=[r for r in rechecks if r['answer']!='move']
 signed=[r for r in rechecks if r['answer']=='move']
 assert len(rechecks)==5 and len(waited)==2 and len(signed)==3
 assert all(r['d']==91 and not r['retry'] and r['withoutMemory'] and not r['review']['improved'] for r in waited)
 assert {r['d'] for r in signed}=={98,105} and all(r['accord']['to']=='c23' for r in signed)
 sample=(probes/'lozano.log').read_text()
 assert 'Toetsworker '+hashlib.sha256((home/'dist/site/world/game-worker.js').read_bytes()).hexdigest() in sample
 assert '69611e665cb566ba20b8cb5cefb6f3fc5ba4a2bc1a941c57340a471d56163458' in sample
 assert 'Atlético vanaf d42 {"andere duur":1,"ander bedrag":3}' in sample
 assert (probes/'jeugdgeld.log').read_bytes()==(d/'data/jeugddruk44.json').read_bytes()
 school=json.loads((probes/'jeugdgeld.log').read_text())
 assert school['build']==worker and school['source'] in (oldlog/'gebouwd.txt').read_text()
 draft,other,signing=school['opening'],school['renewal'],school['due']
 assert draft['player']=='Julian Walter' and not draft['submitted'] and draft['sport']<0
 assert not draft['options'] and draft['timing']['peak']==3.813
 contrast=school['contrast']
 assert contrast['sport']>0 and not contrast['selected'] and contrast['ample']['weekly']==1.383
 assert {opt['terms']['years'] for opt in contrast['options']}=={1,2,3,4}
 assert all(opt['timing']['penalty']>contrast['sport'] for opt in contrast['options'])
 def series45(name):
  return [json.loads(x) for x in (probes/(name+'.log')).read_text().splitlines()]
 # Re-evaluate only the contract decisions from the tenth attempt.
 source10='67ca772bdc45ee6021e3dca35a4ce55c65edb347f83790e8dc3c6d25286fe09a'
 earlier=log/'voor-bedingen'
 second=log/'voor-verkoop'
 assert (earlier/'gebouwd.txt').read_bytes()==(second/'gebouwd.txt').read_bytes()
 for file,observer_path in [('bronnen.sha256','tests/decision-audit.test.mjs'),('meting.sha256','tools/decision-audit.mjs')]:
  def signatures(folder):
   return {line.split(maxsplit=1)[1]:line.split()[0] for line in (folder/file).read_text().splitlines()}
  before,now=signatures(earlier),signatures(second)
  assert now[observer_path]==signatures(log)[observer_path]
  assert before.keys()==now.keys() and {k for k in before if now[k]!=before[k]}=={observer_path}
  assert hashlib.sha256((earlier/Path(observer_path).name).read_bytes()).hexdigest()==before[observer_path]
 both=[json.loads(line) for line in (log/'afkoop45/gelijke-registratie.jsonl').read_text().splitlines()]
 assert [(x['name'],len(x['stages'])) for x in both]==[('basis-pariteit',6),('pariteit44',6),('fondsen',10)]
 for row in both:
  assert row['counts']['regels']==sum(f[1] for f in row['files'])
  assert row['counts']['signed']>row['counts']['transfer-proposal']>0 and row['counts']['buyout45']>0
  assert [h for label,h in row['stages']]==[json.loads(line)['hash'] for line in (second/'definitief'/(row['name']+'.log')).read_text().splitlines() if line.startswith('{"stage"')]
 original=json.loads((log/'afkoop45/afkoop-geval-voor.json').read_text())
 current=json.loads((probes/'bedingtoets45.log').read_text())
 assert original['hash']==source10 and current['hash']==worker
 assert [x['requoted'] for x in original['result']]==[7257,8535,780,246]
 assert [x['requoted'] for x in current['result']]==[31210,18480,2770,619]
 for old,new in zip(original['result'],current['result']):
  assert all(new[k]==old[k] for k in ('id','buyer','employer','day','sourceDay','fee','sign','role','clause'))
  assert new['unchanged'] and old['clauseReviewed']==new['clauseReviewed']==old['clause']
 a,b=[x['result'][0] for x in (original,current)]
 assert a['choices'][0][0]==1 and b['choices'][0][0]==19069 and dict(b['choices'])[1]>0
 assert len({x['fixed']['score'] for x in a['strategies']})==1
 assert len({x['fixed']['score'] for x in b['strategies']})>=3
 actual=json.loads((probes/'contractkeuze45.log').read_text())
 assert actual['worker']==worker and actual['original']==source10 and actual['day']==35
 choice=actual['marktEnJeugd']
 assert choice['before']==dict(count=5,fit=4,cash=177.667)
 assert choice['after']['fit']==5 and choice['after']['cash']==choice['before']['cash']
 winner,=choice['after']['gained']
 assert winner['name']=='Hugo Martin' and winner['weekly']==.09 and winner['years']==1
 phone=(probes/'thuiskaart45.log').read_text().splitlines()
 assert len(phone)==4 and len(list((log/'afkoop45/thuis').glob('*.png')))==12
 for i,role in enumerate(['trainer','eigenaar']):
  data=json.loads(phone[2*i])
  assert data['review']==worker and data['source']==source10 and data['role']==role and data['valid']
  assert phone[2*i+1].startswith('OK '+role+' prognose en contract offline')
  assert data['permitted'] and data['cash']==177.667 and not data['block']
  ticket=data['home']
  assert ticket['relief'] and ticket['dates']==7 and ticket['refund']==98.383 and ticket['protected']==28.109
  assert ticket['cost']==3.811 and ticket['appearances']==12 and ticket['gap']<ticket['security']
 for role in ['main','office']:
  assert 'Afkoop '+role in (probes/'doorstroom42.log').read_text()
 # Validate prices against the same three unmodified pre-market mornings.
 source11='1254722231b76f74a792aa25481f7b659355ffb2b57a61ce94607b6df1a0b00e'
 sale=json.loads((probes/'koopruimte45.log').read_text())
 assert sale['source']==source11 and sale['site']==worker
 sample=sale['players']
 assert len(sample)==55 and {p['d'] for p in sample}=={19,26,35}
 assert sum(x['expires45'] for x in sample)==45 and not any(x['duels'] for x in sample)
 assert not any(x['expires45'] and (x['contract']!=1 or x['optie'] or not x['open']) for x in sample)
 day19={p['speler']:p for p in sample if p['d']==19}
 assert day19['Antonio De Santis']['vraag']==892 and day19['Raúl Romero']['vraag']==277
 assert not day19["Eoin O'Brien"]['open'] and day19["Eoin O'Brien"]['contract']==3
 assert any(x['club']=='TOP Oss' and x['fee']==53 for x in day19['Nabil Touati']['voorbeelden'])
 assert any(x['club'].endswith('Wolfsburg') for p in sample if p['speler']=='Emmanuel Addo' and p['d']==35 for x in p['voorbeelden'])
 phone=(probes/'verkoop45.log').read_text().splitlines()
 assert len(phone)==4 and len(list((log/'verkoop45/thuis').glob('*.png')))==6
 for i,role in enumerate(['trainer','eigenaar']):
  data=json.loads(phone[2*i])
  assert data['review']==worker and data['source']==source11 and data['role']==role and data['valid']
  assert data['eligible'] and data['risk']['expires45'] and not data['risk']['available']
  assert data['club']=='Juve Stabia' and data['cash']==-24.308
  assert phone[2*i+1].startswith('OK '+role+' aanbieden na de inschrijving')
 prior=json.loads((log/'verkoop45/voorrecht-voor.log').read_text())
 arrival=json.loads((probes/'voorrecht45.log').read_text())
 assert prior['source']==prior['review']==arrival['source']==source11 and arrival['review']==worker
 assert arrival['before']==prior['before']==dict(club='Juve Stabia',buyer='Levante',day=167,fee=0,bonus=11,weekly=3.038,years=3)
 assert prior['after']['free'] and not prior['after']['registered']
 assert arrival['after']==dict(year=6,day=0,priorFailed=True,free=False,registered=True,weekly=3.038,years=3,remaining=False,valid=True,reload=True)
 assert 'OK dossier na faillissement van vorige club via markt en selectie bij de koper.' in (probes/'voorcontract42.log').read_text()
 finance=(probes/'betaling45.log').read_text()
 assert worker in finance and finance.strip().endswith('Alle controles geslaagd.')
 for role in ['trainer','eigenaar']:
  assert '19 '+role+' Vieira gecontroleerd bod 383000 tekengeld 3000 kas -24308 2804 achterstand 355888 0 betaald verbod false' in finance
  assert '35 '+role+' Vieira gecontroleerd bod 394000 tekengeld 2000 kas -24308 -24308 achterstand 403156 403156 depot verbod true' in finance
 for a in ['Vitesse','Feirense']:
  line='betaald spelers 40697 trainer 1442 kas 71861' if a=='Vitesse' else 'betaald spelers 6521 trainer 885 kas 112594'
  assert sum(x.startswith(a+' ') and line+' achterstand 0 toezicht 1 minimumvergunning true' in x for x in finance.splitlines())==2
 pupils=series45('terugbellen45')
 assert [a['name'] for a in pupils]==['David Cano','Javier Ruiz','Shane Quinn']
 assert all(x['worker']==worker and x['original']==source11 for x in pupils)
 for x in pupils:
  assert x['observed']['offers']==0 and x['ordinary']['decision']==x['observed']['route']
  assert all(not d['bid'] for d in x['days'].values())
 assert pupils[0]['contacts']['decision']=='free' and not pupils[0]['contacts']['held']
 assert pupils[1]['actualOpening']['after']=='stay' and pupils[1]['actualOpening']['reload']
 opening=pupils[2]['actualOpening']
 assert opening['age']==20 and opening['after']=='outside' and opening['reload']
 assert set(opening['invited'])=={'c34','c41'} and opening['due']>0
 assert {x[0] for x in opening['offers']}=={'c41','c171'}
 youth=(probes/'jeugdplaatsing45.log').read_text()
 assert 'offline herladen' in youth and 'echt voorstel vanaf de openingsdag' in youth
 assert len(list((log/'verkoop45/terugbel').glob('*.png')))==4
 oldqueue=[json.loads(line) for line in (log/'opslag45'/'slot-voor.log').read_text().splitlines()]
 newqueue=series45('slotbouw45')
 assert len(oldqueue)==len(newqueue)==2
 for y,(old,new) in enumerate(zip(oldqueue,newqueue),1):
  assert y==new['y']==old['y'] and old['source']==old['review']==new['source']
  assert old['review']=='0e2b1538227f5f2ca5589830c9264fe2f3e40bf74c8be79f770cbe56d61ec4b7'
  assert all(new[k]==old[k] for k in ('raw','opening','scores','previousValid','active'))
  assert old['valid']==old['jsonValid']==old['previousValid']==(y==1)
  assert new['review']==worker and new['valid'] and new['jsonValid']
  assert len(old['incorrect'])==12 and not new['incorrect']
  assert new['active']==len(new['queue'])==3
 assert old['queue']==new['queue']+['c242'] and new['costs']==old['costs']==[376.668]
 rental=json.loads((log/'opslag45/huur-combinatie.json').read_text())
 assert rental['version']==old['source'] and rental['clubs']==272 and rental['returned']
 assert rental['clause']==dict(title=26,europe=15,reason='promotion')
 lyon,=rental['change']
 assert lyon['team']=='c173' and lyon['a']['conditional']==317 and lyon['b']==dict(lyon['a'],conditional=343)
 promises=series45('slotkas45')
 assert len(promises)==2
 for y,(old,new) in enumerate(zip(oldqueue,promises),1):
  assert y==new['y'] and new['review']==worker and new['books']==272
  assert all(new[k]==old[k] for k in ('raw','opening','source'))
  assert new['count']==new['correct']==(140 if y==1 else 135)
  assert len(new['changed'])==(3 if y==1 else 6)
  assert all(v['mark']==v['result']!=v['previous'] for v in new['changed'])
  assert new['former']==(27 if y==1 else 23)
 reread=json.loads((probes/'bouwrij45.log').read_text())
 assert reread['rejected'] and reread['summary'][:3]==[3,0,2] and reread['bytes']>0
 slot,=series45('slotposten45')
 archive=log/'plaatsgeld'
 def load45(name):
  return json.loads((archive/name).read_text())
 priorSlot45=load45('toets-voor.log')
 assert slot==load45('toets-na.log') and slot['review']==worker
 assert slot['source']==priorSlot45['review']==priorSlot45['source']=='7a0b45bdd842ce9549778c78fb523c9a18d39386aa411b279c8955b50ee3c43a'
 assert slot['clubs']==priorSlot45['clubs']==272 and slot['locked']==3460
 assert [priorSlot45[k] for k in ('staff','operations','range')]==[85,42,256]
 assert all(slot[k]==0 for k in ('staff','operations','merit','sponsor','range'))
 earlier=load45('voor.json')
 latest=load45('na.json')
 assert earlier['build']==priorSlot45['review'] and latest['build']==worker
 orig,now=(z['transfers'] for z in (earlier,latest))
 assert len(orig)==len(now)==65
 for field in ('review','reprice'):
  changed=[]
  for a,b in zip(orig,now):
   assert all(a[k]==b[k] for k in ('player','day','bid','id','answer','fee','sign','wage','years'))
   if a[field]['ok']!=b[field]['ok']:changed.append((a['id'],a['player']))
  assert changed==[('c89','Domenico Greco')]
  greco=next(x for x in now if x['id']=='c89' and x['player']=='Domenico Greco')
  assert greco['previous']['ok'] and not greco[field]['ok'] and greco['merit']==180
  assert all(greco[field][k]==-24.568 for k in ('optimism','projected','lower','weighted'))
 goals=load45('doelcontrole.json')
 assert goals['build']==priorSlot45['review'] and len(goals['changes'])==10
 assert [goals[k] for k in ('tested','lost','gained','loss','gain')]==[252,5,5,-13000,11000]
 with (archive/'eindgeld-na.csv').open(encoding='utf-8-sig') as f:costs=list(csv.DictReader(f,delimiter=';'))
 assert len(costs)==len({(x['id'],x['moment']) for x in costs})==1088
 assert Counter(x['moment'] for x in costs)==dict.fromkeys(['164','168','172','172-close'],272)
 assert all(x[k]=='0' for x in costs for k in 'bonusGap sponsorGap meritGap staffGap salaryGap sizeGap delta up down'.split())
 assert (archive/'loonprognose-eind.log').read_text().splitlines()==[f'{day} 0' for day in (147,154,161,164,168,172)]
 patrons=(archive/'publiek-eind.log').read_text()
 assert worker in patrons and 'Dag 164 vast 60 daarvan afwijkend uitgekeerd 0 publiekstoeslag 22527204 onterecht gespreid 0' in patrons
 display=(archive/'mobiel/browser.log').read_text()
 assert worker in display and display.count('OK · clubkas, 3 begrotingen')==6
 assert display.count("'Verplichte overnames na aanbetaling', -640000")==6
 assert len(list((archive/'mobiel').glob('*.png')))==42
 scarce,ample=series45('jeugdmeting44')
 assert scarce['build']==ample['build']==worker and scarce['cash']==17 and ample['cash']==100
 assert {r['years'] for r in scarce['risks']}=={1,2,3,4} and not scarce['weekly']
 assert not ample['risks'] and ample['weekly']==contrast['ample']['weekly']
 assert all(x in (probes/'werkweek44.log').read_text() for x in ['offline herladen','107.000','20.000','87.000'])
 cases=series45('loonherstel44')
 assert len(cases)==20 and len(set((x['day'],x['club']) for x in cases))==20
 assert sum(bool(x['result']['sold']) for x in cases)==11
 hearings={(x['day'],x['club']):x for x in cases}
 assert hearings[112,'Greuther Fürth']['result']['due']==2.608
 for day,team45,amount in [(119,'Greuther Fürth',28.709),(140,'Greuther Fürth',17.662),(147,'Amarante',11.203)]:
  decision=hearings[day,team45]
  assert not decision['before']['loan'] and decision['result']['due']==0 and decision['result']['cash']==amount
 assert hearings[140,'Heist']['result']['due']==29.652
 closing,=series45('eindloon44')
 assert closing['risk']['first']==169 and closing['risk']['peak']==2.65 and closing['offer']['fee']==0
 minutes=json.loads((probes/'minutenraming44.log').read_text())
 assert minutes['spelversie']==worker and minutes['bron']=='164bb7b3ce75b2da149a2e6a1ccdb324ca3e93ff40f1cd6b3c85a828458c05c8'
 for group,n,clubs in [('alle',2558,272),('stabiel',1330,140)]:
  former=minutes['voor'][group]
  current=minutes['na'][group]
  assert current['spelers']==former['spelers']==n and current['clubs']==former['clubs']==clubs
  assert current['werkelijk']==former['werkelijk']
  for metric in ['absoluteFout','kwadratischeFoutWortel']:assert current[metric]<former[metric]
 assert minutes['kleinereFout']+minutes['grotereFout']==2558
 assert draft['later']['peak']==2.275 and other['after']['extra']==3.131 and other['margin']<0
 assert signing['dates'][-1][-1]==-5.406 and signing['priorOfferHonoured']
 restored=(probes/'herstelcasus.log').read_text()
 assert worker in restored and restored.count('betaald true toezicht 5 1')==6
 assert restored.count('rest 0 kas voor en na')==9
 for seller,fee in [('Brescia',61.792),('Heist',26.2),('Oostende',26.2),('Boavista',109.644)]:
  assert any(r.startswith(seller+' tekort ') and 'afkoop '+str(fee)+' ' in r for r in restored.splitlines())
 mobile=(probes/'trainingsbudget44.log').read_text()
 assert 'Training True' in mobile and 'Training False None' in mobile and mobile.count('één boeking gecontroleerd')==2
 benfica=(probes/'eurobegroting44.log').read_text()
 assert all(s in benfica for s in ('De plaatsen zijn nog niet verdeeld','Geen Europees ticket','817.000'))
 assert benfica.count('ongewijzigde toewijzing')==3
 assert all('Krediet bij herbeoordeling '+str(i)+'.' in content for i in range(1,7))
 assert 'Benfica · na een gemist ticket' in content and 'Eén ticket verandert het loonbudget precies één keer' in content
 assert 'aangesloten: 544' in (probes/'begroting44.log').read_text()
 assert all((log/('slotcontrole-'+k+'.md')).stat().st_size>1000 for k in ('hoofd','fin','spelers','markt'))
 assert 'Tekst en eerdere status integraal gelijk 223' in (log/'slotcontrole.log').read_text()
 assert 'Ook offline één gewijzigd bod, nog geen afschrijving' in (probes/'jeugdkeuze44.log').read_text()
 assert 'Na een opheffing is het teruggestorte transferdepot met de gedwongen verkoop voor de boedel' in content
 trace=(log/'auditgrens44.log').read_text()
 assert worker in trace and trace.count('geen nieuw bod bij een ongunstige sportieve beoordeling')==2 and 'Vier risico’s en een betaalbaar alternatief' in trace
 assert all(s in content for s in ('De eerste profaanbieding weegt de betaaldata','Eigenaar behoudt de beperking voor één euro loon','Een afgewezen jeugdcontract verlagen','Training · ook een open voorstel'))
 for name,n in [('basis-pariteit',6),('pariteit44',6),('fondsen',10)]:
  def states(folder):
   return [(z['stage'],z['hash']) for row in (folder/(name+'.log')).read_text().splitlines() if row.startswith('{"stage"') for z in [json.loads(row)]]
  assert len(states(oldlog/'definitief'))==n and states(oldlog/'definitief')==states(history)==states(log/'voor-waarschuwing/definitief')
  assert [k for k,h in states(probes)]==[k for k,h in states(history)]
  if name=='basis-pariteit':assert states(probes)==states(history)
 assert 'Alleen bij tegenvallers rood' in content and 'Eigenaar mag na waarschuwing doorzetten' in content
 for name,n in [('behoud44',49),('bevoegdheden44',47),('praktijk44',20)]:
  with open(d/'data'/(name+'.csv'),encoding='utf-8-sig') as f:assert len(list(csv.reader(f,delimiter=';')))==n+1
 return f"""De installatie met 535 bestanden is opnieuw opgebouwd en vergeleken. Alle 18 verpakkingsproeven, {size} Node-proeven en de ingebouwde browsercontrole slaagden. Daarbovenop zijn {len(web)} browserreeksen en {len(tests)} gerichte controles afgerond. Bovendien volgde beleidproef44 de echte contractkeuze en eerste loonbetaling bij Roda en drie gewone marktdagen bij {team} onder drie verschillende bestuursvoorkeuren. Er is overlap. De 49 eerdere functies, 47 bevoegdheden en 20 praktijksituaties hebben afzonderlijke koppeltabellen.

**SHA-256 van het geteste archief** `{checksum}`

De eerdere poging op 7e1d3b4 eindigde bij S1 dag 28. De 144 uitslagen zijn uitgesloten. Nieuwe gerichte proeven toonden onder meer een fout in de openingsraming, onterecht doorwerkende toestemming van een verkoper, een verouderde huurofferte, schorsingen over de jaargrens en verlies bij verwijderen vanuit een oud venster.

De tweede poging op d57551b eindigde op verzoek vóór de aanvullende prioriteitencontrole bij de laatste volledige meting op S1 dag 14, zonder wedstrijden. Ook hiervan gaat niets mee naar de nieuwe carrière. De 63 prioriteiten en negen extra kredietvragen zijn apart uitgewerkt.

Bij een extra aanroep tussen twee dagen liep alleen de bijwerkdatum van het trainersarchief uiteen. In daggrens44 is elk veld vergeleken vóór en na een gelijke archiefdatum. In pariteit44 is de gehele toestand direct vergeleken bij dezelfde aanroepgrenzen, zonder velden uit te sluiten. De historische verschillen en de hertest zijn apart bewaard.

Opnieuw hersteld vóór deze start zijn onder andere de te vroege lezing van een kredietbedrag bij het zoeken, het gebruik van een eerdere kasstand na betaling, de rente bij verkoop via het postvak en het blokkeren van een termijnbod op grond van € 1 gedekte roodstand bij de verkoper. De bond weegt ook bij herhaalde achterstand een recent uitvoerbaar bod mee. Voor de koper telt de werkelijke beschikbare ruimte. Voor de verkoper ontstaat geen ontvangst zonder een verkoop.

Ook de daaropvolgende bouw e068031 met 1.051 geslaagde speltests bleef buiten de duurproef. Op verzoek is de financiering veranderd. Nieuwe bondsdiensten betreffen facturen. De eerdere loonbijdrage loopt alleen uit bij een bestaande afspraak. De gemeente koopt vrije velduren en beleggers kunnen een aandeel in één jaar vaste mediarechten kopen met daadwerkelijk beschikbaar vermogen. De boekingen, voorlichting en verplichte keuzes van de eigenaar zijn opnieuw gecontroleerd. De oudere uitkomsten staan apart onder voor-gemeente.

Op 897d3f8 waren 1.100 spelproeven geslaagd. Een nadere vergelijking van de financiering liet toch verschil zien tussen de rollen bij ongeopende sponsorvoorstellen, een te hoge raming van de directe kosten van opvolging en besluiten zonder de volledige prijs van de lening. De nieuwe vergelijking onderscheidt de voorlopige limiet, het benodigde bedrag en de definitieve beoordeling. In de volledige herhaling gaven alle 816 sponsorvergelijkingen gelijke cijfers per rol.

Ook 1fa3d1c bleef buiten de duurproef. Bij de extra controle op krediet kon een eigenaar nog tekenen bij een ongedekte verplichting. Een AI-bestuur kon nog automatisch lenen na het sluiten van de boeken. De bank beoordeelt nu ook de betaaldata, de volgende loonronde, de aflossingen en vervanging van vertrekkende basisspelers. In de afzonderlijke stresstest bleven {loans['stressed']['totals']['offers']} voorlopige limieten over. De bank weigerde alle aanvragen met een ongedekte rekening. De proef omvat een echte aankoop van het meerderheidsbelang waar dit mogelijk was. Bij een ledenvereniging is de verwisseling van de rol uitsluitend technisch.

In de combinatieproef met een beleggingsfonds kon een extra speler op dag 18 alsnog het vijfde veldslot vullen. Beide berekeningen speelden dezelfde derde wedstrijd. Voor het afzonderlijke verstekgeval zijn vervolgens alle al aanwezige spelers van die ploeg in de testkopie geblesseerd gemeld. De drie uitslagen, de volledige toestand en twee geïsoleerde jaargrenzen zijn opnieuw gecontroleerd. De duurproef bevat geen van deze ingrepen.

De mobiele bankproef verwachtte in eerste instantie een tekort op dag 1 van S2. Na toetsing van de loonronde was al op dag 3 van S1 geld tekort. Het bedrag van beide tekorten is onafhankelijk getoetst en een aparte vroegste weigering in S2 toegevoegd. De volledige mobiele proef is met de ongewijzigde ZIP opnieuw uitgevoerd. Het eerdere log met de afwijking blijft bij de herhaling bewaard.

De derde poging op e50c9a6 eindigde bij S1 dag 84. De 1.216 uitslagen zijn uitgesloten. De kopie vóór dag 91 hoort bij een onvoltooide stap. Mirandés en Dijon hielden ondanks kredietruimte voorspelbare tekorten van € 3.304 en € 630 over. De hercontrole van de vijf opnames op de bewaarde ochtend van dag 3 omvat 25 loonbetalingen. De goedgekeurde bedragen dekken de uit de getekende contracten bekende piek tot dag 17. De ingreep verhoogt de rente voor twee clubs. Bij de overige drie verandert het bedrag niet. Ook de waarschuwing voor de eigenaar, de nieuwe waardering van reserves, de instemming bij huur en de einddatum van een korte huur zijn opnieuw gecontroleerd. De afzonderlijke diagnose gebruikt 75 te koppelen binnenlandse offertes en 173 eerdere huurtransfers. De herbeoordeling van een prijs voert geen kalenderdag uit.

Op 9e821dc kwam bij MVV door de veranderde waardering van reserves nog één extra naam in de eerder afgewezen groep. De proef onderzoekt ook welke namen na een nieuwe betaaldag of veranderde situatie weer aan bod komen. Op de nieuwe installatie zijn de gevallen opnieuw getoetst. De laatste beoordeling bevat ook het moment van handelen op dag 2, het voorstel van de bank, het vrijwillige mandaat bij het afsluiten van het boekjaar, afgeschermde marktinformatie, de interlandopstelling, het oefenen van een formatie en twee gelijktijdige uitnodigingen voor een jeugdspeler. Bij de eerdere vergelijking van de fondsbesluiten op 5611852 maakten Dender en La Louvière op verschillende momenten een andere keuze. De zes meetmomenten van de aanvullende registratie sluiten aan op de echte volgorde in de korte boekproef. Deze controle blijft apart van de duurproef.

De vierde poging op 5611852 stopte na de laatste complete stand op dag 42 van seizoen 1 met 398 uitslagen. In Dijon kon een vroeg betaalde tekenpremie een loonbetaling in gevaar brengen terwijl een alternatief zonder premie haalbaar was. Bij Mirandés stapelden een scoutingsopdracht en een huurovereenkomst zich op. De controles in tekening44 scheiden het bestaande tekort van de extra last. De landenlijst, kwalificatiecyclus, toelating, Europese uitwerking op tv-rechten en investeerders zijn aansluitend opnieuw gecontroleerd. De nieuwe carrière gebruikt geen uitslagen of invoer uit de afgebroken proeven.

De bevestiging voor een eigenaar miste op de eerste samengevoegde versie een expliciete waarschuwing bij een verwacht jaartekort. Deze fout is hersteld. Er wordt apart gecontroleerd dat een verlies dat alleen bij tegenvallers optreedt geen faillissementswaarschuwing geeft. De extra registratie van de afweging vóór een contract is beproefd in 22 vergelijkingen en een afzonderlijke opslagproef. In elk paar bleef de spelwereld gelijk. De stukken vóór en na die controle staan in voor-waarschuwing en na-herstel.

De vijfde poging op 9f01413 eindigde na de laatste complete stand op dag 28 van seizoen 1 met 144 uitslagen. De voorstand van dag 35 was geen afgesloten meetpunt. Een open voorstel aan een jeugdspeler ontbrak in de betaalplanning bij de verlenging van een andere speler. In de bewaarde situatie bij Darmstadt geven beide afspraken samen € 5.406 tekort op dag 17. De nieuwe inschatting van de speeltijd maakt een aanbod op de oorspronkelijke ochtend bij Darmstadt al sportief onaantrekkelijk. In een afzonderlijke opstelling met een positieve beoordeling toetst de club wel vier looptijden. De vergelijking gebruikt € 17.000 en € 100.000 op de bank. Het later vastgelegde geldige voorstel in de afzonderlijke kopie wordt nagekomen. Dezelfde betaling mag voor een volgende beslissing slechts eenmaal meetellen. Na een weigering tellen de aangeboden voorwaarden en een gewijzigde indicatie van de zaakwaarnemer.

Bij werkelijk betaalde achterstanden werden beperkingen soms te laat herzien. Bij zes van de acht clubs die op dag 18 uit abonnementen konden betalen is dit in de historische dagkopie hersteld. De negen resterende betalingen op dag 20 blijven intact. Bij vier van deze clubs werd daarna een vrijwillige afkoop betaalbaar en toegestaan. Een resterende achterstand van één euro is afzonderlijk beproefd voor eigenaar en bestuur. Ook het uitstellen van extra training en het bewust aanvaarden van risico zijn gecontroleerd. De waarnemersproef van 9f01413 blijft aan die bouw gekoppeld. Op de nieuwe installatie zijn de volledige toestanden met en zonder registratie opnieuw direct vergeleken. Geen van de vijf onderbroken pogingen levert een stand of uitslag aan de volgende proef.

Op de laatste inhoudelijke controle zijn alle 223 opdrachten en de historische statussen rechtstreeks met het bijgevoegde Markdown-bestand vergeleken. De 72 latere eisen staan daarnaast. De controle bij Benfica en de vier gemiste kredietroutes bij koop en huur gaven aanleiding tot nieuwe aanpassingen. Een gemist Europees ticket telt nu ook voor het optimistische budget als nul. Een positief saldo van één euro kan bij gedekte huur of koop niet meer ongemerkt de ruimte doen verdwijnen. De 544 begrotingsregels laten nu ook de roodstandrente apart zien. Alle voorgaande resultaten blijven bewaard in voor-raming en de gerichte vergelijkingen in benfica en markt-herweging.

Poging zes op d4a2d9c stopte na de kalenderstap tot dag 126 van seizoen 1 met 1.770 uitslagen. Eén euro verschil in een advies kon herhaling na een persoonlijke afwijzing weer voorrang geven. Bij Atlético en Carlos Lozano zijn twintig afwijzingen tot en met dag 120 teruggevonden. Ook voorcontracten zijn opnieuw onderzocht. Er is geen tussenstand gebruikt voor de volgende carrière.

Poging zeven op 804c5a1 eindigde na seizoen 1 met 2.252 uitslagen. Vier clubs sloten met onbetaald loon. De oorzaak voor nader onderzoek was een ontbrekend beslismoment voor het bestuur na de vergadering van dag 91. Het onderzoek omvat twintig losse ochtenden en een eigenaar die het advies eerst afwijst. Ook een latere loonbetaling na het verlengen van een contract kon buiten beeld vallen.

Na de vergelijking van geraamde en werkelijk gespeelde minuten op 2.558 spelers is de raming voor een binnenlandse selectie aangepast. In 140 clubs met onveranderde selectie en trainer daalde de gemiddelde absolute afwijking van 17,29 naar 6,66 procentpunt. Bij 353 individuele spelers viel de vergelijking slechter uit. Een plek in de basis wordt nooit voorgeschreven. De herbeoordeling van een oud voorstel voor Antoine Durand eindigt nu bij Roda. Op dag 91 zijn twee afzonderlijke weigeringen met hetzelfde geheugen getoetst.

Bij de eerste uitvoering van international42 op de eerdere 2.45 verwachtte de browserproef nog € 3.342 per week. De nieuwe raming van de speeltijd geeft € 3.353. De afzonderlijke herhaling toetst beide bedragen en alle betalingen op exact dezelfde ZIP. Het oorspronkelijke logboek en het verschil in de proef zijn bewaard.

Poging acht op 5371442 leverde 2.252 uitslagen in S1 en 144 tot de vastgelegde dag 28 van S2. Bij St. Pauli kon het bestuur na de definitieve vijfde plaats nog rekenen op de hoofdprijs. De prijs voor plek vijf was € 180.000. Op de kopie met de overeenkomst van Domenico Greco gaat de optimistische eindraming van plus € 156.219 naar min € 24.568. Van 65 reconstrueerbare overeenkomsten verandert alleen dit besluit. Geen eerder getekend contract is aangepast.

Op 2.45.1 zijn de premiemogelijkheden, doelstellingen, personeelskosten, huurterugkeer, publiekstoeslagen en bedragen op het scherm opnieuw getoetst. In de afsluitproef gaan 85 verschillen bij de staf, 42 bij de algemene kosten en 256 fictieve verschillen tussen scenario’s naar nul. De onafhankelijke vergelijking van 1.088 ramingen op vier momenten geeft geen onverklaard verschil. De controle van lonen bestrijkt 272 clubs op zes dagen. Op twee telefoonschermformaten kloppen alle achttien optellingen, ook na een aanbetaling en bij een trainer die tijdens het seizoen begint. De oude carrière is uitsluitend als invoer voor afzonderlijke tegenproeven gebruikt.

Na een akkoord over een aangepast doel telt ook bij de uitbetaling dezelfde afspraak. De toets voor de combinatie van een open bod en een verlenging bij Dijon is aangepast na herberekening in halve euro’s. Vóór reservering staat € 478 ter beschikking. Na € 1.350 aan lopende verplichtingen ontbreekt € 872. Het eerdere resultaat van € 871 en de herhaling op dezelfde ZIP blijven afzonderlijk controleerbaar.

Poging negen op bc06e89 leverde 2.252 en 2.269 uitslagen op. De eerste nieuwe opening was geldig. De tweede bevatte een verwijzing naar een geannuleerd bouwproject van Famalicão. In 2.45.2 zijn de beide oude jaarafsluitingen los herhaald, telkens op een kopie. Drie verwijzingen bij drie werken, dezelfde € 376.668 aan gemaakte kosten, geen tweede betaling. Chromium hervatte de oude opslag en importeerde de afzonderlijke back-up met alleen de verouderde verwijzing verwijderd. Een dubbel nummer en een dubbele speler werden terecht geweigerd. Bij twaalf trainers per afsluiting is bovendien de oude divisie bepalend gemaakt voor het opschrift van het afgesproken doel. X81 en volgende beschrijven de aanvullende controles op bestuur, markt en berichten.

Poging tien op 68e9785 eindigde na drie afgesloten seizoenen en de eerste dagen van S4. De 6.836 uitslagen blijven afzonderlijk. Bij Moreirense telde de begroting onbespeelbare thuisduels mee en kon het bestuur een betaalbaar alternatief met vijf fitte spelers missen. De raming houdt nu rekening met de eigen bezetting, medische onzekerheid en te betalen premies. Een kort contract kan de teruggave beperken. In de kopie op S3 dag 35 contracteert de markt Hugo Martin. Ook een jeugdaanbod is financieel mogelijk, met een zichtbaar risico. Bij vier vroege doorverkopen kon de koper de afkoopprijs onvoldoende meewegen. Nieuwe schattingen en de waardering van de overblijvende verkoopruimte reageren op het bod. De vier getekende prijsafspraken bleven bij hertoetsing alle vier geldig. Zie X89 en volgende en de afzonderlijke bewijzen in controles/afkoop45.

Poging elf op a07294c is onderbroken met vijf geldige seizoenen en 11.480 uitslagen. Er waren 1.360 aangesloten kasboeken. Op de kopieën kon Juve Stabia na de definitieve beslissing over deelname nog over vier aflopende spelers onderhandelen. Een te lage prijs, afwijzing of onbetaalbare overdracht blijft mogelijk. Vitesse en Feirense betaalden de achterstand bij ontvangst van de bekerprijs. Op de kopie van de jaarzitting sluit De Santis na het faillissement van zijn oude club bij Levante aan voor de getekende periode en het afgesproken loon. Bij jeugdspelers die wachten op een Champions League-ticket is daarnaast de eerste ochtend met zekerheid over plaatsing getoetst. In de tegenproef kunnen twee clubs Shane Quinn een voorstel doen. Dat geeft geen garantie dat hij tekent of blijft voetballen. Zie X96–X101.

Voor 2.46 zijn elf gerichte licentieproeven toegevoegd. De bond gebruikt dezelfde berekening als in de tussenbouw. De schermen maken nu onderscheid tussen een gedekte minstand en een gemiste betaling, tussen een streefdatum en een echte beoordeling en tussen reeds opgelegde puntenaftrek en wat je op de markt mag. Bij N.E.C. kan de bevoegde eigenaar een bankofferte openen en bij een zitting is het haalbare bod zichtbaar in de erkende waarde. De drie offline routes zijn ook op 320, 568 en 390 pixels gecontroleerd. Bij de tussenbouw waren drie oudere meetbestanden niet uitgepakt. De oorspronkelijke foutmeldingen, controlesommen en geslaagde herhalingen zijn bewaard. Alle drie komen in de volledige toets van deze versie opnieuw voor.

De twaalfde poging op 251ab31 is onderbroken bij dag 28 van seizoen 3. In de eerste twee jaren waren 4.521 uitslagen, 544 clubboeken en 104 herstelpunten gecontroleerd. De 144 uitslagen in het derde seizoen horen ook bij die poging. Twee gerichte proeven toonden dat de AI zonder inschrijving geen aanvaarde huur kon afronden of een haalbare verhuur kon aanbieden. De gebruiker kon dat wel. De instellingen van de betrokken clubs in die voorbeelden zijn nagebootst. Een afwijzing na de inschrijving op dag 17 sloot de huurmogelijkheid bovendien pas op de volgende dag. In 2.46.1 gelden de rechten van de verhuurder en de speelkansen van de huurder afzonderlijk. De oude ZIP faalt op drie van de acht controles. De hertoets slaagt voor alle acht. Er is geen reden om de gespeelde wedstrijden uit deze poging aan aangepaste uitslagen toe te schrijven.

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
 s="""# Soccer Stars Leagues 2.46.1 · Hercontrole vóór de tien seizoenen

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
