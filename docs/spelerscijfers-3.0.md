# Spelerscijfers, actietijd en de waarde van een invaller

Lees in **Selectie → Ratings** eerst de vaste rating en het niveau bij de huidige fitheid. Klap de vergelijking van de vijf spelers open. Vergelijk twee namen via **Selectie → Vergelijken**. Kies bij een verre bal op bereik en bij een smalle doorgang op de beschikbare richtingen. Controleer ook waar de schijf staat en welke lijn door andere schijven wordt geblokkeerd. In **Tactiek → Opstelling** kun je die plek zelf veranderen. De voorbereiding herberekent de ploegklok zodra je een andere speler kiest. In het duel toont de spelerskaart dezelfde eenheden. **Spelers & wissels** laat het verschil al vóór bevestigen zien.

Resultaten hieronder komen uit een bronkopie tijdens de bouw van 3.0. De vaste proefstanden hebben bewust gecontroleerde omstandigheden. De spelcode heeft geen uitzondering voor deze namen, scores of posities.

## Welk getal meet wat?

| Controle | Wat je kunt controleren |
| --- | --- |
| 129, 08-01, 08-05, 08-15 | De vaste rating is het afgeronde gemiddelde van vier gehele basiswaarden van 1 t/m 99. De actuele rating neemt het gemiddelde van de vier actuele waarden vóór weergaveafronding. Kracht en precisie schalen met de wortel van de fitte fractie, massa en conditie blijven gelijk. Bij 64% fitheid blijft 80% van kracht en precisie over. Een uitgeputte speler kan dus tijdelijk minder dan 1 kracht of precisie hebben. Het rekenvoorbeeld op de kaart gebruikt de waarden van die speler. Het archief toont zijn vastgelegde profiel, een onvolledig scoutdossier toont marges. |
| 130, 08-02, N-09 | De maximale startsnelheid hangt via een kromme af van de **basiskracht** en vervolgens van fitheid. Een gelijke actuele krachtwaarde garandeert daarom geen gelijk bereik. Vrij bereik is de uitrolafstand van de eigen schijf bij volle inzet zonder botsingen, in procenten van één veldlengte. De richtlijn gebruikt 0,235 maal de beginsnelheid. Zij toont slechts een deel van de baan. |
| 131, 08-02, 08-14 | Meer precisie geeft doorgaans een fijnere verdeling van de cirkel. Eén stap is 360° gedeeld door het aantal richtingen. De vier kwadranten zijn symmetrisch. Twee nabije ratings kunnen hetzelfde rooster hebben. Het spel rondt de gekozen hoek naar de dichtstbijzijnde toegestane richting af. |
| 132, 08-02 | Massa is een vaardigheidsscore. De schijf op het veld heeft een massa van 1,05 × (0,79 + 1,24 × (score / 78)^1,65). De bal heeft massa 0,68. De kaart vergelijkt het gewicht met de bal. Een hoge massa kan ook een eigen ploeggenoot in de weg zitten. |
| 133, 08-02, 08-05 | Conditie beïnvloedt het verlies aan fitheid bij inspanning. Fitheid is de actuele reserve. Ritme, vorm, tevredenheid en vertrouwen hebben elk hun eigen bron. De laatste drie verhogen de startsnelheid of richtnauwkeurigheid niet. |
| 134, 08-04, 08-14 | Spelinzicht is een vast persoonskenmerk van 0 t/m 99, afgeleid van de identiteit. Het is geen vijfde component van de rating. De bijdrage in seconden is (1,02 + 0,0125 × (0,60 × basisprecisie + 0,40 × inzicht)) × de vierde machtswortel van de fitte fractie. Eerst afronden per speler op 0,01 s. Tel de actieve spelers op, vermenigvuldig bij extra bedenktijd met 1,5, rond daarna op 1/120 s met minimaal één tijdstap. De weergegeven ploegklok heeft twee decimalen. De lopende beurt houdt zijn limiet na een wissel. Vrij richten en een strafschoppenserie zijn afzonderlijke situaties. |

