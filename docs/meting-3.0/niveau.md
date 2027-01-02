# Duels bij verschillende krachtsverhoudingen

Afzonderlijke vergelijking voor 05-19 en N-06, N-13, N-14 en N-15. Elke combinatie is per spelversie gespeeld met beide veldkanten en beide aftrappen. Een vrije wedstrijd van 2 × 120 seconden zonder verlenging, strafschoppen of administratieve uitslag. Geen versnelde testregels. De eigen invoer in [vier andere duels](veld/README.md) is afzonderlijk vastgelegd.

Startwaarden 23901 t/m 23916. De wereld en de selecties mogen per startwaarde verschillen. Per viertal blijven alle spelers, coaches en kwaliteiten identiek. Bij 73–67 en 70–70 kregen alle spelers, ook invallers, de genoemde vier gelijke vaardigheden. De trainer, identiteit en onderliggende ploeg komen uit Roda–TOP. Ook bij identieke vaardigheden kunnen bediening, opstelling, spelinzicht en keuzes verschillen. Geen vooraf gekozen winnaar.

## Vanuit de eerstgenoemde ploeg

| Tegenstelling | Duels per versie | W–G–V | Voor–tegen | Saldo | Saldo per duel | 95%-interval saldo per duel |
|---|---:|---|---|---:|---:|---|
| Real–MVV | 64 | 63–0–1 | 416–55 | +361 | +5,64 | +5,02 tot +6,31 |
| Roda–TOP | 64 | 30–11–23 | 118–89 | +29 | +0,45 | +0,00 tot +0,91 |
| Roda–Ajax | 64 | 12–4–48 | 97–236 | -139 | -2,17 | -2,81 tot -1,53 |
| 73–67 | 64 | 37–5–22 | 198–177 | +21 | +0,33 | -0,84 tot +1,36 |
| 70–70 | 64 | 29–6–29 | 187–166 | +21 | +0,33 | -0,53 tot +1,19 |

Het interval is een verkennende bootstrap met 5.000 trekkingen van de gekoppelde viertallen. De vier duels per startwaarde zijn verwant. De twee versies leveren dezelfde uitkomsten en tellen maar één keer mee. Zestien verschillende starts zijn weinig om de kans op een uitzonderlijke score nauwkeurig te schatten.

## Kansen en afwerking

| Groep | Kant | Zetten | Pogingen | Op doel | Gescoord | Per 100 pogingen | Via band | Directe tegenaanval | Geen balcontact | Eigen doel |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Real–MVV | eerste | 1295 | 774 | 579 | 416 | 53,7 | 794 | 27 | 26 | 4 |
| Real–MVV | tweede | 1311 | 103 | 73 | 51 | 49,5 | 455 | 29 | 191 | 0 |
| Roda–TOP | eerste | 1366 | 335 | 219 | 116 | 34,6 | 636 | 14 | 180 | 2 |
| Roda–TOP | tweede | 1378 | 229 | 150 | 87 | 38,0 | 576 | 16 | 216 | 2 |
| Roda–Ajax | eerste | 1290 | 220 | 160 | 94 | 42,7 | 595 | 50 | 153 | 0 |
| Roda–Ajax | tweede | 1289 | 527 | 360 | 236 | 44,8 | 740 | 35 | 61 | 3 |
| 73–67 | eerste | 1238 | 435 | 297 | 197 | 45,3 | 728 | 40 | 40 | 0 |
| 73–67 | tweede | 1243 | 353 | 265 | 177 | 50,1 | 705 | 64 | 56 | 1 |
| 70–70 | eerste | 1231 | 396 | 291 | 186 | 47,0 | 753 | 65 | 65 | 2 |
| 70–70 | tweede | 1224 | 370 | 269 | 164 | 44,3 | 706 | 68 | 58 | 1 |

Pogingen zijn de aanvalsacties van de motor. Op doel is een deel daarvan en dient hier als afzonderlijke maat voor gevaar. Gescoord telt een doelpunt voor de actieve kant bij die actie. Eigen doelen staan apart en tellen wel mee voor de eindstand. Een directe tegenaanval is een poging na een poging van de ander in dezelfde helft. Een zet zonder balcontact kan positioneel nuttig zijn. Het is geen bewezen fout. XG is buiten de beoordeling gehouden.

## Beginpositie en rekenwerk

| Groep | Aftrap zelf | Aftrap ander | Links | Rechts | Trainer gemiddeld | Zoektijd 2.48 / 3.0 in ms |
|---|---|---|---|---|---|---|
| Real–MVV | 32–0–0 | 31–0–1 | 31–0–1 | 32–0–0 | 75,5 / 58,7 | 1871 / 1728 |
| Roda–TOP | 13–8–11 | 17–3–12 | 17–3–12 | 13–8–11 | 58,6 / 57,1 | 860 / 806 |
| Roda–Ajax | 6–2–24 | 6–2–24 | 9–1–22 | 3–3–26 | 58,6 / 72,1 | 1463 / 1356 |
| 73–67 | 16–2–14 | 21–3–8 | 19–1–12 | 18–4–10 | 58,6 / 57,1 | 1528 / 1361 |
| 70–70 | 16–1–15 | 13–5–14 | 13–3–16 | 16–3–13 | 58,6 / 57,1 | 1379 / 1266 |

De vier deelscores tonen W–G–V. Ze overlappen. Zoektijd is de mediaan per duel voor keuze, automatisch wisselen en uitvoering van beide ploegen samen. De computer voerde tegelijk andere tests uit. De tijden meten geen apparaatprestatie en rechtvaardigen geen claim over snelheidswinst.

## Herhaling van de meting

De ruwe meetbestanden staan naast dit verslag. Gebruik op beide gebouwde mappen `SSL_SITE=/pad/naar/dist/site node tools/niveaureeks.mjs 23901 16`. De invoer is vergeleken inclusief trainer, aftrap, spelerskenmerken en controlegetal van de onderliggende spelers. Alle gekozen acties, posities na uitrollen, scores en gespeelde tijd zijn in de volgorde van de zetten gehasht. De meting controleert tevens vijf complete duels met de ongewijzigde simulatiefunctie. Het vergelijkingsscript stopt bij elk verschil buiten rekentijd en versiemetadata.

2.48 rondeworker `9315d05fdec908a7efefed221a1ccf1bdeac4fbaab9b104a697ae4abc7379ef3`. 3.0 proefbouw `cb799a87961e54b76e0d0e452c34db586061aa9be09c94a788121bb85e3ead5b`. Node 24.22.3 en 24.22.3.

## Drie onafhankelijke herhalingen met beslisgegevens

- [c103 – c32, start 23901](keuze-23901-c103-c32-0.json) met 39 beurten. Het controlegetal en de score zijn gelijk.
- [c32 – c103, start 23901](keuze-23901-c32-c103-1.json) met 41 beurten. Het controlegetal en de score zijn gelijk.
- [c103 – c32, start 23912](keuze-23912-c103-c32-1.json) met 40 beurten. Het controlegetal en de score zijn gelijk.
