"""Vergelijk de werkelijke kredietbesluiten en afrekeningen van de korte bankproeven."""
from pathlib import Path
import csv,json,sys
from collections import Counter
home=Path(__file__).resolve().parents[1]
folder=home.parent/'Onderzoek-2.44'
data=folder/'data'
logs=folder/'controles'
first=json.loads((logs/'leningen/voor.json').read_text())
actual=json.loads((Path(sys.argv[1]) if len(sys.argv)>1 else data/'leenproef44.json').read_text())
with open(data/'kredietbesluit44.csv','w',encoding='utf-8-sig',newline='') as f:
 out=csv.writer(f,delimiter=';')
 out.writerow(['situatie','id','club','eigenaarsproef','kas','opeisbaar','voor_limiet','voor_getekend','voor_restant_factuur','limiet','aanvraag','termijn_jaren','eerste_aflossing','rente_hele_looptijd','verwacht_jaareinde','laagste_jaareinde_bank','eerste_tekort_seizoen','dag','tekort','toegestaan_eigenaar','toegestaan_bestuur','werkelijke_opname_ai','restant_na_opname'])
 for key,label in [('opening','Opening'),('day3','Dag 3'),('stressed','Grensfactuur')]:
  pairs=zip(first[key]['rows'],actual[key]['rows'],strict=True)
  for old,r in pairs:
   for col in ['id','cash','dueNow','route']:assert r[col]==old[col]
   q=r['q'];no=q.get('refusal') or {}
   assert r['aiQuote']=='gelijk' and r['borrow9']==r['aiTake']==r['takeLoan44']==r['shown']
   out.writerow([label,r['id'],r['name'],r['route'],r['cash'],r['dueNow'],old['limit'],int(old['borrow9']),old['gapNow'] if old['borrow9'] else '',
      r['limit'],r['asked'],q.get('term'),q.get('due'),q.get('totalInterest'),q.get('end'),q.get('bankMin'),no.get('year'),no.get('day'),-no.get('cash',0) or '',
      int(r['borrow9']),int(r['aiTake']),r['aiWorkingCapital'],r['gapNow'] if r['borrow9'] else ''])
