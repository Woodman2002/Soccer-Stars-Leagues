# Wat kan de club betalen?

## 25-11 tot en met 25-13 · Nederlandse openingsstanden

Op 29 december 2026 vergeleek ik dezelfde 34 Nederlandse clubs op de eerste dag van seizoen 1. De clubkeuze is in beide spellen ADO Den Haag, vóór een bod, salarisbetaling of gespeelde wedstrijd. De waarnemingen zijn in hele euro’s omgerekend. De software, hashes en afgeschermde browseromgeving staan in [Onderzoek](../onderzoek-3.0.md). Alle bedragen in de tabellen hieronder zijn euro’s.

- [Kaatsvoetbal 17.0, build 1](opening-kv.csv) is de afzonderlijk gespeelde referentie in Chromium op 390 × 844. Het financiële rapport van ADO toonde in deze proef 485.000 verwacht eindsaldo, met het ongeronde saldo 484.800. Het spel genereert andere openingsvoorwaarden bij een nieuwe start. Een andere run had 388.000 op de bank en circa 476.000 aan het eind. De CSV bevat waarnemingen uit één run. Er zijn geen spelbestanden of spelersrecords van Kaatsvoetbal in SSL opgenomen.
- [Soccer Stars Leagues 3.0](opening-ssl.csv) is opnieuw te meten met `node tools/clubgeld.mjs` op de gebouwde versie. Startwaarde 23901. Geen van de 34 clubs had bij aanvang een opgenomen lening. Openingskas en ruimte na reservering zijn hier gelijk. Een negatief saldo kan dus geen extra aankoop dekken. Bij een werknemer kunnen bestuursregels de ruimte verder beperken.

### Hoe lang kan de club het spelersloon zonder inkomsten betalen?

| Spel | Club | Spelers | Duel¹ | Kas | Weekloon | Jaarloon betaald² | Inkomsten geraamd | Loondeel | Termijnen uit kas |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| KV | PSV | 8 | 14 | 24.190.000 | 94.550 | 4.917.000 | 10.680.000 | 46,0% | 68 |
| SSL | PSV | 9 | 14 | 6.965.714 | 86.374 | 4.491.448 | 7.131.996 | 63,0% | 80 |
| KV | ADO | 8 | 14 | 448.000 | 10.130 | 527.000 | 1.419.000 | 37,1% | 11 |
| SSL | ADO | 7 | 14 | 292.891 | 11.378 | 591.656 | 883.763 | 66,9% | 25 |
| KV | TOP Oss | 8 | 14 | 176.000 | 2.680 | 139.000 | 809.000 | 17,2% | 17 |
| SSL | TOP Oss | 9 | 14 | 61.868 | 3.558 | 185.016 | 319.650 | 57,9% | 17 |
| KV | MVV | 8 | 0 | 96.000 | 2.400 | 125.000 | 362.000 | 34,5% | 10 |
| SSL | MVV | 9 | 2 | −25.250 | 2.083 | 108.316 | 145.919 | 74,2% | 0 |

¹ Regulier programma bij aanvang, exclusief bekers. De twee wachtclubs in het voorbeeld krijgen in KV geen onderling programma. In SSL staat een heen- en terugwedstrijd gepland, onder voorbehoud van inschrijving. Een datum in de kalender bewijst geen deelname.

² Het contract loopt in beide spellen over 52 weken. Voor KV is de som van de 14 afzonderlijke loontermijnen genomen, met afronding op cumulatieve duizendtallen. Bij ADO is dat 526.760 contractueel en 527.000 in boekingen. De volgende termijn hoeft dus geen veertiende van dat afgeronde totaal te zijn. SSL heeft 52 afzonderlijke vervaldagen, het jaarloon bij ADO is exact 52 × 11.378. Voor het aantal betaalbare termijnen zijn de afzonderlijke betalingen zonder andere kosten of inkomsten herhaald tot de kas ontoereikend is. De laatste kolom is dus in verschillende eenheden. Bij ADO zijn 11 van 14 rondes ongeveer 41 loonweken, tegenover 25 weken in SSL.

