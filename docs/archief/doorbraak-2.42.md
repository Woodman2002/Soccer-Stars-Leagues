# Spelers, opleiding en doorbraken

De gegevens van 2.42B wijzen voor kleine clubs vooral op het aantrekken van betere spelers. Aan de bovenkant drukken veel eerdere speelminuten in B het leereffect van nieuwe wedstrijden sterk. Een gerichte proef bevestigt dat de herziene berekening daar leervermogen teruggeeft. De frequentie van doorbraken in een lange carrière blijft een afzonderlijke onderzoeksvraag.

## Wat de bestaande tien seizoenen van B laten zien

Bron is de opgeslagen wereld 23901, worker 4fafdc9a0d5f. De oude meetgroep bestaat uit spelers bij de acht speelbare landen en vrije spelers. Tussen de eerste en de elfde opening nam deze groep toe van 2.512 naar 2.801 personen. Bij 70+ ging het om 731 naar 1.127, van 29,1% naar 40,2%. Ook het aandeel steeg.

| Grens | Start | Nog op niveau | Gedaald | Uit profgroep | Gestegen uit startgroep | Jeugd gestegen | Jeugd al op niveau | Einde |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 80 | 224 | 99 | 15 | 110 | 45 | 96 | 83 | 323 |
| 85 | 83 | 34 | 5 | 44 | 22 | 37 | 26 | 119 |
| 90 | 37 | 15 | 2 | 20 | 7 | 6 | 7 | 35 |
| 93 | 22 | 7 | 5 | 10 | 1 | 2 | 3 | 13 |
| 95 | 11 | 1 | 4 | 6 | 1 | 1 | 1 | 4 |

Van 5.376 jongeren startten er negen op 90+. De hele instroom begon gemiddeld op 53,03. De 1.842 latere contractanten begonnen op 62,92 en stonden bij de eerste waarneming als clubprof gemiddeld op 63,21. Het verschil tussen de hele instroom en de contractanten ontstaat dus grotendeels bij de selectie. In B ontbrak een afzonderlijke vaardigheidsmeting bij de handtekening en de eerste minuut. Van de contractanten speelden er 1.494. Bij gelijke opvolgduur van vijf jaar zijn er 3.331 jongeren uit de eerste zes lichtingen. Bij die vijfde meting haalden er vijf de 90, waarvan twee van onder de grens kwamen. Alleen de eerste 548 jongeren konden tien jaar gevolgd worden. Twee stonden toen op 90+.

Voorbeelden uit B zijn Antoine Blanc, opgeleid bij Manchester City en na tien jaar bij Roma, van 79 naar 91 met 15.390 clubminuten, Nicolò Bianchi van AC Milan, van 76 naar 90 met 11.820 minuten, en Alex Payne, opgeleid bij Arsenal en na tien jaar bij Liverpool, van 88 naar 95 met 10.741 minuten. Dit zijn observaties. De precieze bijdrage van elke beslissing vergt een gecontroleerde vergelijking.

Voor 266 scholen met waarnemingen in beide perioden is per school het gemiddelde van de instroom genomen en daarna het gemiddelde van de scholen. De groepering naar oorspronkelijke sterkte dient alleen de analyse.

| Beginsterkte | Scholen | S1–3 | S8–10 |
|---|---:|---:|---:|
| Onder 55 | 37 | 39,54 | 37,92 |
| 55–64 | 81 | 46,69 | 43,71 |
| 65–74 | 87 | 54,42 | 53,01 |
| 75–84 | 51 | 63,45 | 65,09 |
| Vanaf 85 | 10 | 73,12 | 71,72 |

De onderkant kreeg dus geen steeds sterkere lichtingen. Bij 34 van de 39 clubs onder 55 was het uiteindelijke vijftal compleet. Hun gemiddelde steeg van 48,74 naar 57,24. De 170 uiteindelijke spelers stonden bij hun laatst waargenomen aankomst gemiddeld al op 56,03. Daarna kwam er gemiddeld 1,21 bij. Veertien kwamen uit de eigen opleiding en 88 uit een andere. Van de 170 waren er 96 vrij bij de opening van hun aankomstseizoen. Dit sluit huur in. Een openingsstatus bewijst geen transfervrije overeenkomst. De vijf onvolledige selecties tellen apart. Deze uitsplitsing volgt de uiteindelijke vijf en meet dus ook selectie achteraf.

## 21.1 Regels en afwegingen

