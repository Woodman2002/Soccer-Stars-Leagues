# Kan een onbekende speler van een partner het huurgesprek bereiken?

**Ja.** Op dag 24 van de gewone zomer met startwaarde 717 benadert Union SG de niet aangeboden Emiliano Soulé van Manchester City. Hij is op dat moment nog onbekend volgens de gewone zoekfunctie. De tip gebruikt één van negen contacten voor huur. De overige acht gaan naar de gewone zoekronde. Soulé komt bij de drie dossiers die de club inhoudelijk mag bespreken. Er volgt geen geschikt bod.

Dit is een waarneming op de tussenversie `f3a7e5e3`. Alle 272 speelbare clubs beslissen zelf. We volgen het spel van dag 0 tot de ochtend van dag 27, met de instellingen `exact=true` en `perHalf=20`. Geen van de clubs krijgt tijdens de proef een speler, bod, prijs of beslissing opgelegd.

## Welke stap telt?

Een **tip** telt per zoekend team, speler en dag. De naam staat vóór de tip nog niet op de lijst van bezochte spelers van die club en is onbekend volgens `known42`. Bij elke tip controleert het [meetprogramma](../../../../tools/tipbewijs332.mjs) de geldigheid van de samenwerking en de aanwezigheid op de openbare huurlijst van die zoekronde. Binnen het door de [werving](../../../../src/world/recruitment.js) berekende aantal huurcontacten daalt de ruimte voor zoeken op de gewone lijst met precies één. Het programma controleert ook hoeveel nieuwe namen werkelijk zijn bekeken.

Een **gesprek** telt pas wanneer diezelfde club op dezelfde dag diezelfde speler van dezelfde werkgever door de [inhoudelijke beoordeling](../../../../src/world/deals/verhuur.js) laat gaan. Het eerste oordeel is dat van de speler. Daarna kunnen nog verschillende verdelingen van loon, speeldoelen en opzegvoorwaarden afvallen. Er kan inmiddels ook een andere aanleiding voor contact zijn, zoals plaatsing op de volglijst tijdens de eerste beoordeling. Alleen wanneer de speler dan nog onbekend is én geen advertentie heeft, kan de gewone lijst dit gesprek niet zelfstandig verklaren.

Een **bod** betekent dat de interne beoordeling van de clubs en de speler een betaalbaar voorstel overlaat. Een andere aanwinst kan nog voorgaan. Een nieuwe beoordeling bij de verdeling is apart geteld. Voor een **ondertekening** controleren we ook de registratie van de speler bij de huurclub en de identiteit van de verhuurder in het huurcontract.

## Eerste zomer

| Dag | Huurclub | Verhuurder | Speler | Tip en overige contacten | Inmiddels bekend | Bod |
|---:|---|---|---|---:|---|---|
| 5 | Santa Clara | Bournemouth | Kobbie Brown | 1 + 8 | Ja | Geen |
| 24 | Union SG | Manchester City | Emiliano Soulé | 1 + 8 | Nee | Geen |
| 25 | Monza | Leeds United | Ryan Bennett | 1 + 6 | Ja | Geen |

Van 56 tips betroffen er 17 een speler zonder advertentie. Die 17 gaan over 14 verschillende combinaties van huurclub en speler. De drie bovenstaande gesprekken geven dus een ander beeld dan het aantal doorverwijzingen alleen. Twee andere tips hielpen een al geadverteerde speler bij de uiteindelijke huurclub in beeld. Dat waren Jeremy Valencia op dag 13 en Robin Müller op dag 19. Zij tellen hier niet als bewijs voor de nieuwe route.

Een aanvullende vergelijking op kopieën lukte bij deze eerste drie gesprekken niet. De tijdelijke tabel met reeds berekende vergelijkingen tussen spelers kon niet worden gekopieerd. De waarnemingen uit de gewone markt bleven beschikbaar. Voor de tweede proef berekent het meetprogramma deze gegevens opnieuw uit dezelfde selecties. De twee proeven zijn afzonderlijke zomers.

## Tweede zomer en tegenproef

Om meer actieve samenwerkingen te volgen, gebruikten we de opening van seizoen 2 uit proef 257 met de [eerder gereconstrueerde partnerstand](../zomers/README.md). De oude carrière zelf bevatte die afspraken nog niet. Dit is dus een herhaling onder de nieuwe regels met een eerder vastgelegde verzameling partners. De 229 tips gebruikten elk één van de bestaande zoekcontacten. Er waren 53 tips zonder advertentie, voor 31 verschillende combinaties van huurclub en speler.

| Dag | Huurclub | Verhuurder | Speler | Tip en overige contacten | Inmiddels bekend | Bod |
|---:|---|---|---|---:|---|---|
| 6 | Charleroi | Girona | Serge Ebanga | 1 + 7 | Ja | Geen |
| 10 | Eibar | Deportivo La Coruña | Nacho Guerrero | 1 + 4 | Ja | Geen |
| 22 | Brest | Strasbourg | Adam Sliti | 1 + 3 | Ja | Geen |

