# Contracten, speelminuten en vertrekverzoeken in 2.42

De historische vergelijking met 2.41 gebruikt de tussenversie `ba677c40`. De voorbeelden met PSV en Magdeburg zijn gecontroleerd in `a26561c23c45`. Een vraagprijs of looneis is een uitnodiging tot onderhandelen. Pas bij het tekenen staan club, loon en duur vast.

## Van waarneming tot handtekening

De scout beoordeelt een kandidaat met een geschat profiel, een loonindicatie en een onzeker toekomstbeeld. Een persoonlijke scoutopdracht voor een jeugdspeler van een andere opleiding bezet dezelfde plek als een onderzoek naar een prof. De opleider gebruikt bij eigen spelers de informatie van de eigen trainers. De speler schat zijn kansen zelfstandig in.

Bij een eerste contract, transfer of verlenging waardeert de speler het loon, tekengeld, de looptijd, het risico en de verwachte premies. De club kan een ander pakket aanbieden. Bij een gewone onderhandeling kiest het AI-bestuur een openingsbod op basis van de meegedeelde vraag, de eigen waardering en de beschikbare middelen. Het kan een tegenbod aanvaarden, verder onderhandelen of afhaken. De speler bewaart zijn persoonlijke ondergrens. Een wijziging van de marktlonen verandert een getekend contract alleen als daarover een afspraak is gemaakt.

Een eigenaar met een aangestelde trainer beslist zelf over aan- en verkopen, verhuur, opties en contracten. Onder **Eigendom › Mijn club › Delegatie** kun je de vaste trainer voor dit seizoen toestemming geven voor eerste contracten van de eigen opleiding. Een interim-trainer krijgt die bevoegdheid niet. Na intrekking of trainerswissel vraagt een open voorstel van de vorige gemachtigde opnieuw je goedkeuring. Afspraken met een geldige handtekening blijven van kracht.

Bespreek in de kleedkamer onder **Toekomst** een open vertrekverzoek. De aanleiding, beoordeling en bereidheid om te verlengen blijven apart van de stemming bewaard. Een bindende clubafspraak over promotie kan na een trainerswissel nog worden geëvalueerd. Persoonlijke speelafspraken met de vertrekkende trainer kunnen vervallen.

Een speler kan besluiten na dit seizoen te stoppen. Hij kan dan nog een contract voor het resterende seizoen aanvaarden en een aanbod voor volgend jaar weigeren. Wedstrijdminuten, fitheid, slijtage en persoonlijke voorkeuren kunnen de afweging later veranderen.

