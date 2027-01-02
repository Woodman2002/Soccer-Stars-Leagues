# H-031 · Wie wilde vertrekken en wie wilde verlengen?

**Een open verzoek, de laatste verlengingspoging en de reden die na afloop is opgeslagen, geven verschillende antwoorden.** Bij de 32 vergelijkbare vrije vertrekkers van proef 121 stonden 27 verzoeken open. De laatste clubafweging gaf 24 keer voorrang aan vertrek en acht keer aan verlenging. Bij de afrekening stonden er uiteindelijk 26 weigeringen, vijf gewenste verlengingen zonder akkoord en één vrijgave in het register. Alle 32 dossiers zijn aan hun eigen club en jaargang gekoppeld.

## Wat van 2.42AE terug te vinden is

De [planning uit 2.43](../../archief/planning-2.43.md) noemt het resultaat een overgenomen telling. De bijbehorende [controle 031](../../archief/controle-2.43.md) noteert al dat de berichten en voorstellen ontbreken. Commit `cf67acc` bevat beide teksten. De [samensteller](../../../tools/referentie43.py) leest de openingsstand voor de clubtabel en gebruikt voor deze telling een vaste alinea. De identieke tekst in [AE](../AE.md) is daarmee dezelfde bron. De twee ongewijzigde bestanden zijn op hun oorspronkelijke Git-inhoud gecontroleerd.

| Overgeleverde groep | Aantal | Bewijsgrens |
|---|---:|---|
| Vertrekwens | 42 | 16 minuten, 15 loon, 8 degradatie en 2 niveau geven 41 bekende aanleidingen. Bij één ontbreekt het verzoek of de aanleiding. |
| Gewenste verlenging zonder akkoord | 18 | De datum, economische ruimte, eventuele voorwaarden en reactie ontbreken. |
| Bewuste vrijgave | 1 | Niet bekend of de club de speler ook bij de laatste echte onderhandelingsmogelijkheid al wilde laten gaan. |

Samen 61 van de 74 vertrekkers vóór de zeventien eerste uitspraken zonder duel. De andere dertien waren tien voorcontracten en drie stoppers. Het voorcontract van De Santis valt buiten de 61. De zes andere vrije vertrekkers van Juve Stabia zijn niet aan een van de drie categorieën te koppelen. De aparte 61 vrijgaven uit oude boedels betreffen 60 mensen. Er is geen basis om die erbij op te tellen of per persoon te ontdubbelen.

In de oude motor `e653bd9` gebruikt `src/world/market.js` regels 1514–1523 na afloop een nieuwe beoordeling. Bij de computerclubs krijgt vertrek de code `refusedRole`, geen behoefte aan verlenging `notNeeded` en behoud zonder contract `noDeal`. In `src/world/deals.js` regels 1001–1006 kan vertrek volgen uit een open verzoek met weigering, uit onvrede met geringe binding of uit de afweging over het sportieve niveau. Uit de code alleen is dus geen individueel verzoek bewezen. Ook valt niet te achterhalen of de oude analyse uitsluitend deze codes gebruikte. Voor geen van de 61 is de hele beslisketen uit de oorspronkelijke proef bewaard.

## De gelijksoortige groep in proef 121

In [de bezettingscontrole](../overgang/README.md) staan zestien clubjaren die na de overgang geen duel speelden en failliet gingen. Van 101 spelers bij de voorafgaande jaarafrekening bleven 45 geregistreerd. Twaalf hadden een voorcontract, twaalf stopten en 32 werden vrij. Deze **32** zijn de enige vergelijkingsgroep hieronder. De andere telling betreft een andere proef.

* Bij **24** stond bij het sluiten van de markt een verzoek open dat gewone verlenging blokkeerde. Dertien keer ging het om loonachterstand, acht keer om minuten en drie keer om een gemiste promotieafspraak.
* Bij **acht** wilde de club op dag 172 een verlenging onderzoeken. Drie van hen hadden een open verzoek en konden nog onderhandelen. Eén wachtte op een mogelijke promotie en vier hadden geen verzoek. Bij alle acht leverde de laatste ronde geen uitvoerbaar plan op. De onderhandelingscontrole vond in hun acht dossiers 183 aanvankelijk bespreekbare varianten. Daarbij tellen alternatieven in looptijd, rol en voorwaarden apart.
* Over de volledige seizoenen waren bij 15 van de 32 verlengplannen onderzocht. Er was geen enkel uitvoerbaar plan in deze waarnemingen. De 17 andere dossiers hebben geen vastgelegde planronde voor die werkgever in dat seizoen.

