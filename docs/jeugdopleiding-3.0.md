# Opleiding, eigen keuzes en de eerste kans

## Van leerling naar speler

**Scouting › Jeugd** opent met **Eigen jeugd**. Het getal bij die kop telt de spelers die nu nog in opleiding zijn. Op 5 juli zie je daar wanneer de staf de eerste lichting beoordeelt. Op 6 juli verschijnen de namen, of de melding dat er dit keer geen nieuwe spelers zijn. Een speler die daarna tekent of vertrekt verdwijnt uit de lijst. Het aantal spelers dat aan het seizoen begon blijft in de toelichting staan.

De [offline schermproef](../tests/jeugdstart49.py) volgt twee nieuwe loopbanen bij Roda JC Kerkrade van 5 tot en met 7 juli. Bij startwaarde 23901 stroomt Mees de Bruijn in. Je kunt vanuit de lijst zijn profiel en de voorwaarden voor een eerste profcontract bekijken. Bij 717 blijft de opleiding leeg en staat de volgende beoordeling bij de seizoenswissel. De proef controleert beide uitkomsten ook na herladen, plus de aantallen in de export en de bijbehorende post.

In Scouting › Jeugd staan de huidige leerlingen, het bruikbare niveau en de verwachte instroom. De raming is het gemiddelde vóór de jaarlijkse toevalsvariatie, uitgaande van de huidige voorzieningen, staf, reputatie en eerdere doorstroming. Een opleiding kan een lege lichting hebben. De computer reserveert geen vast aantal talenten. Het aantal beschikbare rugnummers voor profs is apart zichtbaar. Bij uitbreiding blijft de bestaande opleiding in gebruik tot de oplevering. De jaarrekening weegt het oude en het nieuwe tarief naar tijd. Onderhoud en tekengeld staan apart.

Via de eigen leerling kun je hem een eerste contract aanbieden. Bij een akkoord kan hij direct naar de selectie. Daar plan je basis, bank en eventuele verhuur. Onder **Verder in opleiding of afscheid** kun je ook besluiten geen plek te bieden, een vervolgjaar voor te stellen of de afweging aan de staf te laten. De keuze geldt voor het einde van dit opleidingsjaar. Ze verandert geen salaris, kas, club of speelminuten. Je kunt alsnog zelf een echt contract aanbieden. Een geldige handtekening gaat voor. Een andere club kan binnen de transferperiode ook bieden.

Een bestuursmandaat voor een aangestelde trainer geldt voor eigen jeugd. De trainer mag een afzonderlijke keuze van de eigenaar niet overschrijven. Bij ontslag vervalt de keuze voor je oude trainersclub. Je behoudt die voor een club die je nog bezit. Verkoop je de zeggenschap, dan verdwijnt ook die instructie. Eerdere standen zonder instructies volgen de bestaande afweging.

De gewone AI beoordeelt het perspectief ten opzichte van de eerste reserve. Ze houdt ook rekening met vooruitgang, begeleiding en eerdere kansen voor eigen jeugd. Een expliciete uitnodiging laat alleen het bezwaar over gebrek aan ruimte vervallen. Bij sluiting van de opleiding of vanaf 21 jaar is een nieuw jaar onmogelijk. Geduld, trouw en leeftijd van de leerling blijven tellen. Hij kan weigeren. Bij een contract vergelijkt hij onder meer loon, rol, termijn, speeltijd, de kans om verder te leren, binding met thuis en de moeite om te verhuizen. Het personeel betrekt waargenomen talent, vacature, kas en bevoegdheid bij een werkelijk bod. Een verzoek om contact na Europese plaatsing geeft op zichzelf geen contract, salaris of voorrang.

### Voorbeelden uit gerichte proeven

