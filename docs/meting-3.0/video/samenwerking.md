# Samen een huurplaats onderzoeken

> Dit is een eerder ontwerponderzoek. De latere keuze van de opdrachtgever staat in de [aanvulling over clubs en beloften](clubs-en-beloften.md). De spelversie gebruikt het bestaande overleg over jonge spelers. Een afzonderlijke gezamenlijke scoutingsopdracht vervalt.

**VID-19-03 · Onderzoek en ontwerp voor 3.0.** Mijn advies is een afspraak over één concrete speler die beide clubs willen onderzoeken. Laat de verhuurder nagaan hoeveel concurrentie zijn speler bij de andere club zou hebben. Laat de mogelijke huurder zelf de kandidaat beoordelen. Beide clubs betalen hun eigen onderzoek, krijgen elk een vertrouwelijk rapport en spreken af wanneer ze elkaar laten weten of ze verder willen. De prijs van de huur en de rechten van de speler blijven vrij onderhandelbaar.

De [opname van 13.41.37](README.md) noemt tussen 00:00 en 01:40 een moederclub en een satellietclub als voorbeeld van een interessante carrièrekeuze. De [werkopdracht](../../werkopdracht.md) vraagt bij VID-19-03 om de wederkerigheid, kosten, voordelen en beëindiging te onderzoeken. De algemene instructie ‘Wat moet je bouwen en wat moet je toetsen?’ en 12-18 houden nieuwe contractvormen apart. In dit onderzoek zijn alleen de al aanwezige onderdelen in het spel beproefd. Er is geen nieuwe afspraak in een carrière vastgelegd.

## Wat de clubs nu al aan elkaar hebben

| Eerder punt | Aangetroffen gedrag | Gevolg voor het ontwerp |
| --- | --- | --- |
| 12-08, 19-11, 19-13 | [Prijzen](../../../src/world/prices.js) gebruikt in `bond28` de handel, de rivaliteit en de huurervaringen in beide richtingen. [Verhuur](../../../src/world/loans.js) weegt in `settle27` onder meer inzetbare minuten, gemaakte afspraken, groei en bijstelling na overleg. Het gewicht van ervaringen neemt met de jaren af. | Een nieuwe gesprekspartner krijgt geen korting of extra vertrouwen voor een handtekening. Een slechte ervaring kan door later goed werk worden hersteld. |
| 12-01, 12-03, 12-07, 12-17, 12-21, 12-30, 12-36, 12-37 | Bij een uitgaand voorstel bepaalt `loanDestinations` welke clubs in aanmerking komen. Verhuren kan direct. In de [zoekroute van AI-clubs](../../../src/world/deals/verhuur.js) wegen bekende namen, andere kandidaten, vrij besteedbaar geld en het eerdere contact mee. Bij gelijktijdige voorstellen vergelijkt `matches42` de voorkeuren. | Samen zoeken moet een ontbrekend contact of een echte onzekerheid oplossen. Een vaste voorkeurspositie zou deze afweging verdringen. |
| 14-02 t/m 14-05, 14-09 t/m 14-12 | [Scouting](../../../src/world/career.js) biedt een clubbezoek en een individuele reis. De club betaalt bij vertrek. Een bezoek betreft een steekproef van de profselectie, gesorteerd met openbare speelervaring. [Werving](../../../src/world/recruitment.js) onderscheidt bekendheid met een naam van de inschatting van diens niveau. | De huurder kan zelf een voorgestelde naam beoordelen. De verhuurder kan de concurrentie inschatten. De dossiers blijven gescheiden. Geen exact oordeel over de toekomstige opstelling. |
| 12-18 t/m 12-20, 12-37 | De [huurafrekening](../markt/huur.md) en [bevoegdheden bij huur](../../huurmandaat-3.0.md) regelen loonaandeel, teruggave, opzegrecht, kooprecht, verplichtingen en de feitelijke terugkeer. | Het eindigen van het onderzoek kan nooit de huur beëindigen. Ook een eerder aangegane koopverplichting blijft geldig. |
| 29-06, 29-07, 29-10, 31-11, H-A04 | [Belangen](../../../src/world/deals/clubwaarde.js) toetst in `linked21` combinaties van aandelen, fondsbelangen en werk met zeggenschap bij een andere club. [De verantwoordelijke club](../../../src/world/deals/eigenaarschap.js) en het nog geldige kantoor bepalen de toegang. | Controleer beide clubs vanuit de actuele wereld, ook bij hervatten, ontslag, overdracht, een open venster en een bericht van gisteren. |

