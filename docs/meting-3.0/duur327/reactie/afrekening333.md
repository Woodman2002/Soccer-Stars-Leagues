# Wat de 94 gehuurde spelers werkelijk deden

**Eén van de 94 spelers speelde geen minuut.** Aitor Álvarez was bij Barcelona alle vijftien wedstrijden beschikbaar. Hij had geen speelafspraak. Bij Aston Villa maakten alle vier de huurlingen minstens 1.293 minuten. Het aantal contracten zegt weinig over de rol van een speler.

Deze eerste zomer op rekenkern `f3a7e5e3` begon bij de opening van seizoen 1 met startwaarde 23901. De herhaling volgt de feitelijke handelingen. Het [meetprogramma](../../../../tools/achtste333.mjs) controleert na 27 dagen de volgorde, identiteit, rating en herkomst van de selecties van alle 272 clubs, hun kassen en de uitslagen. De [voorstellen en besluiten](afweging333.json) bevatten ook de gegevens die partijen bij de afweging kenden. De uitkomsten komen uit de afzonderlijke [afrekeningen](../voorwaarborg/afspraken.csv) en [opstellingen per speler](../voorwaarborg/huurinzet.csv).

## Barcelona zocht een tweede reserve

Op dag 4 vertrok Mario Peña. Later volgden Borja Vázquez en César Gómez naar Real Betis. Beide clubs waren het over het bedrag en de verdeling van de lonen eens. Voor de drie spelers liep de verwachte speeltijd bij hun tijdelijke werkgever op tot respectievelijk 1.249, 1.219 en 1.317 minuten. De raming thuis was 139, 9 en 182 minuten. Voor de laatste twee spelers waren 64% en 63% van de inzetbare minuten afgesproken.

Op dagen 21 en 22 passeerde geen van de vier loonverdelingen voor Álvarez de beoordeling bij Barcelona. Er waren toen zeven spelers, de laagste rating was 88. Op dag 23, na de laatste verhuur, waren er zes. Zelfs de laagste rating was nu 89. De druk op de bank nam toe. De scout schatte Álvarez in op 63, gelijk aan zijn werkelijke rating.

De club overwoog vier verhoudingen tussen huursom en loon. De tabel toont de bedragen op de beslisdag. De laatste kolom is een interne vergelijking van de nog te besteden middelen, het risico van niets spelen, de extra reserve en de andere mogelijkheden van de club. Een hogere waarde maakt een bod aantrekkelijker. Het is geen kans of spelerseigenschap.

| Loon voor Barcelona | Huursom | Waardering van het bod |
|---:|---:|---:|
| 0% | € 154.000 | 0,124 |
| 50% | € 98.000 | 0,121 |
| 75% | € 70.000 | 0,119 |
| 100% | € 42.000 | 0,118 |

De best beoordeelde variant voor de andere speler die bij deze buitenlandse zoektocht positief uitkwam, bleef rond 0,10. Álvarez tekende op dag 25. Hij verwachtte zelf bij zijn werkgever ongeveer 21 minuten en bij Barcelona minder dan één minuut. De trainingsomgeving woog voor hem zwaarder. Zijn werkgever ontving € 154.000 en bleef het loon betalen. Bij alle vijftien wedstrijden waren minstens vijf teamgenoten sterker. Er was geen toezegging over speeltijd.

Dit is een kostbare verzekering tegen uitval gebleken. Het dossier laat open of Barcelona een betere keuze had. Tussen dag 22 en 23 veranderen ook tijd, prijzen en de markt. De zesde speler is daarmee geen bewezen vaste grens voor een positief bod.

## Aston Villa wisselde vijf eigen spelers voor vier huurlingen

De club begon met acht spelers. Tijdens de zomer vertrokken vijf spelers op huurbasis. Voor de vier inkomende spelers gold geen samenwerking op de peildag. Op dag 27 bleven drie eigen spelers en vier gehuurde spelers over. Er was plaats voor twee reserves. Bij de volgende opening stonden er negen eigen spelers.