| Club en jaar | Speler | Bespreekbaar op dag 172 | Belemmeringen in die ronde | Opgeslagen afloop |
|---|---|---:|---|---|
| Vitesse S4 | Shunsuke Yamazaki | 27 | 27 dekking | Geen akkoord |
| Vitesse S4 | Serge Sacko | 18 | 18 dekking | Geen akkoord |
| Vitesse S4 | Siem Veenstra | 36 | 33 dekking, 3 loonbeleid | Vrijgave |
| Willem II S5 | Hugo Martin | 12 | 12 dekking | Geen akkoord |
| FC Emmen S8 | Daichi Watanabe | 18 | 12 dekking, 6 tekengeld | Weigering |
| Greuther Fürth S8 | Kevin Graf | 18 | 12 dekking, 6 tekengeld | Geen akkoord |
| Greuther Fürth S8 | Mason Davies | 27 | 14 loonbeleid, 9 tekengeld, 4 onderhandeling | Weigering |
| Greuther Fürth S8 | Joe Cacace | 27 | 9 herstelbudget, 9 tekengeld, 9 onderhandeling | Geen akkoord |

Veenstra stond met een minutenklacht open voor overleg. Het goedkoopste uitgewerkte voorstel van € 265 per week zonder tekengeld was geen ondertekend contract. Pas ná de markt noemde het register hem overbodig. Watanabe wachtte op promotie. Bij de afrekening werd de gemiste belofte vastgelegd. Davies had een minutenklacht en kon bij het laatste overleg nog onderhandelen. De afsluiting van zijn klacht bij vertrek bewijst geen nieuwe weigering. Bij Cacace bleek de eis aan de begroting voor herstel een belemmering naast de onderhandeling zelf. Voor Martin en Watanabe zijn ook respectievelijk drie en zes direct afgewezen varianten geregistreerd, buiten de 183 bespreekbare.

## Alle tien jaarwisselingen

De volledige controle volgt 1.377 vrije uitstromen van 1.081 verschillende personen. Voor ieder jaar telt een speler alleen mee als hij na de laatste speelronde voor een van de 272 clubs stond geregistreerd en bij de daaropvolgende opening vrij was. De 44 vrijgaven door een faillissement in diezelfde jaarwisseling staan hier afzonderlijk. Die omvatten 32 aflopende en twaalf langer lopende contracten. Ze vallen buiten de eerder besproken 32 van de aanloop naar een later faillissement.

| Laatste beoordeling op dag 172 | Weigering | Geen akkoord | Vrijgave | Faillissement | Samen |
|---|---:|---:|---:|---:|---:|
| Vertrek, geen voorwaardelijke route | 654 | 16 | 2 | 31 | 703 |
| Vertrek, voorwaardelijk voorstel mogelijk | 29 | 10 | 1 | 0 | 40 |
| Behoud | 30 | 327 | 60 | 1 | 418 |
| Laten gaan | 1 | 33 | 170 | 0 | 204 |
| Geen laatste beoordeling, contract liep door | 0 | 0 | 0 | 12 | 12 |
| **Afloop in het nieuwe register** | **714** | **386** | **233** | **44** | **1.377** |

Voor alle 1.365 aflopende rechten is de laatste weging op dag 172 vastgelegd. Alle 418 gewone en 40 voorwaardelijke routes leidden tot een controle van de voorwaarden. Geen van die laatste controles leverde een uitvoerbaar plan op. Bij 359 speelde minstens eenmaal de begroting of de toestemming om te verlengen mee. Ook andere bezwaren konden in hetzelfde dossier voorkomen. De 204 die de club bij de laatste weging liet gaan, zijn dus te onderscheiden van de 233 die later de code voor vrijgave kregen. Bij 60 van die 233 wilde de club op de laatste marktdag nog verlengen.