In de meegeleverde Kaatsvoetbalversies 17.0 b1 en 18.0 b2 heb ik in de leesbare bronbestanden op Nederlandse en Engelse termen voor samenwerking en moeder-, dochter- en satellietclubs gezocht. De verwijzingen naar samenwerking in `talk16.js` gaan over personen. In versie 18 scheidt `k13transfer.js` onder meer de bereidheid van de speler, de mogelijkheid om te huren en het afronden van de huur. De bruikbare les is dat ieder besluit apart valt uit te leggen. De tekstzoekactie leverde geen aantoonbaar model van een overeenkomst tussen moeder- en satellietclub op. Daarmee zijn andere benamingen of routes in die spellen niet uitgesloten.

## Praktijkproef met PSV en Hannover 96

Op dag 0 van spelwereld 23901 kan PSV de negentienjarige Wout de Vries verhuren met een half loon voor de huurder en zonder koopoptie. Bij 45 mogelijke bestemmingen geeft de herkenningsfunctie van de AI bij 14 clubs een bekende naam terug. Hannover 96 behoort tot de andere 31. Dat is een grens in de eigen zoekroute van de club. Het zegt niets over de zichtbaarheid van zijn openbare profiel voor een gebruiker.

Bij een rechtstreekse verhuur op een kopie betaalt Hannover € 267.000 aan PSV. Het weekloon is € 4.800, dus elk draagt € 2.400 per week. In een aparte grensproef met een rechtstreeks ingesteld belang van 1% in elk van beide clubs weigert het spel diezelfde verhuur.

Voor de onderzoekers is op een tweede tak de volgende situatie nagebootst. PSV stuurt een scout op clubbezoek. De AI van Hannover krijgt de naam als tip voor haar bestaande opdrachtkeuze. Dat laatste is een ingreep in de proef. Deze clubs spreken dat contact momenteel niet zelf af.

| Club | Werk | Eigen uitgave | Bezetting en resultaat |
| --- | --- | ---: | --- |
| PSV | Bezoek aan Hannover | € 1.199 | Eén van drie plaatsen gedurende acht dagen. Zeven profs in het eigen verslag, in dit geval de hele selectie. |
| Hannover 96 | Wout de Vries gericht beoordelen | € 430 | Eén van twee plaatsen gedurende vijf dagen. De informatie over zijn huidige niveau stijgt van 62% naar 97%. |

Samen kost dit € 1.629 en dertien dagen inzet van twee scouts, met acht verstreken kalenderdagen bij gelijktijdige start. Het zijn onkosten van de scouts. Er gaat geen geld naar de andere club. Op een kopie annuleert PSV de reis meteen na vertrek. De plaats komt vrij, de € 1.199 blijft betaald en de tweede annulering doet niets.

**Een tegenvoorbeeld.** Op dag 8 schat Hannover hem met de tip en het onderzoek in als ‘Veelzijdig’. Op dezelfde dag zonder deze waarnemingen is het oordeel ‘Allrounder’. In beide gevallen schat de club het niveau op 71 en de mogelijke inzet afgerond op 99,9%. De interne vergelijking voor de speler komt beide keren op 1.259 minuten elders. De prijs is in beide gevallen € 257.000. Wie met dag 0 vergelijkt zou € 10.000 aan besparing kunnen toeschrijven aan het onderzoek. Ook bij de controle op dezelfde datum zonder rapport is die lagere prijs er. Zowel de handelsrelatie als het gemeten huurvertrouwen blijven nul. De proef zet de dagen rechtstreeks vooruit en speelt geen wedstrijden.

