# Welke clubs worden sterker?

**In de twee oude carrières gingen de lagere divisies gemiddeld vooruit. De clubs die uitvielen maken het verschil kleiner.** De laagst begonnen ploegen die tien jaar steeds een volledig vijftal hadden, vormen een bijzonder kleine groep. Wie alleen die ploegen meet, mist een deel van het risico om geen team op de been te krijgen.

We volgen de clubs vanaf de eerste ochtend. Bij elke opening zijn alle gehuurde spelers al teruggekeerd. Voor de sterkte tellen de vijf hoogste basisratings. Een club met minder dan vijf spelers krijgt geen vervangende waarde voor reputatie of verwachte aanwas. Iedere speler heeft een vast nummer. Bij dezelfde rating bepaalt het nummer wie in de vergelijking van personen op de vijfde plaats komt. De gemiddelde rating verandert daar niet door.

## Dezelfde plaatsen bij het begin en einde van proef 257

| Start | Plaatsen | Doorstart tijdens de proef | Beide keren vijf | Sterker | Zwakker | Gemiddelde bij start | Gemiddelde na tien jaar |
|---|---:|---:|---:|---:|---:|---:|---:|
| Divisie 1 | 64 | 1 | 64 | 34 | 30 | 79,55 | 79,34 |
| Divisie 2 | 64 | 2 | 64 | 38 | 26 | 70,50 | 71,21 |
| Divisie 3 | 64 | 3 | 61 | 42 | 17 | 64,43 | 66,19 |
| Divisie 4 | 64 | 9 | 63 | 48 | 15 | 57,94 | 60,92 |
| Wachtcompetitie | 16 | 5 | 16 | 12 | 4 | 49,55 | 54,93 |

De eerste kolommen tellen alle oorspronkelijke clubplaatsen. De twee gemiddelden en het aantal sterkere en zwakkere ploegen betreffen alleen de plaatsen met op beide meetmomenten vijf spelers. Plaatsen waar een failliete club opnieuw begon zijn hier herkenbaar gehouden. De twee overige derdeklassers met twee metingen eindigden precies even sterk. Indelen op sterkte geeft ook een verschil. Bij de elf ploegen vanaf 85 stegen er drie en zakten er acht. Onder 55 stegen er 29 van de 37 vergelijkbare plaatsen. Elf van de 38 begonnen zo zwak en kregen in die tien jaar een faillissement.

## Tien jaar met een compleet vijftal en zonder doorstart

Bij de oorspronkelijke eersteklassers blijven 63 clubs over. Hun sterkste vijf gaan van gemiddeld 79,70 naar 80,01. Bij de 44 vierdeklassers steeg de gemiddelde rating van 59,25 naar 64,49. De acht overgebleven wachtclubs werden allemaal sterker. De [vaste groepen van 121](routes121/startgroepen.csv) geven ook stijgingen, onder meer 38 van de 47 vierdeklassers en alle elf wachtclubs. Beide versies begonnen met dezelfde startwaarde. Deze uitkomst vraagt juist om een controle op andere beginsituaties.

| In proef 257 | Begonnen in divisie 1 | Begonnen in divisie 4 |
|---|---:|---:|
| Aantal eigen spelers bij opening 1 en 11 | 9,13 → 10,19 | 8,66 → 9,11 |
| Leeftijd van de sterkste vijf | 26,57 → 29,22 | 26,88 → 28,75 |
| Spelers uit de oorspronkelijke 272 selecties in de laatste vijf | 146 van 315 | 76 van 220 |
| Ooit opgeleid bij de huidige club | 18 van 315 | 4 van 220 |
| Ooit opgeleid bij een andere club | 102 van 315 | 99 van 220 |
| Gemiddeld verschuldigd spelersloon per clubjaar | € 10.555.448 | € 1.537.354 |
| Gemiddeld geboekt voor de opleiding per clubjaar | € 32.808 | € 5.053 |
| Bijdrage van spelers die op beide ochtenden in de vijf stonden | +0,09 | +0,22 |
| Verschil door andere namen in de vijf | +0,23 | +5,01 |

De uitsplitsing gebruikt de onafgeronde bedragen en ratings. Een basisspeler die tussentijds van club wisselde en weer terugkeerde kan op beide ochtenden dezelfde plek bezetten. De opleiding is die uit de loopbaan. Spelers die bij aanvang al in dienst waren hebben niet allemaal een geregistreerde opleiding. Een latere aanwinst kan bij zijn vorige club zelf zijn gegroeid. De 5,01 punten zijn daarom geen zuivere opbrengst van aankopen.

## Elk jaar opnieuw bekeken

Het [rekenprogramma voor alle wisselingen](../../../tools/vijfwissels327.py) vergelijkt de opening met dag 27, dag 27 met de laatste wedstrijddag en die dag met de volgende opening. Het volgt de beste vijf én de hele selectie. Jaren met een kortere selectie blijven in de tabel. Een onvolledig vijftal levert wel een controle op het totaal van de aanwezige spelers, zonder rangschikking als volledig vijftal.

