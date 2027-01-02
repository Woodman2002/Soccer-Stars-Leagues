# De voorgeschiedenis van Antwerp in versie 2.43

**H-M02.** In de eerste drie seizoenen zijn drie verschillende uitkomsten te zien. In seizoen 2 had Antwerp géén geregistreerde persoonlijke berekening tot en met dag 17. In seizoen 3 waren er 410, allemaal zonder positief resultaat. Bij PSV ontbrak in diezelfde periode het mandaat om namens de gebruiker te zoeken.

De [oorspronkelijke samenvatting](../../../../archief/markt44.md) noemt 25 positieve beoordelingen in seizoen 7. De oorzaak van de nultelling in seizoen 3 laat zich niet naar die latere periode doortrekken.

## Van de eerste naar de derde klasse

Antwerp begon met negen spelers en € 1.060.171. De oorspronkelijke motor raamt op die ochtend een slot van € 1.186.984. Beide bedragen komen overeen met het [historische financiële overzicht](../../../../archief/financiele-voorgeschiedenis-2.44.md). De raming houdt rekening met de dan bekende verplichtingen. Latere aankopen en verkopen waren nog onbeslist.

| Seizoen | Klasse | Plaats | Punten | Openingskas | Mutatie | Slotkas |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | Eerste | 8 | 6 | € 1.060.171 | −€ 915.805 | € 144.366 |
| 2 | Tweede | 8 | 10 | € 144.366 | +€ 596.677 | € 741.043 |

In seizoen 1 stonden tegenover € 3.732.000 aan aankopen € 1.553.000 aan verkopen. De correctie voor termijnen bedroeg +€ 809.000. De extra kosten van overeenkomsten bedroegen € 83.000. Het gezamenlijke effect van deze vier posten op de kas was −€ 1.453.000. De spelers kregen € 1.897.149 loon, terwijl de raming bij de opening € 1.181.596 bedroeg. Alle baten en lasten samen laten € 144.366 over.

In seizoen 2 ging de club opnieuw omlaag. Tegenover € 1.425.000 aan aankopen stond € 1.903.000 aan verkopen. Met de verrekening van termijnen van −€ 191.000 en € 40.000 aan contractkosten resteerde op die vier posten +€ 247.000. De club verdiende ook € 390.000 aan prijzengeld. Van de slotkas van € 741.043 stond nog € 618.000 tegenover een te betalen termijn. De openstaande verplichting is geen aanvullende kostenpost in de jaarrekening van seizoen 2.

De [twee jaarrekeningen](aanloop.json) zijn teruggelezen uit de bewaarde herhaling van 2.43 op seizoen 2 dag 126 en seizoen 3 dag 0. De volledige eerste rekening is alleen in de eerste stand aanwezig. Haar compacte jaarregel komt tot en met de laatste euro overeen met de registratie in de tweede stand. Het [overzicht van kasstromen](kas.csv) bevat alleen posten die bijdragen aan de verandering van de liquide kas. De telling gebruikt de tekens van ontvangsten en betalingen. De regel ‘inkomsten’ omvat de vaste uitkering, de prestatievergoeding en de overgangsbijdrage. De regels loon en trainer gebruiken werkelijke betalingen. Inkooptermijnen kunnen eerst een positief verschil geven met de geboekte koopsom en later een kasbetaling. De correctie voor termijnen en de volledige verkoop- of aankoopprijs staan elk eenmaal in de telling. Het veld ‘aansluiting’ voert de restpost uit de boeken mee. In beide jaren is deze nul.

## De achttien ochtenden rond de inschrijving

De [eerdere twee openingen](../vroeg.csv) tonen in seizoen 1 bij Antwerp 50 persoonlijke berekeningen voor 20 personen, 48 geschikte pakketten voor 19 personen en twee gewone biedingen. Antwerp haalde één huurling en één transfervrije speler. In seizoen 2 staan de overeenkomstige tellers op nul. Uit deze eerdere twee meetbestanden is het moment waarop een club besloot überhaupt te zoeken niet in alle gevallen af te lezen.

De [aparte registratie in seizoen 3](dagen.csv) volgt de gewone agenda per dag en controleert de inschrijving na alle beslissingen.

| Club | Ochtenden met actieve zoekronde | Persoonlijke berekeningen | Positief | Positief cluboordeel | Gewoon bod | Nieuwe spelers | Fit bij controle |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| PSV | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| Antwerp | 18 | 410 | 0 | 0 | 0 | 0 | 9 |
| Boavista | 18 | 1.351 | 31 | 20 | 5 | 5 | 9 |

**PSV** had € 18.585.830 en twee contractspelers. De club was achttien ochtenden van de gebruiker. De gebruiker ondernam geen actie en de automatische zoeker ging niet namens hem aan het werk. Bij de inschrijving waren er twee inzetbare spelers. Daarmee viel de club af.

