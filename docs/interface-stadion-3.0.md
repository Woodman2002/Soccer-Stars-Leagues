# SSL 3.0 · Competitiestatistieken en oefenduels

[Speelbare ZIP](../Soccer-Stars-Leagues-3.0-Pages.zip) · [Checklist](voortgang.html) · [Toestelproef](toestelproef-3.0.html)

De laatste spelversie heeft SHA-256 `18731be6b407865ee9919ec9206dad6cff47af406f086df796231ec7ab312749`. De spelbestanden zijn gelijk aan commit `7d537566775af3c1aaf2670b7d05cf1ec9b23271`. Deze twee schermen gebruiken dezelfde spelwereld en dezelfde bedragen als voorheen. De gekozen competitie bepaalt nu ook na een omweg welke cijfers zichtbaar zijn.

## Drie verbeteringen tijdens de eindcontrole

De proef `python3 tests/competitieterug353.py` liep in Chromium met een tijdelijke nieuwe carrière, offline vanaf de Pages-ZIP. Op 390 × 844 en 820 × 1180 pixels zijn per formaat vijf fouten op a5a791a8 aangetoond en op 18731be6 opnieuw getest.

| Onderdeel | Wat misging | Wat de herhaling bevestigde |
| --- | --- | --- |
| UI-21-05 · Statistieken | Een andere competitie overschreef de filters. Na een omweg via het menu toonde PSV Nederland en Divisie 1. Na zoeken en terug met de browser bleven Spanje en Divisie 2 staan. | De competitiecijfers openen weer met de oorspronkelijke keuze. Beide routes bewaren het land, het divisienummer en de bijbehorende kop. Getoetst met Duitsland in Divisie 3 en Engeland in Divisie 4. |
| UI-21-01 · Wachtkamer | Via de stand van MVV Maastricht nam Statistieken de Wachtkamer over als competitiefilter. Geen enkele divisieknop was actief. | Bij overgang naar reguliere competitiecijfers is de vierde divisie actief. Terug keert de speler naar de Nederlandse Wachtkamer terug. MVV blijft daar ingedeeld. |
| UI-26-08 · Oefenduels | Zowel bij een onbeantwoorde uitnodiging als na afzeggen stond er “Nog geen gegevens voor dit seizoen”. | Bij nul bevestigingen staat er “Nog geen oefenduels bevestigd.” Aanvaarden van de uitnodiging van Gil Vicente voegt één duel op 20 juli toe. Het sluiten van het afzegvenster behoudt de boeking. Na bevestigde afzegging staat er geen duel meer op die datum. |

Herhaal na een wijziging ook `tests/competitieroutes346.py` met de beschreven seizoensstand en `tests/uitnodigingsroute49.py`. Gebruik voor de proef met een fysiek toestel de nieuwste ZIP en het bijbehorende lege formulier. De onderstaande audiometingen en de eerder uitgevoerde ketens horen bij de daar vermelde referentieversie.

## Eerdere meting a5a791a8 · Bediening, tribunes en herstel

De volgende SHA-256 identificeert de voorgaande meting op a5a791a8.

```
a5a791a80377445227db1554f3428e9aa7315341f230901fcceb01d26c28c5bd
```

De spelbestanden komen van `d02cfacf3d2acd22b3c25a0d992ba93d61d48076`. Bij vergelijking met `3cad5fe5` zijn 558 van de 560 uitgepakte bestanden bytegelijk. De gewijzigde bestanden zijn de interfacebundel en de bijbehorende offlinecache. In de interfacebundel veranderden het afspelen van geluid en de aanlevering van wedstrijdinformatie daarvoor. De wedstrijdweergave, spelmotor, clubkleuren, beide rekenbundels en 149 bestaande geluidsbestanden zijn behouden.

## Wat je hoort

Bij een uitgoal kiest de tribune de twee bestaande kortere uitreacties om en om. Het gejoel van de thuistribune valt in de eerste 2,8 seconden terug. De omvang van het uitvak bepaalt hoe sterk de uitbarsting is. Bij nul bezoekende fans klinkt geen verzonnen uitvak. Bij een thuisgoal van Roda JC begint de tune na 350 milliseconden. Het aanvangsgejuich maakt dan geleidelijk ruimte. Een tegengoal, pauze of dempen stopt de tune. De tune krijgt 10 dB extra ten opzichte van de vorige uitgave, clubliederen 3 dB extra. Dit zijn veranderingen aan de versterking vóór de begrenzer. Het uitgangsvolume hangt ook af van het apparaat en de geluidsinstellingen.

### Hoe vaak klinkt een clublied?

Gemiddeld aantal inzetten in vier actieve minuten. Per club en omstandigheid zijn 128 starts met dezelfde beginwaarden doorgerekend. De opnamen gebruiken hun gemeten speelduur. Bij deze vergelijking waren er 40.000 thuisfans, geen uitpubliek, onderbrekingen of goals. De kolommen isoleren de invloed van de wedstrijdsituatie. Een echte slotfase duurt meestal veel korter.

| Club | Gewoon | Derby | Aanhoudende spanning | Beide | Leeg stadion |
| --- | ---: | ---: | ---: | ---: | ---: |
| ADO Den Haag | 5,16 | 7,28 | 7,00 | 8,05 | 0 |
| Roda JC | 5,35 | 7,09 | 6,83 | 8,00 | 0 |

De gemiddelde eerste inzet lag bij normale intensiteit rond 18 actieve seconden. Een enkel lied krijgt een langere rust dan een afwisselend repertoire. De proef met 30 en 60 beelden per seconde omvat ook PSV en Ajax. De rust kan korter worden bij extra spanning. Het spel trekt elke keer een nieuwe kans. De tabel geeft waarnemingen en legt geen aantallen vast.

