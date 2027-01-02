# Welke topclub kan een jong talent aantrekken?

**PSV kan bij de eerste start de 17-jarige Karl Sow van Valencia halen.** De scouts schatten zijn huidige niveau op 72 en zijn mogelijke hoogste niveau op 84. Hij tekent na een bod van € 5.353.000, met € 13.000 tekengeld en € 5.300 per week. In dezelfde wereld wil Atlético Madrid geen voorstel voor Fernando Gil bespreken, ook niet van Arsenal, Bayern of Barcelona. Tim Maier en Okay Aydın willen pas praten over een grotere rol. Mikel Sanz ziet bij PSV juist te veel concurrentie om zo'n rol te geloven.

## Dezelfde proef in acht landen

De meting volgt per land de club met de hoogste startreputatie in de eerste divisie. Alleen al bekende spelers tot en met 21 jaar met een door die club geschatte piek van minstens 80 zijn vergeleken. Dit is een onderzoeksgroep, geen selectieregel voor het spel. De cijfers combineren de startwaarden 23901, 717 en 64113 op de versie met rekenkern `40ecdd63`.

| Koper | Bekend | Verkoper gesloten | Speler weigert | Nu niet gedekt | Later niet gedekt | Tekent |
|---|---:|---:|---:|---:|---:|---:|
| PSV | 75 | 2 | 7 | 60 | 2 | 4 |
| Arsenal | 117 | 3 | 0 | 81 | 0 | 33 |
| Bayern München | 111 | 4 | 0 | 79 | 10 | 18 |
| FC Barcelona | 107 | 2 | 2 | 77 | 4 | 22 |
| Inter | 111 | 2 | 0 | 82 | 0 | 27 |
| Paris Saint-Germain | 104 | 0 | 0 | 58 | 4 | 42 |
| Union SG | 75 | 3 | 4 | 68 | 0 | 0 |
| Benfica | 91 | 4 | 5 | 82 | 0 | 0 |
| **Totaal** | **791** | **20** | **18** | **587** | **20** | **146** |

Per kandidaat is een gewone koop tegen de vraagprijs bekeken, met een driejarig contract en de rol die de eigen staf voorziet. De bedragen zijn voor deze meting opgevraagd. De AI krijgt de vraagprijs niet vooraf te zien. Elke kandidaat is op een aparte kopie beoordeeld. De kas en selectie waren voor elke volgende kandidaat weer die van de oorspronkelijke club. De 42 mogelijke contracten van PSG zijn dus geen 42 aankopen uit één kas.

Het [meetprogramma](../../../../tools/topclub49.mjs) kijkt eerst of de verkoper een bod wil horen, vervolgens of de speler wil praten, of de directe betaling past en of de club de volledige looptijd kan dragen. Bij een haalbaar bod gaat de kopie naar de beslisdatum, zonder andere transacties tussendoor. Een ondertekening telt alleen mee na controle van beide selecties, de werkelijke betaling, looptijd en het weekloon. [Alle beoordelingen zijn bewaard](topclubs.jsonl.gz).

Bij Bayern waren in de eerste wereld alle negen direct betaalbare dossiers op langere termijn te riskant. In de tweede en derde wereld waren zeven en elf contracten haalbaar. Union SG en Benfica hadden in deze proef geen geslaagde directe aankoop. Andere prijzen, rollen, huur, jeugd en aflopende contracten zijn in deze telling niet geprobeerd. Een club kan op een andere manier alsnog een van deze spelers aantrekken.

## Wat gebeurt er tijdens een gewone zomer?

In een aparte [meeloopproef](../../../../tools/talentaanbod49.mjs) met startwaarde 23901 besturen de clubs zichzelf. De waarnemer volgt de prijsbesprekingen van de 64 eersteklassers bij dezelfde leeftijd en ingeschatte piek. Dit is een andere groep. De waarnemer opent geen gesprekken, verandert geen bedragen en laat spelers en clubs zelf kiezen.

Op dag 2 stranden beide betaalvormen voor de 20-jarige Tom Wilson van Burnley bij sc Heerenveen op de begroting. De club bekijkt hem op dag 3 opnieuw. Het voorstel in termijnen past nu wel. De speler stapt op dag 5 over voor € 1.260.000. Een andere positieve berekening leidt niet vanzelf tot ondertekening. Zowel Eintracht Frankfurt als PSV rekent aan Kyle Robinson van Newcastle zonder dat een van beide clubs hem uiteindelijk koopt. Parma [huurt hem op dag 3](../../duur257/clubpartners/markt/minuten/overleg.json.gz) voor € 149.000 en de helft van zijn loon.

Bij [2.157 berekeningen](gesprekken.json.gz) tussen 920 unieke koper-spelerparen komt het 2.074 keer niet tot een betaalvorm die voor een verdere afweging in aanmerking komt. De overige 83 bevatten onder meer herbeoordelingen en alternatieve voorwaarden. Er waren drie positieve berekeningen en één unieke overgang in deze groep. De controlegroep van de gewone zomer kwam op dezelfde aantallen transfers, huurtransacties en huurlingen uit. Het gaat om rekenkern `a8fadd22`, vóór de uitbreiding voor voorcontracten en de verduidelijking van de bankmelding.