| Speler | Huursom | Aandeel loon | Toegezegd | Minuten / inzetbaar |
|---|---:|---:|---:|---:|
| Morgan Wood | € 0 | 0% | 77% | 1.431 / 1.440 |
| Ermedin Dedić | € 291.000 | 100% | 73% | 1.321 / 1.440 |
| Lukáš Pokorný | € 477.000 | 50% | 74% | 1.294 / 1.440 |
| Désiré Robert | € 4.152.000 | 100% | Geen | 1.440 / 1.440 |

De vijf uitgaande huursommen waren samen € 6.914.000. De inkomende spelers kostten samen € 4.920.000 aan huursommen. Het verschil is geen winstberekening. Ook weeklonen, inzet, latere betalingen en de kans op een eigen doorbraak tellen mee. Dit was de enige club met vier gehuurde spelers bij deze zomersluiting. De [oudere proef met Aston Villa](../villa/README.md) had een andere uitkomst.

## De acht gemiste doelen

| Club | Speler | Start | Inval | Bank gebleven | Ontbrak aan doel |
|---|---|---:|---:|---:|---:|
| Bochum | Tiago Costa | 6 | 8 | 3 | 351 min |
| Celta Vigo | Marcos Prieto | 4 | 14 | 0 | 320 min |
| Rayo Vallecano | Jesús Moreno | 13 | 0 | 0 | 36 min |
| Rayo Vallecano | Florian Klein | 3 | 12 | 0 | 163 min |
| Auxerre | Szymon Kowalczyk | 13 | 4 | 2 | 91 min |
| Santa Clara | Alessandro Serra | 4 | 3 | 2 | 158 min |
| Arouca | Kai Hofmann | 3 | 3 | 6 | 445 min |
| Estoril | Allan Correia | 3 | 13 | 0 | 339 min |

* Bij Costa en Prieto waren er bij iedere aftrap vijf sterkere ploeggenoten. Dat gold ook voor acht van de negen reservebeurten van Hofmann. Hij werd op dag 112 teruggehaald. Bij Kowalczyk was de concurrentie in achttien van negentien wedstrijden sterker. Hij begon toch dertien keer.
* Bij Moreno tellen twee afwezigheden niet mee. Hij startte in alle dertien overige wedstrijden, werd acht keer gewisseld en speelde 864 van de 1.200 inzetbare minuten. Hij had er 900 nodig.
* Klein, Serra en Correia hadden bij hun reservebeurten steeds minder dan vijf spelers met een strikt hogere effectieve rating. Hun gemiste minuten zijn dus niet uitsluitend te verklaren met een ranglijst van ratings. Bij Serra eindigde de huur al op dag 86 en volgde een overstap naar de huurder. De opstellingskeuze in `training.js` houdt ook rekening met de rol per positie, ritme, belastbaarheid en eerdere ervaringen. De historische opstellingen bevatten niet alle afzonderlijke afwegingsscores.

De [controle](../../../../tools/huurbezetting333.py) vergelijkt elk van de 94 afrekeningen op ongeronde gespeelde en beschikbare minuten. Bij Garry Duarte stopte de tijd twee keer door een zware blessure. Met 1.113,38125 van 1.113,38125 inzetbare minuten haalde hij 100%. De weergave hierboven rondt aantallen minuten af.

## Zonder wissels door interlands

Bologna begon met negen, verhuurde Destiny Greco en Daniele Valentini en hield zeven over. Greco verwachtte elders ongeveer 1.233 minuten tegen 525 thuis. Bij Valentini was dat 880 tegen 74. Bij Bologna ontbraken Leonidas Bianchi en Frederik Poulsen op dag 41 en dag 70. Brest had al zeven spelers bij de start, verhuurde niemand en miste op dag 70 Willum Einarsson en Jørgen Pedersen. Alle zes de afwezigheden kwamen door interlands. Zie de [wedstrijden met een krappe bank](../voorwaarborg/smalle-bank.csv). In elf andere opstellingen was één wissel beschikbaar.

Bij een speler extra kan een club beter tegen twee afwezigen. Ook bij acht spelers kan de bank krap worden. Bayern had bij twee wedstrijden nog één wissel na twee blessures. Een vaste grens op het aantal verhuurde spelers zou de afwezigheid van de internationals bij Brest en de blessures bij Bayern niet oplossen.
