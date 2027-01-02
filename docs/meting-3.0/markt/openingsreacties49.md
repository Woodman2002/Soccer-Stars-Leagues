# H-073 · Van een verkennende vraag naar een formeel bod

## Welke reactie mag een club onthouden?

Bij de opening van seizoen 1 (23901) vraagt RKC Waalwijk aan Go Ahead Eagles € 307.000 voor Antonio Moen. Beide kopers leggen dat bedrag vast. Zonder verdere wijzigingen tekent Moen op beide routes en ontvangt RKC € 307.000. Een andere tak van dezelfde proef geeft ploeggenoot Dirk Hoekstra tijdens de training een blessure van 35 dagen. De medische module en de gebruikelijke verkoopafweging bepalen zelfstandig de gevolgen. De opdracht aan de proef is om de prijs en de gevolgen te vergelijken. De blessure geeft geen indicatie van de natuurlijke frequentie.

| Moment van beslissing | Vraag na de blessure | Na afwijzing, computer | Na afwijzing, gebruiker vóór herstel | Na afwijzing, gebruiker na herstel |
|---|---:|---:|---:|---:|
| Dag 0 | € 676.000 | € 676.000 | € 698.000 | € 676.000 |
| Dag 2 bij drie contacten | € 678.000 | € 678.000 | € 701.000 | € 678.000 |

De stijging na afwijzing ontstond doordat de verkoper de ernst van het openingsbod uitsluitend op de antwoorddag bepaalde. De hogere vervangingskosten telden hierdoor ook als een verwijt aan de menselijke koper. Alleen die route kreeg een extra negatieve vermelding in de wederzijdse clubhistorie.

De verkoper beoordeelt het actuele pakket nog steeds op de antwoorddag. Een serieuze offerte die al voor een beslisdatum in aanmerking kwam, kan bij een gewijzigde selectie stranden zonder extra reputatieschade. Zolang een voorstel geen beslisdatum heeft, kan de verkoper bij binnenkomst één kenmerk opslaan voor een buitensporig laag openingsbod. Het voorstel bewaart geen vertrouwelijke prijs, prijzen van rivalen of toekomstige uitkomst. Alleen als datzelfde openingsbod bij de beoordeling nog steeds buiten verhouding ligt, kan dit een nieuwe negatieve vermelding geven. Een opslag zonder bewijs over de eerste dag blijft afwijsbaar. De spelcode kent dan geen nieuwe straf toe voor het eerdere bod. Reeds geboekte clubrelaties blijven behouden.

Een prijs opvragen, een verkennende afwijzing en een verkennend positief antwoord veranderen de relatie geen van drieën. De computer legt een koop pas in de biedronde vast na controle door de verkoper. Bij een buitenlandse aanvraag volgt een eventuele definitieve registratie pas na de eerste beoordeling. Daarom heeft een afwijzing tijdens de verkenning daar evenmin een rechtstreeks gevolg voor de relatie.

## Afzonderlijke controles van de wijziging

- Bij een formele opening van € 1.000 ontstond de bestaande relatieverandering van −0,12 aan beide kanten precies eenmaal, ook na opnieuw laden en opnieuw verwerken.
- € 245.000 was bespreekbaar zonder direct akkoord. Bij een later gewijzigde selectie zijn afwachten, een hoger laatste bod en de eerdere vraagprijs aanvaarden apart beproefd.
- € 190.000 was aanvankelijk veel te laag. Als Moen zelf vóór het antwoord langdurig uitvalt, komt er alsnog een tegenbod. Na uitval van ook Hoekstra wacht RKC bij het herziene bod tot dag 7 op een vervanger. De afwijzing volgt uit de bezetting. Afzonderlijke intrekking van een verhoogd bod houdt haar eigen gevolg van −0,06.
- Het tweede kantoor van een eigenaar met 51% belang is apart beproefd, inclusief scheiding van clubkassen en biedhistorie.
- Oude versies 2.48 en 3.0/215 hebben ieder zelf een geldige offerte aangemaakt. Na herladen op de nieuwe regels zijn de tak met en de tak zonder blessure opnieuw uitgevoerd. Chromium draaide offline met een lokaal geladen spelmodule. Iedere proef sloot na opslag het tabblad, opende de loopbaan via IndexedDB, importeerde daarnaast een kopie via de spelback-up en opende na afhandeling beide opnieuw. Dezelfde proef is herhaald met nieuwe biedingen. Zowel de gewone overdracht als de afwijzing zonder extra verwijt bleef bewaard. Een nieuw kennelijk te laag bod hield bij de tweede heropening zijn eenmaal geboekte relatiegevolg. Dit is een test van de opslaglaag, geen mobiel apparaat of bedieningsproef.

De lokale toetsen heten `tests/prijswijziging49.test.mjs`, `tests/prijsverleden49.mjs` en `tests/prijsopslag49.py`. De laatste twee kunnen historische uitvoermappen gebruiken met hun toenmalige `src/bundles.json`. Voor de vergelijking met 2.48 begon de SHA-256 van de wereldmodule met `d0fbdf6ee06e`.

## Afzonderlijke effectmeting van de afwijzing in de markt

