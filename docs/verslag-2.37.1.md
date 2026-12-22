# Soccer Stars Leagues 2.37.1 · Stadioncomfort en supporters

In **Menu → Clubbeheer → Accommodatie → Stadion** zie je hoeveel mensen er komen, of ze het comfort waarderen en wat een investering naar schatting per jaar oplevert. Alle eerdere onderdelen staan in het [verslag van 2.37](verslag-2.37.md). De [stadionnamen en afgeronde spelcapaciteiten](stadions-2.37.md) zijn behouden.

## Wat past bij de club?

- **Comfort** verbetert zitplaatsen, verlichting en toegang binnen de bestaande tribunes. Dit kan bezoek en horecamarge verbeteren en de organisatiekosten per wedstrijd verlagen. Het geeft spelers geen extra wedstrijdkracht.
- **Een vak of tribune** voegt plaatsen toe. Het comfortniveau blijft gelijk. Ook op niveau 10 kun je uitbreiden als er ruimte en budget zijn.
- **Renovatie** herstelt de staat. Zodra de techniek de werking beperkt, kan herstel de ervaring van bezoekers verbeteren zonder een niveau te kopen.
- **Afwachten** is zinvol als er voldoende plaatsen zijn, het publiek tevreden is en het verwachte voordeel klein is. Elke uitgave concurreert met andere investeringen en met het spelersbudget.

Na minimaal drie thuisduels kan in het stadionvenster een korte reactie staan. Als er dit seizoen nog te weinig wedstrijden zijn, mogen de laatste twee seizoenen meetellen. Drukte, bezoekersaantallen en wat bezoekers al betaald hebben bepalen hun verwachtingen. Tijdelijk gesloten vakken tellen niet als structureel tekort. Een aangekondigde prijswijziging verandert het oordeel over eerdere duels niet.

De bijdrage per gespeeld thuisduel met publiek ligt tussen −0,36 en +0,12 op de bestaande tevredenheidsschaal. Een zege of nederlaag telt doorgaans veel zwaarder. Het effect neemt met de gewone wedstrijdreacties geleidelijk af. Bij klachten krijgt de trainer een extra argument in het bestuursgesprek. Het bestuur kan ook zelf investeren voor de fans of bij geldgebrek wachten. Er is geen verplichte comfortgrens, aparte wekelijkse taak of nieuwe reeks berichten.

## PSV op dezelfde speeldag

In de bewaarde PSV-carrière op dag 78 bezochten gemiddeld 24.952 mensen de eerste twee thuiswedstrijden. Die vroege raming is onzeker. De prijzen en de verwachte extra marge vóór vaste lasten zijn in beide versies gelijk gehouden.

| Comfort 8 → 9 bij 35.000 plaatsen | 2.37 | 2.37.1 |
|---|---:|---:|
| Bouwsom | € 2.808.000 | € 1.037.000 |
| Extra marge per jaar vóór vaste lasten | € 69.309 | € 69.309 |
| Extra vaste lasten per jaar | € 50.544 | € 18.666 |
| Geschat netto per jaar | € 18.765 | € 50.643 |
| Terugverdientijd na opening, omhoog afgerond | 150 jaar | 21 jaar |
| Bouwtijd | 349 dagen | 349 dagen |

De oude formule liet centrale installaties en inrichting per stoel bij elk niveau te sterk in prijs stijgen. De nieuwe formule houdt rekening met hergebruik van de bestaande tribune. Voor nieuwe plaatsen rekent het spel constructie en inrichting apart. Eerst uitbreiden of eerst moderniseren kost bij gelijke overige omstandigheden vrijwel hetzelfde, afgezien van afronding. De exploitatie krijgt geen extra opbrengst cadeau.

Met een **extra vak** groeit dit stadion naar 38.500 plaatsen voor € 1.293.000 in 165 dagen. Met een **nieuwe tribune** komt het op 47.000 plaatsen voor € 4.838.000 in 561 dagen. Bij de vroege vraag was de netto jaarverandering respectievelijk −€ 53.275 en −€ 175.593. Op een ander moment kunnen bezetting, kaartprijzen of divisie de afweging veranderen.

