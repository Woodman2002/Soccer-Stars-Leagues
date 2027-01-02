# Nieuwe carrière vanaf het eerste seizoen

## Tien seizoenen afgerond

De [jaartelling](jaartelling.csv) sluit tot de opening van seizoen 11. **22 faillissementen bij 20 verschillende clubplaatsen.** Bij 20 uitspraken had de club het hele seizoen geen officiële wedstrijd kunnen spelen. De andere twee betroffen de doorgestarte clubs Mafra en Oostende. Dat maakt de weg naar de inschrijving minstens zo belangrijk als het besluit van de licentiecommissie. In de [controle per club](tien/README.md) staan de redenen, de ontbrekende spelers en de betalingsvolgorde.

| Seizoen | Toegelaten | Zonder duel | Werkelijk gespeeld | Verstek | Faillissementen | Spelersloon open na afsluiting |
|---|---:|---:|---:|---:|---:|---:|
| 7 | 267 | 5 | 2.135 | 0 | 4 | € 2.297.210 |
| 8 | 265 | 7 | 2.106 | 1 | 4 | € 2.836.795 |
| 9 | 266 | 6 | 2.118 | 1 | 7 | € 661.336 |
| 10 | 269 | 3 | 2.133 | 0 | 2 | € 1.009.467 |

Over alle tien seizoenen zijn er 2.692 toelatingen op 2.720 clubjaren en 21.443 clubduels met aftrap. De [twee reglementaire uitslagen](inschrijving.md) tellen mee voor de stand. Er was daarbij geen publiek en er zijn geen kaartjes verkocht. De controle telt geplande duels, gespeelde duels en reglementaire uitslagen nu apart.

Alle clubkassen sluiten op de volgende boekopening aan. Voor spelersloon geldt over tien jaar exact € 11.693.732.430 verschuldigd, waarvan € 11.685.163.838 betaald, € 7.559.125 naar een boedel en € 1.009.467 eindstand. De 451 trainerstransacties en 1.142 boekingen van leningen zijn afzonderlijk nagelopen. Van 10.303 overgangen met spelersdossier waren er 782 met de externe markt. € 540.689.000 verkoop min € 399.354.000 aankoop geeft € 141.335.000 netto. De boekingen sluiten daarop aan.

De vergelijking tussen een jaar en het daaropvolgende afgesloten jaar bestrijkt negen overgangen. Daarin zijn 1.125 gebeurtenissen gevolgd, waaronder 392 promoties en 387 degradaties. Een doorstart, ontbrekende deelnemer of herindeling kan het aantal verplaatsingen per richting beïnvloeden.

De volledige loopbaan gebruikte de hieronder vermelde motor. De [bank](bank/README.md), [huurmarkt](huurstart/README.md), [afspraken over minuten](huurbelofte/README.md), [samenwerkingen](clubpartners/README.md), [instroom](aanvoer/README.md) en [competitiesterkte](landen/README.md) zijn daarna apart onderzocht. Het aantal faillissementen en de verdeling van spelerkwaliteit over lange tijd blijven open voor een volledige carrière met de latere motor.

```sh
SSL_SITE="$SITE257" bash tools/jaarboeken49.sh "$SITE257" "$REEKS257" "$UIT" 10
python3 -B docs/meting-3.0/duur257/jaartelling.py "$UIT/bronnen" "$REEKS257" | cmp - docs/meting-3.0/duur257/jaartelling.csv
```

## Plan vóór de aftrap

In de [eerdere wereld](../duur121/README.md) waren 16 van de 19 faillissementen voorafgegaan door een seizoen zonder officiële wedstrijd. De verkoop van spelers, kredietbesluiten en de inschrijving van jeugd kunnen die volgorde beïnvloeden. Ook de clubs in Engeland en Spanje zijn gewijzigd. Daardoor is de opening van het eerste seizoen het juiste beginpunt voor een herhaling.

Voor 40-17 gebruiken we één carrière met startwaarde 23901. Die waarde maakt de aansluiting op het eerdere onderzoek controleerbaar. Verschillende clubs en opeenvolgende keuzes kunnen al in de eerste zomer uiteenlopen. Een verschil in het eindtotaal kan dus meerdere oorzaken hebben. De afzonderlijke herhalingen vanaf een eerder bewaard besluit blijven nodig om het effect van één wijziging te bepalen.