- FC Groningen schatte het perspectief van Boaz Vermeulen op 52. De eerste reserve had 61. In twee gelijke uitgangssituaties stopte hij bij de gewone afweging en bleef hij na een uitnodiging. Van drie uitgenodigde Ajax-leerlingen bleef alleen Jordy Leckie. De anderen zochten als vrije spelers verder.
- Thijs van den Broek tekende bij PSV voor € 3.860 per week. Via de bank en verhuur aan Chaves kreeg hij daar op dag 34 zijn eerste 30 minuten. Na terugkeer en herladen bleef die club de debuutclub. De opstelling, wissel en klok zijn gericht ingevoerd om de registratie te controleren.
- Op dag 171 beoordeelden de AI-clubs de jeugd. Aston Villa en de Poolse externe werkgever boden Marcos Vidal een contract aan. De trainer van Real Madrid had geen mandaat van de eigenaar. In een aparte uitgangssituatie op dag 1 kon die eigenaar zelf tekenen bij een indicatie van € 56.643 per week, € 222.000 tekengeld en 1.180 geraamde minuten uit 1.260. Zonder kas werd het bod geweigerd. FC Barcelona had toen een geldig alternatief. Valladolid en Juve Stabia kenden hem ook, maar het niveau paste niet.
- Op dag 87 onderbrak de proef acht opleidingen. Van twintig leerlingen uit volledige groepen, onder wie de eerder gemelde Thijs, werden er tien transfervrij en beëindigden er tien hun profperspectief. Alle twintig behielden hun identiteit en reden bij een tweede verwerking en de daaropvolgende instroom na heropening. Deze proef werkt met de echte wisselfunctie en twee gekozen jaargrenzen. Van de historische fout ontbreken de twintig oorspronkelijke dossiers als complete set.

Kaatsvoetbal 17 houdt een aparte jeugdgroep bij en bevordert leerlingen naar een selectie met een eigen limiet in `game-core.js` bij `kFlowNewYouth` en `kFlowPromote`. SSL houdt de leerling apart tot een contract en volgt daarna echte clubminuten. Vier vaardigheden, individuele aanleg, onderhandeling, medische beschikbaarheid en de eigen registratieregels blijven bepalend.

## Gelijke omstandigheden

De proef nam 256 onafhankelijke jaargangen per variant met dezelfde selectie van FC Den Bosch, dezelfde clubsterkte 51 en dezelfde 256 startwaarden per vergelijking. Elk jaar begint met een nieuw aanbod aan leerlingen. Een tweede reeks zette de testkas op € 2 miljoen. Alleen voor de tabel hieronder is die tweede reeks gebruikt. Bij de oorspronkelijke kas van min € 41.209 kwam in geen enkele variant een verantwoord bod tot stand. De proef laat per lichting maximaal één gewone AI-beoordeling tot een bod leiden, zonder concurrenten. Het is geen volledige marktsimulatie.

| Gewijzigde factor | Leerlingen | Lege jaren | Gemiddelde bij aankomst | Beste | Groei dezelfde leerlingen | Bod | Contract |
|---|---:|---:|---:|---:|---:|---:|---:|
| Uitgangspunt | 400 | 48 | 41,94 | 66 | 0,453 | 173 | 173 |
| Opleiding 3 naar 8 | 499 | 35 | 52,88 | 77 | 0,535 | 204 | 200 |
| Scouting 3 naar 8 | 433 | 45 | 41,92 | 66 | 0,453 | 180 | 180 |
| Jeugdtrainer 50 naar 85 | 444 | 45 | 47,04 | 71 | 0,495 | 201 | 200 |
| Trainingsveld 3 naar 8 | 400 | 48 | 47,87 | 72 | 0,498 | 197 | 196 |
| Extra begeleiding | 400 | 48 | 45,54 | 70 | 0,488 | 191 | 191 |
| Alle verbeteringen | 574 | 24 | 72,43 | 96 | 0,673 | 109 | 81 |

De groeikolom gebruikt steeds kopieën van precies dezelfde 400 oorspronkelijke leerlingen met 172 opleidingsdagen zonder duels of blessure. De overige kolommen gebruiken de eigen instroom per variant. Scouting leverde 17 internationale kandidaten op tegenover 9 en veranderde de beginwaarde van de 400 terugkerende personen gemiddeld met nul. Het stapelen van investeringen leverde een fors voordeel op bij aanmelding, gemiddeld 30,27 punten bij dezelfde personen. Het gemiddelde extra groeiverschil bleef in deze ene jaarstap 0,22. De club kon de meeste dure toppers niet binnenhalen. In het sterkste profiel was zelfs de beste kandidaat in één niet-lege lichting slechts 44. Het perspectief van die club kan pas duurzaam worden beoordeeld met meerdere volledige loopbanen en betaalde investeringen.

## Even lange perioden en ontbrekende waarnemingen