## Vergelijking bij een nieuwe start

Per project zijn de thuisduels van de startcompetitie met en zonder de verbetering doorgerekend in drie werelden. De tabel gebruikt de bouwsom gedeeld door de gemiddelde jaarlijkse nettoverandering. Een streepje betekent dat de jaarlijkse inkomsten de extra lasten niet dekken.

| Club | Bezetting zonder bouw | Comfortstap | Comfort terugverdiend | Extra vak terugverdiend |
|---|---:|---:|---:|---:|
| FC Twente | 74% | 5 → 6 | 11,0 jaar | — |
| Feyenoord | 56% | 6 → 7 | 17,6 jaar | — |
| PSV | 79% | 8 → 9 | 18,9 jaar | — |
| AZ | 96% | 6 → 7 | 27,9 jaar | 6,7 jaar |
| Ajax | 48% | 8 → 9 | 38,6 jaar | — |
| N.E.C. | 97% | 6 → 7 | 49,3 jaar | 7,6 jaar |

Bij PSV is de bezetting in deze drie starts hoger dan op dag 78 van de bewaarde carrière. AZ en N.E.C. kunnen bij hun uitgangsvraag meer hebben aan een extra vak. De berekening houdt kaartprijzen, seizoenkaarten en supportersontwikkeling gelijk en gebruikt de werkelijke verkoopfuncties, inclusief organisatie, handelsmarge en het verschil bij sponsorverlenging. Projecten gelden hier vanaf de eerste wedstrijd als opgeleverd. Bouwtijd, tijdelijke sluitingen, toestemming, financiering, bekers en latere veranderingen van publiek of prestaties blijven buiten deze vergelijking. De offerte in het spel telt ook geraamde inkomstenderving tijdens de bouw mee.

Van de 272 clubs beginnen er zes op comfortniveau 10. Voor de overige 266 clubs leverden drie starts 798 vergelijkingen op.

| Comfortstap | 2.37 | 2.37.1 |
|---|---:|---:|
| Meer marge dan extra vaste lasten | 531 | 736 |
| Bouwsom gedekt binnen 20 jaar bij gelijke vraag | 0 | 211 |
| Bouwsom gedekt binnen 30 jaar bij gelijke vraag | 14 | 410 |
| Mediane terugverdientijd bij positief jaarsaldo | 93,1 jaar | 27,6 jaar |

In 62 gevallen dekten de extra opbrengsten de hogere jaarlasten nog steeds niet. Ook bij een positief saldo kan een lange terugverdientijd onaantrekkelijk zijn. In een afzonderlijke bestuursproef op dag 91 koos Oliveirense voor meer comfort bij klachten en een geraamd nadeel van € 111 per jaar. Dezelfde club kon het werk met een lege kas niet starten.

## Controles op de uiteindelijke versie

- De basis is GitHub `main` op `7e2c8e82ebb348dd15c185bc6ffc688df871e838`. De 18 Python-tests en 250 speltests slaagden, inclusief de zes nieuwe comforttests. We controleerden onder meer bouwvolgorde, prijs per stoel, oplevering, annulering, noodverkoop, terugkoop, financiële dekking en de reactie op dezelfde uitslagen bij verschillend comfort.
- In Chromium slaagden de controles op de uitgepakte ZIP, offline herstart, installatie op een subpad, opgeslagen carrières, export en import, trainer, eigenaar en twee gelijktijdige projecten. De migratie van zowel 2.36 als 2.37 is op hetzelfde browseradres beproefd. Bij 2.37 bleven alle opgeslagen teams gelijk. Bestaande opdrachten behouden hun bouwsom en onderhoudsafspraak. De nieuwe prijzen gelden voor nieuwe offertes. Bij een noodverkoop begrenst de huidige herbouwprijs de opbrengst.
- Met aanraakemulatie zijn onder andere het stadion, het nieuwe supportersargument, het bestuursantwoord en de investeringsknoppen gecontroleerd op 320 × 568, 568 × 320 en 390 × 844. De bredere interfacecontrole liep op zeven afmetingen tot 1366 × 768. Er is geen fysieke telefoon gebruikt.
- De onafhankelijke seizoenen gebruikten de volledige spelmotor met `--half 6 --audit`. De opgeslagen wereld was telkens geldig vóór en na de jaarwisseling. Alle 544 clubjaarrekeningen sloten, de verschillen tussen transferverkopen en aankopen waren nul en er waren geen onverklaarde kasverschillen.