De trainer start zonder club en heeft geen aandeel of beslissingsrecht. De 272 clubs beslissen zelf. Alle wedstrijden hebben twee helften van 120 seconden. De waarnemer legt de besluiten, inschrijvingen, opstellingen en geldstromen vast. De controle loopt tot de opening van seizoen 11. Per seizoen volgen de aansluiting van alle kasboeken, uitslagen, werkgevers, beschikbare spelers, wachtcompetities, herstarts en de groei van het opslagbestand. Bij een ernstige afwijking bewaren we de stand en gaan we terug naar de eerste aantoonbaar verkeerde beslissing. De meetgegevens en herstelstanden blijven buiten de download.

Deze herhaling met dezelfde startwaarde is geen onafhankelijke steekproef voor een uitspraak over algemene balans. De keuze van extra startwaarden en speelduur volgt uit resterende onzekerheden per onderwerp.

### Bron

- Spelversie 3.0 op basis van b4d956afcf1b800042e0b48221356738945f4e1b. Lokale bouw 255, afzonderlijke meetmap 257.
- Spelmotor `b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f`
- Wedstrijden `bb327bc2c757cc5e596f633c904e774d376278c0eefdeb6523310bc153e8f9a6`

```sh
node tools/simulate.mjs --seed 23901 --seasons 10 --half 20 --workers 2 --compact --observer --audit --decisions
```

## Eerste jaarwisseling

De [inschrijvingsproef](inschrijving.md) volgt de bezetting tot aan de opening van het volgende seizoen. Alle 272 clubs speelden. De controle van de 2.252 duels, 598 transfers en 272 kasboeken vond geen verschil tussen de buitenlandse transfers en de bijbehorende boekingen. Verkoop aan het buitenland leverde € 24.105.000 op. Aankopen uit het buitenland kostten € 7.499.000.

### Wanneer verandert de kas?

De gezamenlijke kas bedroeg bij afsluiting € 637.869.497. Diezelfde stand ging het nieuwe boekjaar in. Op de eerste ochtend stond er € 637.732.497. Alle twintig verschillen zijn per club en trainer herleid tot [het betaalde tekengeld](aanstellingen49.csv). Bij PSV ging bijvoorbeeld € 5.000 naar Jonas Desmet. Van de € 9.495.777 bleef € 9.490.777 over.

De oude controle vergeleek het eindsaldo met de kas ná die betalingen. De vernieuwde controle sluit het saldo aan op de boekhoudkundige opening en toetst daarna de betalingen tot de eerste ochtend. Oud achterstallig trainersloon, nieuw tekengeld en de nog openstaande schuld blijven afzonderlijke posten. Bij de berekening van het gewone resultaat in de jaarvergelijking tellen de betaalde trainerskosten mee. Een bedrag dat nog verschuldigd is komt pas bij betaling in de kasuitgaven. De eerdere momentopnamen blijven ongewijzigd.

De [afzonderlijke herhaling met nauwkeuriger uitleg van vertrek](../vrij31/README.md) controleert de slotdag en de jaarwisseling. Ze vervangt geen volledige herhaling van de carrière met de latere motor.

```sh
SSL_SITE="$SITE257" bash tools/jaarboeken49.sh "$SITE257" "$REEKS257" "$UIT" 1
python3 -B tests/kasmeting49.py
node --test tests/traineraanvang49.test.mjs
```

## Tweede jaarwisseling

De tweede controle omvat 544 clubjaren. De 182 afzonderlijke boekingen voor leningen sluiten op de euro aan voor aflossingen, verandering van de hoofdsom en rente. Ook de 74 transacties in de controle van de trainerskosten sluiten aan. Tot de opening van seizoen 3 was er geen faillissementsuitspraak. Twee seizoenen zeggen nog weinig over risico's op langere termijn.

In seizoen 2 zijn 2.277 wedstrijden en 870 spelersovergangen vastgelegd. De [inschrijvingscontrole](inschrijving.md) telt daarbinnen 2.175 officiële clubwedstrijden. Bij 68 transfers met clubs buiten de gespeelde landen ontvingen de clubs samen € 27.896.000 en betaalden ze € 6.423.000. Het verschil van € 21.473.000 staat ook in de kasboeken.

Twee verschillen bij de eerste vergelijking kwamen uit het meetprogramma. Bij Juve Stabia was de vergoeding voor de aangetrokken trainer nog verschuldigd. De club had geen geld overgemaakt. Het meetprogramma rondt het saldo nu alleen bij een betaling opnieuw af. Bij Vitória gold een doorverkoopafspraak met Santander. Na aankoop voor € 1.702.000 en verkoop voor € 1.763.000 kreeg Santander 10% van de winst van € 61.000. In deze wereld is dat € 6.100. Het meetprogramma gebruikte nog € 6.000 volgens de eerdere afronding op duizendtallen. Het leest nu eerst de rekeneenheid van de gebruikte spelversie en berekent de vergoeding zelf opnieuw.

