# Wanneer de favoriet verliest

Lees ook [de hele reeks](niveau.md). De onderlinge verschillen komen terug in de hoeveelheid gevaar en in de marge voor fouten. Van de 1.295 Real-zetten leverden er 579 een poging op doel op. Van de 1.311 MVV-zetten waren dat er 73. MVV kreeg dus weinig van zulke kansen, maar kon ze benutten. Roda kreeg tegen TOP 335 pogingen tegenover 229. Tegen Ajax waren het er 220 tegenover 527. Bij de kleine verschillen waren de winstmarges onzekerder. In de eerste zestien starts hadden 73 tegen 67 en 70 tegen 70 toevallig hetzelfde doelsaldo. De scores alleen bewijzen daar geen meetbaar voordeel.

## De ene winst van MVV

In [startwaarde 23912](keuze-23912-c103-c32-1.json) speelde Real links en trapte MVV af. Basis Real 97, 91, 87, 90, 90 met trainer 86. Basis MVV 44, 45, 42, 40, 45 met trainer 65. Real ondernam acht pogingen, vier op doel. MVV ondernam er twee, beide op doel. Eindstand 1–2. Hieronder is een zet inclusief de aftrap geteld vanaf één. In de ruwe bestanden begint count bij nul.

| Zet | Wie | Overwogen acties | Bedoelde hoek en kracht | Werkelijk losgelaten | Wanneer ontstond het verschil? |
|---|---|---:|---|---|---|
| 2 | Real | 183 | 0,26343 rad, 50,22% | 0,27318 rad, 48,67% | Op het geschatte bord en op het echte bord scoorde de bedoelde zet. De losgelaten zet miste. |
| 4 | Real | 142 | 0,15311 rad, 100% | 0,15878 rad, 100% | Al vóór loslaten mislukte de voorgenomen zet op het echte bord. De geschatte bal lag op (592,12, 463,12), de echte op (592,28, 463,41). |
| 11 | MVV | 38 | −1,75929 rad, 100% | −1,72788 rad, 100% | Een directe poging en een controlerende zet waren ook overwogen. De bal via de band ging er ook met de hoekafwijking in. |
| 24 | Real | 159 | 0,06491 rad, 88,20% | 0,07140 rad, 87,82% | De bal bij (821,1, 115,8) werd alsnog ingesneden voor de gelijkmaker. |
| 27 | MVV | 41 | 2,21339 rad, 100% | 2,21339 rad, 100% | Opnieuw via de band. De schijf was nog 94,9% fit. Deze keer kwam de hoek precies op dezelfde richtstap uit. |

De kolom met de schatting is een controle van de gekozen zet op de **hele** door de trainer benaderde positie. Ook de posities van de andere schijven zijn daarin afgerond. Het resultaat is dus niet alleen aan de fout in de balpositie toe te schrijven. De proeven herhalen de actie ook op de werkelijke posities met de bedoelde en de losgelaten hoek. Iedere variant begint bij dezelfde klok en vermoeidheid. De beschikbaarheid van een betere zet achteraf verandert niets aan de echte keuze.

De uitgesproken krachtsverhouding in deze reeks is verenigbaar met zowel het verschil in vrij bereik als de verdeling van schotlijnen. De MVV-schijven gebruikten die mogelijkheden ook bij een andere beginstand. In start 23901 scoorde MVV rechts al met de tweede zet via de band. In de omgekeerde veldopstelling scoorde MVV links in de 33e zet. De twee eindstanden waren 3–1 en 1–4. Dezelfde selectie en aftrap van Real gaven dus een andere wedstrijd na het wisselen van kant. Een trefkans voor een menselijke speler volgt hier niet uit.

## Controle van de meting

`tools/keuzespel.mjs` bewaart de eerste vier finalisten, het aantal beoordeelde mogelijkheden, de invoer, de snelheidsvector en de uitkomsten buiten de carrière. De proef vroeg elke beslissing nog eens op zonder extra uitvoer, vergeleek het hele bord vóór en na kiezen en controleerde ten slotte de hele wedstrijd met de normale simulatiefunctie. Het controlegetal van alle zetten kwam per duel overeen met de twee eerdere reeksen. De spelcode tekent alleen waargenomen posities op als in een ontwikkelproef uitdrukkelijk een log wordt gevraagd. Geen van deze velden wordt in de spelwereld bewaard.
