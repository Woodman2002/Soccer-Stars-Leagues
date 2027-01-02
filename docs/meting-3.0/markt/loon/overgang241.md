# 26-18 · Waarom daalde het vaste loon bij 1.148 verlengingen?

**Van de 1.148 verlengingen uit 2.41 leverden er 763 een lager weekloon op.** Bij 618 vroeg de speler al minder dan zijn oude loon. De overige 145 kwamen daar bij het gebruikelijke tegenbod van het bestuur onder. Extra financiële druk maakte twaalf bestaande dalingen groter. Het vaste jaarloon steeg bij 382 contracten en bleef bij drie gelijk.

De [contracten per handtekening](tien/contracten241.csv) laten samen € 62.746.164 aan dalingen en € 17.757.428 aan stijgingen zien. Per saldo ging er **€ 44.988.736 per jaar** af. De loonbedragen per speler in het bestand zijn weeklonen in hele euro’s. Tekengeld en de bijbehorende boeking zijn eenmalige bedragen.

## Welke periode telt mee?

Hoofdstuk 9 van het aangeleverde `Onderzoek-2.41.html` noemt onder ‘Hoe een verlenging goedkoper wordt’ de ondertekende verlengingen tijdens de jaarovergangen van seizoen 4 tot en met 10. De [eerdere zoekproeven](herkomst1148.md) betroffen andere versies, kalenderdagen en aantallen.

In [alle tien seizoenen](tien/perioden241.csv) waren er 7.820 verlengingen, waarvan 6.316 vóór de jaarovergang en 1.504 tijdens de jaarovergang. Seizoenen 1–3 leverden hiervan 103, 98 en 155 gevallen. Voor seizoen 1 is alleen de uitkomst bewaard. Vanaf seizoen 2 is ook ieder ondertekend voorstel gekoppeld.

| Jaarovergang | Alle verlengingen | Eerder in het jaar | Slotvoorstellen | Getekend bij afsluiting | Tekengeld |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4 | 947 | 743 | 204 | 204 | € 3.190.000 |
| 5 | 838 | 703 | 135 | 135 | € 2.860.000 |
| 6 | 865 | 693 | 172 | 172 | € 3.190.000 |
| 7 | 902 | 731 | 171 | 171 | € 4.678.000 |
| 8 | 867 | 706 | 161 | 161 | € 2.954.000 |
| 9 | 867 | 723 | 145 | 144 | € 3.584.000 |
| 10 | 835 | 674 | 161 | 161 | € 4.359.000 |
| Samen | 6.121 | 4.973 | 1.149 | 1.148 | € 24.815.000 |

De 1.148 contracten horen bij **879 spelers en 240 clubs**. Op dag 172 vóór de afsluiting waren er in seizoen 3 al één en in seizoen 10 twee verlengingen geregistreerd. De controle houdt die bij de eerdere verlengingen. In seizoen 9 wees de laatste dekkingstoets bij Lommel het plan voor Rodrigo Pires (`p1ol2qs9-8`) af. Het voorstel vermeldde € 0 tekengeld. Er kwam geen handtekening of betaling.

De [31 meetmomenten](tien/aansluiting241.csv) leveren 45.424 overeenkomende clubwaarden en nul verschillen met de HTML op. De eerste elf openingen en tien metingen op dag 28 vergelijken per club divisie, kas, vaste jaarlonen, loonruimte, omvang van de selectie, trainerskwaliteit en sterkte van de vijf. Bij tien afsluitingen vergelijken we ook eindkas en werkelijk betaald spelersloon. Dit betreft steeds 272 clubs. Alle tien [jaarbestanden](tien/lonen241.csv) waren bij herhaling byte voor byte gelijk aan de bewaarde export.

## Bedragen en afronding

| Moment van dezelfde afspraken | Herhaling in euro’s per jaar¹ | Bron in miljoenen euro’s |
| --- | ---: | ---: |
| Oude vaste beloning direct voor ondertekening | 460.105.100 | 460,11 |
| Referentie op basis van rating en loonruimte bij vergelijkbare werkgevers | 510.937.722 | 510,94 |
| Loonvraag na bespreking van de voorwaarden | 442.907.088 | 442,91 |
| Opgetelde ondergrenzen van de spelers | 394.925.284 | 394,93 |
| Getekend vast loon | 415.116.364 | 415,12 |
| Tekengeld verdeeld over de afzonderlijke looptijden | 12.063.417 | 12,06 |
| Vast loon plus jaarlijks deel van het tekengeld | 427.179.781 | 427,18 |

