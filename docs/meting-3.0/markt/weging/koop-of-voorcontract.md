# Wat koopt een club als de speler pas na de zomer in actie kan komen?

Een vertrekwens kan een speler in beeld brengen, de houding van de speler veranderen en de prijs van de verkopende club verlagen. In de koopafweging kreeg die wens bovendien een vaste opslag van 1,8 voor de sportieve bijdrage. Dat gebeurde ook als de koper geen extra speelminuut kon bieden. Dit kon zowel het oordeel over de aankoop als de onderlinge vergelijking met een voorcontract omkeren.

De koper gebruikt nu bij een aflopend binnenlands contract één inschatting van de volgende rol wanneer de eerste mogelijke inzet voor beide routes in het volgende seizoen valt. Het vroegste overdrachtsmoment geldt. De club kijkt naar echt resterende wedstrijden en de beschikbare medische inschatting, schorsing of interlandperiode van deze kandidaat. De sportieve afweging gebruikt de huidige groep en al vastgelegde rechten voor volgend jaar. Een mogelijke extra speeldag blijft betekenis hebben. De afzonderlijke opslag voor een vertrekwens is uit de koopafweging verwijderd, ook eerder in het jaar.

De onderhandelingen zijn gescheiden. Het bestaande contract, een eenzijdige verlengoptie en de verkoopbeslissing van de werkgever blijven bindend. Spelers mogen wachten, andere voorwaarden vragen, een andere club kiezen of blijven. Ook tekengeld, loonweken, mogelijke doorverkoop en financiële ruimte worden per voorstel beoordeeld. De correctie schrijft geen gewenste koopprijs, uitgave of uitkomst voor.

## Bewijs uit de eerste biedronde

Bij de herhaling van seizoen 1 uit proef 116 waren alle 2.357 vraagprijzen direct vóór dag 17 gelijk. De referentie reproduceerde de opgeslagen stand bij aanvang van dag 19. Op dag 18 lag bij Derby County één bod minder en bij aanvang van dag 19 verschilde één spelerscontract, dat van Oliver Cooper. Drie clubkassen verschilden. Een verschoven plaats in een lijst van biedingen is op zichzelf geen gewijzigde prijs.

Venezia raamde voor Cooper van 18 jaar ongeveer 0,035 minuten op zijn huidige speelschema en dezelfde prognose voor het volgende jaar. De raming van een ontwikkelplek via huur was nul. Zijn pakket omvatte € 678.000 koopsom, € 5.000 tekengeld en 203 weken van € 1.611. Voor die € 1.010.033 zakte de beoordeling van +1,596 naar −0,176. De club ziet af van deze koop. De prognose zegt niets met zekerheid over zijn latere carrière.

## Voorcontract en koop in dezelfde vergadering

Op dag 169 van de eerdere proef 68 kon Nottingham Forest Sandro Rizzo bij AC Milan zowel kopen als een voorcontract aanbieden. Er restte geen eigen wedstrijd. Dezelfde berekening op het oorspronkelijke spelersrapport laat zien waarom de duurdere route eerst voorrang kreeg.

| Oorspronkelijk voorstel | Voorcontract | Koop |
|---|---:|---:|
| Koopsom | € 0 | € 393.000 |
| Tekengeld | € 15.000 | € 3.000 |
| Weekloon | € 1.531 | € 1.562 |
| Betaalde weken | 156 | 157 |
| Vaste uitgave | € 253.836 | € 641.234 |
| Sportief oordeel voor de correctie | 0,377 | 1,813 |
| Oordeel na financiële afweging | −0,562 | +0,552 |
| Sportief oordeel bij dezelfde eerste inzet | 0,402 | 0,402 |
| Herbeoordeling na eigen kosten en ruimte | −0,537 | −1,328 |

Beide voorstellen vallen op deze gegevens af. De berekening gebruikt de exacte uitgangssituatie van de oude vergadering. Zij bewijst niet dat de hele carrière van een nieuw spel op dag 169 weer bij deze vergadering uitkomt.

## Herhalen en begrenzen

Bij beide controles berekent de oorspronkelijke worker het hele traject. De tweede berekening krijgt bij de werkelijke beslissing dezelfde observatie en dezelfde bedragen. De laatste stand moet veld voor veld overeenkomen met het oorspronkelijke controlebestand. De referentie van proef 116 is alleen voor de koopafweging aangepast. De vroegere proef 68 bevat ook oudere spelregels. Daar beantwoordt de tweede berekening alleen de vraag wat deze twee voorstellen onder de nieuwe beoordeling waard zijn.

De twee JSON-bestanden in deze map bevatten de ongeronde afwegingen, de bron- en proefcodes en de kas en wereldcontrole per dag. De aparte vergelijking van alle uitkomsten op dag 17–19 gebruikte de eerste versie van de wijziging. Alleen de controle op individuele beschikbaarheid voor een resterend duel bij een voorcontract werd daarna nog toegevoegd. Die route komt pas halverwege het jaar vrij. De scripts vereisen de oorspronkelijke lokale, vertrouwde controleopnamen en bijbehorende sites.

```sh
node tools/terugkeerproef49.mjs "$METING116" "$SITE116" "$SITE_KOOP" "$UIT" 1 17 19
node tools/koopafweging49.mjs "$METING116" "$SITE116" "$SITE_KOOP" "$UIT" 1 17 19 p29jj1i-5 c154
node tools/koopafweging49.mjs "$METING68" "$SITE68" "$SITE_KOOP" "$UIT" 1 164 172 pwkrcyr-7 c47
node --test --test-concurrency=1 tests/koopofwachten49.test.mjs tests/voorcontract-herweging44.test.mjs
```

K1–K8 controleren ook een eerdere wedstrijddag, inzet op en na de overdracht, een afgelaste wedstrijd, interland, blessure, schorsing, optie, prijsverlaging, financiële afweging en een geldige spelerkeuze met of zonder andere concrete contacten. De test bij Roda herhaalt ook het oude bod van € 867 en het herziene bod van € 868 per week. De hogere rolbelofte kan de kandidaat nog in beide gevallen afwijzen.