Een openingsinschrijving is een waarneming. De oorspronkelijke jeugdwaarde, gemeten waarde op dat moment, eerste contractwaarde, debuutwaarde en hoogste gemeten waarde staan apart in `leerlingen49.jsonl`. Een stand op dag 17 zegt niets over de waarde van dag 1 als het oorspronkelijke getal ontbreekt. De proef bewaart alle onderzoeksreeksen buiten de spelstand. Een speler geldt in de vergelijking als regelmatige basisspeler bij minstens vijf starts in één seizoen met officiële clubminuten. Dit is alleen een onderzoekskeuze. Een geschatte buitenlandse inzet en interlands tellen niet mee bij een echt clubdebuut.

In de 2.48-referentie met startwaarde 23901 zijn de dagelijkse beslissingen over seizoen 1 beschikbaar. Onderstaande percentages gebruiken alle leerlingen van de betrokken groep. Behoud meet een betaalde baan bij de volgende opening, ook bij een andere werkgever.

| Opleiding | Aangemeld | Eerste bod | Contract | Officiële clubminuten | Baan bij opening 2 | Baan per ondertekenaar |
|---|---:|---:|---:|---:|---:|---:|
| Acht landen | 552 | 215 (38,95%) | 203 (36,78%) | 78 (14,13%) | 202 (36,59%) | 202/203 (99,51%) |
| Extern | 104 | 19 (18,27%) | 17 (16,35%) | 3 (2,88%) | 17 (16,35%) | 17/17 (100%) |

Er ontbrak geen boddatum bij de 220 contracten, geen contractdag en geen debuutdatum bij de 81 echte debutanten. Negen respectievelijk vijf leerlingen hadden alleen een buitenlandse inzetraming. Van 53 aanmeldingen op 70 of hoger tekenden vier spelers in S1 geen contract. Dit was alleen de afbakening van een onderzoeksgroep.

- Marcos Vidal begon bij Real Madrid op 93. De waarnemer zag hem als 17-jarige op dag 1 met 93. Bij FC Barcelona tekende hij op dag 6 op 93. Op dag 27 debuteerde hij met 93. Hij startte vijftien keer en maakte 1.350 officiële clubminuten.
- Carlos Lozano begon bij Atlético Madrid op 79 en werd op dag 1 gemeten op 79. Sevilla en de Welshe externe werkgever boden op dag 165. Hij wees beide aanbiedingen op dag 170 af. De afwegingen kwamen uit op −0,256 en −0,903 bij zijn persoonlijke ondergrens −0,143. Op dag 172 stopte hij buiten het profvoetbal. Hij had geen eerste profwaarde. De afwijzingen en de uitstroom zijn rechtstreeks vastgelegd.

Een eerdere volledige simulatie van 3.0 met dezelfde startwaarde en vier jaarafrekeningen, build `d082b05b0076`, leverde 2.639 leerlingen op. Voor de 552 binnenlandse leerlingen uit S1 was dag 17 de eerste hier ingelezen momentopname. De overige eerste observaties komen uit de openingsregisters. Dagelijkse biedingen ontbreken in deze reeks. De lege kolommen staan voor onbekende aantallen. De aantallen contracten zonder dag zijn per rij gelijk aan alle contracten. De aantallen echte debuten zonder dag zijn per rij gelijk aan alle debutanten.

| Acht landen, telkens één jaar | Aangemeld | Contract | Minuten | Baan volgende opening | Gemiddelde bij instroom | Daarvan getekend | Daarvan regelmatig gestart |
|---|---:|---:|---:|---:|---:|---:|---:|
| S1 | 552 | 191 | 80 | 190 | 53,71 | 62,44 | 64,48 (56) |
| S2 | 559 | 88 | 35 | 87 | 50,11 | 61,19 | 65,19 (27) |
| S3 | 541 | 81 | 42 | 81 | 51,61 | 68,98 | 72,26 (31) |
| S4 | 573 | 72 | 35 | 70 | 50,74 | 66,60 | 68,52 (27) |

Dezelfde 17-jarige leeftijd bij opening S2, S3 en S4 gaf voor de acht landen groepen van 188, 159 en 210 met gemiddelde beginwaarden 51,27, 51,22 en 50,48. Na één jaar hadden respectievelijk 30, 24 en 26 getekend. Er is een selectie-effect. De eerste lichting vond aanzienlijk meer banen. Dat verschil is geen bewijs voor een betere opleidingsmethode. De onderzoekstabel houdt ook de niet-gecontracteerden in de noemer.

