# Wanneer kiest een club voor huur?

Bij de nieuwe beoordeling hadden **1.976 van de 3.264 selecties geen huurling** aan het einde van de zomer. 1.266 hadden er één tot drie. Dertien hadden er vier, negen hadden er vijf. Er is geen nieuw maximum ingesteld.

## Vier keer dezelfde twaalf openingen

Alle vier de varianten zetten dezelfde clubs aan de onderhandelingstafel. Bij de varianten zonder tips mag de partnerclub geen naam aan de zoekronde toevoegen. Het contact, de geschiedenis en de mogelijkheid om dezelfde speler zelf te vinden blijven bestaan.

| Op dag 27 | Eerder, met tips | Eerder, zonder | Nieuwe afweging, met tips | Nieuwe afweging, zonder |
|---|---:|---:|---:|---:|
| Huurlingen op de roosters | 2.932 | 2.949 | 1.867 | 1.828 |
| Selecties met minstens één | 1.619 | 1.613 | 1.288 | 1.253 |
| Selecties met vier of meer | 134 | 138 | 22 | 20 |
| Hoogste aantal per club | 7 | 8 | 5 | 5 |
| Huurcontracten tussen clubs met een lopende afspraak | 64 | 26 | 49 | 21 |
| Eerder genoemd en daarna gehuurd door de ontvanger | 37 | 0 | 28 | 0 |
| Minder dan zeven inzetbaar | 64 | 66 | 62 | 67 |
| Minder dan vijf inzetbaar | 26 | 28 | 28 | 29 |

Huur bij een werkgever buiten de acht landen is geen plek bij een van de 272 clubs. De eerste regel telt alleen op de meetdag aanwezige spelers, inclusief eventuele terugkeer tot die dag. Bij de nieuwe afweging mét tips waren 2.681 huurcontracten gesloten, waarvan 812 naar buiten. Op de roosters staan twee huurlingen minder dan die aftrekking. De regels over tips en afspraken kijken naar gesloten contracten. Ze geven aan of de clubs op de peildag partner waren en of de koper de naam had gekregen. Die speler had ook zonder die tip in beeld kunnen komen.

### Invloed van samenwerking

Met de nieuwe afweging kwamen er met tips over alle twaalf zomers 39 extra huurspelers bij. Afzonderlijk waren er vijf zomers met meer, vijf met minder en twee met evenveel. Het kleinste verschil was −17 spelers over alle clubs, het grootste +26. Dit zijn veranderingen in de hele markt. Bij een ander gesprek kunnen verkoop, speelruimte, afwijzingen en volgende onderhandelingen anders uitpakken.

Van de 97 huurlingen bij clubs die er minstens vier hadden, kwam één van een partner. In de eerdere versie waren dat tien van de 589. Een club kan dus ook bij veel huurspelers vooral rechtstreeks met andere clubs onderhandelen.

### Waarom de afweging veranderde

1. Wie **volgend jaar** vervanging nodig heeft, zoekt ook naar blijvende oplossingen. Dit gaf eerder te vaak aanleiding om vandaag een huurling te zoeken die voor die inschrijving al terug is. Dreigend tekort in het huidige seizoen, een terugkeer tijdens het seizoen en een gewone zoekronde blijven redenen om huur te overwegen.
2. De beschikbare officiële wedstrijden bepalen hoeveel beloofde minuten er nog passen. Dezelfde speeltijd kan meetellen voor de rol én een specifieke belofte. De club rekent met de hoogste aanspraak per speler en vergelijkt hoeveel daarvan pas door de nieuwkomer in gevaar komt.
3. Bij een bezette wedstrijdgroep vergelijkt de club een korte versterking met de eigen mogelijkheden, ook als het eigen scoutingsrapport te optimistisch blijkt. De club gebruikt de marge van het rapport. Het onderliggende talent of de werkelijke kwaliteiten van een onbekende speler worden niet geraadpleegd. De onzekerheid wordt één keer gewogen.

Met én zonder partnernamen waren er in elk van de twaalf zomers minder huurspelers dan bij de eerdere afweging. Bij de drie verse carrières met tips waren het achtereenvolgens 170, 156 en 167 op 272 clubs. Geen van de 816 selecties had op dag 27 minder dan zeven inzetbare spelers. Dit geeft nog geen zekerheid voor latere generaties.

### Wat verdient extra aandacht?

Bij de twaalf openingen waren er 49 selecties met minder dan vijf inzetbare spelers. Met tips waren dat op dag 17 en op dag 27 nog 28 in de nieuwe proef tegenover 26 in de eerdere. De afzonderlijke clubs zijn van belang. Real Oviedo in seizoen 7 kwam nu boven de grens uit. Preußen Münster in seizoen 8, Telstar in seizoen 9 en Bari in seizoen 10 bleven er nu onder. [Hun beginsituatie](../../huurvier/README.md) laat zien waarom een tekort meerdere oorzaken kan hebben. Een inzetbare selectie en een door de bond toegelaten club zijn ook twee verschillende metingen.

## Herkomst en grenzen

De twaalf openingen zijn drie volledig nieuwe carrières met startwaarden 23901, 717 en 64113 en negen afzonderlijke hervattingen van seizoen 2–10 van [proef 257](../../README.md). De partnerafspraken in de hervattingen komen uit [het afzonderlijke onderzoek naar cluboverleg](../README.md). Elke variant begon vanaf dezelfde opening en liep tot de ochtend van dag 27. Alle clubs werden door de computer beheerd. Er is geen uitkomst geselecteerd om een doelgemiddelde te halen. De 3.264 clubstarts zijn onderling afhankelijk. Dit zijn geen twaalf opeenvolgende seizoenen.

- Eerdere rekenkern `dc394cfc5215616a21864ab1a8672388a6325a6d7879b7586f6a3ec2071da34a`
- Nieuwe rekenkern `8a53ebace45c5303cece51b35b35a6a1c8a31584ab4cd8021bd166bf06f98202`
- [Waarnemingen](waarnemingen.jsonl.gz) · [Meetdagen](meetdagen.csv) · [Verschillen](verschillen.csv) · [Vier of meer](veel_huur.csv) · [Minder dan zeven](krap.csv)

De [meting](../../../../../tools/partnermarkt49.mjs) draait per variant in een eigen proces op de gekozen rekenkern. De [controle](../../../../../tools/partnermarkt49.py) vergelijkt zes peildagen en de gemeenschappelijke start per groep. Drie verwerkingen gaven dezelfde gegevens. Voor herhaling zijn de twee rekenkernen en originele meetstanden nodig.

```bash
for versie in eerder huidig
do
  mkdir -p "$versie"
  export SSL_SITE="$bundels/$versie"
  for kant in met zonder
  do
    for zaad in 23901 717 64113
    do
      node tools/partnermarkt49.mjs "$zaad" "$kant" > "$versie/jaar-$zaad-$kant.jsonl"
    done
    for jaar in {2..10}
    do
      node tools/partnermarkt49.mjs 23901 "$kant" "$reeks257" "$afspraken" "$jaar" > "$versie/jaar-$jaar-$kant.jsonl"
    done
  done
done
python3 tools/partnermarkt49.py eerder huidig uitkomsten
```
