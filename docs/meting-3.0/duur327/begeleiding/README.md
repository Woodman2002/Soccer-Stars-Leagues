# Begeleiding en vertrouwen bij vrijwillige afspraken

**Na één afwezige mentor telde het spel in een oude, lange kalender twee echte begeleidingen als nul.** Pedro kreeg bij een verlenging van zijn contract begeleiding toegezegd. Ruben Kok werd zijn mentor. Kok miste het eerste duel, waarna hij Pedro tweemaal begeleidde. De ontwikkeling van Pedro telde die twee ontmoetingen correct. De beoordeling van de toezegging gaf de trainer ten onrechte een verwijt. Dat is hersteld. Mist Kok twee duels, dan is er maar één begeleiding en blijft de afspraak zonder trainingsblok onvervuld.

## Wanneer trad het op?

Een nieuwe gewone carrière loopt tot dag 172. De [kalendermigratie](../../../../src/shared/calendar.js) ondersteunt ook oude carrières zonder kalenderkenmerk. Is de speeldag al voorbij dag 161 of staat er nog een clubwedstrijd na dag 161, dan kan het lopende seizoen tot dag 320 duren. Het volgende seizoen gebruikt weer de korte kalender.

De [gerichte proef](../../../../tests/mentor49.test.mjs) gebruikt startwaarde 123 en de echte verlenging, het gesprek over een mentor en de verwerking van de beschikbare duels. Voor de oude variant hebben we de competitiedagen verdubbeld en het oude kalenderformaat nagebootst. De [controle van de back-up](../../../../src/world/storage.js) accepteert dit vóór en na migratie. De laatste drie competitiedagen van PSV zijn dan 264, 278 en 292. De blessure van Kok is alleen in het eerste duel actief. Met de oorspronkelijke kalender zijn de dagen 132, 139 en 146. Dit is een reproduceerbaar dossier, geen reconstructie van een werkelijk bewaarde oude loopbaan.

In de [kleedkamer](../../../../src/world/deals/kleedkamer.js) gebruiken historische afspraken het seizoen en een tijdstempel van maximaal dag 179. Daardoor kregen de drie late duels dezelfde tijdsaanduiding. De [begeleidingscontrole](../../../../src/world/deals/spelerssignalen.js) wist de eerdere afwezigheid zodra de mentor werkelijk begeleidt. De [gesprekken](../../../../src/world/deals/spelersgesprekken.js) en de laatste wedstrijd krijgen in een lange kalender naast het oorspronkelijke tijdstempel een exacte kalenderdag. Dit zijn positieve aantallen dagen sinds 1 januari 1970 in UTC. De gewone kalender schrijft deze extra gegevens niet. De eerdere inhoud, datum en beoordeling van een toezegging worden niet herschreven.

| Gecontroleerd geval | Resultaat na herstel |
|---|---|
| Verwerking na bewaren en opnieuw inlezen | Het team reageert na vier dagen weer op een nieuw compliment. Een ander gesprek kan na zeven dagen weer vertrouwen opleveren. Na 21 dagen kan een nieuwe vraag ontstaan. |
| Afwezig bij een volgende overwinning | De eerdere winst telt voor de afwezige speler één keer. |
| Salarisgesprek op dag 205, blessure en 14 dagen uitstel | Ook op de nieuwe uiterste dag 219 volgt één herinnering. Bij uitblijven volgt één beoordeling op dag 220. |
| Verlengd seizoen naar gewoon seizoen | Dag 320 en de nieuwe dag 0 liggen 14 of 15 dagen uit elkaar. Een wachttijd van 21 dagen eindigt op de nieuwe dag 7 of 6. Een gesprek van dag 178 is al ruim voorbij. |
| Staat met alleen het vroegere afgekorte stempel | De vroegst aantoonbare dag is 179. Voor verstreken tijd in dat seizoen gebruiken we die grens. Het exacte tijdstip valt achteraf niet te bepalen. Een nieuwe trainerswissel ruimt de extra persoonlijke datum op. |
| Gewone kalender | De bestaande tijdstempels en gesprekstermijnen blijven gelijk. Een basisplaats, minuten en de datum van een salarisbespreking worden afzonderlijk gecontroleerd. |

De dagovergang en de individuele gesprekken zijn gericht aangeroepen. We hebben hiervoor geen volledige historische competitie doorgespeeld. Reeds afgesloten beoordelingen en ontbrekende ontmoetingen uit oudere opgeslagen spellen worden niet met terugwerkende kracht aangepast.

## Wie gelooft de toezegging bij een huur?