¹ Afgerond op hele euro’s voor deze tabel. De [bronvergelijking](tien/herleiding241.csv) rekent met de ongeronde sommen, ook voor de drie verschillen van € 68,03, € 27,79 en € 32,93 miljoen. De jaarvergelijking sluit onzekere wedstrijd- en resultaatpremies uit. Ook tekengeld en eventuele premies van het vorige contract zitten buiten de oude loonsom.

**Waarom schreef het rapport € 24,82 miljoen?** Het [tekengeld per looptijd](tien/looptijd241.csv) telt op tot € 3.798.000 + € 8.867.000 + € 9.533.000 + € 2.617.000 = **€ 24.815.000**. Bij twintig contracten was het bedrag nul. Per contract zijn voorstel, kasdaling en boeking op `flows.fees` gelijk. Bij spreiding delen we elk bedrag door respectievelijk één, twee, drie of vier jaar. Dat levert samen exact € 36.190.250 / 3 per jaar op. De kas betaalt bij ondertekening.

De publicatie vermeldt miljoenen met twee decimalen. De herhaling valt exact € 5.000 onder € 24.820.000. De oorspronkelijke toets op een afstand kleiner dan € 5.000 blijft dat grensgeval melden. Zowel de berekening met exacte breuken als de Nederlandse getalweergave uit de HTML toont voor 24,815 miljoen **24,82**. In de [grensproef](tien/afronding241.csv) geeft € 24.814.999 nog 24,81 en € 24.825.000 al 24,83. De controle eist bovendien het precieze bedrag per looptijd en bij iedere boeking. De HTML bevat de tekst als vast uitgeschreven bedragen en geen lijst van de oorspronkelijke ongeronde voorstellen. Daarmee is de weergave gereproduceerd. De precieze oorspronkelijke som vóór afronding blijft uit die tekst alleen onbekend.

## Wanneer daalt de beloning?

Het loon van de laatste speeldag was € 458.886.532 per jaar. De niveauclausule verhoogde het loon bij 83 contracten en verlaagde het bij 38. Direct vóór het tekenen was het samen € 460.105.100. In 2.41 paste `movement11` bij promotie +12% en bij degradatie −12% toe, ook bij aflopende contracten. In 3.0 slaat `movement11` in `src/world/deals/clubfinancien.js` die wijziging over als het contract na dit seizoen afloopt.

| Stap in de besluitvorming van 2.41 | Vast loon per jaar | Verschil met vorige stap |
| --- | ---: | ---: |
| Oud loon vlak vóór de handtekening | € 460.105.100 | — |
| Vraag bij gekozen rol en duur, vóór verdere voorwaarden | € 446.247.204 | − € 13.857.896 |
| Vraag na alle voorwaarden | € 442.907.088 | − € 3.340.116 |
| Gebruikelijk tegenbod bij diezelfde voorwaarden | € 415.335.752 | − € 27.571.336 |
| Getekend na druk en financiële toets | € 415.116.364 | − € 219.388 |

In `src/world/deals.js` van 2.41 bepalen `proposal` en `negotiate20` de vraag en de ondergrens. Het oude loon weegt mee, naast onder meer leeftijd, rol, alternatieven en individuele voorkeuren. Daarna kiest `renewPlan20` automatisch een bedrag binnen de bandbreedte. Het trekt van de vraag het onderhandelingsaandeel van het bestuur maal de ruimte tussen vraag en ondergrens af. Bij **1.132 van 1.148** ligt dit gebruikelijke bod onder de vraag. Dit mechanisme kan het loon dus ook zonder betere voorwaarden laten dalen. In de ondertekening zelf is geen verdere onverklaarde korting gevonden.

### Zekerheid, rol en premies afzonderlijk bekeken

Bij de [763 verlagingen](tien/invloed241.csv) verandert elke proef één onderdeel van het gekozen voorstel. Speler, club, datum en tekengeld blijven gelijk. De uitkomst is de vraag vóór het tegenbod. De laatste kolom telt de gevallen waarin de oorspronkelijke vraag onder het vorige loon lag en de variant dat loon minstens haalt.

