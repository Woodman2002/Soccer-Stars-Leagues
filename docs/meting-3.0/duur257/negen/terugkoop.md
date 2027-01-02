# Tweemaal kopen vóór de eerste competitiewedstrijd

In beide lange proeven van [de negen spelers](README.md) kocht één club in hetzelfde seizoen dezelfde speler tweemaal via een gewone transfer. Beide gevallen speelden in seizoen 7. De oorzaak verschilt.

- **Dafydd Lewis bij Juventus, proef 121.** Al bij de eerste aankoop gaf het oude bestuur vrijwel geen speelminuten op als verwachting, maar waardeerde het de transfersom alsof die volledig zou worden benut. Op dezelfde spelochtend dient de nieuwere versie geen van beide berekende pakketten in. Dat gebeurt ook bij de terugkoop.
- **Nicolás Paz bij Crystal Palace, proef 257.** Drie clubs lichtten achtereenvolgens een afkoopclausule. Ook de nieuwere motor tekent op de dag van de terugkoop. De geselecteerde basis was sterk, het gat naar de bank groot en de club had inmiddels aanzienlijk meer geld beschikbaar. De eerdere verkoop verhinderde de terugkoop niet.

## Wat spraken de clubs af?

De [geregistreerde beslissingen](terugkoop.csv) verbinden de eerste prijsberekening van de betreffende bieddag met het uiteindelijke clubvoorstel, de handtekening en de eerstvolgende waargenomen selectie. Bedragen in de tabel staan in miljoenen euro's. Een afkoopsom geldt bij de oude werkgever. De clausule in het nieuwe contract kan anders luiden.

| Speler en dag van overgang | Van | Naar | Vraag | Koperslimiet | Betaald | Nieuwe clausule |
|---|---|---|---:|---:|---:|---:|
| Lewis 2 | Werder Bremen | Juventus | 2,515 | 5,048 | 2,298 | Geen |
| Lewis 15 | Juventus | Athletic Bilbao | 4,978 | 5,171 | 4,978 | Geen |
| Lewis 22 | Athletic Bilbao | Juventus | 3,331 | 5,538 | 3,162 | Geen |
| Paz 5 | Nottingham Forest | Crystal Palace | 29,270 | 41,452 | 29,270 | 46,961 |
| Paz 8 | Crystal Palace | Villarreal | 46,961 | 49,845 | 46,961 | 77,750 |
| Paz 24 | Villarreal | Crystal Palace | 77,750 | 95,753 | 77,750 | 85,795 |

Lewis accepteerde telkens de reserverol. De drie vastgelegde voorstellen werden de dag erna afgehandeld. Bij Paz waren de geactiveerde clausules telkens gelijk aan de betaalde prijs. Crystal Palace kreeg op dag 8 dus geen gelegenheid om een hoger bedrag te eisen. Paz ging in drie stappen van € 47.500 via € 72.000 en € 76.500 naar € 82.500 per week. Hij kreeg eerst een rol als basisspeler en daarna tweemaal een rol als sleutelspeler.

## Herbeoordeling door het eigen bestuur

Op afzonderlijke kopieën van **dezelfde ochtend** draaiden de historische motor en versie `40ecdd63` de betreffende bieddag. Alleen de oude motor bracht de voorafgaande dagen tot aan die ochtend voort. De [biedingen en afwegingen](besluit.csv) onderscheiden de persoonlijke bereidheid van de uiteindelijke keuze van de club. Alle onderstaande persoonlijke voorstellen waren haalbaar voor de speler.