Alle parameters hieronder zijn spelkeuzes. De code gebruikt geen aantallen wereldtoppers of clubgroepen om de uitkomst te corrigeren. Gelijke omstandigheden geven dezelfde rekenregels voor mens en computer.

| Onderdeel en reden | Berekening en grens | Gevolg, uitzonderingen en risico |
|---|---|---|
| Startselectie en historie | Behoud van de vijf oorspronkelijke spelers en kenmerken. Vier reserves variëren met middelen, beleid, leeftijd en roulatie. Jong talent bij opening kan 17–23 zijn. Leeftijd onder 17 wordt opnieuw getrokken. De looptijd volgt uit rol, leeftijd en bestuursbeleid. De resterende tijd is uniform verdeeld over de mogelijke contractfasen sinds 17 jaar. Het loonverleden is looptijd min resterende tijd. Bij een nieuw contract is dit nul. | Alleen bij nieuwe carrières. De bank blijft afgeleid van de vijfde speler bij de start. Dat geeft een verband bij opening. Latere vervanging gebruikt de actuele markt. |
| Vrije spelers bij de start | Een nieuw contract kan een verlenging, een extra plaats of de vervanging van een vertrekker zijn. Voor de contracten die bij hun aanvang staan, wegen bestuur, loyaliteit, beoogde rol en looptijd mee bij de reconstructie van een eerdere werknemer. De vergelijking van salaris, inzetbaarheid en eigen voorkeuren bepaalt of die speler beschikbaar kwam. | Een eerdere baan, loon en jaar 0 worden als voorgeschiedenis geregistreerd. De speler behoort bij opening alleen tot de vrije markt. Er is geen vaste voorraad per land of divisie. Deze eenmalige berekening geldt uitsluitend bij wereldcreatie en vult later geen vacatures aan. |
| Eerdere ervaring | Nieuwe startprofs krijgen één schatting. Mogelijk debuut vanaf 16, wachttijd exponentieel met schaal 4 jaar. Het gewicht van de huidige rol is 1 gedeeld door 1 plus de geschatte profjaren. De rest komt van een eigen historisch aandeel. | Een nieuwe basisspeler kan weinig eerdere ervaring hebben. Gebruik beperkt tot bekendheid met de taak. Geen verzonnen duels, slijtage, bonussen of terugwerkende kracht bij laden. |
| Opleiding | Actuele capaciteit, scoutbereik, jeugdtrainer, eerdere doorstroom en uitstraling beïnvloeden het aantal aanmeldingen. De capaciteit weegt eenmaal met 0,34 maal de wortel van het effectieve academieniveau. Individuele basis 27 + 53 maal onderwijskwaliteit tot de macht 1,35. Spreiding via een logistische trekking met schaal 3,25, drie onafhankelijke trekkingen en een lokaal lichtingseffect van maximaal 1,2 in beide richtingen. | Aanmeldingen kunnen nul zijn. Dezelfde vaardigheidsformule voor alle herkomsten. Het speelbare onderwijs gebruikt de werkelijk gemeten dagen met opleiding, veld en coach. Bij ontbrekende metingen geldt de huidige situatie. Een laat project werkt daardoor pas geleidelijk door. De externe werkgever heeft een vereenvoudigde eigen onderwijskwaliteit en bereik. |
| Vervolg opleiding | Tot 21 jaar kan een speler in de opleiding blijven. Per jaar na 17 daalt de score voor blijven met 0,95. Verschil met de eerstvolgende reserve telt voor 0,073 per punt en recente groei voor 0,19. Persoonlijkheid en uitzicht op doorstroom wegen mee. | Aan het einde van de opleiding kiest een speler tussen verder zoeken en ander werk. Kansen bij de actuele vierde niveaus van alle speelbare markten, eerdere belangstelling, persoonlijke motivatie, leeftijd en blessurehistorie tellen mee. De vrije markt is wereldwijd toegankelijk. Het gemiddelde benadert lokale vacatures. Elke uitgang houdt dezelfde identiteit. |
| Aanleg en beheersing | Per eigenschap is aanleg a voor 62% gemeenschappelijk en 38% individueel. Leersnelheid 0,10 + 0,65a + (1,52a)⁴. Resterende ruimte is `√(1 − (vaardigheid / 99)²)`. Afgeronde vaardigheden blijven 1–99. | Uitzonderlijke aanleg kan veel verschil maken. Bij 95 resteert circa 28% leerruimte. Een fractie telt als kans op een punt. Een prognose begrenst de groei nergens. De algemene aanleg correleert de vier eigenschappen. |
| Normale training | Dagelijks eenmaal toegang en begeleiding bij de werkelijke werkgever. Veld 42%, jeugdvaardigheid trainer 40%, sociale vaardigheid 18%. Zonder veld 15% toegang. Vrije speler 22–58% zelftraining. Blessures en interlanddienst sluiten clubtraining uit. | Ook reserves leren. Verhuizing wist eerdere oefendagen niet. De leeftijdsfactor is 1 gedeeld door 1 plus het kwadraat van jaren na 15 gedeeld door 12 bij precisie en 10 elders. Aanleg vertraagt het ouder worden niet nog eens. |
| Wedstrijdleren | Per eigenschap telt het naar minuten gewogen niveau van de tegenstanders. De overlap met eerdere blootstelling halveert bij tien punten verschil. De tijdschaal in minuten is `650 × (1 + ln(1 + vertrouwde minuten / 1300))`. Het leeraandeel is `1 − exp(−minuten / tijdschaal)`. Goede aansluiting piekt bij vier punten sterkere tegenstand en halveert bij 22 punten afstand daarvan. | Nieuwe uitdagingen kunnen weer waarde hebben. De theorie veronderstelt afnemende meeropbrengst. Een teamgemiddelde benadert de persoonlijke opdracht. Externe activiteit blijft apart van echte minuten, telt mee bij ontwikkeling, belasting en het besluit te stoppen en geeft geen statistieken of premie. |
| Extra training | Eén gelijktijdige individuele cursus per club, hoogstens twee afgeronde per speler per jaar. Vier weken, iedere vierde dag een sessie. Kosten in duizenden euro's gelijk aan twee weeklonen afgerond met minimum acht. Voldoende kas, veld, licentietoestemming en 28 resterende dagen vereist. | Een sessie vervangt voor die vaardigheid één gewone dag. De extra opbrengst daalt met eerder werk. Geen dubbele winst bij jaarafsluiting. Fitheid onder 77, acute belasting boven 32, revalidatie, interland, blessure of een duel vandaag of morgen geven rust. Uitgevallen sessies worden niet vergoed. De betaalde capaciteit begrenst hoeveel spelers kunnen profiteren. |
| Blessure en ouder worden | Medische zorg drukt risico en hersteltijd via delers 1 + 0,38 maal zorg en 1 + 0,28 maal zorg. Vanaf 20 dagen heeft een diagnose in het huidige jaar een apart letselrisico. Dat groeit logaritmisch met de duur boven 19 dagen, op schaal 90, maal individuele kwetsbaarheid en 0,90 fysiek of 0,15 elders. | Volledig herstel blijft mogelijk. Gemiste dagen verwijderen trainingsgelegenheid. Langdurig stilzitten telt na 21 bij opeenvolgende jaren, met afzwakking voor gemiste dagen in beide jaren en activiteit op schaal 240 minuten. Slijtage hangt van leeftijd, belasting en persoon af. Geen verplicht verlies of pensioen. |
| Stoppen of doorgaan | Benutting U = 1 − exp(−minuten/780), inclusief interlands en externe inzet. Terugval V is het positieve verschil tussen de eigen piek en nu. Belasting B = 0,32 × (1 − uithoudingsvermogen/100) + 0,45 × vermoeidheidsfractie + 0,13 × ln(1 + eerdere blessures) + 0,07 × V. Binding C = 0,47 × professionaliteit + 0,34 × strijdlust + 0,17 × trouw + 0,48 × U, plus 0,55 bij een toezegging om te blijven in dit jaar en 0,25 bij een vervolgcontract. | Intensiteit I = exp((leeftijd − 35)/2,15 + 0,09 × max(0, V − 1) + B − C − 1,24). Eén persoonlijke trekking per seizoen onder 1 − exp(−I) betekent dat hij nu wil stoppen. Bij de afsluiting kan bij langdurig werkloze spelers ook de kans op ander werk in de intensiteit meetellen, gewogen met 1 − 0,5 × U. Geen maximumleeftijd. |
| Gesprek over volgend jaar | Een meerjarig voorstel, een optie, een voorstel vanaf dag 164 of na afloop en een overeenkomst voor volgend seizoen gaan uit van voortzetting. De speler gebruikt zijn huidige oordeel inclusief die 0,25. | Bij een stopwens wijst hij het voorstel af. Uitzonderingen zijn opleiding en huur. Een kort contract voor het huidige jaar kan eerder nog wel. Andere minuten of een blessure kunnen de beslissing laten kantelen, ook nadat de speler bijtekende. |
| Clubhistorie | Eén oprichtingsmeting en per opgericht team één jaarmeting. Waarde volgt de bestaande aandelenwaardering. Totaal rendement is ontvangen dividend en verkoop plus waarde van het resterende belang min eigen inleg. | De geschatte waarde is geen verzilverde winst. Clubresultaat en kasmutatie zijn afzonderlijke posten. Opheffing maakt het belang waardeloos. Onbekende oude gegevens blijven open. Het archief beïnvloedt geen beslissingen. |