| Variant | Afspraken met dit verschil | Hogere vraag | Gelijke vraag | Lagere vraag | Rol geweigerd | Haalt oud loon |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Eén jaar in plaats van meer jaren | 534 | 495 | 3 | 36 | 0 | 66 |
| Vorige rol terug | 386 | 169 | 1 | 166 | 50 | 15 |
| Voorwaardelijke premies weglaten | 433 | 417 | 16 | 0 | 0 | 23 |

De groepen overlappen. Bij 195 kwam minstens één nieuw type premie bij. Een andere rol of duur kan ook de standaardtekenvergoeding veranderen. De proef houdt het werkelijk afgesproken bedrag vast en laat de speler die afwijking meewegen. Of hij de premies verdient en of de club de variant zou aanbieden, volgt hier niet uit. Bij 64 verlagingen dekt het tekengeld op zichzelf de hele nominale daling ten opzichte van doorbetaling van het oude weekloon gedurende de nieuwe looptijd.

Bij 57 verlagingen bleef de rol gelijk, was de duur één jaar en ontbraken premies en extra druk. Bij elf daarvan ontbraken ook de overige getoetste clausules. Jan Lehmann (`pgnmiyd-4`) vroeg in seizoen 4 € 1.617 per week bij een oud loon van € 1.595. De club bood € 1.514. In seizoen 5 vroeg hij € 1.569 en tekende voor € 1.470. Beide keren kreeg hij € 3.000 tekengeld. Dat dekt de vaste daling in het tweede jaar, terwijl in het eerste jaar € 1.212 tekortkomt. Beide keren zouden het oude loon en het gebruikelijke tegenbod door de eerste financiële toets komen.

### Wanneer dwong de clubkas een ingreep af?

Twaalf spelers met een daling kregen wegens druk direct het minimum, samen € 89.076 per jaar minder dan bij het gebruikelijke bod. Het oude loon met dezelfde tekenvergoeding strandde bij alle twaalf op de financiële toets. Bij vier strandde ook het gebruikelijke tegenbod. Bij de overige acht zou dit bod die eerste toets doorstaan. Ook buiten deze twaalf strandde het oude loon nog tweemaal. De toets bewijst alleen wat bij deze voorwaarden past.

Bij vijf andere contracten strandde het gebruikelijke bod daadwerkelijk en viel de club terug op het minimum. Daarmee verviel € 130.312 aan mogelijke verhogingen. Alle vijf spelers verdienden nog steeds meer dan voorheen. Samen met de twaalf onder druk en zeven die met het gebruikelijke bod al op de ondergrens uitkwamen, geeft dat de gepubliceerde 24 handtekeningen op het minimum. [Afzonderlijke voorbeelden](tien/voorbeelden241.csv) tonen de verschillende stappen.

Bij de herhaling moet elk voorstel op rol, duur, ondergrens, premieafspraken en tekengeld overeenkomen met de herberekening. Alleen het uiteindelijk geboden loon mag afwijken van de vraag. Bij `sign17` eist de controle hetzelfde voorstel, een kasdaling en boeking ter waarde van het tekengeld en de juiste ingeschreven voorwaarden. De herhaalde jaarwisseling moet voor alle clubs dezelfde kas, speler-ID’s, contractduur en weeklonen opleveren als de opgeslagen volgende opening.

## Proef van de methode in seizoen 2

Op dag 168 waren er 2.268 gespeelde wedstrijden. De oorspronkelijke wedstrijdmotor heeft in de controle de laatste wedstrijd afgehandeld. Alle 2.269 uitslagen kwamen overeen met de ongewijzigde herhaling. De vingerafdruk van kas en contracten bij opening 3 was ook gelijk. Van de 537 verlengingen vonden er 439 eerder in het jaar plaats. De overige 98 voorstellen leidden tot 98 aantoonbare ondertekeningen.

| Stap in deze groep van 98 | Jaarbedrag |
| --- | ---: |
| Voor de afrekening van promotie en degradatie | € 51.534.496 |
| Vlak vóór de handtekening | € 51.514.528 |
| Loonvraag na bespreking van de voorwaarden | € 45.402.344 |
| Getekend loon | € 42.597.984 |
| Met jaarlijks deel van € 2.789.000 tekengeld | € 43.747.234 |

Vijf oude contracten veranderden door een niveauclausule. Daardoor telt dezelfde groep 72 verlagingen tegenover de laatste speeldag en 73 tegenover de handtekening. Van die 73 lag de vraag bij 65 al onder het oude loon. De overige acht kwamen daar pas tijdens de onderhandeling onder. Bij 25 handtekeningen steeg het weekloon.