Bronnen zijn `src/core/players/aanleg.js`, `src/core/players/vaardigheden.js`, `src/core/physics.js` en `src/core/clock.js`. De projectie en de spelklok delen nu de bijdrage en afronding. De UI gebruikt één berekening voor bezetting, gemiddelde vaste en actuele spelersrating, gemiddelde fitheid en verwachte ploegklok. De gemiddelden geven geen extra kracht, massa of tijd.

### Eén kenmerk tegelijk — 08-01, 08-02, 08-14, N-09

Alle 99 gehele waarden van ieder kenmerk doorgerekend met dezelfde identiteit, aanvangsfitheid 100% en de drie andere kwaliteiten op 69. Bij een verandering bleven de overige metingen gelijk, met de verklaarde koppeling van precisie aan tijd.

| Van 1 naar 99 | Veldmeting | Aantal verschillende uitkomsten |
| --- | --- | --- |
| Kracht | Vrij bereik van 36% naar 164% | 78 afgeronde percentages |
| Precisie | Van 52 naar 1.288 richtingen en bij dit inzicht van 1,07 naar 1,81 s | 88 roosters en 75 bijdragen |
| Massa | Verplaatsing van 275,876 naar 70,804 veldeenheden | 99 |
| Conditie | Na tien maximale inspanningen van 50,999% naar 70,699% fit | 99 |

Voor het contact begon de bal op (110, 140) met snelheid 500 naar rechts. De schijf lag op (200, 140). Een veldlengte is 840 eenheden. Bij de tijdrandproef met 0, 0,1, 1, 25, 77,4, 99,9 en 100% fitheid onderscheidden de profielen met alle waarden 1 en 99 zich bij iedere positieve fitheid. Op 0% droegen beide nul bij. Bij terugkerende halve inzet over vier echte beurten met dezelfde schijf en time-outs van de tegenpartij gaf conditie 1 de reeks 1.162 → 1.160 → 1.159 → 1.158 → 1.157 tijdstappen. Conditie 99 gaf 1.162 → 1.162 → 1.160 → 1.159 → 1.159. Eindfitheid respectievelijk 90,806% en 95,128%. Gelijke weergave bij nabije waarden is dus mogelijk.

## De juiste speler voor de zet

**135, 136, 147, 08-02, 08-11, 08-15, S-033, N-07, N-08.** De twee profielen hadden kracht en precisie 98 en 40 of 40 en 98. Beide hadden massa 69 en conditie 69, dus 276 / 4 = 69. Bij volledige fitheid zag je in de mobiele vergelijking een verschil van 106 procentpunt bereik en 1.068 richtingen.

| Specialist | Bereik | Richtingen | Verre bal | Smalle opening |
| --- | --- | --- | --- | --- |
| Kracht | 161% | 188 | Raakte de bal en scoorde | Dichtstbijzijnde richting 1,915° en geen doelpunt |
| Precisie | 55% | 1.256 | Bereikte de bal niet | Richting 1,146° en doelpunt |

Voor de verre bal stond de schijf op (75, 240) en de bal op (600, 240). Bij de smalle doorgang stond de schijf op (230, 235), de bal op (535, 240) en de blokkade op (640, 201) en (640, 279). De vrije doorgang was 24 eenheden breed voor een bal van 20. Met volle inzet alle toegestane hoeken in de directe sector rond de horizontale as doorgerekend, tot minimaal 0,2 radialen aan weerszijden. De precieze schijf scoorde via 0,860°, 1,146° en 1,433°. De krachtige schijf vond in die sector geen scorende richting. Andere inzetten en omwegen via de band kunnen andere kansen opleveren. De computer koos in deze situaties zelf de krachtige schijf op afstand en de precieze op 0,860° voor de smalle opening. Met het ongeschikte profiel miste hij beide keren.