Nog een tegenvoorbeeld is een verzoek op dag 22. Dan zijn de twee opdrachten afzonderlijk mogelijk, maar op dag 27 en 30 is de vroege transferperiode al voorbij. Zij loopt tot en met dag 26. De gewone verhuur op dag 27 is in de proef geweigerd. De latere transferperiode vanaf dag 164 vergt opnieuw een controle op beschikbare wedstrijden en contractduur.

## Wanneer is een afspraak de moeite waard?

Bij een al bruikbaar voorstel zoals het eerste bod van Hannover zou ik de directe route behouden. Een verplichte gezamenlijke reis voegt daar tijd en kosten aan toe. Een speler die nog buiten de eigen zoekopdracht valt of een vacature achter een onduidelijke bezetting kan wél aanleiding zijn om de tijd vrij te maken.

**Mijn voorkeur is één vrijwillig onderzoek met een afgesproken antwoorddag.** De nieuwe informatie voor de verhuurder is of de andere club op dat moment daadwerkelijk een rol ziet, en welke soort rol zij wil bespreken. De huurder krijgt een concrete voordracht en weet dat de werkgever over verhuur wil praten. Beide partijen kunnen hun eigen waarnemingen naast het antwoord leggen. Een scoutbezoek alleen levert dat wederzijdse antwoord nu niet op.

Er is een belangrijke technische grens. `pathway42` en `minutes42` gebruiken voor de interne afweging van de speler de bezetting van de beoogde ploeg. Een clubbezoek verandert die bezetting niet. De verhuurder moet een eigen inschatting kunnen maken met zijn openbare gegevens en zijn eigen rapporten. Toon hem de waargenomen concurrenten, eventuele ontbrekende informatie en de uitgesproken rol. Geef hem geen intern berekende minuten, zekerheid over een opstelling of geheime cijfers van de andere club. Als deze inschatting in de praktijk geen andere beslissing mogelijk maakt, laat dan het gezamenlijke onderzoek achterwege en bied alleen een vrijblijvend gesprek via de bestaande routes aan.

Een vaste jaarlijkse bijdrage, een eerste recht op transfer, exclusieve plaatsing of automatische speeltijd zou veel verder gaan. De betalende club zou een andere club kunnen subsidiëren of talent buiten bereik van andere bieders houden. De ontvangende trainer zou minder ruimte krijgen om een eigen jeugdspeler te kiezen. Mijn advies is zulke rechten buiten deze afspraak te houden. Een goede ervaring kan via de bestaande regeling later doorwerken, ook als clubs in een volgend seizoen van rol wisselen.

## Zo kan de keuze verlopen

1. **Voorstellen.** Via Club → Selectie of bij de eigen speler via Verhuren kan een bevoegd kantoor één kandidaat en een beoogde rol voorstellen. Een geïnteresseerde huurder kan ook zelf beginnen. Toon beide clubnamen, de eigen rol, de mogelijke terugkomstdag, het aantal bezette plaatsen, de resterende marktdagen en de eigen uitgave. De gewone huur, zelfstandig onderzoek en afzien blijven bereikbaar. Vóór instemming geeft een voorstel geen toegang tot een dossier en zet het geen geld of speler vast.
2. **Beoordelen.** De andere club kan weigeren of een andere rol bespreken. De speler mag aangeven dat hij geen belangstelling heeft. De persoonlijke onderhandelingen volgen later. Bij ieder nieuw voorstel worden alleen de laatst overeengekomen gegevens gebruikt. Twee bestaande actuele rapporten of een al lopende reis zijn reden om bestaand werk te benutten. Als er geen extra werk nodig is, volstaat het gesprek. Een bestaande opdracht mag nooit opnieuw worden betaald.
3. **Opdracht geven.** Beide clubs bevestigen hun eigen concrete werk en prijs. Toets op het beslismoment opnieuw of ze bevoegd zijn en de tijd, het geld en de capaciteit nog beschikbaar hebben. Een duurder geworden reis of gewijzigde termijn vraagt nieuw akkoord. Verwerk de twee starts samen zodat een afkeuring bij de tweede club geen afschrijving bij de eerste achterlaat. Gebruik dezelfde scoutkosten en boekingsregels als nu.
4. **Antwoorden.** Op de afgesproken dag kan ieder ‘Verder praten’, ‘Andere rol voorstellen’ of ‘Stoppen’ kiezen. Een reactie kan ook uitblijven. Laat de afspraak dan verlopen op de vooraf getoonde uiterste dag. Eén bericht op de juiste clubbalie volstaat. Geef een concrete reden waar die gedeeld mag worden. De uitgesproken rol blijft een intentie totdat er een gewone bindende afspraak ligt.
5. **Onderhandelen of eindigen.** Bij twee positieve reacties opent het gewone huuraanbod met de actuele begroting, overige biedingen, loonaandeel en contractvoorwaarden. Beide clubs en de speler kunnen alsnog weigeren. Intrekken voor vertrek kost niets. Na vertrek kan elk van de clubs het overleg eenzijdig stoppen. Alleen de betalende club beslist of haar begonnen reis doorgaat. Een annulering geeft de eigen plaats één keer vrij en geeft geen reiskosten terug. Een getekende huur blijft zelfstandig gelden.