Na die correcties kwam bij de tweede controle geen verschil meer naar voren. Een aparte herhaling van de oudere tien seizoenen met de toenmalige spelmotor gaf voor alle 2.720 clubjaren hetzelfde bestand met kasmutaties als de voorgaande controle. De [herhaling van de slotdag](../vrij31/herhaling.jsonl) legt voor jaar 2 ook de uitkomsten van de spelersmarkt en van de volgende opening vast.

Herhaal de opdrachten hierboven met het getal 2 als laatste argument voor het jaarboek. Gebruik een eigen uitvoermap voor elke herhaling.

## Derde jaarwisseling

De reeks met dezelfde beginwaarde 23901 bereikte 816 clubjaren. De controles omvatten 48 clubjaren in de wachtkamer en 8.064 vergelijkingen. Van 236 veranderingen in divisie of Europese deelname waren er 86 promoties, 86 degradaties, 48 nieuwe Europese plaatsen en 16 verloren plaatsen. De telling volgt gebeurtenissen. Een club kan in één jaar op meer dan één manier meetellen.

In seizoen 3 vonden 2.324 wedstrijden plaats. De [controle op het veld](inschrijving.md) onderscheidt 2.176 officiële wedstrijden van clubs. Alle 1.808 verwachte reguliere competitieduels en wachtkamerwedstrijden zijn gespeeld. Bij 973 spelersovergangen is het spelersdossier gekoppeld. De controle heeft 26 huurafrekeningen gevolgd. Over de drie seizoenen waren er 116 trainerstransacties en geen verschil in de looncontrole. Er waren in deze reeks nog geen uitspraken over onbetaald loon.

De [afzonderlijke herhaling van de derde slotdag](../vrij31/herhaling.jsonl) bevestigt de afloop na verandering van de uitleg bij vertrek. De doorlopende wereld blijft op de spelversie van de eerste dag. Ze geeft geen uitsluitsel over later gewijzigde beslissingen.

## Vierde jaarwisseling

De vier seizoenen tellen samen 1.088 clubjaren. De controles omvatten 64 clubjaren in de wachtkamer en 12.096 vergelijkingen. Tot de vijfde opening zijn er 135 promoties, 135 degradaties, 66 nieuwe Europese plaatsen, 34 verloren plaatsen en één geweigerde licentie geregistreerd. De controle van de 177 trainerstransacties en de lonen vond geen loonverschil. In deze vier jaren ontstond geen faillissementsboedel. Een betalingsachterstand kan nog steeds gevolgen hebben, zoals bij [Volendam](inschrijving.md).

In het vierde seizoen zijn 2.375 wedstrijden gespeeld. Alle 1.808 verwachte reguliere competitie- en wachtkamerwedstrijden hadden een uitslag op het veld. Van de 1.114 overgangen met een spelersdossier waren er 53 internationaal buiten de speelbare markt. Bij € 35.722.000 aan verkopen en € 26.769.000 aan aankopen sloot het verschil van € 8.953.000 exact aan op de kasboeken. Er waren twaalf huurafrekeningen. Deze wereld begon met de hier genoemde bouw 255. De latere veranderingen aan scouting speelden in deze cijfers geen rol.

## Vijfde jaarwisseling

De vijf jaren tellen 1.360 clubjaren, 82 daarvan in de wachtkamer. In 16.128 vergelijkingen stonden onder meer 178 promoties tegenover 178 degradaties. De controle van de [inschrijvingen](inschrijving.md) laat voor het eerst uitval in de nieuwe wereld zien. Volendam, MVV, Mafra en Oostende konden op dag 17 geen vijf spelers inschrijven. De inkomsten uit deelname vielen weg. Geen van de 268 toegelaten clubs viel tijdens het seizoen uit.

| Club | Inzetbaar op dag 17 | Tekort bij de beoordeling | Dekking | Besluit aan het einde |
|---|---:|---:|---:|---|
| FC Volendam | 2 | € 319.458 | € 279.000 | Failliet |
| MVV Maastricht | 4 | € 236.170 | € 0 | Failliet |
| Mafra | 1 | € 154.387 | € 123.000 | Failliet |
| Oostende | 2 | € 73.311 | € 119.000 | Licentie geweigerd |