Ook de overdracht is getest. In de aangepaste stand 23901 kocht PSV Gijs Peters voor de vraagprijs van € 3.471.000. Hij kwam op de bank op index 9. Spelers en klok van de startende vijf bleven gelijk. Pas na de wissel met Lars Brouwer draaide in dezelfde twee posities het voordeel om. Dat bleef zo na export en teruglezen van de back-up van de carrière met lopend competitieduel. In een aparte proef met 20 echte seconden over scoorde de vermoeide ster (95 bij 12% fitheid) niet door de opening, de fitte krachtspecialist evenmin, de fitte precisiespecialist wel. De reservespeler zat vóór de wissel al op de bank en droeg toen niets bij.

**N-06.** Op hetzelfde verre bord varieerde de ingevoerde kracht van 4 t/m 100% in stappen van één procentpunt. Alle vier de niveaus scoorden bij 90%. Het verschil zat in de marge. Het laagste scorende percentage bij teams van niveau 67, 69, 70 en 73 tegen niveau 70 was respectievelijk 85%, 82%, 81% en 78%. Bij 73 tegen 67 bleef dit 78%, andersom 85%. Vrij bereik was 86%, 90%, 92% en 97%. De computer scoorde in die vier varianten 5, 11, 10 en 10 keer bij twaalf startwaarden per variant. Dit is een proef van één concrete zet. Het is geen meting van winstkansen over een competitie.

## Wie draagt aan de klok bij?

**08-03, 08-04, 08-12, 08-14.** De algemene clubwaarde beschrijft de hoogste vaste ratings. In Ratings kun je nu de werkelijke basis naast de fitste en hoogst gewaardeerde inzetbare vijf zien. De tactiekkaart gebruikt dezelfde invallers op de vrijgekomen plekken als het spel. Een geblesseerde en een geschorste bleven in de proef buiten de basis. De bank behield de juiste koppeling met de spelerskaarten. Een keuze alleen voor dit duel kan afwijken van de vaste basis.

| Vijf spelers in de telefoonproef | Vast | Nu | Gemiddelde fitheid | Ploegklok |
| --- | --- | --- | --- | --- |
| Huidige basis in Ratings, Tactiek en Voorbereiding | 73,2 | 70,8 | 88,8% | 9,24 s |
| Fitste groep | 70,2 | 70,2 | 100% | 9,58 s |
| Hoogste vaste rating | 73,6 | 71,2 | 88,8% | 9,14 s |
| Eén handmatige vervanging in Voorbereiding | 73,6 | 71,2 | 88,8% | 9,36 s |

De laatste twee groepen hebben gelijke gemiddelden en andere bedenktijd. In een ander, lokaal duel ging bij een wissel de projectie van 9,68 s naar 9,54 s. De limiet bleef 9,68 s. Na offline herladen stond invaller Joep Wolters op de juiste plek. Zijn kaart en de analyse lieten 9,54 s zien voor een nieuwe beurt.

In de rekenproef gaf de volledige basis 1.096 tijdstappen. Een andere fitheid op de bank veranderde dat niet. Met één uitgevallen speler bleven er 875 over. Na 43 verbruikte stappen verving een fitte 79 een speler van 95 bij 23,54% fitheid. Prognose 916 stappen. Een tweede wissel gaf 869 stappen. De lopende limiet bleef 875, het verbruik bleef 43. De derde wissel en terugwisselen werden geweigerd. De volgende eigen beurt kreeg precies 869 stappen. Met extra tijd waren de vier berekende limieten respectievelijk 1.643, 1.312, 1.373 en 1.303 stappen.

## Karakter, werkgevers en kennis

