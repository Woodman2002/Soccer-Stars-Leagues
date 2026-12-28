"""Combine the frozen preflight, the actual closing evidence and the searchable tables.
Run from the checkout. The report can be opened locally without a HTTP server.
"""
import base64,csv,gzip,html,json,re,subprocess,sys
from collections import Counter
from pathlib import Path
import poort44

root=Path(__file__).resolve().parents[1]
folder=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'Onderzoek-2.44'
data=folder/'data'
docs=root/'docs'/'archief'
version=(root/'VERSION').read_text().strip()
report=folder.parent/f'Soccer-Stars-Leagues-{version}-Onderzoek.html'

def markdown(body):
 # Keep references to code, test names and files inside the text. A
 # downloaded report cannot assume a particular location of the ZIP.
 body=re.sub(r'\[([^\]]+)\]\((?!#|https?://)([^)]+)\)',lambda m:m[1] if Path(m[2]).name in m[1] else f'{m[1]} (`{m[2]}`)',body)
 body=re.sub('^# ', '## ',body,flags=re.M)
 return subprocess.run(['pandoc','-f','gfm-raw_html','--to=html5','--wrap=none'],input=body,capture_output=True,check=True,text=True).stdout
def read(name):return json.loads((data/(name+'.json')).read_text())
def dump(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False).replace('<','\\u003c')
def simple(s):return re.sub(r'(\d)(?=(\d{3})+(?!\d))',r'\1.',str(s))
def get(path):
 if isinstance(path,list):return '\n\n'.join(get(p) for p in path)
 if isinstance(path,Path):return path.read_text().strip()
 return path
def notes(file):
 # Individual judgments are rendered by the points view, not repeated
 # as a single wide text table in each chapter.
 body=(docs/(file+'44.md')).read_text()
 return re.sub(r'^## Controle per nummer\s*','',re.sub(r'^\|[^\n]*\n(?:\|[^\n]*\n)+',lambda m:'' if re.search(r'^\|\s*[A-Z0-9]\d\d\s*\|',m[0],flags=re.M) else m[0],body,flags=re.M),flags=re.M)