De drie doorstarts begonnen met zeven spelers. De andere uitkomst bij Oostende laat zien dat het missen van de inschrijving geen automatisch faillissement is. Voor dit seizoen alleen is het verschil tussen de begroting mét en zonder deelname bij Volendam € 499.526, bij MVV € 120.078, bij Mafra € 119.226 en bij Oostende € 91.389. Dit zijn begrotingsverschillen met dezelfde overige verplichtingen. Het daadwerkelijk samenstellen van een andere selectie zou de kosten kunnen veranderen.

De afzonderlijke [herhaling van de slotdag](../vrij31/herhaling.jsonl) volgt 222 gevallen. De overgang naar het nieuwe seizoen bleef gelijk bij de nauwkeuriger uitleg van vertrekredenen. Het onderzoek naar de beslissingen vóór de gemiste inschrijvingen en het vervolg van de drie doorstarts loopt.

## Zesde jaarwisseling

De [jaartelling](jaartelling.csv) zet per jaar de kascijfers naast de wedstrijd- en loonregisters. De telling betreft nog steeds de bestaande proef met spelwereld `b361f12f`. Latere verbeteringen in de keuzes van clubs zijn hier niet met terugwerkende kracht toegepast. In de eerste zes jaren zijn er vijf faillissementen. In jaar zes missen drie Belgische clubs de inschrijving. Geen van de 269 toegelaten clubs valt in dat jaar uit.

| Club | Inzetbaar | Tekort bij de beoordeling | Erkende dekking | Uitkomst |
|---|---:|---:|---:|---|
| Heist | 3 | € 212.288 | € 0 | Failliet op dag 172 |
| Knokke | 3 | € 96.732 | € 147.000 | Hogere licentie geweigerd |
| Oostende | 2 | € 103.887 | € 101.000 | Failliet op dag 140 |

Bij Oostende was het verschil tussen tekort en dekking € 2.887 bij de uitspraak. Pas na de uitspraak kwamen de laatste exploitatiekosten, onderhoud, rente en lonen erbij. De boedel bedroeg daardoor € 120.567. Wie met dat bedrag terugrekent, overschat het tekort dat de commissie op het beslismoment kende. Heist en Oostende begonnen het zevende seizoen na een doorstart ieder met zeven spelers. Knokke ging door met één contractspeler.

### Wat is gecontroleerd?

De kassen van 272 clubs sluiten over 1.632 clubjaren op twee manieren. De openingskas plus alle ontvangsten min alle uitgaven is de slotkas. Ook het saldo voor de slotafrekening plus alleen die afrekening is de slotkas. Wie die laatste afrekening ook nog bij de jaartotalen optelt, telt hem dubbel. Het zevende openingsbeeld is apart bewaard. Een betaling op de eerste dag van het nieuwe seizoen valt in dat nieuwe seizoen.

In seizoen zes stond aan het begin € 847.753 spelersloon open. Bij de loonlast van € 1.254.825.692 is € 1.254.119.531 betaald, € 218.330 in een boedel beland en € 1.335.584 blijven openstaan. De telling sluit ook per club. In de zes jaren zijn 637 boekingen voor leningen herleid en 272 trainerstransacties gecontroleerd. De jaarcontrole telt in het zesde seizoen 1.107 overgangen met spelersdossier, inclusief 81 internationale buiten de speelbare markt. Verkopen van € 49.797.000 en aankopen van € 102.628.000 geven een netto uitgave van € 52.831.000. Die sluit aan op de clubboeken.

De vergelijking van promoties en degradaties heeft steeds ook een volgend afgesloten seizoen nodig. De 617 onderzochte gebeurtenissen tellen daardoor **tot en met seizoen vijf**, met 220 promoties en 220 degradaties. Die telling bevat vier gemiste inschrijvingen. In alle zes de gespeelde jaren samen zijn dat zeven gemiste inschrijvingen. De [controle van de wedstrijdlijst](inschrijving.md) beschrijft de uitval, vrije plaatsen en gespeelde duels afzonderlijk.

```sh
SSL_SITE="$SITE257" bash tools/jaarboeken49.sh "$SITE257" "$REEKS257" "$UIT" 6
python3 -B docs/meting-3.0/duur257/jaartelling.py "$UIT/bronnen" | cmp - <(head -7 docs/meting-3.0/duur257/jaartelling.csv)
```
