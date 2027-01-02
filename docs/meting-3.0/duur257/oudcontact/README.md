# Herkent een club een teruggekeerde huurling?

Aanvulling op [de vier gemiste inschrijvingen](../inschrijfdruk5/README.md), op de echte ochtend van seizoen 5 dag 17 van proef 257. De schatting door de scout en het contactadres van een speler zijn afzonderlijk getoetst. De spelcorrectie verandert alleen het herkennen van reeds aangetroffen namen.

## Een speler die de club aantoonbaar kende

Nuno Barbosa speelde in seizoen 4 voor FC Volendam alle 1.350 van de 1.350 beschikbare minuten, in vijftien officiële wedstrijden. Hij keerde terug naar Leiria. Daar woog de goede ervaring nog mee in de beoordeling van het huuradres. Bij Volendam ontbrak hij desondanks in de herkenningsregel. De club had geen lopende zoeknotitie, gericht scoutingsrapport of open vraag van de speler. Ook een nieuwe eigenaar met een leeg kantoor herkende hem daardoor niet. De eerdere werkgever en de speler staan wel in de geregistreerde loopbaan.

Terugvinden maakt een nieuw gesprek mogelijk binnen de gewone capaciteit. Een akkoord volgt daar niet uit. De bestaande groep van twee spelers biedt hem op zichzelf geen wedstrijden. Bij een vijfde speler is een afzonderlijke beoordeling nodig. De verhouding tussen Leiria en Volendam blijft een beoordeling van één uitleenrichting. Die wordt niet omgedraaid of als schuld, afspraak of terugkeerrecht gelezen.

## Welke andere clubs raakt dit?

Van de 259 geregistreerde huurafspraken tussen speelbare clubs in seizoen 4 stonden er 186 bij de laatste spelersmeting nog als huur in de selectie. De overige 73 waren eerder uit die categorie verdwenen. Die groep omvat uiteenlopende uitkomsten. De termijn is niet voor ieder van de 73 bewezen. De broncontrole splitst per [route](routes.csv) de gevallen uit waarin de speler bij een ander team zit, opnieuw verhuurd is, geen club heeft of al bij de oude club terug is. Voor de vergelijking van een huur moet de speler in seizoen 5 op dag 17 weer in gewone dienst zijn bij de werkgever die hem uitleende. Voor de overige twee rijen volstaat gewone dienst bij een andere speelbare club.

| Feit uit seizoen 4 | Vergelijkbaar op S5 d17 | Eerder niet herkend | Daarvan officieel ingezet | Onder huidige trainer |
|---|---:|---:|---:|---:|
| Bij de slotopname gehuurd | 86 | 9 | 9 | 6 |
| Andere geregistreerde huur | 13 | 1 | 1 | 1 |
| Eigen contract bij de slotopname | 196 | 71 | 40 | 35 |
| Verkoop of gelichte koopoptie | 138 | 22 | 4 | 4 |

De 433 regels bevatten 432 verschillende combinaties van een speler en zijn vroegere club. Eén relatie komt in twee groepen voor. De 103 gemiste contacten zijn onderling verschillend. Van de negen ontbrekende huurspelers bij de slotopname speelden er acht minstens 450 minuten. Alle negen werden aangeboden. Met acht kon de voormalige huurder in beginsel praten. De andere huurcasus betreft Samuel Yeboah, die 720 minuten voor Rennes speelde en nu niet wordt aangeboden. De correctie maakt zijn naam bekend en wijzigt zijn beschikbaarheid niet.

De [uitsplitsing in vier gelijke groepen](herkenning.csv) gebruikt de geraamde jaarcapaciteit van de vroegere club bij opening van seizoen 5. De laagste 68 clubs telden negen vergelijkbare huurcontacten uit de slotmeting. Twee werden niet herkend. Bij de hoogste 68 clubs ging het om één van 26 contacten. Bij oud-werknemers in vaste dienst was het verschil 24 van 53 tegenover 6 van 36. Ook Nico Brandt ontbrak na 1.144,466 minuten voor Lille. Die absolute uitkomsten zeggen niet dat budget het verschil veroorzaakt. Onder meer het bereik van de scouting, publiciteit en contacten tussen de twee clubs verschillen. De [individuele gevallen](gevallen.csv) bevatten ook de later gerealiseerde minuten ter terugblik. Ze zijn geen invoer voor de keuze op de eerdere datum.

## Correctie en afbakening

Bij een al bereikte speler wordt de club-ID vergeleken met diens geregistreerde werkgevers, competitietotalen en afgeronde overdrachten. De club die hem verhuurde en de ploeg waarvoor hij uitkwam zijn beide betrokken. Een geweigerd voorstel, toekomstige afspraak, jeugdopleiding zonder contract, roltekst, interland of gelijkende clubnaam geeft geen herkenning. Een beëindigd eigenaarsmandaat verleent geen toegang meer tot het kantoor. De geschiedenis van de benaderde speler wordt in een zoekronde hergebruikt zolang datum en registraties gelijk blijven. Er is geen nieuwe lijst in de save en geen dagelijkse opdracht om oud-spelers op te zoeken.

