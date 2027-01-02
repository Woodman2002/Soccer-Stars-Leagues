# Welke clubs kwamen aan spelen toe?

**Proef 121** begon met 272 clubs en startwaarde 23901. De trainer bleef zonder baan. De proef liep met twee helften van 120 seconden tot de opening van seizoen 11. De [nieuwe proef](../duur257/README.md) begint opnieuw omdat de clubs en de beslisregels sindsdien zijn veranderd.

## De inschrijving en de eerste aftrap

Van de 2.720 clubjaren eindigden er 18 zonder inschrijving. Die achttien leverden geen enkele officiële wedstrijd op. Bij de inschrijving hadden 16 van de 18 een transferverbod. Bij 90 andere inschrijvingen gold ook een verbod, maar de club kon wel minstens vijf spelers opstellen. De andere 2.612 hadden voldoende spelers zonder verbod. De [kruistelling per seizoen](Kruistelling.csv) laat zien hoe vaak een verbod en een tekort samenvielen. De [clubregels](Inschrijving.csv) tonen de opening en de toestand vlak vóór en na de beslissing.

In drie andere gevallen bleek pas op de wedstrijddag dat de club niet kon spelen. Alle betrokken clubs hadden vijf spelers ingeschreven. Op de dag van het duel was één van de vijf geblesseerd. De [lijst met 49 spelersregels](Verstek.csv) bevat ook de tegenstanders.

| Seizoen | Dag | Club | Tegenstander | Afwezige |
|---|---:|---|---|---|
| 5 | 90 | Willem II | TOP Oss | Willian Gomes |
| 5 | 118 | Willem II | FC Den Bosch | Noussair Ben Romdhane |
| 9 | 55 | Lokeren | Oostende | Dion Sno |

## Waar bleven de basisplaatsen?

Met 32 volle divisies zijn er 1.792 competitiewedstrijden per jaar. De [kalender per divisie](Aftrap.csv) is gecontroleerd op tegenstanders, thuis en uit, vrije ronden, uitslagen, opstellingen en recettes. De twee seizoenen met een zestal hadden tien ronden in die divisie. In een zevental kreeg iedere club twee vrije ronden. Geen van de 17.826 ingeroosterde competitieduels is afgelast. Na de drie reglementaire uitslagen blijven 17.823 echte aftrappen met 178.230 basisplaatsen over.

| Seizoen | Afwijkende divisies | Ingeroosterd | Reglementair | Basisplaatsen | Verschil met 17.920 |
|---|---|---:|---:|---:|---:|
| 1 tot en met 4 en 10, elk jaar | Geen | 1.792 | 0 | 17.920 | 0 |
| 5 | Nederland 4, twee keer verstek | 1.792 | 2 | 17.900 | 20 |
| 6 | Nederland 4 met zes clubs | 1.766 | 0 | 17.660 | 260 |
| 7 | Nederland 4 met zeven clubs | 1.778 | 0 | 17.780 | 140 |
| 8 | Nederland 4 en België 4 met zeven clubs | 1.764 | 0 | 17.640 | 280 |
| 9 | Nederland 4 met zes clubs en verstek in België 4 | 1.766 | 1 | 17.650 | 270 |

De losse verkoop in de competitie bedroeg € 2.580.205.470 en de toerekening van seizoenkaarten € 887.577.585. Een toerekening aan een wedstrijd is geen tweede betaling. De oude melding van precies 150 ontbrekende starters in seizoen 7 en 9 is met deze andere spelversie niet gereproduceerd. In een [afzonderlijke proef met dezelfde clubs voor en na uitval](../../aftrap-3.0.md) was 140 door het rooster plus 10 door verstek wel aantoonbaar. Van de oorspronkelijke melding ontbreken de wedstrijdlijst en de betalingen.

## Jaarrekeningen en meldingen

De [jaarcontrole](jaren/seizoenen.md) bevat 22.989 uitslagen in alle spelvormen samen, inclusief de drie reglementaire. Er zijn 2.720 [clubregels met financiële gegevens](jaren/clubjaren.csv) en [19 faillissementen](../tien121/README.md). De controle op [meldingen](jaren/signalen.csv) leverde geen rekenfout op. Er waren twintig signalen om uit te zoeken.

- Twee jaarmeldingen betroffen de drie reglementaire uitslagen hierboven.
- Zestien keer waren er geen positieve voetbalontvangsten. Al deze clubs hadden de inschrijving gemist. Bij de twee overige clubjaren zonder duel waren er nog basisinkomsten. Knokke kreeg € 5.926 en Académico Viseu € 52.112. Geen van beide had inkomsten uit wedstrijden.
- Twee meldingen betroffen een club die zonder faillissement met minder dan vijf spelers eindigde. VVV-Venlo had vier spelers bij de inschrijving en de afsluiting van seizoen 8 en twee op beide momenten in seizoen 9. De club ging in seizoen 10 failliet. De overige zestien gevallen met minder dan vijf aan het einde vielen in het jaar van de uitspraak.