Deze eerdere proeven vergelijken 214 met 215, dus vóór de correctie van de reputatie bij oude offertes. Ze meten de afwijzing van een buitensporig laag voorstel in de computerselectie en bij buitenlandse kopers. Startgetal 23901, werkloos, dezelfde startgegevens en exacte simulatie. De vierde opening is een afzonderlijke toepassing op de bewaarde stand van proef 121 en geen voortzetting van de eerste drie dagen.

| Beginstand en dag | Alternatieven met verkopende club vóór → na | Gewone biedronde incl. vrij | Open gewone en buitenlandse dossiers | Overgangen op deze dag | Buitenlandse weigering i.p.v. tegenprijs |
|---|---:|---:|---:|---:|---:|
| S1 d0 | 50 → 47 | 56 | 54 en 9 | 15 | 14 |
| S1 d1 | 18 → 17 | 40 | 62 en 15 | 29 | 5 |
| S1 d2 | 7 → 7 | 36 | 24 en 15 | 40 | 11 |
| S4 d0 | 471 → 454 | 63 | 39 en 5 | 65 | 8 |

Een alternatief is een voorstel na de sportieve, persoonlijke en financiële beoordeling. Het kan nog afvallen bij de keuze tussen spelers. De gewone biedronde telt de voorgedragen kandidaten inclusief transfervrije spelers. Open dossiers zijn momentopnamen en kunnen op meer dan één dag voorkomen. De opname van seizoen 4 bevatte vooraf al 263 transfervrije overgangen op dag 0. De volledige daglijst telde 328 regels. Dit dagwerk voegde 16 transfers, 25 huurtransacties en 24 vrije overgangen toe.

In de eerste drie dagen verdwenen vier alternatieven. Francs Borains beoordeelde Levi van der Linden tweemaal en Raphaël Mathieu eenmaal. FC Groningen had na € 226.000 voor Louis De Clercq eerder nog een voorstel van € 505.000 overwogen. De vrije Brian Píriz kreeg in beide versies de voorkeur. Wout van der Linden ging voor € 13.000 naar Amarante met € 1.000 bij promotie. Het bod van sc Heerenveen op Tom Wilson bleef open voor € 1.260.000, waarvan € 630.000 later, met 10% van de winst bij doorverkoop.

Bij de vierde opening verdwenen 18 alternatieven en kwam er één bij. PSV had na het vervallen van zes mogelijkheden ook ruimte op de lijst voor Tunde Ogunleye van Tenerife voor € 2.210.000. PSV koos beide keren Jean Singo voor € 1.762.000. Hij tekende bij Troyes. De biedronde bevatte vier gespreide voorstellen. Vitesse kocht Jelle Janssens voor € 570.000 inclusief € 285.000 later en bood € 3.000 bij promotie.

De gekozen voorstellen, open dossiers, registraties, kas en selectiegrootte kwamen tussen beide versies op elk meetmoment overeen. De opgeslagen wereld veranderde wél. Op dag 0 miste Groningen de vermelding van De Clercq in zijn tijdelijke zoeklijst. Op dag 1 en 2 verschilden alleen interne markttellingen. In seizoen 4 verschilden de tijdelijke zoeklijsten, de afgehandelde gesprekken met makelaars, belangstelling, één scoutingsopdracht en markttellingen. Dit kan latere keuzen beïnvloeden. Er is geen conclusie over gehele seizoenen of de kans op andere uitkomsten in andere carrières.

## Herhalen

Onderstaande opdrachten lezen de bewaarde uitvoermappen inclusief de bijbehorende volgorde van modules. De meetcode gebruikt exacte invoegpunten uit die twee versies en controleert ze. De bronbestanden en de opname blijven intact.

```sh
node tools/marktopening49.mjs "$OUD" "$NIEUW" "$UIT/opening" 23901 2 alle
python3 tools/marktantwoorden49.py "$UIT/opening"
node tools/stille-opening49.mjs "$OUD" "$NIEUW" "$UIT/opening" 23901 2
node tools/marktopening49.mjs "$OUD" "$NIEUW" "$UIT/vierde" 23901 0 alle "$OPNAME"
python3 tools/marktantwoorden49.py "$UIT/vierde"
node tools/stille-opening49.mjs "$OUD" "$NIEUW" "$UIT/vierde" 23901 0 "$OPNAME"
```

| Bestand | SHA-256 |
|---|---|
| 214 `world/game-worker.js` | `4f343826655c41dd79708bfe0efa80f4bdce20efa079ed464bb70b7b6caebe05` |
| 215 `world/game-worker.js` | `8b92dfa9803c0e78c0050b88c03ec2fcef3151bf419084eb646b3a9e70beacb5` |
| 121 `before-4-0.v8.gz` | `36104452ba9da54d443c3a0215f50b4e1b35b0592d6fbef1ede25c75a57fee3b` |

Een derde variant van 215 laat alleen de twee nieuwe afwijzingen in de verkenningen weg. Daarmee is op elk meetmoment de volledige als JSON vastgelegde wereld gelijk aan 214. De stille herhaling vergelijkt per versie de wereld zonder meetcode met de vastgelegde hash. De prijzen in de ruwe meetuitvoer gebruiken de interne eenheid van duizend euro. De opgenomen clubkas is in euro’s.