De vergelijking toetst alle clubcontacten vóór en na wijziging. Voor alle 103 ontbrekende gevallen veranderde de herkenning voor de club en het eigenaarskantoor. Beschikbaarheid, eerdere rapportkennis, betrouwbaarheid, richting van de huurervaring en de bereidheid om een besproken huur te beoordelen bleven dezelfde. De geladen wereld bleef bij beide raadplegingen bytegelijk in JSON.

Een afzonderlijke back-up uit 2.48, seizoen 2 dag 0, bevat 495 relaties tussen een huidig selectielid en een andere club met een competitietotaal uit seizoen 1. Daarvan werden 279 eerder herkend en 495 na de correctie. De reeks van huidige vaardigheidsramingen, profiel, loonindicaties, potentieel en overige velden uit het scoutingsrapport heeft voor alle 495 samen in beide versies SHA-256 `257953e256310b8831d7bd6d109f29f148a8833666310ccbbd3683067a17d01d`. Deze controle leest de bewaarde spelgegevens rechtstreeks. Ze doorloopt geen installatie of browserimport.

## Wat veranderde op de marktdag?

Op de [volledig verwerkte dag](werkdag.csv) van seizoen 5 dag 17 vroegen beide versies bij 121 clubs in totaal ruim 30.000 keer naar de herkenning van een speler. Na de reeds bestaande publieke en persoonlijke controles waren er 6.862 vragen waarbij de nieuwe controle nodig was. Daarvoor werd 2.007 keer de geschiedenis van een afzonderlijke kandidaat uitgelezen. Van de twintig treffers betroffen twee hetzelfde club-spelerpaar. De overige spelers werden op de bestaande wijze beoordeeld.

De [vijftien verschillende zoeklijsten](zoeklijsten.csv) horen precies bij de vijftien speelbare clubs die in hun zoekronde een eerder aangesloten speler herkenden. Ook een werkgever buiten de speelbare landen herkende een eerdere werknemer. De gesprekslimiet per club bleef gelijk. Bij een al bekende speler hoeft een scout geen onbekend contact via het netwerk te vinden. Dat kan verschuiven welke namen hij vervolgens nog tegenkomt. De clubs bekeken samen 20.394 namen, eerder 20.376.

Voor Volendam kwam alleen Noah Bos erbij. Hij was op dag 10 van seizoen 1 werkelijk gehuurd en op dag 6 van seizoen 5 al verhuurd aan Karlsruhe. De extra naam gaf geen recht op een tweede huur. De drie huurgesprekken bleven identiek. Barbosa kwam in deze ronde niet aan de beurt. FC Dordrecht herkende zijn vroegere speler Milan van den Heuvel, die op dag 22 van seizoen 1 naar Vitesse vertrok. De laatste van de vier huurgesprekken van Dordrecht verschoof van Tomás Lopes naar Koen de Groot.

Alle zeven transacties en alle afzonderlijk vastgelegde huurvoorstellen, twee aanvaarde huurafspraken, zes open aanbestedingen en vijf grensoverschrijdende aanvragen kwamen aan het einde van die dag overeen op de gemeten velden. De registratie van Volendam bleef uit. Het volledige clubdossier had bij 271 clubs dezelfde JSON-hash. FC Dordrecht week af. In de volledige wereld veranderden ook de volggegevens en de marktadministratie. Andere keuzes op een volgende dag blijven mogelijk.

## Kosten en herhaling

De enkele dag kostte met waarnemer 10,207 en 12,251 processorseconden. Bij gedeelde capaciteit verstreken daarbij 133 en 195 seconden. De twee dagen verrichten deels verschillend werk. Om de kosten van herkenning afzonderlijk te meten, gebruikten we [zes metingen per versie](kostentijd.csv) met dezelfde 30.356 combinaties van een club en een speler. Na één opwarmronde wisselde de volgorde van de versies. De mediane processortijd steeg van 284,82 naar 314,24 milliseconden. De bereiken overlappen. Dit is geen bewijs voor een vaste vertraging per dag.

De oorspronkelijke worker van 310 heeft SHA-256 `9ba1ad9c2cf1bd582910fcc5664995e3ab319e2cd9c4d5d164f1194921daa521`. De geïsoleerde variant met alleen de herkenningswijziging heeft SHA-256 `d89d8a24a2338e2b57f26fbe4b6df13d7f03e72be66db242b363a8532981ce4e`. De vier vergelijkingen kunnen achtereenvolgens op één kern worden uitgevoerd. De laatste toets controleert expliciet de twee versies en beide opnamen. Tijdmetingen zullen per computer verschillen.

```sh
node tools/oudspelers257.mjs "$REEKS257" "$SITE310" "$HERSTEL" > voorna310.jsonl
node tools/oudarchief257.mjs "$S2D0_48" "$SITE310" "$HERSTEL" > archief310.jsonl
node tools/contactdag257.mjs "$REEKS257" "$SITE310" "$HERSTEL" > werkdag.jsonl
node tools/contacttijd257.mjs "$REEKS257" "$SITE310" "$HERSTEL" > tijd.jsonl
python3 -B tests/contactverleden257.py voorna310.jsonl archief310.jsonl werkdag.jsonl tijd.jsonl "$UIT"
SSL_SITE="$HERSTEL" node --test --test-concurrency=1 tests/oudclub257.test.mjs tests/oudprijs257.test.mjs
```