Bij **Joel Doekhi van Feyenoord** vergeleken we hetzelfde voorstel van PSV onder vier omstandigheden met de [huurbeoordeling](../../../../src/world/loans.js). We lieten vier spelers bij PSV staan, maakten Doekhi beschikbaar met een contract van drie jaar en lieten PSV het volledige loon dragen. Het betreft een gerichte gevoeligheidsproef. De getallen zijn waarderingen binnen de onderhandelingen. Ze zijn geen slaagpercentages of geldbedragen.

| Omstandigheid bij 75% toegezegde speeltijd | Voorkeur Doekhi | Waardering Feyenoord |
|---|---:|---:|
| Uitgangspositie | 1,429 | 1,262 |
| Eerder vertrouwen van Doekhi in de trainer 12 | 1,014 | 1,262 |
| Alleen een slechte eerdere plaatsing bij PSV | 1,429 | 1,212 |
| Openstaande spelersbetaling en financieel toezicht bij PSV | 1,049 | 1,251 |

Zonder speelbelofte kwamen alle vier varianten uit op 1,152 en 1,012. In deze vergelijking weegt het persoonlijke verleden dus mee bij de speler, de eerdere plaatsing bij de verhuurder en het betalingsrisico bij beide. De speler kon het voorstel zonder toezegging zelfs beter vinden dan dezelfde aanbieding met een gewantrouwde toezegging.

Voor de **afrekening** gebruikten we een afzonderlijk afgesloten huur met 75% loonbijdrage en een gewone rol van 58%. Daarna boden we de huurcontrole een stand van 900 inzetbare minuten aan. We varieerden uitsluitend de toezegging en de gespeelde minuten. De gewone rolbeoordeling van tien losse wedstrijden is hier niet nagespeeld. De vertrouwensmutatie laat dus alleen het extra effect van de huurafspraak zien.

| Belofte | Gespeeld | Persoonlijk vertrouwen, start 50 | Ervaring verhuurder bij terugkeer | Na tien jaar zonder nieuw contact |
|---|---:|---:|---:|---:|
| Geen | 180 | 50 | +0,007 | +0,003 |
| 95% | 180 | 48 | −0,465 | −0,180 |
| Geen | 810 | 50 | +0,327 | +0,127 |
| 95% | 810 | 50 | +0,295 | +0,114 |

Ook 810 minuten liggen onder de beloofde 855. Het kleine tekort verlaagt de waardering van de verhuurder beperkt. De afzonderlijke persoonlijke reactie blijft na afronding nul. Tien jaar later is alleen de verstreken tijd in het geheugen veranderd. Dit laatste is een toets van de afname van de invloed, geen proef met tien volledige seizoenen.

## Herhalen

In de tussenbouw met rekenkern `4727f257` en schermbundel `03585ac8` slaagden 3 van de 11 gerichte controles. Met `92dc6917` en `3b15eebd` slaagden alle 11 en ook de 109 aanvullende controles. Vanuit de projectmap met de gewenste gebouwde site zijn de stappen als volgt.

```sh
export SSL_SITE=../scratch/controle327/lang/dist/site
node --test --test-concurrency=1 tests/{mentor49,kleedkamer11,training49,spelersbelofte49,loopbaan49,voorcontractbelofte49,veilige-import,huurbelofte49}.test.mjs
```

Dezelfde uitgangssituatie staat in de [huurtests](../../../../tests/huurbelofte49.test.mjs). Gebruik na de bovenstaande keuze van de site het volgende korte programma om de getallen van Doekhi zelf uit te lezen.

```sh
node --input-type=module <<'JS'
import {engine} from './tests/bundle.mjs';
const {world_career:C,world_loans:L,world_deals:D}=await engine();
const start=C.createWorld('c0',123);
function club(){
 const w=structuredClone(start),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.roster.splice(4);p.contract=3;p.available20=w.year;
 return {w,t,s,p};
}
for(const caseName of ['normaal','persoonlijk','club','risico']){
 const {w,t,s,p}=club();
 if(caseName==='persoonlijk')p.life20.coach21=[[t.boss20.id,12,w.year,t.id]];
 if(caseName==='club')s.loanLinks27={[t.id]:[w.year,-.9,1,1]};
 if(caseName==='risico'){t.playerDue11=76;t.watch11={level:4}}
 for(const goal of [0,75]){
  const a=L.offer27(w,s,t,p,1,false,{goal,rights:0});
  console.log(caseName,goal,a.preference,a.ownerValue);
 }
}
for(const goal of [0,95])for(const minutes of [180,810]){
 const {w,t,s,p}=club();
 if(!L.borrow(w,s.id,p.id,.75,false,{goal,rights:0}))throw Error('Geen huur');
 D.relations21.ensure(w,t,p);w.day=22;
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,minutes,900,0]],recent:[]};
 const role=D.target17[p.mood17.role],prior=p.life20.trust;
 L.review27(w);
 const trust=p.life20.trust;
 if(!L.end27(w,t,p))throw Error('Geen terugkeer');
 const now=L.memory27(w,s,t).trust;
 w.year+=10;
 console.log(p.name,goal,minutes,role,prior,trust,now,L.memory27(w,s,t).trust);
}
JS
```

