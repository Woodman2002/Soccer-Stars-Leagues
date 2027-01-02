# Welke spelers veroorzaken een hogere loonsom?

De salarissen die de 272 clubs over seizoen 6 verschuldigd waren stegen met € 73.997.394. Een binnenlandse transfer verschuift een contract van de ene club naar de andere. Om te bepalen wat werkelijk veranderde, zijn hier ook de oude en de nieuwe werkgever voor iedere speler samengenomen. De onderliggende clubboeken blijven afzonderlijk gecontroleerd.

## Verschuldigd spelersloon van seizoen 5 naar 6

| Verklaring | Verschil in euro's |
| --- | ---: |
| Hoger gemiddeld weekloon voor dezelfde speler, over de overlappende weken | +86.466.731 |
| Lager gemiddeld weekloon over diezelfde tijd | −33.047.485 |
| Meer of minder weken voor terugkerende spelers | +5.112.720 |
| Spelers met loon in seizoen 6 en geen loon in seizoen 5 bij de gemeten clubs | +75.885.525 |
| Spelers met alleen loon in seizoen 5 bij die clubs | −60.420.105 |
| Gezamenlijke afronding per club | +8 |
| **Verandering op de facturen** | **+73.997.394** |

Er zijn 2.710 spelers bij wie in beide seizoenen loon meetelt. De stijging van € 53.419.246 bij gelijkgehouden weken komt bij verschillende groepen voor. Bij 394 spelers met een huurrelatie in een van beide jaren gaat het om € 20.882.589. Bij 450 andere spelers met een gewijzigde of meervoudige betaler om € 17.518.739. Bij de 776 spelers met dezelfde betaler en een verlenging in seizoen 6 om € 13.772.717. Een speler kan in die tijd ook een nieuwe rol krijgen, elders tekenen of een eerder afgesproken wijziging van zijn weekloon krijgen. De groepsnaam op zichzelf bewijst geen oorzaak.

Dezelfde boekingen tellen in de kas mee voor zover de club daadwerkelijk betaalt. In seizoen 6 steeg de betaling van spelersloon met € 73.487.578. De overige gewone uitgaven stegen € 12.890.874 en de gewone inkomsten € 5.385.885. Zo veranderde de gewone kasstroom van +€ 27.519.787 naar −€ 53.472.780. Aankopen, doorverkoop, bijzondere prijzen en eenmalige financiering vallen buiten deze vergelijking.

## Wat gebeurde bij dezelfde clubs?

De 53 clubs die in de hoogste klasse bleven, betaalden € 57.567.373 meer aan spelersloon. De elf clubs die naar de tweede klasse gingen betaalden samen ook € 1.840.602 meer. Hun gewone inkomsten daalden € 27.546.379.

De negen clubs die van de vierde klasse naar de wachtkamer gingen, hadden al een tekort van € 1.233.396 in het eerdere jaar. **Alle negen** hadden in seizoen 6 opnieuw of voor het eerst een negatieve gewone kasstroom. Hun verschuldigde loon daalde € 2.161.206. De werkelijke betaling daalde iets sterker.

| Gewone kasstroom van die negen clubs | Seizoen 5 | Seizoen 6 | Verandering |
| --- | ---: | ---: | ---: |
| Inkomsten | € 12.557.160 | € 5.359.636 | −€ 7.197.524 |
| Betaald spelersloon | € 11.023.739 | € 8.807.232 | −€ 2.216.507 |
| Overige uitgaven | € 2.766.817 | € 1.718.822 | −€ 1.047.995 |
| **Saldo** | **−€ 1.233.396** | **−€ 5.166.418** | **−€ 3.933.022** |

De vijf clubs die zonder onderbreking in de wachtkamer bleven, hadden samen een tekort van € 405.392. De twee doorstarts op datzelfde niveau kwamen samen € 16.065 tekort. Een gemiste inschrijving kan later in het seizoen nog een club uit een hogere klasse naar de wachtkamer brengen. Deze tabel hanteert steeds de klasse bij aanvang van het nieuwe seizoen.

## Hoe de vergelijking is gemaakt

De meting gebruikt de eerste zes jaren van proef 121, start 23901, spelmotor `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. Er zijn 1.632 afzonderlijke aansluitingen op de echte clubfacturen. Iedere speler wordt binnen het seizoen gekoppeld op zijn eigen identificatie. Per interval telt het contractloon naar rato van de werkelijk gedekte weken. Huurders en verhuurders tellen ieder uitsluitend voor hun deel. Alleen de bijdrage bij de 272 gemeten clubs telt mee. Minder weken kunnen dus ook betekenen dat een buitenlandse werkgever een deel van het loon draagt.

Het gemiddelde tarief per gedekte week is het verschuldigde loon gedeeld door de gedekte weken. Het verschil tussen beide tarieven telt voor de kleinste van de twee aantallen weken. De resterende weken tellen voor het werkelijke gemiddelde tarief in hun eigen jaar. Zonder loon bij deze clubs in een van beide jaren gaat het gehele bedrag naar in- of uitstroom. De tabellen bewaren de berekening tot op zes decimalen zodat ook de verdeling tussen werkgevers na te rekenen is. De bedragen op clubfacturen zelf luiden in hele euro's.

De indeling in [betalers.csv](betalers.csv) volgt eerst in- en uitstroom, dan huur, daarna een andere of meer dan één betaler. Bij één zelfde werkgever wordt vervolgens gekeken naar een verlenging in dit seizoen vóór de afrekening, anders een verlenging vorig seizoen. Wat overblijft staat afzonderlijk vermeld. [alle_lonen.csv](alle_lonen.csv) telt alle spelers per overgang. [dezelfde_clubs.csv](dezelfde_clubs.csv) houdt juist per groep dezelfde werkgevers vast. De kolom na_boedel onderscheidt doorstarts. De kolommen schuld_voor en schuld_na zijn de openstaande salarissen van spelers en trainer samen.

Voor herhaling zijn dezelfde lokale contract- en salarisboeken nodig als bij het loononderzoek, plus de controleboeken en de clubvergelijking uit de jaarcontrole. De laatste regel toetst de meegeleverde tabellen zelfstandig.

```bash
python3 tools/loonpersonen49.py "$LOONBOEK" "$ARCHIEF" "$BRONNEN" "$VERGELIJKING" docs/meting-3.0/markt/loonspelers
python3 tests/loonpersonen49.py
```

Dit is een verklaring van een bestaande duurproef. De uitkomst voorspelt geen faillissementen of loonontwikkeling onder latere spelregels.