| Volledige spelmotor, één seizoen per wereld | 237101 | 237102 |
|---|---:|---:|
| Wedstrijden | 2.256 | 2.253 |
| Transfers | 323 | 337 |
| Gestarte projecten, alle typen | 107 | 92 |
| Waarvan comfort / extra vak / tribune | 17 / 15 / 6 | 16 / 13 / 4 |
| Lopende projecten bij seizoenswissel | 6 | 4 |
| Speeltijd van de simulatie | 362 s | 357 s |

## Drie afzonderlijke proeven van vijftig seizoenen

De langetermijnproeven gebruiken het bouwbeleid, de kaartverkoop, de exploitatie, lonen, onderhoud, defecten, renovaties en financiële afwikkeling van de spelmotor. Selecties en divisies blijven vast en het competitieprogramma wordt herhaald. De derde proef begint met 45% van de gebruikelijke kas. De geïsoleerde proef berekent de comfortvraag van het bestuur, maar speelt geen wedstrijden uit en modelleert dus ook geen doorwerking via de wedstrijdreactie van supporters. Transfers, bekers en de complete faillissementsprocedure ontbreken.

| Na 50 seizoenen, tenzij anders vermeld | 23721 | 23722 | 23723 |
|---|---:|---:|---:|
| Gemiddeld niveau bij aanvang | 5,13 | 5,13 | 5,13 |
| Gemiddeld niveau na 50 seizoenen | 5,85 | 5,84 | 5,74 |
| Clubs met alle zes op 10, aanvankelijk één | 1 | 1 | 1 |
| Gemiddelde capaciteit, aanvankelijk 25.612 | 31.116 | 31.311 | 30.585 |
| Gestarte comfortprojecten | 242 | 234 | 228 |
| Extra vakken en tribunes | 501 | 543 | 506 |
| Noodverkopen, alle typen | 68 | 65 | 83 |
| Defecten over 13.600 clubseizoenen | 269 | 256 | 330 |
| Clubs met negatieve kas aan het einde | 6 | 7 | 12 |

Alle 40.800 kascontroles sloten. De gemiddelde kas groeide in de herhaalde programma’s, terwijl enkele clubs met dure selecties structureel tekortkwamen. Deze resultaten voorspellen geen carrière van vijftig volledige seizoenen. Vooral de wisselwerking met degradatie, veranderende spelersgroepen en langetermijnontwikkeling van ratings blijft onzeker.

## Herhalen en controleren

De [meetgegevens](metingen-2.37.1.json) bevatten de gebruikte startwaarden, bedragen in duizenden euro’s en de identificatie van de spelmotor. Draai vanuit de projectmap na de bouw de volgende opdrachten. Voor de vergelijking met 2.37 kan `SSL_SITE` naar de afzonderlijk uitgepakte vorige ZIP wijzen.

```bash
bash tools/install.sh --test
node tools/ground-returns.mjs --clubs
node tools/ground-audit.mjs 23721
node tools/ground-audit.mjs 23722
node tools/ground-audit.mjs 23723 --stress
node tools/simulate.mjs --seed 237101 --seasons 1 --half 6 --audit
node tools/simulate.mjs --seed 237102 --seasons 1 --half 6 --audit
```

De Pages-ZIP bevat 535 bestanden met `index.html` bovenin, waarvan 533 bestanden voor de offlinecache. Het grootste bestand is 2.303.643 bytes. Dit valt binnen de [grenzen voor Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). De ZIP is 29.530.324 bytes.

SHA-256 `6aed580f31e3a60900429a75bbd3d7394e3603298fcf7c8facdfcc4210a28f03`