Per vergelijking tellen de veranderingen bij gebleven spelers mee. Voor een nieuwe naam telt de afstand tot het vorige gemiddelde. Bij vertrek wordt de afstand van de vertrokken speler tot hetzelfde gemiddelde afgetrokken. Deel de som door het nieuwe aantal spelers. Dit geeft exact de verandering van het gemiddelde, ook bij een andere groepsgrootte. De toets sluit op de som van alle ratings en per vergelijkbare groep op het gemiddelde. De kolom ‘bijdrage’ in de tabellen telt de veranderingen op. Verschillende oorzaken moeten samen worden gelezen. Een speler die vanuit de bank doorbreekt kan onder het oude gemiddelde zitten en toch de beste vervanger zijn.

In 257 zijn er 8.160 overgangen per groep. Er waren 8.010 vergelijkbare vijftallen en 8.144 vergelijkbare volledige selecties. Bij iedere nieuwe naam is de loopbaan nagegaan. In de volledige selecties kwamen 2.982 terugkeerders uit huur, 2.632 vrije aanwinsten, 2.574 gehuurde spelers, 1.565 uitgevoerde voorcontracten, 1.393 aankopen, 875 spelers met een jeugdcontract en 154 spelers bij een doorstart in beeld. Een tijdelijke kracht die zonder onderbreking definitief wordt overgenomen telt voor deze vergelijking als gebleven speler. Een huur die geheel tussen twee ochtenden valt blijft buiten die vergelijking. Het veldonderzoek telt wel de echte speelminuten. Een verhuurder buiten de speelbare landen, een buitenlandse verkoper en de vorige werkgever van een vrije speler zijn apart herkenbaar in de kolom ‘extern’. Deze kolom is een verbijzondering van de route.

[Alle bijdragen van 257](routes257/bijdragen.csv) · [Controles per overgang](routes257/aansluiting.csv.gz) · [Groepen op sterkte en divisie](routes257/startgroepen.csv) · [Alle bijdragen van 121](routes121/bijdragen.csv) · [Controles per overgang](routes121/aansluiting.csv.gz)

## Van stilstand tot een reeks titels

We gebruiken de divisie waarin een club echt eindigde. Een lege klassering onderbreekt een reeks. Een titel betekent de eerste plaats in divisie 1. Opeenvolgende stappen betreffen een hogere of lagere divisie in twee achtereenvolgende overgangen. De routes kunnen per club overlappen. We tellen per route alleen clubs zonder faillissement in deze tien jaar. Een club die na drie lagere seizoenen nog niet terug is kan dat later alsnog doen.

| Waargenomen bij ten minste één reeks | 121, 253 clubs | 257, 252 clubs | Voorbeeld uit 257 |
|---|---:|---:|---|
| Twee keer achtereen omhoog | 18 | 23 | TOP Oss van 4 via 3 naar 2 |
| Twee keer achtereen omlaag | 19 | 13 | PEC Zwolle van 2 via 3 naar 4 |
| Minstens drie titels achtereen | 4 | 2 | Benfica kampioen in seizoen 4 tot en met 7 |
| Tien seizoenen in dezelfde divisie | 27 | 26 | Ajax in divisie 1 |
| Na een daling minstens drie lagere jaren en nog niet terug bij de laatste klassering | 78 | 72 | Feyenoord speelde de laatste drie jaar in divisie 2 |
| Terugkeer na minstens drie lagere jaren | 50 | 46 | N.E.C. na vier seizoenen in divisie 2 |

De uitkomst is gevoelig voor keuzes en omstandigheden. In 121 ging PEC Zwolle ook twee keer omlaag, met een seizoen ertussen. Daarna steeg het via divisie 3 weer naar 2. Geen van deze paden schrijft de toekomstige klasse voor. Bij [de controle na herhaalde degradatie](../duur257/degradatie/README.md) staan de echte loonafspraken, vervangers en eerste wedstrijden.

[Reeksen 121](routes121/routes.csv) · [Reeksen 257](routes257/routes.csv) · [Clubjaren 121](routes121/clubjaren.csv.gz) · [Clubjaren 257](routes257/clubjaren.csv.gz)

## Herhalen vanuit een bewaard eindarchief

De [jaarwisseling](../../../tools/jaarwissels327.mjs) leest de afgesloten jaren en boedels. De [loopbaancontrole](../../../tools/instroom327.mjs) leest de spelers en de pensioenregistraties. Voer de opdrachten per meetmap uit en geef elke resultatenmap een eigen naam.

```sh
node tools/jaarwissels327.mjs meetmap/world.v8 > afsluiting.json
node tools/instroom327.mjs meetmap/world.v8 | gzip -n > gebeurtenissen.json.gz
python3 -B tools/clubroutes327.py meetmap afsluiting.json resultaat
python3 -B tools/vijfwissels327.py meetmap afsluiting.json gebeurtenissen.json.gz resultaat
python3 -B tools/veldsterkte327.py meetmap afsluiting.json resultaat
```