| Speler en bieddag | Motor | Gewone koopsom | Sportief | Aftrek | Oordeel | Vervolg |
|---|---|---:|---:|---:|---:|---|
| Lewis 1 | 121 | € 2.298.000 | 1,613 | 0,992 | +0,621 | Ingediend |
| Lewis 1 | 40ecdd63 | € 2.439.000 | 1,797 | 2,542 | −0,745 | Geen bod |
| Lewis 21 | 121 | € 3.162.000 | 2,494 | 1,304 | +1,191 | Ingediend |
| Lewis 21 | 40ecdd63 | € 3.371.000 | 2,712 | 3,591 | −0,880 | Geen bod |
| Paz 24 | 257 | € 77.750.000 | 9,649 | 1,806 | +7,843 | Getekend |
| Paz 24 | 40ecdd63 | € 77.750.000 | 9,518 | 1,827 | +7,691 | Getekend |

Bij Lewis beoordeelde de nieuwere motor ook gespreid betalen voor € 2.555.000 op dag 1 en € 3.557.000 op dag 21. Ook die beoordelingen waren negatief, respectievelijk −0,730 en −0,907. De test op dag 21 gebruikt de werkelijke historische tussenstand met Lewis bij Athletic. Dit is een afzonderlijke controle van de tweede beslissing. Een nieuwe loopbaan waarin Juventus bij de eerste aankoop afziet, kan heel anders verlopen.

### Waarom Juventus eerst wel kocht

Op de ochtend van dag 1 had Juventus elf spelers met een hogere rating dan Lewis (71). De vijfde stond op 81. De inschatting van de oude scout was juist. Er was geen direct bezettingsprobleem. Wel verwachtte Juventus voor de volgende jaargang nog 5,07 inzetbare spelers tegenover een behoefte van zeven. In `strategy42` van 121 telde het verwachte tekort aan wissels mee bij de benutting van de investering. Dat zette die benutting op 1, terwijl het geraamde aandeel speelminuten voor Lewis slechts 0,00028% bedroeg.

De motor van 257 bevat al een afzonderlijke berekening van het deel van de transfersom waarvoor nauwelijks inzet verwacht wordt. In [de getoetste berekening](../../../../src/world/recruitment.js) telt een tekort aan basisspelers anders dan ruimte voor een extra wissel. De nieuwere motor schatte Lewis op 72. Hij hield bij de gewone aanbieding op dag 1 een benutting van 0,00146 en circa € 2.423.678 aan vermoedelijk onbenutte investering over. **Als alleen die laatste term uit de beoordelingssom verdwijnt**, wordt de uitkomst +0,507 en bij de gespreide variant +0,539. De rekencontrole houdt het pakket en de overige factoren gelijk. Een positieve score zou op zichzelf nog geen definitieve aankoop garanderen.

De [jaarregistratie](loopbaan.csv) vermeldt voor Lewis nul clubminuten in seizoen 7 tot en met 10. De oude loopbaan eindigt in deze meting met een verkoop aan Anderlecht voor € 1.371.000 op dag 172 van seizoen 10. Juventus ontving over alle transacties rond Lewis € 889.000 meer dan het aan transfersommen uitgaf. Daarbij zijn salaris, tekengeld, eventuele andere verplichtingen en de kans op een ander gebruik van de selectieplaats nog buiten beschouwing gelaten.


### Waarom Palace terugkocht

Bij de eerste aankoop had Palace € 46.824.186 in kas en na de komst dertien spelers, van wie vijf met een hogere rating dan Paz. De club betaalde minder dan de toenmalige marktindicatie van € 47.862.000. Een zwak punt van het eigen voorstel was de nieuwe clausule van € 46.961.000. Die lag weliswaar € 17.691.000 boven de aankoopprijs, maar binnen het bereik van Villarreal. De [clausuleberekening](../../../../src/world/deals/contractvoorwaarden.js) weegt onder meer de investering, de persoonlijke voorwaarden en de wensen van de speler. Zij beschermt geen vooraf bepaalde doorverkoopwinst of ononderbroken verblijfsduur. Een aanbod zonder die clausule zou andere voorwaarden of een weigering kunnen opleveren.