## Wanneer wordt een vertrekwens echt vervuld?

In de [kleedkamer](../../../../src/ui/career/kleedkamer.js) kan een trainer plaatsing op de transferlijst binnen 15 dagen of een definitieve overstap binnen 100 dagen afspreken. In beide gevallen geldt de seizoenswissel als uiterste grens. Een vrijgekomen speler heeft daarmee nog geen nieuwe club. Bij [faillissement](../../../../src/world/licence.js) en [wederzijdse ontbinding](../../../../src/world/market/ontbinding.js) kreeg de oude trainer toch de waardering voor een gelukt vertrek. De [afsluiting van de afspraak](../../../../src/world/deals/spelersgesprekken.js) controleert nu eerst een werkelijk gepubliceerde advertentie. Een open afspraak die vervalt door het einde van het dienstverband krijgt de reden ‘Faillissement’ of ‘Contract ontbonden’. Er is daarvoor geen automatische beloning of straf.

- **PSV, betaling en doorstart.** Op dag 55 beloofden we Richard Muñoz een definitieve overstap en Ziad Mansour een plaats op de lijst. We stelden op dag 56 een ongedekt tekort in en lieten de bond de herstelperiode van veertien dagen toepassen. Op dag 70 werden beiden transfervrij, zonder plaatsing of overgang. Voor de correctie steeg het persoonlijke vertrouwen in de trainer van 50 naar 57 en 56. Nu blijft dit bij beiden 50. De oude contracten zijn beëindigd. Na bewaren, opnieuw laden en het apart aanroepen van de doorstart zijn er zeven nieuwe spelers en zijn de oude dossiers ongewijzigd.
- **Feyenoord en de verhuurde Doekhi.** Bij een AI-club kan de advertentie direct verschijnen. Die concrete plaatsing telt eenmaal, ook als de reguliere beoordeling nog moet volgen. Een advertentie op zich vervult geen beloofde definitieve overstap. Voor Doekhi stond de toezegging bij de verhuurder tijdens de huur apart. Keert hij terug doordat die verhuurder failliet gaat, dan blijft nu ook zonder herstelde kleedkamerband zichtbaar waarom de afspraak verviel.
- **Ontbinding.** In een aparte proef wilde Muñoz weg en stemde in met een vergoeding van € 126.208. Een belofte van een overstap of een plaatsing zonder publicatie leverde bij ontbinding ten onrechte zeven punten vertrouwen op. Dat is hersteld. Een al nagekomen plaatsing behoudt haar eerdere beoordeling. Bij de afzonderlijke verkoop aan Feyenoord komt PSV de beloofde overstap wel na.
- **Zelfde onderliggende aanbod voor AI en gebruiker.** Met de bewaarde startwaarde 23901 kozen we de geadverteerde Iván Ortiz van Alavés uit de [bestaande ontbindingsproef](../../../../tests/ontbinding.test.mjs). We zetten op dag 95 een vertrekwens en een toezegging van een definitieve overstap klaar. In één kopie besliste de club zelf over de ontbinding. In de andere accepteerden we het aanbod aan het clubkantoor. De speler stemde beide keren in. De afkoopsom van € 39.923, het resterende saldo van € 5.283.406 en de looncorrectie van € 78.432 waren gelijk. De eerdere onterechte stijging van 50 naar 58 bleef in beide proeven achterwege.

De [acht gerichte controles](../../../../tests/vrijgavebelofte49.test.mjs) gebruiken afgesproken testtoestanden en echte beslisfuncties. Zij meten geen frequentie van faillissement of ontbinding. In de tussenbouw met rekenkern `f14f618a` slaagden er twee. Bij `3abc9b05` slaagden alle acht en alle 63 aanvullende controles. Wijzigingen gelden voor nieuwe afrekeningen. Een eerder afgesloten dossier wordt niet achteraf herzien.

```sh
export SSL_SITE=../scratch/controle327/doorstart/dist/site
node --test --test-concurrency=1 tests/{vrijgavebelofte49,claimvolgorde49,herstart42,ontbinding,verkoopbelofte49,spelersbelofte49,voorcontractbelofte49,huurbelofte49,mentor49}.test.mjs
```
