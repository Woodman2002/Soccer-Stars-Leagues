# Welke clubs komen financieel in de knel?

In de tien seizoenen van proef 257 waren er 22 faillissementen op twintig clubplaatsen. **Twintig uitspraken betroffen een seizoen zonder inschrijving.** Twee clubs haalden de wachtcompetitie wel. In proef 121 waren de aantallen zestien en drie. De eerdere metingen gebruiken dezelfde startwaarde. Ze laten zien waar de problemen terechtkwamen. De cijfers alleen vertellen niet hoeveel clubs zouden herstellen als de bank, het bestuur of de licentiecommissie anders handelde.

## Welke klasse telde mee?

Een niet toegelaten club kan administratief bij de wachtcompetitie staan. Bij de uitsplitsing staat een club zonder eindklassering apart. Een faillissement telt wanneer er een boedel is. In 121 ontbrak een afzonderlijk jaarbesluit voor dertien niet ingeschreven failliete clubs. De oorspronkelijke tekst blijft bewaard naast de uitkomst uit de boedel. Een toezichtmaatregel kan in de loop van het jaar veranderen.

| Klasse in 257 | Clubjaren | Rood op de slotdag | Zonder ontvangen spelersvergoedingen rood geworden | Failliet | Gemiddelde schulden en verplichtingen bij afsluiting |
|---|---:|---:|---:|---:|---:|
| Divisie 1 | 640 | 1 | 156 | 0 | € 849.834 |
| Divisie 2 | 640 | 10 | 177 | 0 | € 380.113 |
| Divisie 3 | 640 | 50 | 130 | 0 | € 105.719 |
| Divisie 4 | 627 | 113 | 114 | 0 | € 35.984 |
| Wachtcompetitie | 145 | 31 | 34 | 2 | € 37.874 |
| Zonder klassering | 28 | 8 | 4 | 20 | € 136.572 |

De derde cijferkolom telt alleen clubjaren die met de feitelijke ontvangsten op nul of hoger eindigden. We hebben de ontvangen vergoedingen voor transfers en verhuur en ontvangen termijnen afgetrokken, zonder andere uitgaven of inkomsten te veranderen. Dit is een rekenkundige afhankelijkheid. Als de club eerder van een tegenvaller wist, had ze ook minder kunnen uitgeven. In 257 ging het om 615 clubjaren. In 121 waren het er 758. Een kas na een doorstart kan positief zijn ondanks de eerdere betalingsproblemen.

## Uitschieters herleid

* **Arsenal, seizoen 9 van 257.** Van € 206.521.614 naar € 217.426.454. De club ontving € 18.680.000 uit Europa en gaf aan transfers en huur € 6.716.000 meer uit dan er voor spelers binnenkwam. De slotkas bevat dus ook de opgebouwde reserves uit voorgaande jaren.
* **Hannover 96, seizoen 5 van 257.** Van € 159.668 naar −€ 1.417.606. Uit gewone activiteiten kwam € 1.410.748 tekort. De club betaalde aan transfers en huur netto € 172.000 en eindigde onder toezicht.
* **Paris Saint-Germain, seizoen 4 van 257.** Alle € 33.393.000 aan verplichtingen bestond uit nog te betalen posten. De schuld uit bankleningen was nul. Bij Atlético Madrid in seizoen 6 van 121 ging het om € 42.939.000.
* **Crystal Palace, seizoen 7 van 257.** Zes verkopen samen € 177.816.000 en € 7.399.000 aan ontvangen termijnen maken exact € 185.215.000 in kas. Daartegenover stond € 166.948.000 aan betaalde aankopen. De aankoop, snelle verkoop en terugkoop van Nicolás Paz vragen ook om een [sportieve beoordeling](../duur257/negen/README.md).
* **Manchester City, seizoen 8 van 121.** De verkoopboekingen van € 226.695.000 bevatten € 31.019.000 die later betaald zou worden. De werkelijke ontvangst van € 209.160.000 is inclusief € 13.484.000 uit eerdere termijnen.
* **Liverpool, seizoen 9 van 257 en Newcastle United, seizoen 7 van 121.** Het verschil tussen begrote en gerealiseerde inkomsten bedroeg respectievelijk € 22.936.188 en € 24.184.400. Beide hadden een grote Europese campagne met € 24.050.000 en € 23.500.000 aan premies. Een begrotingsafwijking is niet automatisch een ontbrekende betaling.

## Gegevens en grenzen

De [controle](../../../tools/geldgroepen327.py) koppelt de 5.440 clubjaren uit [geldverloop49](../../../tools/geldverloop49.py) aan de openingsselectie, loonruimte, laatste selectie, jaarrekening, volgende openingskas en boedel. Bij alle kassen sluiten mutatie, beginsaldo en eindsaldo tot op de euro op elkaar aan. De verplichtingen omvatten roodstand, open posten, vooruitontvangen media-inkomsten, uitgestelde betalingen, leningen en achterstallige lonen. Het overzicht per land en niveau bevat zowel jaarregels als de hele periode. Kasbedragen en jaarstromen zijn gemiddelden per clubjaar. Bij een aantal staat ook de mediaan. De laatste kolommen van de uitersten bevatten alle andere posten van het eerste geval bij een gelijke hoogste of laagste waarde.

| Proef | Land en niveau | Elke club per seizoen | Uitersten |
|---|---|---|---|
| 121 | [Groepen](routes121/geldgroepen.csv.gz) | [Clubjaren](routes121/geld.csv.gz) | [Grensgevallen](routes121/geldgrenzen.csv) |
| 257 | [Groepen](routes257/geldgroepen.csv.gz) | [Clubjaren](routes257/geld.csv.gz) | [Grensgevallen](routes257/geldgrenzen.csv) |

Voor herhaling zijn in de map met eerdere uitkomsten de twee bestanden clubs.csv en jaren.csv nodig. Beide kunnen ook met zstd zijn gecomprimeerd.

```sh
node tools/jaarwissels327.mjs meetmap/world.v8 > afsluiting.json
python3 -B tools/geldgroepen327.py meetmap eerdere_uitkomsten afsluiting.json resultaat
```