Over de hele betrokken seizoenen staan er 64.518 wegingen en 23.726 planronden voor de betrokken speler en werkgever. Bij 727 dossiers vond minstens één planronde plaats. Bij 180 was er eerder een mogelijk plan. De daaropvolgende clubkeuze, eventuele concurrerende besluiten en de handtekening zijn aparte stappen. Eén waarneming van een mogelijkheid zegt niets over de ondertekening. De 255 eerdere handtekeningen voor één jaar konden al in hetzelfde seizoen aflopen.

### Verzoek vóór en tijdens de afrekening

Bij het sluiten van de markt waren er 922 transferverzoeken en twee verzoeken om verhuur. Bij 748 van de 924 open dossiers sloot de speler een gewone verlenging uit. In 54 dossiers was de kwestie al opgelost, in 17 uitgesteld en bij 382 ontbrak een geregistreerde wens. De laatst waargenomen contractweging en het slot van de markt kunnen op dezelfde dag uiteenlopen. Bij Henrik Johnsen (S8) en Kevin Coulibaly (S10) veranderde de status op dag 172 nog van uitgesteld naar open.

De loopbanen bevatten na dat moment nog 19 nieuwe wensen (13 degradatie, 4 Champions League, 1 gemiste promotiebelofte en 1 competitieniveau) en zes gewijzigde gronden na een gemiste afspraak. Bij 114 werd de kwestie daadwerkelijk opgelost. Het perspectief voldeed 110 keer weer en vier loonachterstanden waren ingelopen. Bij 62 van deze 114 kwam later toch de code voor weigering terug. Daarnaast eindigen 846 dossiers met “Vertrokken bij de club”. Dat is de administratieve afronding bij vertrek. Bij een uitgesteld verzoek zonder nieuwe melding valt hieruit niet af te leiden op welk moment het opnieuw actueel werd.

### Waarom Domenico Santoro geen aantoonbaar verzoek had

Bij Almere City S10 ontbreekt bij Santoro op dag 172 een verzoek en kwam er ook geen nieuwe melding. De club wilde hem houden. In de laatste ronde strandden 36 bespreekbare varianten op onderhandeling (9), tekengeld (12), loonbeleid (9) en begroting (6). Toch is de latere reden `refusedRole`.

Bij de [afzonderlijke herhaling van de afrekening](santoro.json) bleef de achterstand € 119.649. Tijdens de eerste beoordeling stonden er acht spelers op de loonlijst voor € 15.849 per week. Bij de tweede stonden er nog vijf voor € 10.063 per week. Dezelfde achterstand woog daardoor zwaarder. De vertrekafweging in `levelChoice41` steeg van 1,705 naar 3,020 en passeerde de interne grens van 3. Met alleen de oorspronkelijke looncomponent teruggezet in de tweede berekening blijft die onder 3. De drie eerdere afhandelingen konden de latere uitleg dus beïnvloeden. De onderhandelingen waren toen al voorbij. De waarnemer heeft geen aanbod, loon of besluit veranderd. De volledige JSON van de nieuwe spelwereld heeft dezelfde SHA-256 als de opgeslagen opening van S11.

## Zelf narekenen

[De persoonsregels](vrij.csv) zijn geordend op seizoen, werkgever en speler. De laatste weging staat onder `afweging`, de laatste controle onder `laatste_ronde`. Het veld `bereid` telt varianten waarvoor daarna nog onderhandeld of dekking onderzocht kon worden. `exit` en `refused` tellen eerder afgewezen varianten. De vier volgende kolommen tellen belemmeringen na eerste bereidheid. Redenvelden tonen de laatst genoteerde tekst van dat type. De voorwaarden betreffen de goedkoopste uitgewerkte variant naar totale kosten. Er is geen koppeling verondersteld tussen die variant en één specifieke reden. Een lege cel geeft geen waarneming aan.

De `slot`-velden horen bij de laatste marktstand. `geen_verlenging` geeft de toen opgeslagen weigering van een gewone verlenging. De datums geven de geregistreerde start en eventuele afsluiting of uitstel weer. Bij heropening kan de eerdere datum bewaard blijven. `bij_afrekening` en `melding` geven latere loopbaangebeurtenissen weer. `afloop` is de uiteindelijk opgeslagen klasse. De waarnemingen horen bij de oorspronkelijke motor van 121. Latere spelversies kunnen andere keuzes maken.