### Wat staat vast en wat schat de club?

| Club | KV tv bij start | KV sponsor bij start | KV exploitatie | SSL vaste rechten | SSL onderhoud | SSL overige exploitatie | Laagste vraag KV / SSL |
|---|---:|---:|---:|---:|---:|---:|---:|
| PSV | 4.060.000 | 2.786.000 | 4.557.000 | 3.535.000 | 640.086 | 330.724 | 2.248.000 / 3.255.000 |
| ADO | 476.000 | 392.000 | 852.000 | 383.000 | 92.618 | 88.302 | 34.000 / 250.000 |
| TOP Oss | 210.000 | 210.000 | 478.000 | 137.000 | 13.216 | 35.154 | 16.000 / 31.000 |
| MVV | 182.000 | 168.000 | 240.000 | 102.000 | 30.514 | 4.964 | 6.000 / 7.000 |

KV projecteert tv en sponsor tegen het actuele tarief per ronde. Sponsorinkomsten kunnen met de vorm veranderen. Er is geen afzonderlijke vergelijkbare onderhoudsfactuur in het financiële rapport van KV, de exploitatie omvat meer kosten. SSL houdt rechten, stadion, personeel, exploitatie en andere betalingen apart. Het gegarandeerde deel van getekende sponsorcontracten bedraagt hier bij aanvang nul. Kijk voor het loonpercentage naar het inkomstenplan van de club, niet naar de som van alleen deze posten. De laagste onderhandelingsvraag binnen elke selectie is gemeten met de normale prijsberekening, in SSL met ADO als tegenpartij en NAC voor ADO. Dit geeft geen garantie dat de speler mag vertrekken of instemt. Marktwaarde staat apart in de bestanden.

### Kan de club een vak bouwen uit de kas na reservering?

| Club | KV extra plaatsen | KV prijs en deel kas | SSL extra plaatsen | SSL prijs en deel kas |
|---|---:|---:|---:|---:|
| PSV | 5.000 | 2.000.000 · 8% | 3.500 | 1.293.000 · 19% |
| ADO | 3.500 | 1.400.000 · 313% | 1.500 | 465.000 · 159% |
| TOP Oss | 2.500 | 1.000.000 · 568% | 500 | 188.000 · 304% |
| MVV | 2.500 | 1.000.000 · 1.042% | 1.000 | 319.000 · geen dekking |

De verschillen in koopkracht komen vooral door het openingssaldo en de omvang van het eerstvolgende bouwproject. KV rekent hier 400 per extra zitplaats. Bij SSL kost een extra vak in deze voorbeelden 310 tot 376 per plek. De omvang hangt af van het bestaande stadion. Bouwkosten hangen onder meer af van vaste projectkosten, omvang, staat en afwerking. Daarom blijven de eigen maten en tarieven van SSL behouden. Een bouwbesluit vergt ook vraag en dekking van toekomstige kosten. In zeven bestuursproeven uit `tests/ground-dialogue.test.mjs` waren onder meer lege stoelen, tijdelijk gesloten plaatsen, onvoldoende geld bij acceptatie en een kleiner tegenvoorstel afzonderlijk controleerbaar.

Voor ADO verschilt de weergave van de jaarafrekening aanzienlijk. KV telt geraamde bezoekers mee. De eerste prognose van SSL liet die buiten beschouwing. Daarom toont de nieuwe geldkaart naast 19.958 zonder toekomstige kaartverkoop ook circa 320.000 met de geraamde 300.035 netto uit resterende competitieduels. De kaart vermeldt de eerstvolgende betalingsdruk en wat al voor volgend jaar getekend is. De tweede raming verandert geen boeking, krediet of vergunning. Reeds verkochte seizoenskaarten tellen niet dubbel. Dit is getoetst aan het begin en na de laatste van zeven thuisduels in `tests/uitleg-geld.test.mjs`.

Deze steekproef bewijst verschillen bij aanvang. Het verloop onder druk, krediet, een uitspraak en eventueel herstel vragen afzonderlijke proeven onder KV-12 en 27.
