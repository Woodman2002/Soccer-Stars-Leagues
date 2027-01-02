# Welke gevolgen had de begroting voor de inschrijving?

**VVV-Venlo kon in alle vier herhalingen aan seizoen 5 beginnen.** Met de vaststaande degradatie in de begroting hield VVV na de inschrijving € 50.014 of € 25.194 meer in kas. De twee vergelijkingen beginnen op verschillende ochtenden. De uitkomst van de ene ochtend is geen tussenstand van de andere.

Dit vervolg bij 40-40 verbindt de [bieddagen in proef 121](README.md) met de [historische uitval in de wachtkamer](../wachtkansen121/README.md). De vier herhalingen gebruiken de worker **`40ecdd63` als tussenstand**. Het gaat om twee kopieën per oorspronkelijke ochtend. De controleroute wijzigt in een tijdelijke module alleen de [invoer van het volgende niveau](../../../tools/venloniveau49.mjs) voor de loonbegroting van VVV. Alle andere clubs behouden de nieuwe berekening. Er is geen speler toegewezen, geen aanbod verwijderd en geen uitkomst opgelegd.

## Twee verschillende markten

In seizoen 4 was VVV na de laatste competitiewedstrijd op dag 146 al zeker van sportieve degradatie. De oude versie 121 liet de hogere omzet meetellen. Toen op dag 154 eerst Ishikawa tekende, kon ook Silva tekenen. Bij gebruik van het vaststaande niveau zou de tweede handtekening volgens de [afzonderlijke toets van dezelfde aanbiedingen](README.md#de-werkelijke-voorstellen) op de reserve voor seizoen 5 zijn gestrand. Het alternatief met slechts één van de twee contracten was voor beide kandidaten afzonderlijk uitvoerbaar. Pedro Ferreira had eerder al getekend.

De [vier doorlopende reeksen](inschrijving.jsonl.gz) laten de markt opnieuw zelf kiezen. De raming met degradatie staat als IV in de tabel. De controle zonder wissel staat als III. In alle vier reeksen komt de club daadwerkelijk in IV terecht. Bedragen in euro's.

| Start S4 | Raming | Kas S4 dag 157 | Kas S5 dag 0 | Inzetbaar dag 0 | Loon op jaarbasis dag 0 | Kas dag 18 | Inzetbaar dag 18 |
|---|---|---:|---:|---:|---:|---:|---:|
| Dag 153 | IV | 508.767 | 414.139 | 11 | 620.620 | 359.144 | 12 |
| Dag 153 | III | 487.767 | 379.549 | 12 | 779.220 | 309.130 | 11 |
| Dag 154 | IV | 502.767 | 414.433 | 11 | 637.780 | 362.715 | 11 |
| Dag 154 | III | 488.767 | 395.256 | 12 | 704.080 | 337.521 | 12 |

- **Vanaf dag 153** was er nog geen bod van VVV aan Ishikawa. Met de lagere raming kwam Kai Hartmann voor € 1.325 per week. In de controle tekende Gabriele Giordano voor € 2.700. Pas bij het afsluiten van dag 172 volgt daar óók een akkoord met Ishikawa voor € 1.725 en € 21.000 tekengeld. Die afspraak was bij de eerdere meting tot dag 157 nog niet zichtbaar. In S5 komt bij IV Arne Lemmens erbij. Bij III staat Ferreira vanaf de ochtend van dag 10 niet meer in de geregistreerde groep. Deze registratie vermeldt de reden van zijn afwezigheid niet.
- **Vanaf dag 154** lag het historische bod van VVV aan Ishikawa al klaar. Hij tekende in beide gevallen voor € 1.655 per week. De controle voegde Hartmann toe. Hier wijkt de keuze op dag 157 af van de [eerdere controle met alleen de klassecorrectie in 257](vervolg.jsonl), waarin Giordano tekende. Op de andere drie routes komen de kas, geregistreerde spelers en getekende voorcontracten op dag 157 overeen met de overeenkomstige eerdere meting.

Bij beide starts ging het weekloon van Boaz Willems van € 1.480 naar € 1.675 bij IV en € 1.625 bij III. Ook latere keuzes verschillen dus. De kasverschillen omvatten de hele verdere markt en afrekening. De loonsom bij opening is de som van de afgeronde weeklonen van de geregistreerde selectie maal 52. Op dat moment bevatte geen van de vier lijsten een inkomende huurling. De jaarlast van eventuele verplichtingen buiten die lijst is hiermee niet vastgesteld.

Op de ochtend **na** de controle op dag 17 had iedere ploeg veertien duels op het programma, zonder open spelers- of trainersloon, verbod of tekort voor inschrijving. Die wedstrijden waren al vóór de controle ingepland. De programmaregel alleen bewijst geen toelating. De [meetcode](../../../tools/vervolgvenlo49.mjs) controleert dat de inschrijving voor S5 is verwerkt en registreert ook de divisie en of de ploeg nog op toelating wacht.

De [oorspronkelijke club](../wachtkansen121/VVV.md) begon S5 eveneens met twaalf spelers en kon spelen. Pas bij de opening van S8 waren er vier. Daarna bleven er twee en één over. De herhaling toont een vroegere, vermijdbare onderschatting van de financiële druk. Zij eindigt vóór die drie missers. Het is niet aangetoond dat de herstelde begroting die latere uitval voorkomt.

## Vergelijkbare kas en loon, andere uitgangspositie

We vergelijken het niveau bij de **opening**. Een club die pas door de mislukte inschrijving in de wachtkamer komt, telt dat jaar bij haar eerdere divisie. In beide tienjarige archieven zijn alleen clubs uit hetzelfde land en jaar gekoppeld. De [methode van proef 121](../wachtkansen121/README.md#de-vergelijking-met-vierdeklassers) deelt het absolute verschil per bedrag door de som van de absolute bedragen. De grens geldt afzonderlijk voor de kas van dag 0 en het toen vastgelegde jaarloon. De keuze maximaliseert het aantal paren zonder hergebruik per jaar en minimaliseert daarna hun gezamenlijke afstand.

De getallen na het aantal paren tellen clubjaren met open loon bij een dagslot, eerst de wachtclub en dan de vierdeklasser. Proef 121 gebruikt de dagstanden. Bij 257 telt het [jaarboek](../../../tools/economie44.py) de laatste waargenomen stand van de dag tot de grens van de rechtspersoon. De versies delen startwaarde 23901. Dit zijn geen onafhankelijke steekproeven.

| Grens | Paren 121 | Open loon 121 | Paren 257 | Open loon 257 |
|---|---:|---:|---:|---:|
| 0,10 | 17 | 7 / 4 | 9 | 5 / 0 |
| 0,15 | 30 | 13 / 5 | 17 | 8 / 1 |
| 0,20 | 40 | 17 / 6 | 32 | 12 / 2 |
| 0,25 | 51 | 18 / 7 | 47 | 18 / 5 |

De [eerdere 45 paren in 257](../duur257/tien/README.md#wachtkamer-en-vierde-divisie) gebruikten eerst de dichtstbijzijnde vierdeklasser en pasten daarna de grens 0,25 toe. Met de grens vóór de keuze en de verdeling over alle koppels zijn er 47. De extra paren veranderen de telling van het open loon niet.

In geen van de gekozen paren van 121 miste een club de inschrijving. In 257 was er vanaf de grens 0,15 **één** gemiste inschrijving, steeds hetzelfde geval. Bij Amarante en Boavista in S9 bedroegen de afstanden 0,136 voor kas en 0,060 voor loon.

| Portugal S9 | Kas dag 0 | Jaarloon | Open loon dag 0 | Inzetbaar dag 0 en 17 | Verbod dag 17 | Gespeeld |
|---|---:|---:|---:|---:|---|---:|
| Amarante, wachtkamer | −€ 53.290 | € 140.920 | € 457.227 | 1 | Ja | 0 |
| Boavista, IV | −€ 40.531 | € 158.860 | € 1.000 | 9 | Ja | 13 |

In S7 had Amarante tien spelers, vijf duels en € 725.567 spelersloon bij € 153.615 gewone opbrengst. Na vijf vertrekkers begon het S8 op niveau IV met vier spelers. De verkoop van Jens Mulder aan Cremonese op dag 4 voor € 123.000 kon de openingsroodstand van € 22.595 en al openstaande € 164.677 samen niet dekken. Met behoud van Mulder alleen waren er nog steeds te weinig spelers geweest. De club speelde geen duel. Bij de volgende opening resteerde alleen Geovany Machado van de drie spelers uit de laatste stand. Het verbod verhinderde in S9 ook nieuwe huur. De [eerste tekorten](../duur257/oorzaken/README.md) en de [contracten](../duur257/tien/voorinschrijving.csv) tonen hoezeer de druk aan het vergelijkingsjaar voorafging. Amarante ging in S9 failliet. De zeven spelers bij opening S10 hoorden bij de doorstarter.

### Ook de clubs buiten de paren tellen mee

| Proef en openingsgroep | Clubjaren | Onder vijf bij opening | Daarvan gemist | Onder vijf én open loon | Daarvan gemist |
|---|---:|---:|---:|---:|---:|
| 121 wachtkamer | 161 | 7 | 7 | 7 | 7 |
| 121 IV | 639 | 25 | 7 | 8 | 6 |
| 257 wachtkamer | 165 | 19 | 13 | 13 | 13 |
| 257 IV | 635 | 23 | 10 | 11 | 8 |

De laatste twee kolommen tellen open loon op de ochtend van dag 0. Een roodstand alleen is daarvoor onvoldoende. In 257 schreven alle zes wachtclubs met minder dan vijf spelers en zonder open loon zich alsnog in. Daaronder waren Guingamp en Portimonense met een negatieve kas. Alle dertien met beide problemen misten de inschrijving. De paren onderbouwen een verschil in financiële druk. Ze laten te weinig vergelijkbare gevallen met een onvolledige selectie zien om de uitval toe te schrijven aan de divisie.

## Welke clubs vielen opnieuw uit?

In 121 misten zestien clubs samen achttien inschrijvingen. Alleen VVV viel meermaals uit, eerst vanuit III en daarna tweemaal vanuit de wachtkamer. In 257 waren er 28 missers bij 21 clubs. Van de 21 eerste missers kwamen vijf uit III, tien uit IV en zes uit de wachtkamer. De overige zeven waren **herhalingen vanuit de wachtkamer**. Deze zes werkgevers gingen ieder pas in het laatste hier genoemde jaar failliet. Bij elke herhaalde misser begon de ploeg onder vijf, stond eerder loon open en gold bij de inschrijving een verbod.

| Club in 257 | Eerste niveau | Seizoenen | Inzetbaar bij elke misser | Eerst aantoonbare beperking of alternatief |
|---|---|---|---|---|
| Oostende | IV | 5–6 | 2 → 2 | Na de verkoop van Abena en twee goedkopere verlengingen bleven twee spelers over. [Op de ochtend van dag 17](../duur257/inschrijfdruk5/README.md) blokkeerde het toezicht ook huur en een eerste profcontract. De rechten dekten de eerste uitspraak, de loonachterstand bleef staan. |
| Knokke | Wachtkamer | 6–7 | 3 → 1 | In S5 stonden twee duels tegenover € 136.656 loon en € 68.066 gewone opbrengst. Bij vijf aflopende contracten leverden de [vastgelegde beoordelingen](../duur257/tien/voorinschrijving.csv) geen haalbare verlenging op. De eerste gemiste inschrijving viel al onder een verbod. |
| Real Oviedo | Wachtkamer | 7–8 | 2 → 1 | De verhuur van Aguirre liet twee spelers over. Het verbod verviel op de inschrijfdag na de marktronde. In een [andere zomer vanaf dezelfde opening](../duur257/huurvier/verloop.md) volgde op dag 11 verkoop voor € 2.647.000 en waren er tijdig negen spelers. |
| Preußen Münster | Wachtkamer | 8–9 | 2 → 1 | Na de uitgaande huur van Brandt en Schmid bleven er twee. Bij een [andere marktuitkomst](../duur257/huurvier/verloop.md) betaalde de verkoop van Brandt de achterstand en waren er vóór inschrijving twaalf spelers. |
| Amarante | IV | 8–9 | 3 → 1 | Ook zonder de verkoop ontbrak een vijfde. De opbrengst maakte geen einde aan het tekort. Zie het paar met Boavista hierboven. |
| Fortuna Sittard | IV | 8–10 | 4 → 3 → 2 | In S8 was huur toegestaan. Bissouma kon de vijfde zijn. Na [aanpassing en herhaling van de zoekronde](../duur257/huurinstap/vervolg/README.md) sprak Fortuna drie bereidwillige spelers, maar geen van de drie was betaalbaar. De enige haalbare kandidaat op de onderzochte lijst bleef buiten de drie gesprekken. |

De verkoopmogelijkheden bij Oviedo en Münster zijn werkelijk uitgevoerd in andere marktverlopen. De betrokken bestuurders kenden die latere aanbiedingen niet bij voorbaat. Bij een ontbrekend akkoord toont de registratie geen zekere uitweg op een eerdere dag. Voor alle 28 missers zijn de [inschrijvingsbesluiten](../duur257/tien/risico.csv) en de [huurcontrole op de ochtend van dag 17](../duur257/huurinstap/clubs.csv) apart terug te vinden.

**Beoordeling van 40-40.** De vergelijking, de eerste aantoonbare begrotingsfout, een uitvoerbaar alternatief en de herhaling van de geraakte beslissingen tot na de eerstvolgende inschrijving zijn onderbouwd. Er is geen bewijs dat alle uitval dezelfde oorzaak heeft of dat de eerste bestuurlijke fout bij elke club vaststaat. Ook het uitvalrisico onder latere spelversies vergt een eigen lange meting.

## Herhalen

De [controle](hertoets.py) leest de vier reeksen met 158 waarnemingen en de [selectie uit het jaarboek van 257](vergelijking257.csv.gz) met alle 2.720 clubjaren. De laatste opdracht met optioneel pad controleert bovendien de selectie tegen de originele jaarboeken en de verkoopregel van Mulder. Bij een nieuwe uitvoer van de [jaarboeken van proef 257](../duur257/tien/README.md#controle-herhalen) moeten daarvoor `vergelijking/clubs.csv`, `vergelijking/jaren.csv` en `bronnen/overgangen49.csv` als `.csv.zst` beschikbaar zijn.

```sh
set -eu
d=docs/meting-3.0
python3 -B tests/venlodagen49.py
python3 -B "$d/wachtkansen121/controle.py"
python3 -B "$d/venlo40/hertoets.py"
# Alleen met de historische jaarboeken
python3 -B "$d/venlo40/hertoets.py" "$slot10"
```

Wie met de oorspronkelijke [opnamen van proef 121](README.md#herhalen) en de tussenstand opnieuw de sportieve beslissingen wil doorlopen, kan onderstaande opdracht gebruiken. De map `run` bevat `voor-153.v8.gz` en `voor-154.v8.gz`. De volledige bronhash van beide werelden sluit aan op de al gecontroleerde [oudere marktdagen](dagen.jsonl). De twee controleroutes gebruiken dezelfde bronbundel met één tijdelijke vervanging bij VVV.

```sh
set -eu
export SSL_SITE="$tussenstand"
sha256sum "$SSL_SITE/world/game-worker.js"
# 40ecdd636554019ea9379b93a4479590031148204ade5a537b820fc1c040a843
uit=$(mktemp)
for route in actueel controle
do
  for dag in 153 154
  do
    node tools/vervolgvenlo49.mjs "$run" "$dag" "$route" >> "$uit"
  done
done
gzip -dc docs/meting-3.0/venlo40/inschrijving.jsonl.gz | cmp - "$uit"
```
