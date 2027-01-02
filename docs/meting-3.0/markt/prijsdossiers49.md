# Wie bood er opnieuw op de vijf spelers?

De vijf [oorspronkelijke dossiers](vijfroutes.md) uit proef 121 zijn opnieuw gekoppeld aan de gebeurtenissen bij ondertekening. Alle tien contracten, de vastgelegde informatie van de betrokken clubs en de vaste bedragen sluiten aan. Iedere echte loonafspraak kon de goedkeuring van de speler krijgen. In onafhankelijke kopieën met alleen € 1 weekloon in plaats van het aangeboden salaris werd geen van die tien voorstellen geaccepteerd. De tussenclubs hielden samen € 1.897.899,17 over na de eerste tekenpremie en toegerekend vast loon, vóór eventuele latere voorwaardelijke lasten. Per speler staan de betrokken partijen en kosten in de eerste meting.

## Herhaling na de aangepaste onderhandeling

De [nieuwe waarnemingen](prijsdossiers49.json) horen bij de programmaversie met controlesom `3e30c1985f22bc1024efe372256a77cf08c4b3dd3edd4fec0133205d78c4f8bb`. Die bevat al de andere schattingen en de gelijke afwijzing voor een te laag openingsbod. De [latere looptijdcorrectie](looptijdbod49.md) is afzonderlijk beproefd. Het verschil tussen twee waarnemingen kan dus meerdere oorzaken hebben.

De eerste kolom met een beslissing begint steeds op de oorspronkelijke ochtend van dag 0. De laatste kolom begint voor Thompson, Ndzana en Costa met de afzonderlijk bewaarde ochtend van dag 22. De oude contracten liggen daar al vast. Een afkoopbedrag in de eerste kopie kan daardoor afwijken van de prijs waarmee een koper in de tweede kopie moet rekenen.

| Speler | Herhaling vanaf de opening | Herhaling tot en met de vroegere verkoopdag |
|---|---|---|
| Josh Thompson | Vier vrije biedingen. Hannover tekent op dag 2 voor € 1.725 per week, € 17.000 tekengeld en een afkoopsom van € 254.000. | Op dag 22 geldt de oorspronkelijke € 253.000. Voor Bochum wegen de verwachte kosten zwaarder dan de sportieve verbetering. De club huurt Sem Hoekstra. |
| Pape Ndzana | Geen vastgelegd bod op deze speler tot en met dag 2. | Bij een vraag van € 51.000 biedt MVV € 56.000. Op dag 23 voldoet de financiering na andere aankopen niet meer aan de vereiste reserve. |
| Jesse van der Veen | Rayo en MVV bieden op dag 0. Rio Ave komt op dag 1 met € 1.575 per week, € 19.000 tekengeld en een contract voor drie jaar. De speler tekent daar op dag 2. | Op dag 5 is hij nog bij Rio Ave. Rayo heeft onder meer Callum Holt gehuurd. |
| Daniel Costa | Twee vrije biedingen. Stoke City tekent op dag 2 voor € 750 per week, € 1.000 tekengeld en een afkoopsom van € 156.000. | Elche verkent op dag 23 de oorspronkelijke € 154.000. Het verschil tussen de verwachte sportieve verbetering en de kosten is licht negatief. De club doet geen bod. |
| Robin Hoffmann | Twee vrije biedingen. Lyon tekent op dag 2 voor € 3.600 per week, € 60.000 tekengeld en een afkoopsom van € 1.291.000. | Sevilla verkent dat bedrag op dag 10. De club heeft al drie spelers gekocht en drie gehuurd. De verwachte verbetering weegt voor Sevilla op dat moment niet op tegen de investering. Hoffmann blijft bij Lyon. |

Rayo bood Van der Veen € 1.475 per week en € 2.000 tekengeld. In een aparte kopie op het eerdere beoordelingsmoment kon hij daarmee direct tekenen. In het gewone biedingsverloop kreeg hij meerdere aanbiedingen. Dat verschil maakt zichtbaar waarom een voorstel dat de speler op zichzelf aanvaardbaar vindt geen zekerheid op een handtekening biedt. De alternatieve transacties in de tabel vonden in dezelfde proef plaats. Dat bewijst geen rechtstreeks verband tussen twee verschillende spelers.

Deze korte herhalingen gebruiken alleen de vijf bekende overstappen en de eerder vastgelegde beslisdata als meetpunten. Ze zeggen niets over de frequentie van doorverkoop over een heel seizoen. Er is geen verkoopverbod of winstplafond ingevoerd. Voor de dertien oudere gevallen van versie 2.43 geldt de [afzonderlijke begrenzing van het beschikbare archief](vrijewinst243.md).

## Herhaling met de ochtendstanden

Gebruik de ongewijzigde bronbestanden en de twee programmaversies bij de [oorspronkelijke controle](vijfroutes.md#herhalen). Gebruik voor de vergelijking de hierboven genoemde versie en schrijf per versie in een eigen map. Het bestand met de vijf dossiers komt uit de herberekening in `snelleroutes49.py`. De laatste stap controleert ook dat alle oorspronkelijke contracten, bedragen en persoonlijke reacties onveranderd zijn gebleven.

```sh
for reeks in '1 0 2' '1 22 23' '2 0 5' '2 22 23' '3 0 10'
do
  SSL_SITE="$SITE" node tools/tweebesluiten49.mjs "$PROEF121" "$NIEUW" $reeks
done
python3 -B tools/snelleroutes49.py "$PROEF121" "$DOORVERKOOP" "$OUD" "$NIEUW" vijf.json
python3 -B tools/prijsdossiers49.py vijf.json "$NIEUW" prijsdossiers49.json
```