Op een smal scherm zou ik bijvoorbeeld tonen “PSV onderzoekt de concurrentie bij Hannover 96. Eén scout is acht dagen weg. Je betaalt nu € 1.199 uit de clubkas. De reis wordt bij annuleren niet terugbetaald.” Laat het eigen besluit voorafgaan aan ‘Opdracht geven’. Een tweede scherm met de uitkomst bewaart de weg terug naar de gekozen club en de selectie. In het openbare clubprofiel horen geen namen van verborgen kandidaten of lopende afspraken.

## Voorkom ongewenst voordeel

| Risico | Grens die vóór inbouw getoetst moet worden |
| --- | --- |
| Een bekende club herhaaldelijk uitnodigen om haar kas of scouts te bezetten | Een uitnodiging alleen reserveert niets. Een AI-club overweegt de tip binnen haar normale contacten, vergelijkt met eigen jeugd, aankoop, andere huur en wachten en beslist zelf over de reis. Combineer dezelfde open aanvraag per speler en clubpaar, ook als beide tegelijk beginnen. Een gewijzigde weergave, herhaling of omgekeerde volgorde geeft geen tweede poging met een nieuwe kansuitslag. |
| Instemmen en direct afzeggen om de ander op kosten te jagen | Start alleen onderzoek dat voor de betalende club zelfstandig nuttig blijft als de ander onmiddellijk vertrekt. Vergelijk met de eigen lopende dossiers en de kans dat het doel al bereikt of onhaalbaar is. Een nieuwe uitnodiging voor dezelfde speler, een andere rol of een andere aanbieder is op zichzelf geen aanleiding voor een tweede reis. Toets ook een reeks verschillende namen van één club. |
| Gratis kennis of gratis vertrouwen verzamelen | Deel alleen de vrijwillig genoemde speler, intentie, globale rol en antwoorddatum. Geen dossier, geheime ondergrens, medische datum, concrete biedingen van derden of achterliggende reden van de speler zonder toestemming. Een tip verhoogt de kenniswaarde niet. Herhalen, weigeren en annuleren veranderen de handels- of huurscore niet. |
| Geld, spelers of verplichtingen doorsluizen | Geen vergoeding tussen de clubs, voorrang, extra inschrijfplaats, kunstmatige opleidingsbonus of vrijstelling van licentie, loon of kooprecht. Toets de verschuldigde bedragen vóór vertrek. De huurder mag bijvoorbeeld nog steeds een volledig door de verhuurder betaalde vijfde speler via de gewone weg zoeken als een betaalde reis onhaalbaar is. |
| Misbruik via een eigen club en een werkgever | Toets `linked21`, bevoegdheid en kantoor bij het beginnen én verwerken van elke stap. Toets ook een later verworven belang en verlies van de meerderheid. Laat geen mens beide antwoorden geven. Een volledige of gedeeltelijke doorgeefroute via een derde club levert geen gegevens of rechten op. Iedere partij heeft alleen toegang tot het eigen onderzoek. |
| Wisseling van trainer, vertrek speler, faillissement of doorstart met hetzelfde clubnummer | Trek oude opdrachten tot tekenen in. Een geldige lopende scoutreis en het dossier blijven bij de betalende club. Voor de samenwerking stopt de toegang tot contact bij een ongeldige deelnemer. Een herstart erft geen oude toestemming. Bij een al getekende huur gelden uitsluitend de bestaande bepalingen en afrekening. |
| Voorkruipen of een kandidaat blokkeren | Een gesprek mag een ander bod of een vrije keuze van de speler nooit blokkeren. Verwerk een echt bod via de geldende route. Een afzonderlijk onderzoek kan de transferperiode niet verlengen. De laatste beschikbare plaats, betaling en vrijgave mogen maar één keer worden gebruikt. |
| Verschil tussen mens en AI | De zoekroute in `deals/verhuur.js` selecteert voor die ronde zelfstandig beheerde teams. De bestaande AI kiest individuele bezoeken via `aiObserve`. Voor een wederzijds bezoek ontbreekt een gezamenlijke route. Toets mens als verhuurder, mens als huurder en twee AI-clubs, met dezelfde kosten en bevoegdheden en zonder overname van de gebruikerskeuze bij doorspoelen. |