## 21.2 Gelijkwaardigheid en controles

| Handeling | Gebruiker | Computer | Informatie, gedeelde uitvoer en beperking | Toets en onzekerheid |
|---|---|---|---|---|
| Spelers inzetten en laten leren | Bepaalt eigen opstelling en wissels als trainer | Kiest opstelling en wissels als trainer | Dezelfde klok, individuele aanleg, begeleiding en tegenstand. De scout toont schattingen. | Behouden en gecontroleerd in minutes en development. De benadering van tegenstand per eigenschap blijft een model. |
| Extra training boeken | Trainer kiest speler en vaardigheid. De eigenaar traint zelf bij de combinatie van functies. | Trainer weegt wekelijks kosten, selectie, contract en fysieke risico's af. | Gedeelde boeking, controle, bedrag en effect. De computer kan uit voorzorg afzien van een haalbare training. | Hersteld en gecontroleerd met identieke betaalde trajecten bij beide trainers. Spontane keuzes over vele jaren blijven onzeker. |
| Investeren in de opleiding | Bepaalt investeringen binnen bevoegdheid | Kiest projecten op basis van clubbeleid | Gelijke dagelijkse registratie en jaarlijkse basisformule bij speelbare clubs. Buitenlandse opleidingsmiddelen zijn vereenvoudigd. | Bewust gewijzigd en gecontroleerd met een halverwege verbeterde opleiding en verwisselde selecties. De financiële terugverdientijd is onzeker. |
| Talent behouden of laten vertrekken | Contractbesluit volgens rol en mandaat | Voorstel binnen eigen bevoegdheid | Zelfde beoordeling van blijven, zoeken en uitstroom voor alle jongeren. Overgang uit de opleiding tekent geen contract. | Gecontroleerde buitenlandse zomerproef met 160 spelers, inclusief laden, controle op dubbele afhandeling en archivering. |
| Revalidatie en internationale inzet | Kan rust en roulatie kiezen | Weegt gezondheid en urgentie | Dezelfde medische uitsluiting en scheiding van clubminuten, interlands en schattingen. | Gekoppelde letselproeven en overstap met interland. Externe werkgevers hebben geen volledig gespeelde binnenlandse kalender. |
| Vervolgcontract en stoppen | Mag het gesprek openen en hoort het besluit | Dezelfde reactie bij dezelfde vraag | De werkgever ziet de uitkomst van het gesprek. Alleen het persoonlijke oordeel op dit moment is relevant. | In retirement42 weigert Dirk de Haan, 34, een vervolg. Na 980 minuten kan hij bijtekenen. Met een blessure en conditie 18 kan hij opnieuw van mening veranderen. |
| Eigen club terugzien | Eigendom › Clubhistorie toont periodes, rendement en betrokken personen | Geen scherm nodig voor de computer | Bestaande journaalposten, trainersperioden, loopbanen en jaarafsluiting. Het historische scherm is alleen-lezen. | Offline import en bediening van alle zes rubrieken op 320, 390 en 568 pixels. Opheffing en oude deelgegevens via afzonderlijke proef. Geen tientallen seizoenen doorgerekend. |