De [wachtcompetities](wachtkamer.md) besloegen 172 clubjaren bij 63 verschillende clubs. De [opslagmetingen](jaren/opslag.csv) onderscheiden het exportbestand, de volledige wereld en de hervatstand van de proef. Bij de opening van S11 was de export 21.262.096 bytes.

## Natrekken

Spelmotor van de oorspronkelijke proef `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. Vanuit de projectmap controleert `python3 -B docs/meting-3.0/duur121/controle.py` de tabellen onderling. De oorspronkelijke standen zijn alleen nodig voor de volgende herhalingen.

```sh
SSL_SITE=MAP_MET_SITE node tools/aftrap49.mjs MAP_PROEF 10 MAP_UITVOER
SSL_SITE=MAP_MET_SITE node tools/wachttoegang49.mjs MAP_PROEF MAP_UITVOER/toegang.json 10
python3 tools/seizoenen.py MAP_PROEF --uit MAP_UITVOER/jaren --streng
```

De laatste opdracht eindigt hier met code 1. De algemene vergelijking verlangt minstens drie onafhankelijke startwerelden. Dit onderzoek volgt één wereld. Het is geen bewijs voor een algemeen faillissementsrisico of een algemene verhouding tussen clubs.

## 40-39 · Wanneer speelde een wachtclub echt?

De [tabel per land](wachtkamer.md) volgt alle 63 clubs die bij minstens één meetmoment in de wachtkamer stonden. De [126 perioden](periodes.csv) bevatten samen 172 clubjaren. De 41 clubs met meer dan één periode blijven onder dezelfde clubcode zichtbaar. Een doorstart begint een nieuwe periode. De langste aaneengesloten periode was vier jaar, bij Plymouth Argyle, Catanzaro en Boavista. Plymouth hoort bij deze oudere startlijst.

Bij de opening waren er 161 clubjaren in de wachtkamer. In nog eens elf gevallen miste een club uit een hogere divisie de inschrijving. Zo komen de 172 gevallen tot stand. De vier uitkomsten bij inschrijving en na afloop sluiten als volgt aan.

| Verloop | Clubjaren |
|---|---:|
| Toegelaten tot de wachtcompetitie, daarna gepromoveerd | 96 |
| Toegelaten tot de wachtcompetitie, daarna geen promotie | 53 |
| Tijdens de inschrijving een vrije plek in divisie 4 gekregen | 5 |
| Inschrijving gemist | 18 |

De eerste telling noemde vijf clubs ten onrechte latere instromers. FC Den Bosch in S5, Heist in S7, Helmond Sport en Watford in S8 en Amarante in S9 gingen juist op de inschrijfdag van de wachtkamer naar divisie 4. Bij Heist is het onderscheid goed zichtbaar. De club bleef na S6 aanvankelijk in de wachtkamer en schoof tijdens de inschrijving van S7 door. In het nieuwe overzicht is dit geen promotie na S6.

Bij de 149 toelatingen speelden 140 clubs een thuis- en een uitwedstrijd. De andere negen hadden geen tegenstander in hun wachtcompetitie. Ze speelden alleen voor de beker, telkens één tot drie duels. Geen van de 149 bleef dus helemaal zonder wedstrijd. De negen bekerdeelnemers zijn terug te vinden onder `alleen_beker`.

De 18 gemiste inschrijvingen betroffen 16 clubs. Alleen VVV-Venlo miste er meer dan één, in S8, S9 en S10. Op 14 van de 18 mislukte inschrijvingen volgde een jaar later toelating. VVV miste ook de twee volgende inschrijvingen. Na de twee uitvallers in S10 is alleen de opening van S11 bewaard. Van de 18 faillissementen binnen de meetgroep volgden er 16 na een gemiste inschrijving. Virton en Cádiz speelden vóór hun faillissement wel. Het negentiende faillissement, Lokeren in S9, vond plaats in divisie 4. De doorstart telt vanaf S10 mee in de wachtkamer.

### Onafhankelijke telling

De [hercontrole](wachtcontrole.py) haalt de clubcodes rechtstreeks uit alle waarnemingen, koppelt dag 17 aan de jaarboeken en legt de uitslagen per wedstrijd naast de gespeelde opstellingen. Daarbij bleek onder meer dat Den Bosch één uitslag méér had dan het aantal echte aftrappen vanwege het verstek van Willem II. Er wordt geen omzet verondersteld voor een afgelast of reglementair duel.

```sh
python3 tools/wachtanalyse.py MAP_PROEF MAP_UITVOER --volledig 10 --toegang docs/meting-3.0/duur121/toegang.json
python3 -B docs/meting-3.0/duur121/wachtcontrole.py MAP_PROEF MAP_UITVOER/periodes.csv
```

## Controle rond de inschrijfdag

De [toets op vier meetmomenten](inschrijfmomenten.md) volgt de werkgevers, de beslissingen op dag 17, de betaaltermijnen en de indeling. Hij laat ook zien waarom het opheffen van een transferverbod op zichzelf geen volledig vijftal oplevert.