Na vier jaren had van de oorspronkelijke 552 een groep van 263 getekend (47,64%), 209 hadden officiële clubminuten (37,86%) en 247 hadden op de einddatum een betaalde baan (44,75%). Bij de 104 externe leerlingen waren de overeenkomstige aantallen 28 (26,92%), 19 (18,27%) en 25 (24,04%). De eerste opening na S1 kende bij externe opleidingen begeleidingswaarden van 0,203 tot 0,849 en een bereik van 0,552 tot 2,437. De werkelijke instroom gebruikt dezelfde verdeling van individuele aanleg en dezelfde invoerfunctie voor kwaliteit. Externe werkgevers gebruiken een eigen bereik en geraamde speeltijd. De nationaliteit van 60 van de 552 en 18 van de 104 leerlingen week af van die van hun opleidingsland.

Gonzalo Hurtado kwam op 17 jaar binnen bij de externe opleiding in Ecuador op 80, ook zijn gemeten waarde bij opening. Op de tweede opening stond hij vrij met 81. In S2 tekende hij bij Valencia op 81, debuteerde daar op 81 en speelde 1.800 clubminuten. Bij opening 5 was zijn waarde 83. Uit de aparte 2.48-proef is alleen voor die eerdere wereld bekend dat de sportieve lat van deze speler een bod in S1 belette. De reden van uitblijvend contact in de 3.0-reeks kan daaruit niet worden afgeleid.

## Routes naar de top

Bij de vijf opeenvolgende openingen van dezelfde vierjarige 3.0-proef bestonden voor onder contract staande spelers de groepen vanaf 90 uit 47, 49, 52, 46 en 47 personen. Vanaf 93 waren het 23, 23, 23, 23 en 20 personen. Vanaf 95 waren het 13, 13, 13, 11 en 7 personen. De tabel `top49.csv` scheidt per persoon aanwas vanuit eigen groei, eerste instroom, terugkeer na een eerdere notering, terugval onder de grens en vertrek uit loondienst. Bij opening 5 kwamen er vanaf 90 vijf door groei, één door instroom en één door terugkeer bij, met drie terugvallers en drie vertrekkers. Een vertrek kan ook een vrije periode betekenen. Bij instroom vanuit het tweede tot vijfde niveau waren de hoogste gemeten jeugdloopbaanwaarden 87, 75, 74 en 65. In deze beperkte periode bereikte geen van die leerlingen 90. De afzonderlijke proef bij Den Bosch laat zien dat een kandidaat van 96 bij sterke middelen mogelijk is. Ook dat bewijst geen profdoorbraak.

Van 656 gecontroleerde aanmeldingen in 2.48 haalde geen enkele eigenschap 99. In de aparte invoerproef zijn vier maal 50.000 kandidaten getrokken. Bij opleidingswaarde 0,75 hadden 20 er minstens één eigenschap op 99, geen van hen gemiddeld 99. Bij de theoretische bovengrens 1 hadden 2.050 kandidaten minstens één eigenschap op 99 en 64 alle vier. In totaal werden 108 gemiddeld op 99 gewaardeerd. Bij één daarvan was de individuele, ongeronde invoer lager dan 99. De theoretische reeks is geen voorspelling van frequenties in de spelwereld.

## Herhalen

Voer na een gewone bouw met `python3 tools/build.py` de volgende controles uit.

```sh
node --test tests/opleiding49.test.mjs tests/jeugdplaatsing45.test.mjs tests/jeugddubbel44.test.mjs
python3 tests/opleiding49.py
node tools/opleidingsproef49.mjs 256
node tools/opleidingsproef49.mjs 256 2000
node tools/lichtingen49.mjs dist/sim-23901-20 dist/opleiding49
node tools/generation-audit.mjs --out dist/opleiding49 dist/sim-23901-20
```

De laatste twee opdrachten vereisen de eerder gegenereerde controlegegevens met jaarrekening en volgende openingsregistratie. Gebruik alleen eigen vertrouwde simulatiemappen met V8-standen. Voor het eerste bod en de echte beslisdata zijn ook de externe dagwaarnemingen nodig. Daarvoor dienen `--audit --observer --decisions` bij de simulatie en `node tools/spelers44.mjs BRONMAP UITVOERMAP` voor de controle van de oorspronkelijke trekkingen. De analyse accepteert de werkelijke startwaarde uit de bestanden en verwerpt een gemengde reeks.