De eerste opdracht toetst de meegeleverde bestanden. De overige opdrachten vereisen de oorspronkelijke reeks, de bijbehorende uitgepakte site met bronnen en een lege tijdelijke map. De eerste twee meetprogramma's lezen alleen opnamen. Het derde herhaalt uitsluitend de jaarwisseling na de laatste wedstrijd van S10 in een tijdelijke kopie van de oorspronkelijke motor.

```sh
python3 -B tests/vrij31.py
node --expose-gc tools/vrij31.mjs "$REEKS" > "$TIJDELIJK/berichten.jsonl"
python3 -B tools/vrij31.py "$REEKS" "$TIJDELIJK/berichten.jsonl" "$TIJDELIJK/vrij.csv"
cmp "$TIJDELIJK/vrij.csv" docs/meting-3.0/vrij31/vrij.csv
SSL_SITE="$BRON/dist/site" node --expose-gc tools/slotvrij31.mjs "$REEKS" > "$TIJDELIJK/santoro.json"
cmp "$TIJDELIJK/santoro.json" docs/meting-3.0/vrij31/santoro.json
```

## Wat ziet de speler voortaan?

De laatste echte contractbeoordeling door het bestuur bepaalt de uitleg bij vertrek. Een transferverzoek telt alleen als dat verzoek nog openstond en de speler daar ook een verlenging mee uitsloot. De andere bekende gevallen zijn een onderzochte verlenging zonder akkoord en een besluit van de club om van verlenging af te zien. Bij ontbrekend of onbruikbaar bewijs blijft de tekst neutraal. De beoordeling is aan één club en seizoen gekoppeld. De jaarafrekening verwijdert die tijdelijke gegevens. Bestaande carrières houden hun oorspronkelijke gebeurtenissen.

In de [vier herhalingen](herhaling.jsonl) zijn de volgende verschillen vastgesteld.

- Vanaf de ochtend van de laatste dag van het eerste seizoen van proef 257 zijn 45 beoordelingen bewaard. Van de vijf betrokken vrije vertrekkers hadden er drie een besluit van hun club en twee een verlenging zonder akkoord. Bij twee van de vijf was eerder een weigering geregistreerd.
- Op de oude ochtend van seizoen 10 uit proef 121 hebben beide nieuwere spelversies de dag en de jaarwisseling zelfstandig doorgerekend. Er waren 243 beoordelingen en 133 betrokken vrije vertrekkers. Bij 77 stond een verzoek met weigering open, bij 31 was een verlenging onderzocht en bij 23 zag de club ervan af. Bij twee is de reden onbekend. Santoro valt nu in de tweede groep. Deze twee herhalingen geven geen nieuwe telling voor de oorspronkelijke 32 gevallen hierboven.
- De tweede slotdag van proef 257 gaf 77 beoordelingen en 49 betrokken vrije vertrekkers. Er waren 22 openstaande verzoeken, 19 onderzochte verlengingen en acht besluiten van de club.
- De derde slotdag van proef 257 gaf 206 beoordelingen en 156 betrokken vrije vertrekkers. Bij 84 stond een verzoek open, bij 45 was verlenging onderzocht en bij 25 nam de club de beslissing. Bij de overige twee was er geen bewijs voor een specifiekere reden.
- De vierde slotdag gaf 290 beoordelingen en 218 betrokken vrije vertrekkers. Er waren 116 openstaande verzoeken, 58 onderhandelingen, 42 clubbesluiten en twee gevallen zonder nader bewijs.

De volledige spelwereld was bij marktsluiting gelijk na weglaten van de gecontroleerde tijdelijke registraties. Voor de volgende opening zijn alleen de gecontroleerde vertrekcodes in de voorgeschiedenis, het bijbehorende loopbaanbericht en de jaartellers gelijkgetrokken. Na die stap kwam de hele opgeslagen wereld overeen, inclusief speelschema, werkgevers, geld en spelers. De meetcode controleert eerst per categorie dat alle verschillen in de telling teruggaan op de individuele dossiers.

De nieuwe motor is `57421c2423c8b51d88591d514052700b45ab898a01dd65723e5216384046438a`. Gebruik voor de tweede herhaling de oorspronkelijke opgeslagen wereld van 121 en de versie waarmee 257 begon.

```sh
node --test tests/vertrekreden49.test.mjs
node tools/vertrekreden49.mjs "$REEKS257" 1
node tools/vertrekreden49.mjs "$REEKS121" 10 "$SITE257"
```