| Controle | Waarneming |
| --- | --- |
| 137, 139, 140, 141, 143, 08-05, 08-06, 08-07 | Eén identiteit bij gewijzigde ervaring, groei, binding, transfer, vertrouwen en gemiste speeltijd gaf onder meer loyaliteit 0,542 → 0,662, professionaliteit 0,116 → 0,166, aanpassingsvermogen 0,539 → 0,569 en belang van minuten 0,178 → 0,526. Apart dezelfde speler op 19 en 38 jaar leverde ambitie 0,666 en 0,417. De reactie op hetzelfde gesprek veranderde bij veranderde speelervaring. Dit is een gecombineerde levensloopproef. De getallen zijn intern, de speler ziet de gevolgen en omschrijvingen. |
| 08-06, 08-07 | In een vast voorstel veranderde de waardering bij een hoger of lager weekloon. Alleen rol en verwacht aandeel nogmaals wijzigen bij een al gewaardeerd pakket gaf geen dubbele opslag. Aanvullende loopbaantests toetsten dezelfde beloning bij twee clubs met verschillende speelkansen, lager niveau bij een beter loon, wachten op een beter aanbod, uitgesproken loyaliteit en de invloed van eerdere speelminuten. |
| 138, 142, 144, 08-05, 08-13 | Leiderschap steeg met de doorgerekende ervaring. Bij afwezigheid van de aangestelde aanvoerder werd een aanwezige gekozen. Na wijziging van vorm, vertrouwen, ervaring en aanvoerder plus een toespraak gaven gelijke schot en startstand dezelfde baan, score en klok. Dat sluit in deze proef een extra schotbonus uit. |
| 145, 146, 08-13 | De meetreeks 7, 8, 9 en in knock-outduels 7, 6, 5 gaf gemiddeld 7, spreiding 1,291 en knock-outverschil −2. Spreiding wordt vanaf vijf beoordelingen getoond. Voor het verschil zijn per groep minstens drie cijfers nodig. Bij 6, 6, 6 tegenover 7,5, 7,5, 7,5 veranderde de reactie op de drukvraag. Het zijn beoordelingen van gespeelde duels, zonder garantie voor het volgende duel. |
| 08-08, 08-09 | Bradley Dupont, FRA, 27 mei 2000, ID `p11iec7e-1` is in twee vertakkingen gevolgd. De eerste ging via verhuur aan een Belgische werkgever, laden, terugkeer en pensioen bij PSV. De tweede ging met een geaccepteerd voorcontract, geïsoleerde contractafloop, aansluiting in Duitsland en pensioen. De identiteit bleef behouden en de laatste werkgever verschilde. Nieuwe pensioenrecords bewaren ook de bestaande geboortedatum. Het oude record zonder datum van Stijn Dijkstra bleef zonder verzonnen datum. Bij Wout de Vries stond in het archief 4 januari 1997. |
| 08-09 | Club en contracteigenaar staan naast elkaar bij verhuur. De spelersvergelijker gebruikte voor profiel, automatische vergelijking en waarde nog onbekende broninformatie. Nu komt die uit hetzelfde scoutbeeld als de kaart. Bij Jens Postma met 70% vertrouwen stond daardoor Veelzijdig, terwijl de werkelijke omschrijving Allrounder was. In de tegenstanderanalyse telden geschorsten niet als beschikbare basisspelers. Bij vier inzetbare spelers bleef de ontbrekende vijfde zichtbaar als tekort. De kaart van een geschorste tegenstander en de vergelijking met marge en beoogde rol zijn op de telefoon geopend. |

## Ontwikkeling per vaardigheid

**08-10, 09-01, H-082, H-P07.** De interne aanleg per kenmerk bestaat uit 62% gedeelde aanleg en 38% aanleg voor dat ene kenmerk, reproduceerbaar uit de identiteit. De berekening heeft geen extra verborgen kopie in een scoutverslag nodig. De scout schat de vier kwaliteiten en hun ontwikkeling met marges. Nieuwe waarnemingen, leeftijd, uitval, minuten en voor eigen spelers ook eerdere groei kunnen de jaarprognose veranderen. Een raming van de piek is geen gegarandeerd eindniveau.

