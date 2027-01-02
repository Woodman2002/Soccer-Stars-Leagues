# Terugbetaling aan ADO Den Haag

[De afwikkeling bij Heist](../../uitspraken-3.0.md) laat zien dat het depot terugging naar de koper. Voor de controle van de post van de trainer is op een aparte kopie de normale aanstelling bij ADO Den Haag uitgevoerd op de ochtend van dag 35 in S5. Het depot en de overeenkomst met Heist lagen toen al vast. Alle andere voorwaarden, de speler, het beslismoment en de uitkomst van de zitting bleven aan het spel.

| Onderdeel | Vóór de aanpassing | Na de aanpassing |
|---|---|---|
| Onderwerp | Selectie | Transfers |
| Handeling | Naar de eigen selectie | Bekijk vrije speler |
| Dag na zitting | 36 | 36 |
| Ontvangen | € 68.000 | € 68.000 |
| Kas | € 504.972 | € 504.972 |
| Speler | Antoine Michel, vrij | Antoine Michel, vrij |

De overeenkomst verviel door het faillissement van Heist. De twee geëxporteerde spelwerelden zijn volledig gelijk zodra het nieuwe veld in de ene mail buiten beschouwing blijft. De mail bewaart het nummer van de speler en de koper. Alleen de trainer van die koper kan vanuit de mail de vrije speler bekijken en een nieuw voorstel maken. Het scherm voert de gebruikelijke controles uit. Een speler die inmiddels ergens anders heeft getekend is via de loopbaan terug te vinden. Bij een oude mail zonder nummer wordt de koppeling met een speler niet gegokt op basis van zijn naam. De ontvanger krijgt de boekhouding aangeboden.

Bij de proef in de lokaal uitgepakte Pages-ZIP is de juiste mail via Transfers gevonden. Het openen van de vrije speler toonde zijn transfervrije contract. Het scherm is zonder nieuw bod verlaten. De uitvoer uit de telefoon bevatte één gelezen bericht, één vrije Antoine Michel, geen lopende overdracht, geen gereserveerd bedrag voor hem en geen nieuw bod. Getoetst op 320 × 568, 844 × 390 en 390 × 844.

## Zelf controleren

De normale regressiecontrole omvat de simulatie en de code in het scherm. Ze controleert ook een oude mail, de vertrekroute na een trainerswissel, een nieuwe speler met dezelfde naam en een ongeldige koppeling in een opslag.

```bash
node --test --test-concurrency=1 tests/depot27.test.mjs tests/inbox45.test.mjs tests/clausulebedragen42.test.mjs
```

De herhaling met de vertrouwde lokale opnamen vereist de originele spelversie van proef 121 en een lege tijdelijke map. Zie [de meetinstructies](README.md) voor de variabelen. Het extra argument bij de herhaling van de negen dagen bewaart de ochtend van de zitting. Die kopie mag voor een volgende controle worden hergebruikt.

```bash
work=$(mktemp -d)
SSL_SITE="$basis" node tools/laatstedepot27.mjs "$src" "$work/ochtend.v8.gz" >"$work/herhaling.json"
cmp "$work/herhaling.json" docs/meting-3.0/uitspraken-121/laatstedepot.json
python3 tools/build.py
node tools/ado27.mjs "$work/ochtend.v8.gz" "$work/ado.ssl"
python3 -B tests/ado27.py "$work/ado.ssl"
```

De controle zonder de extra gegevens in het bericht draaide met de wereldmotor waarvan de SHA-256 begint met 8fbcf510. De rechtstreekse vergelijking met de gewijzigde post gebruikte a685e29c. Alleen de oorspronkelijke kalender is neutraal. De aanstelling bij ADO Den Haag is een gebruikersproef.
