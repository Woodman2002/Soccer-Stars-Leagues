# Een herstelde werkkopie en de meegeleverde spelbestanden

Bij 41-20 viel de loting op X-06. Vóór de eerste test is met Python `secrets.choice` gekozen uit vier toetsen met een eigen speelroute. Dat waren huurberichten, statistieken, schieten in het oefenveld en contracten van de eigenaar. De gelote proef is eerst gedraaid. Daarna zijn ook de drie andere proeven uitgevoerd.

## Herkomst

* De schone lokale kopie had bij aanvang geen uitgecheckte bestanden. De basis is `b4d956afcf1b800042e0b48221356738945f4e1b`.
* Na verificatie van de lokale bundel van 30 december 2026 om 21.28 UTC is stand `7a079f3341ee4399b8e13d339d3d965f9cd1d6bc` hersteld. Zowel vóór de bouw als na de proeven gaf Git een schone werkmap aan.
* De nieuwe bouw en de controle tegen de bron telden 539 bestanden. De volledige ZIP is met `cmp` vergeleken met de eerder apart bewaarde en geteste spelversie. Beide bestanden hadden SHA-256 `61b5300cd2517b1e37fe198488c56b09ddd4cdb64f979512c6caa8252e2677c8`.

## Spelen en herhalen

De geïnstalleerde offline versie gaf dezelfde xG bij het richten en de herhaling. De waarden staan hier met drie decimalen om de berekening te kunnen controleren.

| Oefening | xG | Score | Balcontacten |
|---|---:|---:|---:|
| Rechtstreeks | 1,000 | 1–0 | 1 |
| Schuin | 0,975 | 1–0 | 1 |
| Via de band | 0,000 | 0–0 | 3 |

De loopbaanregisters waren na de oefeningen gelijk. Deze drie standen meten de overeenstemming tussen scherm en herhaling. De [bredere kansproef](kansgrenzen/README.md) onderzoekt hoe vaak een kansberekening op een grens uitkomt.

Een andere kaats liet het verschil met een eerdere bouw zien. De oude spelcode uit de ZIP met SHA-256 `a714ff9718d84c16cc7e42951d70763a7d5e97dbe216a40dc572d112df274eeb` gaf bij Bayern nog 0,200. Daar faalde dezelfde controle die op de herstelde bouw 0,175 gaf. De herstelde bouw bevatte inmiddels ook de wijziging aan het verlopen van scoutingskennis. De kaats leverde nog steeds drie balcontacten en 1–0 op. De aparte berekening met 8.192 varianten is onderdeel van de toets.

Ook geslaagd zijn de lijst met en zonder scripts, de huurberichten aan beide clubs, de weergave van ontbrekende en heel kleine kansen, het eigenaarscontract bij dubbele tekstgrootte en de 24 gezamenlijke motor- en trainersproeven.

## Herhalen vanuit de herstelde map

```sh
python3 tools/build.py --release
python3 tools/build.py --check-release
cmp "$BEWAARDE_ZIP" dist/Soccer-Stars-Leagues-3.0-Pages.zip
python3 -B tests/checklist.py
python3 -B tests/vooraf06.py
python3 -B tests/huurbrief49.py
python3 -B tests/weergave06.py
python3 -B tests/eigenaarscontract49.py
node --test tests/engine.test.mjs tests/trainerkruis49.test.mjs tests/kansmassa06.test.mjs
```

De gitbundel bevat de wijzigingen ten opzichte van de vermelde basis. De spel-ZIP zelf heeft geen Git of ontwikkelomgeving nodig. Latere wijzigingen krijgen hun eigen bouw en controlesom.