De [clubtransacties](markt.csv) laten onder meer het vertrek van Shane Quinn (88) op dag 7 en Patrick Duffy (83) op dag 18 zien. Kieran Sinclair (87) kwam intussen transfervrij. Op de ochtend van dag 24 beschikte Palace over € 129.439.737 en tien spelers. Na de eerste vijf op 91, 89, 88, 88 en 87 volgde een speler van 75. De scout zag opnieuw 88 voor Paz. De ontwikkelinschatting ging van 95 in 257 naar 94 in de nieuwere versie. De limiet zakte van € 95.753.000 naar € 95.063.000, nog steeds boven de nieuwe clausule. Het volgen van een speler telt als belangstelling. De negentien geregistreerde contacten op dag 24 zijn geen negentien biedingen. [De prijsberekening](../../../../src/world/prices.js) gebruikt bij een betaalbare en afdoende clausule de afkoopsom.

Een aparte [prijscontrole op de opgeslagen ochtenden](waarneming.csv) toont waar de meerwaarde zit. Op dag 17 bleef de geïsoleerde limiet nog onder de clausule. Op dag 22 leverde een betere bank 6,89 punten en de verbetering van de basis 1,68 binnen een eerste sportieve waardering van 8,11 na overige factoren. Een gevoeligheidstoets met elk van de vier scoutsschattingen 1,5 punt lager gaf nog steeds een limiet van € 84.720.000. De geraamde potentie bleef in deze toets gelijk. Dit is een afzonderlijke prijsvergelijking, zonder een gesprek of bieding te forceren.

De transfer van Sinclair naar Villarreal voor € 45.544.000 op dag 26 was bij de terugkoop nog geen bewezen vacature. Paz startte uiteindelijk 62 keer voor Palace en speelde 5.610 clubminuten in seizoen 7–9. Hij ging op dag 2 van seizoen 10 voor € 63.725.000 naar Manchester City. De twee koop- en twee verkoopsommen samen lieten Palace € 3.666.000 over vóór lonen, premies en overige afspraken. De uitkomst maakt de terugkoop sportief begrijpelijk. Ze bewijst niet dat dit de beste besteding van het geld was.

## Grenzen en herhaling

De eerdere werkgever herkent een oud-speler via `formerClub49`. De recente komst bij de **huidige** werkgever kan via `recent28` zowel zijn verkoopvoorwaarden als de bereidheid van de speler beïnvloeden. De afweging `reconsider` behandelt een vrije speler met een geregistreerde vorige werkgever. Na een getekende transfer is dat vrije dossier afgesloten. In de twee terugkoopproeven was deze aftrek nul, net als de persoonlijke relatiebijdrage. Er is geen aangetoonde dubbele betaling, automatische toestemming of reden om alle terugkopen te blokkeren. De twee voorbeelden tonen evenmin aan dat de nieuwere motor elke onvoordelige aankoop voorkomt.

Het [leesprogramma](../../../../tools/terugkoop257.py) koppelt gebeurtenissen en jaarregels per speler, club, datum en som. Het [meetprogramma voor de motor](../../../../tools/terugkoop257.mjs) leest de oude ochtenden op dag 0 en 19 van proef 121 en dag 22 van proef 257. Het rekent met diezelfde historische motor door tot de ochtend van dag 1, 21 of 24. Iedere motor krijgt dan een eigen kopie voor één bieddag. Alleen de betreffende waarden worden afgelezen. Voor de aparte prijscontrole worden geen dagen doorgerekend. De complete [waarnemingen](dagoordelen.json.gz) gebruiken de interne eenheid van duizend euro, de CSV-bestanden euro's. De hashes van de invoer en de onderzochte motor staan in `besluit.csv`.

```sh
python3 -B tools/terugkoop257.py ../scratch dist/site docs/meting-3.0/duur257/negen
```

Met `docs/meting-3.0/duur257/negen/dagoordelen.json.gz` als vierde argument controleert de lezer de oude metingen tegen de originele archieven en motorhash zonder de bieddagen opnieuw te spelen. Gebruik de bewaarde bundel `40ecdd63` voor deze vergelijking. Een andere versie kan andere beslissingen nemen.