Een zware achterstand kan fluiten of boegeroep oproepen. Na twee officiële nederlagen op rij in hetzelfde seizoen kan dat vroeger. Een gelijkspel of zege beëindigt de verliesreeks. Oefenduels, reglementaire uitslagen, ingetrokken en toekomstige duels tellen niet mee. De Nederlandstalige protestopname is voor Nederlandse en Belgische clubs bij een pijnlijke achterstand, een verliesreeks of weinig steun voor de trainer. Een gelijkspel of voorsprong, ook over twee duels, blokkeert protest. De aangeleverde resultaten blijven intact. Deze reacties beïnvloeden geen schot, inkomen of wedstrijdbeslissing.

### Opnieuw meten

Voer dit uit op de gebouwde versie vanuit de hoofdmap met de vereisten uit de README.

```bash
node --test tests/audio.test.mjs tests/tribune49.test.mjs tests/zang350.test.mjs
python3 tests/geluidsmix350.py
```

De eerste opdracht meet de planning met een gecontroleerde audioklok. De tweede leest het audiogedeelte uit de echte ZIP, laat Chromium de MP3’s decoderen en rekent de stereomix inclusief begrenzer uit. De 50 metingen met 44,1 of 48 kHz omvatten alle acht thuisreacties, twee uitreacties, dempen, pauzeren en de varianten met en zonder clubgeluid. De grootste absolute samplewaarde was 0,835 op een schaal tot 1. Dit bewijst de piek van die opnamen onder die omstandigheden. Het luisteroordeel vergt [stap 8 op de toestellen](toestelproef-3.0.md).

## Van actie naar gevolg

De testopstellingen zijn tijdelijke carrières. Sommige tests leggen een specifieke spelstand klaar, waarna de werkelijke interface en spelmotor de handeling uitvoeren. Bedragen hieronder horen bij die spelstand.

| Proef uit tests/ | Gecontroleerde keten |
| --- | --- |
| carriereduel350.py | Nieuwe carrière, uitnodiging, kalender, PSV tegen Feirense, aanraakschoten, zes verslagtabbladen, herhalingen, export en hetzelfde verslag na offline hervatten. Score en aantal schoten mogen per uitvoering verschillen. |
| duelgeld350.py | Drie voorbereide laatste zetten. Lars Brouwer maakt de kaatsgoal op aangeven van Stijn Vos. Alleen de maker krijgt de afgesproken € 1.234. Zonder premie en bij een eigen goal is de betaling nul. De 25.488 toeschouwers, € 192.225 losse verkoop en € 58.435 organisatie sluiten aan tussen uitslag, export en financiën, ook na herladen. |
| bedraggrens350.py | Fortuna Sittard, kredietruimte € 186.000, 14 termijnen en € 38.936 rente. Afkoop op € 138.757 en tot de hele beschikbare kas. Onder meer een euro aan weerszijden van beide grenzen, ongeldige invoer, dubbele bevestiging en herladen. |
| vensterherstel350.py | Twee vensters, conflicterende stadionplannen. Het bewaarde comfortproject van € 3.359.000 blijft apart van de herstelde uitbreiding van € 322.000. Annuleren geeft € 217.350 vrij. Netto kosten € 104.650, ook na herladen. |
| kantoorgrenzen350.py | Verkoperswissel, € 1.001 als ongeldig bod, intrekken met andere biedingen, 99 spelers, verbod, gesloten verhuur, uitgestelde koop, afname van 51% naar 50% en verlies van rechten. Privérekening, 272 clubkassen en selecties gecontroleerd. |
| lijstgrenzen350.py | Filters rond 0, 1, 6, 7, 12, 13 en 24 resultaten. Vergelijkingen en favorieten per kantoor. Eerst geannuleerd, daarna € 69.000 betaald. Van dertien naar twaalf huurkandidaten, € 97.255 over, ook na opnieuw openen. |

Gebruik bij kantoorgrenzen350.py afzonderlijk `--breedte 320` en `--breedte 768`. De overige scripts draaien zonder argumenten. Voor eigenaarslot49.py is eerst het door tools/eigenaarslot49.mjs aangemaakte slot.json nodig. De stand van dat hulpscript is een andere dan de bevroren onderzoekswereld.

## Waar het bewijs ophoudt

Op a5a791a8 en op de vorige meetversie 229afe7b is de volledige inventaris van 114 bestemmingen per telefoonbreedte gelijk aan die bij [3cad5fe5](interface-bediening-3cad5fe5.tsv). De 5.914 actieve bedieningselementen zijn bereikbaar. Voor de 24 aanvankelijk uitgeschakelde knoppen zijn de grenzen met opstellingswijzigingen, de startmaand en paginering beproefd. De drie fouten die in oudere controlereeksen opdoken bij het verdergaan na een bod, bladeren in Eigendom en de doelpuntkaart staan met de hertest in het [eerdere verslag](interface-vervolg-3.0.md).

Eerste reactie, inhoud van de bestemming, negatieve uitkomst en blijvende boeking zijn afzonderlijke bewijzen. De aantallen knoppen zijn geen aantallen voltooide carrières. Voor UI-04-01 en UI-26-11 ontbreken nog sluitende uitkomsten per vervolgkeuze. Voor UI-20-05, UI-24-02, UI-24-07 en UI-28-01 ontbreken fysieke waarnemingen. UI-28-02 wacht op een volgende opdracht van de eigenaar. De 157 afgevinkte interfacepunten zijn behouden. Het oorspronkelijke duuronderzoek staat bij seizoen 1, dag 153.