Bij afloop krijgt de speler zijn verdiende promotiepremie. Een loonstap voor het volgende jaar geldt alleen als de overeenkomst doorloopt. Ook na degradatie of een faillissement neemt hij zijn laatst geldende weekloon en een nog open wens om hogerop te spelen mee naar een volgend gesprek. Dezelfde voorkeur kan ook bij een andere club met weinig sportief perspectief meespelen. Zie de [proef met een aflopend contract](zeggenschap-2.42.md#wat-neemt-een-speler-mee-bij-vertrek).

Een vaste kracht die sinds de ondertekening flink is gegroeid, kan ook in een sterke competitie zijn ploeg ontgroeien. Zijn recente speelminuten, de huidige selectie en zijn persoonlijke ambities wegen mee. Vertrouwen in de trainer, een geloofwaardig promotieplan, zekerheid of clubliefde kunnen hem juist binden. Een vertrekverzoek verandert zijn lopende contract niet. De club kan een verkoop weigeren en de speler mag een verlenging afwijzen.

## Wanneer beslist een speler?

Bij een **vrije speler** en een **vaste overstap tussen de speelbare clubs** begint de vergelijking zodra er een betaalbaar en aanvaardbaar bod ligt. Bij een lopend contract moet de verkoper de speler ook kunnen missen en moet het bod zijn actuele acceptatiegrens halen. Scouting of een bod dat eerst geld uit verkoop vereist, geeft geen recht op de speler. Het persoonlijke akkoord en de toestemming van de verkopende club zijn afzonderlijke stappen.

Een vrije speler vergelijkt een eerste aanbod met zijn laatste baan. Een stap omlaag in competitieniveau of inkomen kan hem langer laten uitkijken naar een alternatief. Tekengeld en de kans op premies tellen mee. Een reservespeler kan juist snel kiezen voor geloofwaardige speeltijd. Bij lang zoeken kan de behoefte aan inkomen en zekerheid de doorslag geven. Een scout die contact opneemt, biedt nog geen baan.

- **Vandaag** vraagt om een snelle reactie. De speler kan meteen tekenen of één à twee dagen wachten. Geduld, sportieve ambitie en uitzicht op een financieel beter aanbod tellen mee. Een later bod neemt de bestaande beslisdatum over. Een afkoopclausule die bij het eerste bod volledig wordt betaald kan de wachttijd wegnemen. De speler moet nog steeds instemmen.
- Dien je voorstel vóór de ochtend van de beslissing in. Een nieuw tegenvoorstel dat je op de beslisdag zelf ontvangt, kun je die dag nog beantwoorden. Bij de eindcontrole kunnen een veranderde vraag, vervallen dekking of een betere aanbieding alsnog tot een andere uitkomst leiden.
- Een vrije speler kan tijdens en buiten de zomerperiode tekenen. Voor een speler met een contract bij een speelbare club sluit de zomerperiode na dag 26. Van dag 27 tot en met 163 kun je een latere overstap afspreken, met aansluiting op dag 164 en een hercontrole van de voorwaarden.
- Voor een overstap van of naar een externe werkgever met een lopend contract geldt de procedure onder **Internationaal**. Een regulier bod in de transferperiode heeft daar een termijn van één tot drie dagen, begrensd door de sluiting. Een contact over een aflopend buitenlands contract blijft voorwaardelijk. Een externe werkgever die een vrije speler wil aantrekken deelt wel diens gewone beslisdatum.

In `tests/opening-market42.test.mjs` biedt PSV voor Brenden Freeman van Feyenoord op dag 0 de vraagprijs van € 2.864.000,00. Drie andere clubs volgen hem. Zowel via **Vandaag** als via de AI kiest hij op dag 2 voor PSV, met € 5.858,00 per week en € 12.000,00 tekengeld voor drie seizoenen. Biedt PSV slechts de aanvankelijke ondergrens van € 2.647.000,00, dan krijgen beide kopers op dag 2 het gewijzigde tegenvoorstel van € 2.880.000,00. Met dekking en instemming kan de transfer die dag alsnog doorgaan.

In `tests/free-deadline42.test.mjs` beginnen de biedingen op Gabriele Russo (`p1dyb8f2-1`) op dag 25. Hij kiest op dag 27, ook al sluit de zomerperiode op dag 26. Florian Dupont (`p1s8lugq-4`) ontvangt beide biedingen op dag 51 en kiest op dag 52. De controles draaien beide invoervolgordes en twee computergestuurde partijen. Alleen de uiteindelijke werkgever betaalt. De vrije spelers komen uit vastgelegde eerdere spelerslijsten bij startgetal 123. De huidige spelcode berekent hun keuze opnieuw.

## Eerste profkeuze en uiterste reactiedag

De opleider kan reageren op een bedrag dat de speler zelf heeft gedeeld. Een speler kan voor betere speelkansen een lager loon vragen. Dat voordeel werkt één keer door in de prijsvergelijking. Hij weegt ook zijn opleidingskansen, de gevolgen van een verhuizing en de mogelijkheid om verder te zoeken. Op de beslisdag worden de selectie en de begroting opnieuw gecontroleerd.

Vraagt de zaakwaarnemer je op de beslisdag om een bod, dan pauzeert de kalender vóór de wedstrijd. Ga naar **Scouting › Jeugd** of open het voorstel via de waarschuwing bij doorgaan. Bij doorgaan zonder bod beslist de speler met de bestaande aanbiedingen. Een nieuw voorstel kan het besluit vervroegen. Ook na het laden van een back-up kan de termijn niet worden opgerekt.

De gekoppelde proef in `tests/youth-replies42.test.mjs` volgt Philipp Zimmermann (`p1gmrbub-1`, startgetal 23901). Dresden verhoogt het bod in beide gevallen van € 5.986,00 naar € 6.190,00 per week voor twee jaar. Magdeburg biedt drie jaar in rol 7. De proef houdt de kas van beide clubs toereikend. Alleen de beschikbaarheid van één concurrent in Magdeburg verandert.

| Concurrent bij Magdeburg | Speeltijd geraamd | Gevraagd per week | Geboden door Magdeburg | Keuze |
| --- | ---: | ---: | ---: | --- |
| Fit | 1.197 min | € 5.575,00 | € 5.757,00 | Dresden |
| Afwezig tot dag 172 | 1.219 min | € 5.554,00 | € 5.746,00 | Magdeburg |

De proef kiest bewust een bod dicht bij het omslagpunt. Het verschil van 22 minuten is geen algemene grens. Bij een eerdere prijsberekening bood een club telkens vrijwel hetzelfde veelvoud van de persoonlijke vraag. Daardoor verdween de bereidheid om loon in te leveren voor speeltijd grotendeels uit de uiteindelijke afweging.

Afzonderlijke controles gebruiken de gewone bedenktijd, een snelle keuze, een uitnodiging, de bevoegdheden van eigenaar en trainer, een opgeslagen reactie op dag 26 en de jaarwisseling. Op inschrijvingsdag 17 heeft Magdeburg in de proef vier inzetbare spelers. Na een geslaagd bod telt de nieuwe speler mee. Bij doorgaan zonder antwoord kiest hij elders en verliest Magdeburg zijn plek. De proef rond de jaarwisseling gebruikt ingevulde uitslagen en standen om alleen de afsluiting en overgang te testen.

## Afzonderlijke controles met 2.41 en 2.42

De proef in `tools/contract-probe.mjs` gebruikt startgetal 23901 en meet afzonderlijke beslissingen. De middelste kolom gebruikt de openingsgegevens van 2.41 met de beslisregels van 2.42. De vergelijking gebruikt voor elke spelversie haar eigen modulevolgorde uit `src/bundles.json`. Door de toevoeging van `world/abroad.js` verschilt die volgorde. Alleen het pad naar een andere worker wijzigen volstaat bij verschillende modulelijsten niet.

De proef zet alle vier eigenschappen van kandidaat `p1welbbk-2` op 66 en die van vier reserves op 60. De geschatte speelruimte verandert met de kwaliteit van vijf concurrenten. In 2.41 is de destijds interne berekening overgenomen uit de spelcode. In 2.42 levert de jeugdonderhandeling de raming zelf.

| Concurrenten | 2.41 | 2.42 met opening 2.41 | 2.42 met eigen opening |
| --- | ---: | ---: | ---: |
| 66 | 98,29% | 71,49% | 71,49% |
| 67 | 50,00% | 66,57% | 66,57% |
| 80 | 50,00% | 10,18% | 10,18% |

In de onderstaande proef krijgt de vijfde speler in de selectielijst van elke ploeg een gesprek over vier seizoenen in rol 5. Alle bedragen zijn **gevraagde euro's per week**. De laatste kolom is een apart gesprek over de overstap naar de andere club van het paar. De waarden gaan vooraf aan onderhandelingen, eventuele premies en de betaalbaarheidstoets.

| Speler bij | Verlenging 2.41 | Verlenging 2.42 met opening 2.41 | Verlenging 2.42 met eigen opening | Overstap 2.42 met eigen opening |
| --- | ---: | ---: | ---: | ---: |
| NAC Breda | 1.008 | 1.110 | 1.040 | 1.176 |
| Telstar | 1.101 | 1.219 | 1.189 | 1.246 |
| Lens | 6.833 | 7.210 | 7.000 | 6.973 |
| Strasbourg | 6.533 | 7.299 | 7.132 | 7.005 |
| Arsenal | 58.684 | 66.770 | 66.254 | 68.302 |
| Manchester City | 41.688 | 42.486 | 43.763 | 41.604 |
| Dynamo Dresden | 1.332 | 1.587 | 1.518 | 1.772 |
| Modena | 1.569 | 1.819 | 1.963 | 2.111 |

Bij een onderbroken opleiding verdween `p1welbbk-2` in 2.41 uit alle vier de gecontroleerde bestemmingen. Beide proeven met 2.42 vonden hem terug op de vrije markt. De aanvullende proef over vier opleidingen in `tests/contracts42.test.mjs` telt zeven afzonderlijke spelers. Drie zoeken verder, vier krijgen een gearchiveerde beëindiging met reden. De proef voert dezelfde overgang tweemaal uit.

Bij Feyenoord verloren `pqe1hl-1` en `p1ad8vj-7` in 2.41 na dertig volledige optredens het transferverzoek dat ze na degradatie deden. Met dezelfde opening in 2.42 blijft het verzoek zichtbaar. Bij `p1ad8vj-7` zakt de onrust naar nul en blijft de speler voorlopig tegen verlengen.

Bij een afzonderlijke proef op dag 26 bieden Dresden en Modena voor `p1welbbk-2` allebei € 5.000,00 per week voor drie seizoenen. **Modena wint in beide invoervolgordes** met een pakketwaardering van 0,901 tegenover 0,854 voor Dresden. Als Modena het geld verliest vóór de beslissing, kiest de speler Dresden. De winnaar betaalt eenmaal € 14.000,00 tekengeld. Het testlog bewaart de waarnemingen, bedragen en beslissing buiten het carrièrebestand.
