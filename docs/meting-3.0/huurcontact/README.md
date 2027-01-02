# Wat leverde een andere zoektocht naar huurlingen op?

In de vijfde zomer kregen Vitesse en Boavista vaker een positief antwoord van een speler. Ze sloten geen huur af. Vitesse miste de inschrijving alsnog. Boavista had zonder deze huur voldoende spelers. Er is geen bedrag, spelersrecht of toestemming toegevoegd.

## De gewone kalender

Beide werelden begonnen op dezelfde ochtend van seizoen 5 van proef 121, startgetal 23901, wedstrijdinstelling 20. De spelklok geeft daarmee twee helften van 120 seconden. De test volgde de markt, lonen, andere clubs en de inschrijvingscontrole tot de ochtend van dag 19. De uitkomsten hieronder tellen de gesprekken die daadwerkelijk dieper zijn gegaan dan een eerste zoekresultaat. Een speler die verder wil praten heeft nog geen toezegging van zijn club.

| Club | Gesprekken in beide proeven | Speler wil door, eerder | Speler wil door, nu | Spelers op dag 19 | Ingeschreven |
|---|---:|---:|---:|---:|---|
| Vitesse | 16 | 2 | 8 | 4 | Nee |
| Heist | 0 | 0 | 0 | 1 | Nee |
| FC Volendam | 0 | 0 | 0 | 6 | Ja |
| Willem II | 57 | 17 | 17 | 5 | Ja |
| Boavista | 16 | 1 | 10 | 6 | Ja |

Bij Heist en Volendam gold vanaf de eerste ochtend een transferverbod. Bij Vitesse en Boavista gold dat vanaf de ochtend van dag 8. De kas, openstaande lonen, transfers, selectieomvang, gesprekken over jeugd en uitkomst van de controle zijn voor elk van de 100 gemeten clubdagen gelijk tussen de beide proeven. De eindbestanden van de hele wereld zijn verschillend.

Bij Willem II kwamen in deze zomer **minder** verschillende combinaties van spelersnaam en werkgever voorbij, van 49 naar 40. De bereidheid om te praten veranderde daar per saldo niet. Namen zijn hier geen unieke spelersnummers. Het onthouden van mislukte gesprekken geldt alleen zolang de aanvrager uitsluitend een volledig door de verhuurder betaalde huur kan vragen. Een kandidaat die alsnog beschikbaar komt kan opnieuw in beeld komen.

## Afzonderlijke herhaling met één zoekende club

Op aparte kopieën kreeg per ronde maar één club een zoekbeurt. De dagteller is verzet tussen de zoekbeurten. Er werden geen andere kalenderdagen gespeeld. Dit is een controle van de keuze van gesprekspartners. Het is geen bewijs voor een haalbare inschrijving. Bij deze proef zijn spelersnummers vastgelegd.

| Club en start | Gesprekken | Verschillende spelers eerder → nu | Positief antwoord eerder → nu |
|---|---:|---:|---:|
| Vitesse, seizoen 5 dag 0 | 12 | 10 → 12 | 4 → 9 |
| Willem II, seizoen 6 dag 0 | 18 | 17 → 18 | 7 → 15 |
| FC Volendam, seizoen 6 dag 17 | 2 | 2 → 2 | 1 → 0 |

De laatste club had nog maar één zoekdag. De twee vergelijkingen met Willem II gaan over verschillende seizoenen. Geen van de drie clubs kwam bij deze afgebakende proef tot een voorstel op de lijst met besluiten.

## Herkomst en grenzen

De vier bestanden in deze map bewaren de metingen en de versie van de spelmotor. `tools/huurcontact49.mjs` leest de drie afzonderlijke ochtenden uit de bewaarde wereld. `tools/huurkalender49.mjs` leest de openingsdag van seizoen 5 met clubnummers c26, c232, c19, c22 en c271. `tests/huurcontact49.py` controleert de cijfers rechtstreeks uit de bestanden. De twee versies verschillen ook in de berekening bij een nieuw spel. Hier is geen nieuwe wereld aangemaakt. De latere veranderingen aan de verkoopafweging, de beoordeling van het loonverschil bij huur en de kredietoffertes zijn in deze vergelijking nog niet verwerkt.

Het script voor de twintig ochtenden heet nu `huurkalender49.mjs`. De inhoud is gelijk aan `tools/inschrijfkeuze49.mjs` uit de lokale tussenstand 172f844. De proef met de bestuursvergadering van Portsmouth gebruikt de oude bestandsnaam voor een andere meting.

Herhaal de kalender per bewaarde versie. Gebruik de wereld uit proef 121 en de versie van de gebundelde spelmotor uit het veld `build` van de eerste regel van het bijbehorende kalenderbestand. De paden staan hieronder in `src` en `site`. Kies voor `reeks` de naam `oorspronkelijk` of `nieuwe-volgorde`.

```bash
set -eu
log=$(mktemp)
SSL_SITE="$site" node tools/huurkalender49.mjs "$src/before-5-0.v8.gz" c26 c232 c19 c22 c271 >"$log"
cmp "$log" "docs/meting-3.0/huurcontact/$reeks-kalender.jsonl"
python3 -B tests/huurcontact49.py
```