## Benodigde toets bij een eventueel vervolg

* Vergelijk op dezelfde datum een directe verhuur, alleen een tip, twee losse scoutreizen en de wederzijdse afspraak. Leg per club vast welke speler of andere keuze buiten beeld bleef door de betaalde tijd. Vergelijk ook een te dure reis, gemiste deadline, teruggetrokken speler, overbodige reserve en een betere derde bieder. Gebruik echte gespeelde minuten en ontwikkeling om achteraf de verwachting te beoordelen.
* Volg een afwijkend clubadvies en een weigering door de speler. Toets de beslisdatum en tegenbiedingen bij omgekeerde clubvolgorde. Controleer dat een tekenbevoegde bij elke club zelf beslist. Geen automatische versterking van rijkere clubs, verlies van eigen talent door een vaste afspraak of opgelegd evenwicht. Dit sluit aan bij G-03, G-07 t/m G-09, 21-17, 21-21 en 32-14.
* Test annuleren aan beide kanten vóór en na vertrek, gelijktijdig antwoord, dubbele klik, herladen, oude opslag zonder aanvraag, export en import, het wisselen van kantoor en een al getekende huur. Controleer dezelfde verplichting op de kalender, in de inbox en bij de club, ook offline op telefoonformaat. Gebruik één gebeurtenis per betekenisvolle beslissing, geen dagelijkse kopieën.
* Bewaar alleen een verwijzing naar de twee clubs, kandidaat, rol, termijn, besluiten en bestaande reizen. Als rekenvoorbeeld omvat `[1,0,8,"c0","c90","pzkh4cl-8","basis",2,1199,430]` 49 bytes in compacte UTF-8-JSON. Een lijst van 272 van zulke voorbeelden omvat 13.601 bytes. Dat is een illustratie zonder extra identificatie, versies, controles en berichten. Het is geen gemeten bestandsgrootte van de nieuwe functie en geen limiet. Benut de bestaande selectie van contacten. Met 272 clubs zou een aparte dagelijkse vergelijking van elk paar al 36.856 paren kosten vóór het bekijken van kandidaten. Meet tijd en opslag op een bewaarde carrière.
* De aanpak verdient pas een plaats in het spel als de informatie of het geplande overleg een aantoonbaar nuttige keuze oplevert boven bestaande losse reizen en directe huur. Er is in deze proef geen extra groei, werkelijke speelminuut, kaswinst of hogere kans op een overeenkomst bewezen.

## De bestaande werking herhalen