Uit de eerste 200 geschikte identiteiten van stand 23901 zijn de grootste spreiding en het hoogste gemiddelde genomen. Beide proefspelers begonnen op 18 jaar met alle vier waarden 69. De volgorde in de tabel is kracht, precisie, massa en conditie. Per kolom staan de eindratings **zonder / met** zeven extra precisiesessies per jaar. De proef gebruikte zestien opeenvolgende jaarlijkse beoordelingen, 900 minuten per actief jaar, gelijke blootstelling en dezelfde relatieve tegenstand. De reserve had nul minuten. Het zijn geïsoleerde ontwikkelproeven, geen zestien volledig doorgespeelde seizoenen.

| ID en aanleg | Vanaf jaar 1 | Vanaf jaar 5 | Reserve |
| --- | --- | --- | --- |
| `p1ucg9h-5` · 0,231 / 0,609 / 0,588 / 0,499 | 71 / 73 | 70 / 72 | 68 / 70 |
| `pood6hf-6` · 0,848 / 0,820 / 0,908 / 0,861 | 86 / 88 | 85 / 87 | 78 / 81 |

De eerste speler piekte bij vroege inzet zonder extra oefeningen op 73 en eindigde op 71 met 65, 76, 73 en 71. Extra precisietraining bracht zijn precisie naar 83. De tweede kwam in diezelfde situaties op 85, 92, 82 en 86 en met training op 85, 99, 82 en 86. De aanleg bleef gedurende alle twaalf trajecten gelijk. De bredere proef V7 volgde ook 656 jeugdprofielen met verschillende minutenpakketten.

## Vergelijking en herhaling

**KV-07.** In de aangeleverde Kaatsvoetbalbron 17.0 b1 verwerkt `fitness10.js` rond regels 224–245 de belasting bij rust, eerst blessures, dan een beter inzetbare reserve en zo nodig het drukke vervolgprogramma. `ai15.js` rond regels 10–16 en 196–201 gebruikt eerder geobserveerde opstellingen. In SSL onderscheiden we een rustplan, de zichtbare aftrap en de werkelijk gespeelde acties. De bestaande proeven in `opposition`, `tactics` en `substitution` controleren onder meer dat de tegenstander geen geheime rustwissel benut en na een positiewissel dezelfde speler volgt. De twee schotproeven hierboven tonen waarom een fittere speler of hoger gemiddelde op zichzelf geen vervanging voorschrijft. Kaatsvoetbal is hiervoor als bron gelezen, zonder een tweede spel of competitie uit te voeren.

In een eigen werkkopie zijn de volgende opdrachten gebruikt. De gerichte Node-reeks had 198 geslaagde proeven, waaronder tien nieuwe in `cijfers49.test.mjs`.

```bash
python3 tools/build.py
node --test --test-concurrency=2 tests/{cijfers49,landen42,last-employer42,minutenraming44,bankminuten44,hervatten42,performance,hercontrole-spelers44,spelers44,prioriteit-spelers44,selectieprofielen,disc-mass,shot-input,schotkeuze,ambitie-individu42,huurweging44,bench-retention42,youth,youth-replies42,retirement42,loopbaandatum44,contract-history42,tempo,schotmeting,substitution,opposition,coach-talk,prior-jobs42,international-choice42,career-choice42,tactics}.test.mjs
python3 tests/cijfers49.py
```

De ZIP-proef installeert het spel in Chromium, gebruikt een aangepaste oude carrière, een archiefproef en een los duel. Zij controleert de uitgekozen onderdelen op overloop bij 320 × 568, 390 × 844, 844 × 390, 820 × 1180 en 1440 × 900. Van de tien onderdelen schrijft ze bij 320 en 390 beelden naar `dist/cijfers-*.png`. De herlaadproef controleert levering uit de serviceworker. Dit zijn geëmuleerde vensters, zonder fysiek toestel of afzonderlijke Safari- of Firefoxproef. De doelgerichte schoten lopen via de spelmotor en de mobiele route controleert de getoonde cijfers, keuze en wissel. De smalle doorgang is niet met een vinger nagespeeld.
