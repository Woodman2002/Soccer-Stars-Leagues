# Antwerp van een eerste gesprek tot de handtekening

**H-M02 en 12-04.** Op de eerste dag van proef 284 kreeg Antwerp 13 keer een gunstige uitkomst bij een persoonlijke beoordeling. Uiteindelijk deed de club één bod. Aurélien Coulibaly tekende de volgende dag transfervrij voor drie jaar. Hetzelfde Antwerp onder een gebruiker die niemand benaderde, liet geen van deze berekeningen automatisch uitvoeren.

Dit is een nieuwe wereld met startgetal 23901, acht spelers bij Antwerp en een openingskas van € 835.687. Deze twee proeven verduidelijken de tellers. De veertien nullen uit 2.43 en de 25 positieve beoordelingen van Antwerp in seizoen 7 vragen een afzonderlijke historische reconstructie.

## Welke stappen zetten de clubs?

In de [eerste proef](opening.jsonl) zijn alle 272 clubs zelfstandig bevoegd. De rijen hieronder verdelen **alle** clubs naar het verste punt dat ze op dag 0 bereikten bij een gewone koop of transfervrije aanbieding. Huur heeft een eigen route.

| Uiterste stap | Clubs | Wat gebeurde er? |
| --- | ---: | --- |
| Geen actieve zoekronde | 175 | Bij 159 stond geen zoekronde of terugbelverzoek op de agenda. Bij 16 zag de club op die ochtend af van initiatief. |
| Wel actief, geen persoonlijke berekening | 15 | Alle vijftien hadden een negatieve kas en bekeken spelers. Bij 163 pogingen met transfervrije kandidaten ontbrak zelfs de kasruimte voor de eerste toets. Geen van deze vijftien had een transferverbod. |
| Persoonlijke berekening zonder positief resultaat | 12 | Parma kwam bij zeven pogingen niet verder, maar haalde via de huurroute wel een speler. |
| Positief persoonlijk resultaat, geen positief cluboordeel | 5 | Alle zeven resterende mogelijkheden bij deze clubs vielen af bij de verdere afweging van kosten en inzetbaarheid. |
| Positief cluboordeel zonder gewoon bod | 9 | Alle negen kozen een huurbod en schreven daadwerkelijk een huurling in. |
| Gewoon bod | 56 | Drie transfervrije spelers en één betaalde transfer stonden direct ingeschreven. Er bleven 52 voorstellen open. |

MVV Maastricht begon bijvoorbeeld met negen spelers en een tekort van € 26.373. De club bekeek 93 spelers. Bij tien transfervrije kandidaten blokkeerde de kascontrole al vóór een persoonlijke berekening. Ook voor een club die geen gesprekken voert, kan dus wel degelijk een marktbeslissing zijn vastgelegd. De cijfers bewijzen niet dat de zoeklijsten alle mogelijke spelers bevatten.

De clubs bekeken samen 11.798 combinaties van club en kandidaat. Van 1.103 persoonlijke berekeningen slaagden er 746. De verdere afweging leverde 307 positieve uitkomsten op. Een dubbele berekening voor één speler meetellen als twee kandidaat-spelers zou de selectie overschatten.

## Het bod op Coulibaly

Antwerp bekeek 104 kandidaten. Veertien persoonlijke berekeningen gingen over twaalf mensen. Alleen David Gutiérrez haakte af. Bij David Méndez en Tim Koch slaagden elk twee berekeningen. De dertien geslaagde toetsen betroffen daardoor elf personen. Na de afweging door de club vielen zeven mogelijkheden af en bleven zes positieve oordelen over. Alleen voor Coulibaly diende de club een voorstel in.

De [beslissing op dag 1](keuze.jsonl) toont twee geldige bieders. De keuze wordt bij de beoordeling van het ondertekende contract opnieuw gecontroleerd. De twee controles per bieder staan afzonderlijk in het bestand.

| Club | Weekloon | Looptijd | Tekengeld |
| --- | ---: | ---: | ---: |
| Antwerp | € 3.800 | 3 jaar | € 21.000 |
| Werder Bremen | € 3.100 | 2 jaar | € 5.000 |

De voorkeur van de speler viel bij beide controles uit in het voordeel van Antwerp. De werkaanbiedingen verschilden ook in beoogde rol. Hieruit volgt geen afzonderlijk effect van loon of looptijd. Het register bevat één overgang, de ingeschreven voorwaarden sluiten aan op de aanbieding en er staat geen ander bod op zijn naam meer open.

In de tweede proef bestuurt de gebruiker Antwerp. De club heeft dezelfde uitgangspositie en geen transferverbod. De automatische onderzoeker treedt terug wegens het ontbrekende mandaat. Deze nul staat los van een gebrek aan geld of bruikbare kandidaten. Andere clubs mogen in de tweede proef wel reageren op het gewijzigde aanbod.

## Controle en herhaling

Zowel bij de twee openingen als bij de opvolging van het bod is de hele dag ook zonder waarnemer berekend. De SHA-256 van de volledige in JSON vastgelegde spelwereld kwam per proef overeen. De waarnemer leest bereikte keuzestappen en geeft geen voorwaarden of informatie over de concurrent door. In het openingsbestand is de eerste regel de automatische wereld en de tweede de wereld onder de gebruiker. De velden voor extra redenen komen alleen voor wanneer de betreffende stap bereikt is.

Ook de [twintig afzonderlijke berekeningen](gesprekken.jsonl) voor vijf spelers op de bewaarde openingsdag van seizoen 6 van proef 121 zijn herhaald met motor 284. Alle velden behalve de versie van de motor komen overeen met de [eerdere meting](../nieuwer.jsonl). Twaalf toetsen liepen vast op de begroting en acht op de voorkeur van de speler. Dit zijn afzonderlijk gevarieerde looptijden bij de toenmalige kas. Het gaat om een andere stand dan het bod op Coulibaly.

Gebruik de opgeslagen metingen voor de snelle toets. Bij een herhaling vanuit de motor is de afgeleide uitvoer alleen exact vergelijkbaar bij dezelfde versie van game-worker.js, met SHA-256 `c4143a887b009dba012b67cc396a022b1d5385838612eb939384fc3bf5358ba2`. De openingsmeting maakt per observatie een tijdelijke meetkopie. Bij een andere volgorde van de beslissingen moet de waarnemer opnieuw aansluiten op de betrokken bronregels.

```sh
python3 -B tests/antwerpmoment49.py
mkdir -p dist "$uit/heden"
cp docs/meting-3.0/markt/antwerp/nieuwer.jsonl "$uit/"
SSL_SITE="$site284" node tools/antwerpbeslissing49.mjs >"$uit/heden/opening.jsonl"
SSL_SITE="$site284" node tools/antwerpkeuze49.mjs "$uit/heden/opening.jsonl" >"$uit/heden/keuze.jsonl"
SSL_SITE="$site284" node tools/antwerpgesprek49.mjs "$bron121" >"$uit/heden/gesprekken.jsonl"
python3 -B tests/antwerpmoment49.py "$uit/heden"
```