Voor de [73 verlagingen](invloed241.csv) houdt de vergelijking speler, werkgever, datum en tekengeld gelijk. Per variant veranderen we alleen de looptijd, de rol of de aanwezigheid van de vijf prestatiepremies. Het gaat om de vraag van de speler, vóór het tegenbod en de goedkeuring van de club.

* Bij 58 meerjarige afspraken vroeg de speler voor één jaar 51 keer meer, zes keer minder en één keer evenveel. De andere 15 afspraken waren al éénjarig. Het tekengeld dekte bij twee van de 73 de volledige nominale daling over de nieuwe looptijd.
* Bij de 34 rolwijzigingen leidde terugkeer naar de vorige rol tot twaalf hogere en achttien lagere vragen. Eén vraag bleef gelijk en drie spelers wezen hun oude rol af.
* Van de 38 pakketten met een premie leverde het weglaten van die premies 37 keer een hogere vraag op en eenmaal dezelfde vraag. Of de spelers die premies zouden verdienen is een andere vraag.
* Vier clubs boden wegens financiële druk meteen het minimum. In een aparte tegenproef viel bij alle vier het oude weektarief met hetzelfde nieuwe tekengeld buiten de financiële grenzen. Het gebruikelijke bod zonder extra druk stuitte bij één club op dezelfde grens. Bij deze vier beslissingen zijn de hogere bedragen alleen in de proef doorgerekend. Een andere tekenvergoeding had tot een andere uitkomst kunnen leiden en een gunstige eerste toets garandeert geen akkoord over de hele looptijd.

### Twee spelers bij een niveauwisseling

Bij [Ahn Seol-young van Mallorca](voorbeelden241.csv) daalde het weekloon door degradatie van € 8.318 naar € 7.320. Voor één jaar als sterspeler met € 15.000 tekengeld vroeg hij € 7.247. In zijn vorige rol als basisspeler vroeg hij € 7.630. Als sterspeler zonder titel- en promotiepremie vroeg hij € 7.565. Zonder extra druk zou het gebruikelijke bedrag € 7.070 zijn geweest. Dat bedrag haalde de financiële toets niet. Hij tekende voor € 6.330, zijn minimum. De daling had hier dus meer dan één oorzaak.

Bij Antoine Leroy van Kortrijk keert de richting van de vergelijking om. Het weekloon steeg bij promotie van € 1.092 naar € 1.223 en hij tekende voor € 1.190. Dat is € 98 meer dan op de laatste speeldag en € 33 minder dan het bedrag vóór de handtekening. De controle bewaart beide uitkomsten.

## Hoe verschilt de markt in proef 121?

In de 3.0-proef 121 wordt de laatste ronde al vóór afsluiting afgehandeld. De meeste beslissingen in de slotfase vallen op dag 164. De tabel gebruikt dezelfde seizoennummers 4–10 en telt per ondertekening bij dezelfde juridische werkgever. De kalender, spelers, overige besluiten en contractregels verschillen van die van 2.41. De tabel beschrijft de latere markt op dezelfde kalenderdagen.

| Ondertekening in 121 | Afspraken | Lager | Hoger | Gelijk | Oud per jaar | Nieuw per jaar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Dag 164 | 3.586 | 2.247 | 1.335 | 4 | € 2.961.761.296 | € 2.929.974.892 |
| Dag 172 | 98 | 53 | 43 | 2 | € 10.946.624 | € 11.413.688 |
| Andere dagen | 4.396 | 2.149 | 2.011 | 236 | € 1.686.436.180 | € 1.777.883.276 |
| Samen | 8.080 | 4.449 | 3.389 | 242 | € 4.659.144.100 | € 4.719.271.856 |

Voor de [8.080 verlengingen](venster121.csv) is elke handtekening aan één voorstel gekoppeld. De overige 28 gevallen zijn aankopen na huur. Op dag 172 alleen gaat het om 97 spelers bij 98 verlengingen. Binnen het hele tijdvak veranderde de rol bij 2.009 van de 4.449 loonverlagingen. Bij 3.196 was er een voorwaardelijke premie. Alle 4.449 hadden een langere looptijd. Het tekengeld compenseert bij 536 de vaste verlaging over de hele nieuwe resterende looptijd, vergeleken met doorbetaling van het oude weektarief. Die doorbetaling zou een nieuwe afspraak vergen. Deze groepen overlappen.