Node 24.22.3, gebouwde werkversie 3.0, SHA-256 van `dist/site/world/game-worker.js` bij deze proef `edada7d1cd2ff8f4563662ce81ec09db203b1478a0dc86410d00afd85abcc988`. De negen bestaande testbestanden slaagden samen voor alle 72 gevallen. Ze controleren onder meer clubrelaties, scoutkennis, geld, dossieroverdracht, concurrerende huurvoorstellen, beëindiging en bevoegdheden. De voorgestelde afspraak bestaat nog niet en valt buiten deze tests.

```bash
node --test --test-concurrency=1 tests/{clubrelatie49,scouting49,scoutkas49,scout-handover42,loan-choice,loan-path42,huurzonderlast27,huurafrekening49,marktrecht31}.test.mjs
```

De volgende afzonderlijke proef gebruikt de gebouwde spelmotor in de projectmap. De kopie met belangen is uitsluitend een controle van de bevoegdheidsgrens. Op de dagen zonder andere beslissingen wordt de AI de kandidaat voorgelegd tot zij een opdracht start. De speler wordt op deze tak niet verhuurd.

```bash
node --input-type=module - <<'JS'
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_loans:L,world_deals:D,world_prices:P,world_recruitment:R,world_market:M,core_players:Q,talent29:T}=await engine();
const w=C.createWorld('c0',23901),a=w.teams.c0,b=w.teams.c90;
const p=a.roster.find(x=>x.id==='pzkh4cl-8');
const x=L.loanDestinations(w,p.id,.5,false);
const quote=(t,u,target)=>{
  const {price,days,reason}=T.quote(w,t,u.country,target);
  assert.equal(reason,'');
  return [Math.round(price*1000),days,T.capacity42(t)];
};
console.log(a.name,b.name,p.name,Q.wage(p)*1000);
console.log(x.length,x.filter(y=>R.known42(w,y.t,p,a)).length,
  R.known42(w,b,p,a),R.report9(w,b,p).confidence);
console.log(quote(a,b,false),quote(b,a,true));
const c=structuredClone(w);
assert.ok(L.lend(c,p.id,b.id,.5,false));
console.log((c.teams.c0.cash-a.cash)*1000,(c.teams.c90.cash-b.cash)*1000);
const z=structuredClone(w);
z.owner21??={};
z.owner21.portfolio={[a.id]:{pct:1},[b.id]:{pct:1}};
assert.ok(D.linked21(z,a.id,b.id));
assert.ok(!L.lend(z,p.id,b.id,.5,false));
const initial=a.cash,other=b.cash;
assert.ok(T.start(w,b.country,'aim',null,0,{rival49:b.id}));
const f=structuredClone(w);
assert.ok(T.cancel42(f,0));
assert.ok(!T.cancel42(f,0));
assert.equal(f.teams[a.id].cash,a.cash);
const plan=R.plans14(w,b);
for(w.day=0;w.day<=8;w.day++){
  if(!b.mission29&&!b.scoutReports42?.length)
    T.aiObserve(w,b,{p,seller:a,fee:0,reserve:0},plan);
  T.reviewAI(w,b);
  T.complete(w);
}
console.log(w.reports15[0].rows.length,b.roster.length,
  Math.round((initial-a.cash)*1000),P.bond28(w,a,b),L.memory27(w,a,b).trust);
console.log((b.scoutReports42||[]).map(r=>[r.sent49,r.day,r.rows[0].name]),
  R.report9(w,b,p).confidence, Math.round((other-b.cash)*1000));
f.day=w.day=8;
const detail = world=>{
  const a=world.teams.c0,b=world.teams.c90,p=a.roster.find(x=>x.id==='pzkh4cl-8');
  const z=L.review42(world,a,b,p);
  return [z.report.confidence,Q.overall(z.report),Math.round(z.chance*1000)/10,
    z.report.profile,Math.round(z.pathway.minutesAway),L.loanFee12(world,p,.5,false,a,b)];
};
console.log(detail(f),detail(w));
w.day=22;
console.log(quote(a,b,false),quote(b,a,true),M.windowOpen(w));
w.day=27;
assert.ok(!M.windowOpen(w)&&!L.lend(w,p.id,b.id,.5,false));
JS
```