**Antwerp** begon in de derde klasse met elf spelers. De 410 persoonlijke berekeningen betroffen 126 personen. Bij 403 vormde de begroting de belemmering en bij zeven de bereidheid van de speler. Geen enkele berekening leverde een geschikt persoonlijk pakket op. De inschrijving lukte met negen inzetbare spelers. De nul geldt tot en met de inschrijfdag. Later in het venster konden andere beslissingen volgen.

**Boavista** begon met vier spelers en € 125.875. Van de 1.351 berekeningen voor 139 personen leverden 31 een geschikt pakket op voor dertien personen. Twintig passeerden ook de afweging van kosten en inzetbaarheid. De club diende vijf keer een voorstel in en haalde vóór de inschrijving vijf transfervrije spelers. Een hoog aantal berekeningen bij één club bewijst dus op zichzelf geen groot aanbod aan haalbare spelers.

In [clubs.csv](clubs.csv) staan per club de aantallen contacten met hun afwijzingsgronden. Een ‘gesprek’ is één berekening van aiDeal. Een herziening of een andere looptijd voor dezelfde speler kan dus opnieuw meetellen. Bevoegdheid hoort bij de gewone zoekroute en kan ontbreken door bijvoorbeeld gebruikersbestuur, verbod of bezette plaatsen. De regels met dagnummer bevatten de kas direct vóór de markt. Het bedrag in ‘kas17’ geldt direct vóór de inschrijvingscontrole. De controle gebruikt dezelfde beslisgrens als de oude motor. Een ingeschreven huurling kan meetellen bij de huurder. Medische uitval en lopende schorsingen tellen op de controledag mee. De werkelijke toelating wordt afzonderlijk na afloop vastgelegd. De [cijfers per openingsklasse](klassen.csv) gebruiken klasse 5 voor de wachtcompetitie. Beschikbare gehele seizoenen en de periode tot en met dag 17 blijven gescheiden.

## Herhalen

De proef gebruikt de oorspronkelijke wereldmotor en wedstrijdmotor uit cf67acc, startgetal 23901, PSV als passieve gebruikersclub en twintig seconden per helft. Ze vervolgt de [eerdere kalenderherhaling](../../aansluitingen/slot.md#herhalen) op de ochtend van seizoen 3. De [controle van de bronblokken](bronnen.csv) geeft per periode de SHA-256 van de uitgepakte gegevens en de gespeelde uitslagen. De dagstanden met persoonlijke gegevens blijven in de afzonderlijke werkmap. De resultaten kunnen met de kleine tabellen worden gecontroleerd.

```sh
python3 -B tests/antwerpreeks49.py
```

Gebruik voor een nieuwe berekening een aparte lege uitvoermap. `eerste` is de uitvoermap van herhaal243.mjs met de eerste twee jaren. `tweede` is een afzonderlijk bewaarde hervatstand in seizoen 2, hier dag 126. De originele werkgangen gebruikten Node 24.22.3. De nieuwe voortzetting gebruikt maximaal één wedstrijdworker. Een volgende opdracht met dezelfde map hervat het laatst afgesloten blok. De laatste argumenten zijn het doelseizoen en de eerste nog onverwerkte dag.

```sh
export SSL_SITE="$site243"
mkdir -p dist "$uit" "$pilot"
node tools/antwerpaanloop49.mjs "$tweede" "$eerste/hervat.v8.gz" >"$uit/aanloop.json"
node tools/antwerpvervolg49.mjs "$eerste/hervat.v8.gz" "$blokken" 3 28
node tools/antwerpvervolg49.mjs "$eerste/hervat.v8.gz" "$pilot" 3 1 --eerste-dag >"$pilot/pilot.log"
node tools/antwerpdag49.mjs "$eerste/hervat.v8.gz" "$blokken" "$pilot"
python3 -B tools/antwerpreeks49.py "$eerste" "$blokken" "$uit/aanloop.json" "$uit" 3 opening
python3 -B tests/antwerpreeks49.py "$uit" "$blokken"
```

De losse proef met de uitgebreidere waarnemer gaf op de eerste dag van seizoen 3 dezelfde volledige wereld in JSON als de originele motor zonder deze waarnemer. Alle 498 eerder bewaarde gebeurtenissen kwamen overeen. Er waren zestien aanvullende waarnemingen. De laatste opdracht toetst op geïsoleerde kopieën ook het ontbreken van de controledag, het toelatingsbesluit, een bezoek van de zoeker, een gesprek en het resultaat van een gesprek. Alle vijf onvolledige voorbeelden worden afgekeurd. Een ontbrekende waarneming mag geen nul worden.
