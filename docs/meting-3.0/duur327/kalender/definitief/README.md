# Kalender na de bijstelling van het kooprisico

De reeks `definitief` begint bij S1 met startwaarde 23901. Hier komen haar kalenders en gecontroleerde tabellen. De [eerdere meting met 28a89cf1](../README.md) blijft apart. Daar staat ook hoe de kalender, aftrappen, uitslagen, betalingen en jaarboeken op elkaar worden aangesloten.

## Een lopende reeks volgen

De [waarnemer](../../../../../tools/kalender334.py) leest de officiële meetbestanden. Het proces wacht op `1-0-opslag.json`, ook als de bronmap nog ontbreekt. De openingsstand legt de SHA-256 van de rekenkern vast in `schema-1-0.json.gz`. Een andere versie bij hervatten, een andere startwaarde of de oude rekenkern wordt geweigerd. Gebruik alleen vertrouwde lokale V8-bestanden en één waarnemer tegelijk. De opdracht start geen spel en rekent geen dagen vooruit.

```sh
python3 -u -B tools/kalender334.py --luister ../scratch/controle327/definitief --reeks definitief --tot 10
```

De compacte bestanden `schema-JAAR-DAG.json.gz` bevatten de openingsagenda op dag 0, de agenda en pasdekking na inschrijving op dag 27 en waar beschikbaar de openstaande bedragen en intrekkingsbesluiten op dag 172. De slotstand kan kort beschikbaar zijn. Voor een volledig jaar zijn de openingsagenda, de agenda op dag 27 en de opening van het volgende seizoen nodig. Het proces stopt na het bewaren van de opening van S11. Een gemiste dag 27 is achteraf niet uit alleen het uitslagenbestand af te leiden.

## De jaargangen uitlezen

Voer de opdrachten uit vanuit de projectmap. Zodra `jaren.json` en de herlaadcontrole van de volgende opening klaar zijn, kan `--tot` het nummer van het laatst afgesloten seizoen krijgen. Gebruik na de opening van S11 onderstaande waarden. De eerste opdracht vervangt alleen de afgeleide tabellen van deze reeks. Zonder `--schrijf` vergelijkt die opdracht het archief met de tabellen. De tweede leest alleen de meegeleverde meetgegevens.

```sh
python3 -B tools/kalender334.py --archief ../scratch/controle327/definitief --tot 10 --schrijf
python3 -B tools/kalender334.py --reeks definitief
```

`jaren.csv` toont per seizoen waar het aantal basisplaatsen afwijkt. `clubs.csv.gz` koppelt de planning en de geldstromen aan iedere club. `duels.csv.gz` bevat de uitslagen en verkoop per wedstrijd. `bronnen.csv` bevat de bijbehorende hashes. Zonder vermelding van de reeks kiest de mapnaam bij `--archief` en `--luister` welke gegevens worden verwerkt. Zonder bronmap geldt standaard de eerdere reeks.