num=lambda n:f'{n:,}'.replace(',','.')
o=first['stressed']['totals'];t=actual['stressed']['totals'];d=actual['day3']['totals']
assert d['differentQuotes']==t['dueStillUncovered']==t['permittedReal']==0
text=f"""## Kan de club ook daadwerkelijk terugbetalen?

De bank maakt eerst een indicatie en toetst daarna de gewenste som. Een grote omzet kan een hoge limiet geven terwijl een kleiner bedrag toch wordt geweigerd. In een aparte openingsproef met de licentiebetaling op dag 1 hadden op dag 3 van de 272 clubs er {d['limit']} een positieve indicatie. Bij {d['unserviceable']} van die clubs strandde de aanvraag van het maximum alsnog. Als alle clubs hun eigen belang volgen, nemen er bij die ene beslissing {d['autonomousAI']} zelf krediet op. De rest kon bijvoorbeeld wachten, zelf betalen of had onvoldoende ruimte. De test rekent geen winst toe aan een niet-gekozen alternatief.

**De dag waarop het geld beschikbaar is maakt uit.** In een tweede kopie kwam bij ieder van {t['clubs']} koopbare clubs met een positieve indicatie een rekening net boven de beschikbare kas plus de toenmalige limiet. Dit zijn afzonderlijke gevallen met een echte aankoop van 51% uit eerder verdiend privévermogen in die proef. In de eerste versie kon een eigenaar in {o['permittedReal']} gevallen tekenen, terwijl er samen € {num(o['sumUncoveredDue'])} op die facturen onbetaalbaar bleef. Een AI-bestuur had de bevoegdheid in {o['permittedAI']} gevallen en vroeg in deze kopieën zelf geen van die leningen aan. Nu vervalt de indicatie bij {t['clubs']-t['limit']} clubs. Bij de overige {t['limit']} wijst de bank de aanvraag af. In geen van deze gevallen krijgt de ene rol meer ruimte.

De tabel kredietbesluit44 onderscheidt de echte aankoop van de technische rolproef bij een club die geen meerderheid kon verkopen. Dezelfde club staat per situatie één keer in de tabel. Een dagelijks besluit van een bestuur is iets anders dan de geïsoleerde vraag of een bank een bepaalde som wil verstrekken. Een lege weigeringsdag bij een limiet van nul betekent dat er al geen offerte mogelijk was. De bedragen zijn in hele euro’s.

| Gerichte proef | Gedrag en reden |
|---|---|
| Twente, € 50.000 rood op dag 21 | Met € 1.000 lenen ontbreekt op dag 23 nog € 43.681. Een inbare vordering van precies dat bedrag op dag 22 maakt de lening mogelijk. Eén euro minder of € 1 miljoen op dag 24 helpt niet tijdig. Zonder vordering kan € 45.000 wel. Dan staat de club direct na de opname nog € 5.000 rood. |
| Roda JC, € 10.000 rood | Een lening van € 10.000 lukt met een tijdige vordering van € 4.720. Bij € 4.719 komt de club op de volgende openingsdag één euro tekort. De eerste jaarafsluiting lukt dan wel. |
| Twente, factuur van € 2.062.000 | Bij € 1.524.368 in kas en € 537.000 krediet ontbreekt op dag 3 nog € 632. Ook de gunstige jaarprognose van € 372.040 is geen betaling. Bij betaling op dag 25 verschuift het tekort door de tussentijdse lonen naar € 1.225. |
| Derby County | De clubraming bij de aanvraag van € 147.000 eindigt op € 17.459. De ongetekende sponsor is geen garantie. Na ondertekening is de jaareindtoets gedekt, maar op dag 3 blijft er € 15.943 tekort. |
| Bastia | Een eerste positieve raming bij € 70.000 krediet garandeert geen aflossing. Rekening houdend met vervanging ontstaat in het achtste aflossingsjaar een tekort van € 16.281. Met € 100.000 meer eigen geld in dezelfde kopie is de lening wel financierbaar. |
| N.E.C., betalingsregeling | Bij € 12.000 tekort en een vaste sponsor van € 218.000 is de eerste aflossing gedekt. Met € 2.475.000 opeisbaar op dag 1 van S3 weigert de bank. Met € 10.000 op die datum kan zij wel instemmen. |

**Wat kost het?** € 100.000 op de rekening-courant van Twente kostte in RL1 € 23 voor één dag bij een inbare vordering van € 1 miljoen. Zonder tijdige dekking was er geen aanvullende ruimte. Een gewone lening van € 100.000 op dag 21 kostte in RL3 € 32 bij volledige aflossing op dag 22. Bij het gebruikelijke schema is het eerste bedrag € 25.000 aflossing plus € 4.828 rente. Over twaalf seizoenen gaat in totaal € 119.568 naar de bank. Vooruitbetalen vraagt voldoende vrije kas. Het wist eerdere rente niet uit. De rente blijft 4% op de rekening en 5,5% op de lening. Deze percentages zijn bestaande spelvoorwaarden. De test toont de afweging, zonder een uitspraak over actuele tarieven van echte banken.

Een negatief saldo mag blijven bestaan. Extra lenen na het sluiten van de boeken kan bij geen van beide rollen. Aflossing en rente blijven ook bij degradatie verschuldigd. Dividend en een tweede gelijktijdige lening zijn uitgesloten. Nieuwe uitgaven, minder publiek of een wegvallende debiteur kunnen alsnog tot betalingsproblemen leiden. Bewijs staat in leenproef44.json, de voormeting onder controles/leningen en de proeven RL, BS, BD, LK en media44.py.
"""
(data/'banktoets44.md').write_text(text)
print('Offertes',d,'Grensfacturen',t)