In alle drie gevallen stond de speler open voor overleg. Bij Ebanga en Sliti kwam het niet tot een beoordeling van concrete huurvoorwaarden. Bij Guerrero bereikte de club die beoordeling twaalf keer, inclusief varianten met koopmogelijkheid. Het bleef één gesprek. Geen van de drie dossiers leverde een geschikt bod op.

Elke bespreking is vanaf de reeds gekozen kandidaat opnieuw berekend op twee losstaande kopieën, met en zonder de samenwerking van deze twee clubs. Dezelfde selectie, eerdere ervaringen, verplichtingen, alternatieven en waarnemingen bleven behouden. De bereidheid van de speler, de beoordelingen van de besproken varianten en de einduitkomst kwamen in alle drie de gevallen overeen met elkaar en met de gewone kalender. Zo meten we wat de samenwerking **na het contact** toevoegt. Een club zonder partner hoeft die speler niet te kennen.

## Dezelfde prijs en bereidheid

Een aparte controle zonder tijdverloop vergelijkt alle tien mogelijke aanbevelingen van onbekende, niet aangeboden spelers op de ochtend van deze tweede seizoensopening. Het gaat om mogelijke namen vóór de zoekkeuze van een club. Voor dezelfde speler en twee dezelfde clubs berekenen we met het bestaande partnerbestand en op een kopie zonder dat bestand de [gewone huursom](../../../../src/world/loans.js), bereidheid van de speler en volledige eerste beoordeling van de voorwaarden door de partijen. Elke club kan 100%, 75%, 50% of 0% van het loon overnemen. In deze vergelijking vragen we geen koopoptie.

**Alle veertig vergelijkingen gaven hetzelfde resultaat.** Voor Yari Wouters van Mechelen kreeg AZ in beide situaties bij die vier loonverdelingen respectievelijk € 238.000, € 278.000, € 318.000 en € 399.000 als huursom. Voor Daan Schouten van SC Cambuur bij Vitesse waren de bedragen € 53.000, € 66.000, € 79.000 en € 104.000. Alle tien spelers stonden open voor een gesprek. Geen van de veertig eerste pakketten kreeg een positief gezamenlijk oordeel. Dit waren prijscontroles. Er is niets aangeboden of geboekt.

**Grens van de meting.** Over de twee afzonderlijke zomers kwamen er zes gesprekken uit zeventig tips zonder advertentie. Alleen voor Soulé bleef de gewone herkenning ook bij de bespreking uit. Bij geen van die zes kwam op dat moment een betaalbaar en aanvaardbaar bod op tafel. Wel tekenden vijf spelers na een tip op dezelfde dag bij dezelfde club wanneer ook een advertentie bestond. Een latere huur, een ingreep van een concurrerende club en de kans dat een club dezelfde naam op eigen kracht vindt, vragen ieder een andere meting. Uit deze twee zomers volgt geen gewenste kans op huur of bewijs dat een specifieke huur ontbrak.

## Herhalen

Het [meetprogramma](../../../../tools/tipbewijs332.mjs) voegt waarnemers toe in de tijdelijke kopie van de worker die door de speltests wordt geladen. Het volgt de route van aanbeveling via de zoekronde en het gesprek tot een eventuele boeking. De spiegelberekeningen hebben eigen selecties en bereiken de echte beslisronde niet. De eerste regel van iedere uitvoer bevat de identificatie van de gebruikte bestanden. Voor de tweede zomer zijn de historische opening en het destijds opgeslagen bestand met partners nodig.

| Bestand | SHA-256 |
|---|---|
| Rekenprogramma | `f3a7e5e333368b78a9cac3d8650b3a750f99d7530821f949a4d63652361eb004` |
| Proef 257, before-2-0.v8.gz | `58e348fb55da215913a6d8aac4e8d372d1d215c4bdcb4975c06d0edcdbbdab56` |
| Eerdere vergelijking, standen/2.json | `aba45c5f4c927afae94aa48f4ca8b1b6263be68f337ec501beb8bd0f40469618` |

```sh
export SSL_SITE=../scratch/controle327/selectie332/dist/site
opening=../scratch/controle257/dist/sim-23901-20/before-2-0.v8.gz
partners=../scratch/controle327/eindproef/standen/2.json
node tools/tipbewijs332.mjs 717 26
node tools/tipbewijs332.mjs 23901 26 "$opening" "$partners"
node tools/tipbewijs332.mjs 23901 26 "$opening" "$partners" prijs
```

De huidige versie van de meettool gebruikt ook bij herhaling van de eerste zomer de verbeterde kopiecontrole. Voor deze rapportage is de kalender van 717 slechts eenmaal gedraaid. De afzonderlijke [proeven met Sem Hoekstra](../../../../tests/partnertip49.test.mjs) toetsen wat er gebeurt bij een andere baan, een verkeerde club, een andere datum en een al gebruikt contact.