def results():
 prior=read('hercontrole-223');extra=read('prioriteiten-72')
 assert len(prior)==223 and len(extra)==72
 end={}
 for source in ['hoofd','fin','spelers','markt']:
  for code,grade,action,evidence,left in poort44.rows(docs/(source+'44.md')):
   assert grade in ['Goed','Deels goed','Onvoldoende','Onbewezen','Niet van toepassing'],(source,code,grade)
   assert code not in end and len(action)>20 and len(evidence)>20 and '[meting]' not in (evidence+action+left),(source,code)
   if grade not in ['Goed','Niet van toepassing']:assert len(left)>12 and re.search(r'laag|middel|hoog|urgent',left,re.I),(code,left)
   end[code]=dict(eind=grade,resultaat=action,bewijs=evidence,actie=left)
 assert set(end)=={x['code'] for x in prior}
 for row in prior:row.update(end[row['code']])
 follow=read('prioriteiten-na')
 assert set(follow)=={x['code'] for x in extra}
 for row in extra:row.update(meting=follow[row['code']])
 for a,name in ((prior,'beoordeling-223'),(extra,'prioriteit-72')):
  (data/(name+'.json')).write_text(json.dumps(a,ensure_ascii=False,indent=1))
  with (data/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as h:
   wr=csv.DictWriter(h,a[0].keys(),delimiter=';');wr.writeheader();wr.writerows(a)
 print('Oordeel',Counter(x['eind'] for x in prior),'mutaties',sum(x['eind']!=x['voor'] for x in prior))
 return prior,extra
titles={
 'eerste-inzet45':'Eerste contract · verwachte en gespeelde minuten','uitstel-bewijs45':'Interlands · oproepen en verplaatste wedstrijden',
 'weekbesluit45':'Achterstallig loon · verkoop of wachten',
 'investeerders44':'Beleggers · aanbod, keuze en afdracht','veldverhuur44':'Gemeente · uren en netto veldhuur','fondsbalansen44':'Vermogen per fondsland',
 'tvmarkt44':'Vaste tv-rechten per land en niveau','tvboek44':'Tv-markt en Europese resultaten','tvafrekening44':'Vaste rechten en tegenprestatie per club',
 'plaatsenboek44':'Landenlijst, beker en deelname per seizoen','kopie44':'Laatste mogelijkheden per beslisdatum','herstartspelers44':'Spelers na een doorstart',
 'biedhistorie44':'Voorcontracten na uitstel',
 'marktduels44':'Gemiste aanwinst en weerzien op het veld','marktinschrijving44':'Nieuwe spelers bij de inschrijving',
 'marktrisico44':'Betaalrisico bij tekenen en latere achterstand','marktpremie44':'Onderhandelen over een tekenpremie',
 'markt44-betaalrisico':'Vóór het bod · extra risico op de betaaldag',
 'opvolgers44':'Doorstroom van 85–89 naar de top','externe-routes44':'Instroom en vertrek bij 79 externe werkgevers',
 'leerlingkeuzes44':'Carrièrekeuzes bij 70+ vanaf de opleiding','spelers44-opleiding':'Van inschrijving naar eerste contract',
 'spelers44-lichtingen':'Vergelijkbare lichtingen','jeugdherhaling44':'Nieuw voorstel na een afwijzing',
 'kredietbesluit44':'Leningen per bedrag en betaaldag','rolverschillen':'Krediet bij gelijk sponsorvoorstel','jaarcontrole44':'Jaarcontrole · aansluiting en prestaties','register44':'Clubregister','clubbeleid-geld44':'Bestuur · kas en financiële ruimte','clubbeleid-markt44':'Bestuur · selectiekeuzes','clubbeleid-veld44':'Bestuur · feitelijke inzet',
 'beleid-trainers44':'Trainerwisselingen','beleid-inzet44':'Inzet en salaris per speler','roosters44':'Competitieplanning en marktniveau','europanetto44':'Europese opbrengst per club',
 'competities43-landen':'Coëfficiënten en nieuwe tickets','competities43-europaduels':'Premies per ronde','competities43-campagnes':'Begroting en Europees vervolg',
 'recettes44':'Opbrengsten per clubjaar','postenboeken44':'Hoofdsom, rente en aflossingen','postenfacturen44':'Factuur en afwikkeling','postenregels44':'Individuele boekingen',
 'verstek44':f'Reglementaire uitslagen · 2.43 en {version}','verzuim44':'Uitval per speler',
 'basis44':'Werkelijke opstellingen en speelminuten','landniveau44':'Land, niveau en periode','cohorten44':'Vaste en wisselende meetgroepen',
 'rang44':'Individuele wisselingen in de beste vijf','bijdrage-vijf':'Uitsplitsing van de verandering','bijdragen44':'Herkomst van de groei',
 'marktvenster44':'Vijfde speler, zesde speler en vacatures','latereinstroom44':'Later onder 55 en vergelijkbare starters',
 'niveauwissels44':'Promotie en degradatie','negen44':'Bijzondere loopbanen','voorcontract44':'Positie na een voorcontract',
 'clubjaren44':'Financiële gezondheid','betaalperiodes44':'Loonachterstanden','dossiers44':'Dossiers na een uitspraak',
 'schuldeisers44':'Schuldeisers','alternatieven44':'Andere keuzes bij herstel','betaaldagen44':'Betaalagenda',
 'transacties44':'Geldstromen','annuleringen44':'Afgebroken bouwprojecten','aansluiting44':'Aansluiting van de clubboeken','herbeoordelingen44':'Controle van de uitspraak',
 'inschrijfkas44':'Kasmiddelen bij inschrijving','reeksen44':'Aaneengesloten perioden','toezicht44':'Financieel toezicht','panel44':'Financiële groepen',
 'financien':'Kas, kosten en inkomsten','markt44-trechter':'Van belangstelling naar bod','markt44-inschrijving':'Gevolgen van het selectieplan',
 'markt44-voorcontract':'Rechten vóór contracteinde','markt44-huurkeuze':'Keuze voor huur','markt44-prijs':'Waardering en biedingen',
 'markt44-vrije_instroom':'Binnenkomst van vrije spelers','markt44-loonparen':'Salaris bij verlenging','markt44-doorverkoop':'Doorverkoop',
 'spelers44-wereld':'Wereldtop','spelers44-kwaliteit':'Verdeling spelkwaliteit','spelers44-leeftijd':'Generaties','spelers44-grenzen':'Nieuwe en weggevallen toppers',
 'spelers44-interlands':'Interlands','spelers44-landen':'Oproepbaarheid','spelers44-uitstroom':'Uitstroom','spelers44-extern':'Werkgevers buiten de acht landen',
 'spelers44-schoolbudget':'Budget van de opleiding','spelers44-grensverkeer':'Internationale transfers','spelers44-vergelijking':'Vergelijkbare trainingsgroepen',
 'behoud44':'49 eerdere functies','bevoegdheden44':'47 handelingen','praktijk44':'20 praktijksituaties','doorstart-prioriteit44':'Korte doorstartproef',
 'doorstart-betaaldagen-2.44':'Betaaldagen na doorstart','deelname44':'Inschrijving','pakketten44':'Gecombineerde voorstellen',
}
legends={
 'plaatsenboek44':'De eerste datum geeft de afgesloten lijst. De tweede geeft het seizoen waarin de plaatsen worden verdiend. De derde geeft de Europese deelname. De inschrijving van seizoen 11 valt buiten de meting.',
 'markt44-betaalrisico':'Een afweging van een mogelijk contract is nog geen bod. Het berekende tekort kan later veranderen, bijvoorbeeld na een verkoop.',
 'tvboek44':'De verandering door Europa geldt alleen voor het vaste landelijke deel. Het scherm vergelijkt de hele vaste prijs, inclusief het bereik van de club.',
 'investeerders44':'Een bod staat bij het jaar waarin het werd uitgebracht. De werkelijke opbrengst van het fonds is dezelfde afdracht die de club het volgende jaar betaalt. Een lege afrekening kan nog openstaan.',
 'kredietbesluit44':'Gerichte proeven in euro. De eigenaar tekent in een aparte kopie. De kolom werkelijke opname AI toont de eigen beslissing van het bestuur bij deze proef. De mogelijke lening hoeft niet te zijn aangevraagd.',
 'verstek44':'In de elf eerdere regels blijft een ontbrekende tegenstander of score onbekend. Filter op herkomst om alleen de eerdere gevallen te zien.',
 'register44':'Van de ene opening naar de volgende. Eén rij per club en jaar.',
 'landniveau44':'De vaste groep volgt de clubs uit S1. De actuele groep gebruikt de opening van het desbetreffende seizoen.',
 'basis44':'Elke regel is één club in één gespeelde wedstrijd. Bij de namen staat eerst de rating, daarna de speelduur in wedstrijdminuten.',
 'behoud44':'De oorspronkelijke uitspraken en het nieuwe onderzoek zijn afzonderlijk aangegeven.',
 'rang44':'De wisselingen verklaren samen exact de verandering van de beste vijf in eigendom waar beide vijftallen compleet waren.',
}
def tables():
 entries={}
 for name,label in titles.items():
  file=data/(name+'.csv')
  if not file.exists():continue
  with file.open(encoding='utf-8-sig',newline='') as f:raw=list(csv.reader(f,delimiter=';'))
  if not raw:continue
  assert all(len(r)==len(raw[0]) for r in raw),name
  if name=='register44':
   # Show the season and the club name before the country and code.
   order=list(range(len(raw[0])))
   order[1],order[2]=order[2],order[1]
   raw=[[r[i] for i in order] for r in raw]
   assert len(raw)==2721
  if name=='verstek44':assert sum(r[0].startswith('2.43') for r in raw)==11
  packed=base64.b64encode(gzip.compress(dump(raw).encode(),compresslevel=5,mtime=0)).decode()
  entries[name]=dict(label=label,n=len(raw)-1,note=legends.get(name,'De volledige tabel staat ook in het afzonderlijke meetarchief.'),body=packed)
 return entries

groups=[dict(zip('0FEMPCKAT',['001–123 · Bestaande punten','F · Financiën','E · Economie','M · Markt','P · Spelers','C · Clubs','K · Competities','A · Gelijkheid en bediening','T · Eindproef'])),
 dict(zip('1234567',['1 · Financiën','2 · AI-clubs','3 · Clubontwikkeling','4 · Generaties','5 · Markt','6 · Vrijheid','7 · Roodstand en krediet']))]
def build(checks,extra,summary,stats,chapters,tab):
 sections=[];topics={}
 for key,title,body in chapters:
  topics[key]=title
  source=get(body)
  assert '[meting]' not in source and source.strip(),key
  sections.append('<section id="'+key+'"><article>'+markdown(source)+'</article></section>')
 metrics='<div class="metrics">'+''.join('<div><b>'+simple(v)+'</b><span>'+html.escape(k)+'</span></div>' for k,v in stats)+'</div>'
 page=(root/'tools/verslag44.html').read_text()
 for key,replacement in [('VERSION',version),('STATS',metrics),('SUMMARY',markdown(summary)),('CONTENT','\n'.join(sections)),('JS',(root/'tools/verslag44.js').read_text()),('JSON',dump(dict(checks=checks,priorities=extra,groups=groups,topics=topics,tables=tab)))]:
  assert '@@'+key+'@@' in page
  page=page.replace('@@'+key+'@@',replacement)
 assert not re.search(r'@@[A-Z]+@@',page)
 report.write_text(page)
 print(report,report.stat().st_size,len(tab),'tabellen')

def main():
 checks,extra=results();tab=tables()
 assert {'register44','investeerders44','veldverhuur44','fondsbalansen44','verstek44','basis44','landniveau44','bevoegdheden44','markt44-trechter','spelers44-wereld'}<=set(tab)
 years=[json.loads(line) for line in (folder/'controles/sim.jsonl').read_text().splitlines() if line.startswith('{')]
 results10=[r for r in years if r.get('finished')]
 assert [r['year'] for r in results10]==list(range(1,11))
 stats=[('wedstrijden met uitslag',sum(r['games'] for r in results10)),('clubboeken',sum(r['clubBooks'] for r in results10)),('faillissementen',sum(r['closures'] for r in results10)),('beoordeelde punten',len(checks)+len(extra))]
 chapters=[
 ('beleid','Clubbeleid',[data/'bestuur44.md',data/'bestuursproef44.md',data/'beleid-geld44.md',data/'beleid-markt44.md',data/'beleid-veld44.md']),
 ('financien','Geld en herstel',[data/'economie44.md',data/'weekbesluit45.md',data/'posten44.md',data/'slotgeld-na.md',notes('fin')]),
 ('financiering','Gemeente en beleggers',[data/'tvmarkt44.md',data/'tvboek44.md',data/'keuze-belegger.md',data/'financiering44.md']),
 ('krediet','Krediet',[data/'krediet-na.md',data/'banktoets44.md', (docs/'44/prioriteit-krediet.md').read_text().split('## Rekenproef')[-1].join(['## Rekenproef',''])]),
 ('loopbanen','Clubontwikkeling',[data/'loopbanen44.md',data/'clubs-na.md']),
 ('markt','Transfers',[data/'markt44.md',data/'marktgevolgen44.md',data/'biedhistorie44.md',data/'marktbesluiten45.md',docs/'44/huurweging.md',notes('markt')]),
 ('generaties','Spelers',[data/'spelers44.md',data/'opvolgers44.md',data/'jeugdherhaling44.md',data/'spelers-verdieping45.md',docs/'44/minutenraming.md',notes('spelers')]),
 ('wedstrijden','Competities',[data/'competitie-na.md',data/'plaatsenboek44.md',docs/'44/bekertickets.md',data/'duels44.md']),
 ('bediening','Spelen en beheren',[data/'bediening-na.md',docs/'keuzes-2.44.md',data/'prestaties44.md']),
 ('grenzen','Spelregels',[docs/'grenzen-2.44.md',docs/'44/aanvullend.md']),
 ('historie','Eerder bewijs',[data/'ae44.md',*[docs/f'44/{k}-voor.md' for k in ('fin','markt','spelers','hoofd')]]),
 ('methode','Verantwoording',[data/'verantwoording.md',folder/'controles/Leeswijzer.md'])]
 build(checks,extra,(data/'overzicht.md').read_text(),stats,chapters,tab)
if __name__=='__main__':main()