Bij 246 loonverlagingen was sprake van een negatieve kas, onbetaald spelersloon of verscherpt toezicht. Dat signaal op zichzelf bewijst geen gedwongen ingreep. Bij 2.640 verlagingen waren ook varianten bewaard. In 110 daarvan stuitte een hoger loon bij gelijke rol en duur al op een grens bij de club, waarvan 89 wegens onvoldoende dekking. Andere voorwaarden konden tegelijk verschillen. De beslisregistratie bevat vooral varianten bij kleine selecties en bij financiële of sportieve druk. De ontbrekende afwijzingen zijn dus geen bewijs dat een duurder contract had gekund.

## Controle herhalen

Bronnen zijn de ontvangen HTML met SHA-256 `aee800d06f4dd5e24cfd02a895ad2a56fb9ed0c38d37cd1699a762dd8dfadbde`, de 2.41-motor van `363bb09272d6951f9f367d74b38f03b110b285f7` en Node 24.22.3. De opdracht van de oude duurproef was `node tools/simulate.mjs --seed 23901 --half 20 --seasons 30 --workers 4 --audit`, afgebroken na de tiende jaarovergang. De beginclub voor de geautomatiseerde gebruikersrol was PSV.

De herhaling bewaart per kalenderjaar vóór `career.newSeason(w)` een gecomprimeerd V8-bestand met `{build,roundBuild,seed,half,node:process.versions.node,w}` en erna de vingerafdruk van alle clubkassen en contracten. De volgende opdracht leest uitsluitend lokale, vertrouwde controlepunten. Voor seizoen 1 is `after-1.v8` gebruikt. Voor seizoen 2 zijn `voor-2-168.v8.gz` en `na-2-0.v8.gz` apart bewaard. In seizoen 3 en verder leest de toets `voor-JAAR-172.v8.gz` in de simulatiemap. De berekening schrijft geen spelstand terug.

```sh
set -e
sim="$bron/dist/sim-23901-20"
uit="$(mktemp -d)"
node tools/verleng241.mjs "$bron" "$sim" "$uit" 1
node tools/verleng241.mjs "$bron" "$sim" "$uit" 2 "$los" "$bron/origineel3.log"
for j in 3 4 5 6 7 8 9 10
do
  node tools/verleng241.mjs "$bron" "$sim" "$uit" "$j" "$sim" "$bron/vervolg.log"
done
for j in 1 2 3 4 5 6 7 8 9 10
do
  cmp "$bron/loon/verleng-$j.json.gz" "$uit/verleng-$j.json.gz"
done
python3 tools/verleng241.py "$html" "$sim" "$bron/loon" "$uit" 1 2 3 4 5 6 7 8 9 10 --volledig --boekingen "$uit"
```

Stel `bron` in op de map met de oude motor, de oorspronkelijke logbestanden en de bewaarde loonexport in `loon`. Gebruik voor `los` de map met de twee controlepunten uit seizoen 2 en voor `html` het ontvangen onderzoeksbestand. De opdracht gebruikt Node met Nederlandse getalweergave en Python 3.10 of hoger. De bestanden uit `dist/sim-23901-20` en de oude loonexport blijven ongewijzigd.

De optie `--volledig` eist alle zeven bedoelde jaarovergangen. De controle vergelijkt tellingen, bedragen, afgeronde verschillen en looptijden. De optie `--boekingen` eist daarnaast seizoenen 1–10, 31 meetmomenten en het afzonderlijke betalingsspoor vanaf seizoen 2. De kolommen met niet vastgelegde voorstellen in seizoen 1 blijven leeg. De uitvoer staat in [tien](tien/perioden241.csv).

Voor proef 121 gebruikt `python3 tools/venster121.py "$bron121" "$uit/venster121.csv"` de per jaar bewaarde bestanden van `tools/contractenbron49.py` en `tools/contractbasis49.mjs`, gemaakt met de bijbehorende worker `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. De controle gebruikt `rows_for` uit `tools/contractuitleg49.py` voor de koppeling met voorstellen, de afwijzing van andere varianten en de scheiding van huurlingen. De fractie van het jaar die bij een handtekening is verstreken komt uit de loonkalender van dezelfde versie.
