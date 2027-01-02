# Een vijfde speler uit de eigen verhuur

In één bewaarde proef had Sheffield United op de ochtend van de inschrijfcontrole vier inzetbare spelers. De club bezat nog drie spelers bij andere clubs. Een terugkeer stond in twee contracten. De gewone beoordeling keek pas opnieuw naar die huurspelers na nieuwe beschikbare speelminuten. Die waren er bij geen van de drie. Daardoor woog de AI op deze ochtend geen van de twee mogelijkheden af.

## Dezelfde ochtend viermaal

De bron is een afzonderlijke marktproef vanaf de opening van seizoen 6 van meting 121, startgetal 23901, met de gewijzigde afweging van het dienstverleningscontract van een stadion. In deze zijproef ontstond een ander marktverloop. Op dag 1 gingen Lloyd en Teixeira op huurbasis weg. Barnes volgde op dag 4. Op dag 5 en 6 kwamen twee spelers binnen. In de vergelijking zonder die wijziging ging Barnes niet weg en sloot Sheffield de inschrijving met vijf af.

Het opgeslagen controlepunt ligt op dag 17 na de laatste biedingen, vóór de bond beslist. Alle vier de herhalingen vertrekken vanaf diezelfde toestand met € 8.558 in kas. De twee handmatige varianten gebruiken de bestaande eenzijdige terugkeer, inclusief de overeengekomen eindafrekening. De laatste variant laat de club zelfstandig kiezen.

| Herhaling | Ingeschreven | Extra spelersloon over 47 weken | Vaste ontvangsten tot dag 20 | Volgende factuur | Na die betaling | Voorzichtige jaarprognose |
|---|---|---:|---:|---:|---:|---:|
| [214, eerdere regels](dag17-basis.json) | Nee | € 0 | € 0 | € 11.034 | −€ 2.476 | −€ 673.118 |
| [214, Lloyd terug](dag17-Lloyd.json) | Ja | € 182.830 | € 11.883 | € 14.924 | € 5.517 | −€ 282.143 |
| [214, Barnes terug](dag17-Barnes.json) | Ja | € 61.899 | € 11.883 | € 12.351 | € 8.090 | −€ 161.212 |
| [AI met herbeoordeling](dag17-na.json) | Ja | € 61.899 | € 11.883 | € 12.351 | € 8.090 | −€ 161.212 |

De proef eindigt na de controle. De laatste drie kolommen komen uit de betalingskalender en het voorzichtige jaarbudget op die datum. De cijfers geven geen gespeelde jaarafsluiting of uitspraak over faillissement weer. Inkomsten uit toekomstige wedstrijden en nog niet getekende sponsorcontracten betalen de rekening niet.

## Waarom Barnes

- Empoli nam de helft van € 2.634 per week over. Bij terugkeer van Barnes verschuift € 1.317 per week terug naar Sheffield. Empoli houdt tien spelers en blijft ingeschreven.
- FC Utrecht droeg € 3.890 per week voor Lloyd. Terughalen kon ook, tegen € 120.931 meer loon dan bij Barnes.
- Voor geen van beide spelers is bij terugkeer een boete of teruggave van de huursom verschuldigd. De kas verandert op deze ochtend bij geen enkele club. Het totale spelersloon over de vier clubs blijft in alle vier de varianten gelijk.
- Magdeburg huurt Teixeira zonder eenzijdig terugroeprecht voor Sheffield. De club kan de betere speler niet zomaar terughalen.
- Na de keuze blijft de jaarprognose van Sheffield € 161.212 negatief. FC Volendam, Willem II en Boavista missen in alle vier de herhalingen de inschrijving. Sheffield is een voorbeeld uit deze afzonderlijke proef en telt niet als extra faillissement in meting 121.

## Moment en grenzen van de keuze

De AI bekijkt de eigendom van spelers na de laatste besluiten over de markt, buitenlandse spelers en jeugd. Alleen wie op de controledag kan meetellen en al vóór die dag is verhuurd, komt in aanmerking. De gewone regels voor ontbrekende voorzieningen, een blessuregrond, speeltijd, koopverplichtingen en de bevoegdheid van de menselijke trainer of eigenaar blijven gelden. Een tijdelijk gat dat intussen is gevuld vraagt geen ingreep.

Het bestuur vergelijkt het eigen betalingsschema en jaarbudget bij deelname en afwezigheid. Het houdt rekening met de werkelijk uitgeleende loonfractie, einddag, vergoeding, boete en financiële beperkingen. Bij ruimte in de begroting tellen de sportieve voorkeur van het bestuur en het bij aanvang van de huur bekende niveau mee. Bij een al bestaand tekort kan een kosteloze terugkeer helpen. Een nieuw tekort aan dekking op de volgende betaaldag houdt de ingreep tegen.

Een factuur in het spel draagt de koper in het veld `to` en de verkoper in `from`. De koper moet betalen. Bij de afweging tellen nog te ontvangen verkoopsommen niet mee. De jaarlijkse vergelijking gaat uit van de nu bekende deelnemers. Aanpassingen bij andere aanvragers kunnen de definitieve verdeling van gedeelde dienstverlening veranderen. Bij meer dan één vacature vergelijkt de club complete groepen rond elke kandidaat met de laagste directe en totale kosten. Dat is een beperkte zoeklijst. Ze doorzoekt bij veel gelijktijdige vacatures niet alle denkbare combinaties.

Een getroffen huurclub krijgt zelf opnieuw de kans om een bestaand recht te gebruiken. Een menselijk bestuur of een menselijke trainer houdt de beslissing over de eigen verhuurde spelers. De huurder krijgt bij gebruik van een contractueel recht bericht bij de juiste club. Na inschrijving blijft de afzonderlijke beoordeling van effectieve speeltijd gelden.

## Herhalen

- `node --test tests/huurinschrijving49.test.mjs` voert de gerichte controles uit. Ze gebruiken drie vaste beginstanden. De tests bestrijken ook een echte ondertekening door dezelfde vrije speler op dag 17 of een reactie op dag 19, terugkeer na een pauze, lopende termijnen en drie samenhangende terugkeren.
- `python3 tests/huurinschrijving49.py` vergelijkt de vier vastgelegde uitkomsten onafhankelijk, inclusief de verdeling tussen beide loonbetalers.
- `node tools/terugroep49.mjs controle-proef-6.v8.gz uitkomst.json` herhaalt de kalenderdag met de gekozen werkbundel. Met `SSL_SITE` kan daarvoor de uitgepakte bundel van 214 worden gekozen. Voor de twee handmatige controles volgt als extra argument `"Tino Lloyd"` of `"Harvey Barnes"`. De grote historische wereld blijft in het afzonderlijke onderzoeksarchief. De vier JSON-bestanden vermelden de vingerafdrukken van het controlepunt en de gebruikte spelbundels.