## Gerichte vergelijking met B

Bij 600 dezelfde spelers van 25 jaar is per eigenschap gemeten hoeveel 450 minuten opleveren boven nul minuten. De eerdere ervaring was 13.500 minuten. Bij de veranderde uitdaging was de vorige tegenstand twintig punten lager. De laatste kolom begint zonder eerdere ervaring. Deze getallen zijn gemiddelde extra vaardigheidspunten in één jaarlijkse beoordeling.

| Niveau | B, bekend | Nieuw, bekend | Nieuw, veranderd | Nieuw, eerste ervaring |
|---|---:|---:|---:|---:|
| 60 | 0,021 | 0,074 | 0,109 | 0,203 |
| 85 | 0,021 | 0,058 | 0,084 | 0,132 |
| 93 | 0,009 | 0,033 | 0,054 | 0,096 |
| 95 | 0,007 | 0,020 | 0,034 | 0,068 |

Bij 512 gekoppelde spelers van 21 met precisie 76 gaf een blok in B direct 0,520 en netto over het jaar 0,303 punt extra. Na herziening waren dit 0,574 en 0,541. Niet ieder traject leverde winst op. De herziening voorkomt dat zeven sessies een groot deel van een jaar gewone training wegdrukken. Bij 256 gekoppelde spelers met evenveel gemiste dagen gaf een diagnose van 120 dagen in 137 gevallen extra verlies en in 119 gevallen geen extra verlies. Een lichte diagnose van acht dagen had geen apart blijvend effect.

In een afzonderlijke bereikbaarheidsproef kregen 2.448 identiteiten op 17 jaar startwaarde 60, per jaar 1.350 minuten tegen passend sterke tegenstanders, intensieve begeleiding en zeven geslaagde sessies op de zwakste eigenschap. Eén geselecteerd voorbeeld, psanili-1, liep via 66, 70, 75, 79, 82, 85, 87, 89 en 91 naar 92. Het betrof tien beoordelingen met opgegeven gunstige omstandigheden. Dit meet geen kans op zo'n carrière in een gespeelde wereld.

## Opening van de herziene wereld

De openingsmeting betreft wereld 23901, worker `a26561c23c45`. Dit zijn waarnemingen uit één wereld. Elke speler heeft één identiteit. De indeling volgt waar hij speelt, los van zijn nationaliteit. Een oproep voor een nationaal team geeft geen tweede registratie.

| Registratie op dag 0 | Aantal | 70+ | 90+ |
|---|---:|---:|---:|
| Selecties in de acht speelbare competities, inclusief wachtkamer | 2.448 | 720 | 36 |
| Vrije spelers | 135 | 35 | 0 |
| Oude meetgroep, som van beide | 2.583 | 755 | 36 |
| Externe profs | 1.699 | 382 | 9 |
| Brede groep, oude meetgroep plus externe profs | 4.282 | 1.137 | 45 |

Alle 135 aanvankelijk vrije spelers hadden een eerdere overeenkomst in jaar 0, verdeeld over 97 clubs. Die voorgeschiedenis stelt geen werkelijk gespeelde wedstrijden voor. Bij opening stonden afzonderlijk 104 jongeren bij 55 externe opleiders geregistreerd. De eerste lichting van de acht speelbare competities telde 552 spelers, van nul tot acht per school. Die komt op dag één binnen, na de eerste meting. Een speler kan later via zijn opleiding, een eerste baan elders of de vrije markt in een andere meetgroep komen.

De 2.448 selectiespelers waren 17 tot en met 41 jaar, gemiddeld 26,23. Er waren 353 spelers tot en met twintig jaar, nul tot zeven per club. De vier reserves gaven 214 verschillende rijtjes van ratingverschillen met de laagste rating van de eerste vijf en 264 rijtjes van absolute ratings. Respectievelijk 927, 778, 536 en 207 spelers hadden nog één, twee, drie en vier jaar contract. De geschatte eerdere ervaring varieerde van 0 tot 12.536 minuten bij 27-jarige reserves en van 0 tot 6.285 bij 22-jarigen uit de eerste vijf.

## Reproduceerbaarheid

De gerichte controles staan in tests/doorbraak.test.mjs, tests/development.test.mjs, tests/youth.test.mjs, tests/minutes.test.mjs, tests/generation-audit.test.mjs, tests/decision-audit.test.mjs, tests/heritage42.test.mjs en tests/heritage42.py.

Na een bewaarde proef met auditgegevens verwerkt `node tools/generation-audit.mjs --out dist/meting dist/sim-23901-20` de beschikbare opeenvolgende meetjaren. De oudere meetgroep en de wereld inclusief externe profs blijven afzonderlijk beschikbaar. Het veld `world42.transitions` volgt de registraties tussen openingen met actieve spelers, vrije spelers, externe profs en beide jeugdgroepen. Uitstroom wordt alleen geclassificeerd als het archief dat bevestigt. Nieuw waargenomen jeugd bij de laatste opening telt mee voor de omvang, buiten de analyse van voltooide opleidingsjaren. De rating bij ondertekening en die bij de eerste clubminuten zijn in de nieuwe metingen apart opgenomen. Gelijke opvolgduur geldt binnen de waargenomen periode. Volledige levenslange pieken zijn bij actieve spelers nog onbekend.
