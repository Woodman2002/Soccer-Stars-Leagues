# Aankopen, reservespelers en toekomstige vervanging

## De vraag achter 200 en 11-20

Wat koopt de club met een transfersom als een speler vrijwel geen zicht heeft op het veld? De vergelijking met Kaatsvoetbal 18, met name `k13transfer.js` en `contract17.js`, gaat over de betekenis van een plek in de groep. Die versie gebruikt onder meer de bijdrage van een reserve, huur en het vooruitzicht van de speler. Soccer Stars Leagues heeft zijn eigen afspraken over rollen, beperkte speeldata, tijdelijke afwezigheid en uitgeleende spelers. Er is geen vaste verhouding tussen koop en huur overgenomen.

De [meting van de selecties](clubselecties-3.0.md) verbindt aankomst bij een speelbare club met de eerste periode bij die club. Het is een vergelijking in de eerdere motoren. Alleen wie daarna bij ten minste één clubwedstrijd daadwerkelijk beschikbaar was, telt mee in de kolom inzetbaar. Een verkoop of verhuur vóór de eerste kans en een laatste meetpunt zonder volgend duel maken iemand hier geen ongebruikte aankoop. Terugkeer uit huur begint een nieuwe periode.

| Proef | Plek bij aankomst | Betaalde aankomsten | Inzetbaar | Daarvan zonder minuten | Daarvan later verkocht |
|---|---|---:|---:|---:|---:|
| 121, twee seizoenen | 1–5 | 101 | 65 | 1 | 0 |
| 121 | 6–7 | 106 | 58 | 20 | 4 |
| 121 | Vanaf 8 | 287 | 162 | 138 | 21 |
| 68, vier seizoenen | 1–5 | 279 | 247 | 5 | 3 |
| 68 | 6–7 | 337 | 230 | 75 | 25 |
| 68 | Vanaf 8 | 791 | 650 | 555 | 178 |

De aankopen omvatten de vastgelegde jaaropening. Bij 121 kostten de 138 spelers uit de laatste groep zonder minuten samen € 153.678.000. In 68 kostten de 555 samen € 475.657.000. De verkoopprijs kan later nog de aanschaf gedeeltelijk of helemaal goedmaken. Zelfs als ten minste zeven anderen strikt hoger beoordeeld moeten zijn, blijven respectievelijk 134 van 149 en 526 van 594 spelers na aankomst zonder minuten. Dat maakt het de moeite waard de biedbeslissing zelf te onderzoeken. Ongebruikte dekking tegen blessure of een mislukte verwachting zijn op zichzelf geen fout.

## Waarom een nauwelijks inzetbare reserve zoveel kon kosten

In S1 op dag 19 bekeek Paris Saint-Germain Andreas Knudsen. Zes spelers waren aanwezig. De vijfde had 91, het rapport voor Knudsen gaf 76 met een vooruitzicht van 81. In vijftien duels verwachtte de club minder dan een duizendste minuut. Toch kon één vacante reserveplek de volledige gebruikswaarde van de transferrechten opleveren. De club bood € 10.076.000 aan Crystal Palace, naast € 15.000 tekengeld en € 9.881 per week voor de speler. Het bod werd bindend. Na de komst van de eigen jeugdspeler Bradley Diallo stond Knudsen bij ondertekening op dag 20 achtste. In 121 stond hij in de eerste twee jaren 32 keer inzetbaar aan de kant. Na het derde jaar waren het er 51, nog steeds zonder minuten. In de vier seizoenen van de eerdere motor 68 waren het er 82.

De wijziging beperkt zich tot de afweging van de koper in `strategy42`.

* Een vacante reserveplaats telt nog mee in het sportieve oordeel. Alleen een aantoonbaar tekort in de vijf kan op zichzelf van een beschikbare speler een volledige vervanging maken. Speelkansen nu, de volgende zomer, de ontwikkeling uit het rapport en een geloofwaardige uitleenroute blijven afzonderlijk relevant.
* De club vergelijkt het onbenutte deel van de betaalde rechten met een normaal salaris bij de geschatte kwaliteit en de duur van het contract. Deze extra druk neemt geleidelijk af tot de al bestaande inzetverwachting van een reserve. Bij een bruikbare reserve kan de normale financieringsafweging nog steeds tegenvallen. Een hoger zelf geboden loon verhoogt de vergelijkingsmaatstaf niet. Een doorverkooppercentage of een afkoopsom kan de terugverdienkans beperken.
* Een uitleenroute is de geraamde winst boven de eigen inzet. Bij een vertrouwde andere club kan de som hoger zijn dan elk van de twee delen. Hetzelfde uitgangspunt geldt bij de schatting van een latere verkoop. Een geblokkeerde club en een contract zonder tijd voor een vervolgstap leveren geen extra uitzicht op verhuur op.
* Als al eerder voorstellen voor dezelfde plek zijn ingediend kan de noodzaak van juist deze reserve wegvallen. Alleen echt lopende aanvragen die nog op tijd kunnen ingaan wegen daarbij mee, inclusief een eerste profcontract. Bekende schorsingen, een interland en de inschatting van de blessure door de koper tellen mee. Dezelfde speler telt hoogstens eenmaal. De afslag is begrensd door de huidige open plekken en de sportieve urgentie. De club boekt geen overschot aan spelers vooruit. Meerdere kandidaten bekijken zonder al een bod uit te brengen vermindert de waarde van de volgende kandidaat niet.
* De kasraming omvat het saldo van eerdere jaren en verwerkt alle reeds getekende salarissen. De schatting voor nog te vinden vervangers staat daarbuiten. Eerder werd alleen de vervangingsraming van het laatst bekeken jaar getoetst aan het doorlopende kassaldo. Daarmee kon hetzelfde geld voor meerdere jaren beschikbaar lijken. Nu vergelijkt de club de opgetelde raming tot en met dat jaar met de opgetelde beschikbare middelen. Bij de beoordeling van het loon in één jaar blijft het bedrag van dat jaar gelden. Eenzelfde gat in de bezetting wordt slechts eenmaal geraamd.

Deze afweging verschuift geen geld, weigert geen ondertekening namens een menselijke trainer en trekt geen lopende bieding in. Huurcontracten, de regels voor een inschrijving en de opstelling op de wedstrijddag blijven volledig van kracht. Een extra berekening in de huurmarkt of een vaste grens aan het aantal betaalde reserves maakt geen deel uit van de ingreep.

## Dezelfde offerte en daarna een nieuwe kalender

Het controleprogramma laadt de bewaarde ochtend. Eerst wordt de waardering aangepast op hetzelfde bod van dezelfde club met hetzelfde rapport en dezelfde onderhandeling. Het programma controleert expliciet dat de geraamde minuten, de sportieve inschatting, de totale contractprijs en de geraamde mogelijkheid tot verhuur gelijk blijven. Alleen de oude beslissing gaat in deze stap door. De gehele eindwereld moet vervolgens gelijk zijn aan de volgende bewaarde stand. Een tweede uitvoering laat de gewijzigde beslissingen werkelijk doorgaan. Elke periode begint onafhankelijk in de oorspronkelijke wereld. De verschillen na het eerste andere besluit kunnen ook door gewijzigde concurrentie en volgorde ontstaan.

| Seizoen en gespeelde dagen | Betaalde opties | Eerst positief | Daarna hoogstens nul | Daarvan onder één minuut | Daarvan bij de eerste vijf |
|---|---:|---:|---:|---:|---:|
| S1, 0–26 | 2.814 | 860 | 454 | 309 | 0 |
| S1, 19–26 | 1.084 | 380 | 165 | 121 | 0 |
| S1, 164–171 | 1.385 | 345 | 156 | 99 | 3 |
| S2, 19–26 | 1.965 | 510 | 384 | 213 | 0 |

Dit zijn afzonderlijke beoordelingen. Eén speler kan meermaals voorkomen. De eerste twee perioden overlappen. Ook in de slotmarkt stopt de vergelijking vóór de ochtend na de laatste volledig verwerkte dag. De oudere uitkomst is daar gecontroleerd op ochtend 172, vóór de jaarovergang.

De aanvullende kasraming verhoogde de geschatte blootstelling respectievelijk 38, 31, 28 en 57 keer. Geen van die veranderingen bracht op zichzelf een positieve beoordeling naar nul of lager. Ze kunnen wel de volgorde veranderen. Het risico van overlappende aanvragen speelde 228, 101, 0 en 214 keer mee. Respectievelijk 1, 1, 0 en 3 aanvankelijk positieve betaalde opties bleven zonder die afslag positief. De eerste twee tellingen betreffen dezelfde vergelijking bij Karlsruhe op dag 26. Bij twee aanbiedingen in de opening en één in de slotmarkt gaf een tekensom zonder transfersom ook een andere uitkomst. Dat volgt uit het verlies van de volledige gebruikswaarde van een vacante reserveplek. Alleen een transfersom leidt tot de extra vergelijking met het normale salaris.

De drie kandidaten in de eerste vijf die in de slotmarkt afvallen staan ieder vijfde bij de beoordeling. Voor het volgende seizoen verwacht hun club 86, 94 en 133 minuten in veertien duels. Ze hebben alle drie een baan als reserve in het voorstel. Geen van de drie tekende in die oorspronkelijke periode. Ook buiten zulke gevallen kunnen afwegingen veranderen. Santa Clara overwoog op de openingsdag bijvoorbeeld € 1.070.000 voor Amadou Kalulu bij ruim € 1.667.000 kas en al zeven beschikbare spelers. Met 476 geraamde minuten verdwijnt de extra afslag voor onbenutte rechten. De gebruikswaarde verandert wel, omdat de volgende zomer geen volledige vervanging van een ontbrekende basisspeler wordt verwacht. Ook in de eerdere proef kwam er geen koop tot stand.

### Hoe een andere club de doorslag kan geven

In de eerste zomer hebben de clubs in deze meting nog geen aantoonbaar bruikbare uitleenrelatie bij de positieve koopopties. Op S2 dag 19–26 geldt dit bij 209 van de 510 wel. Van de 169 die vervolgens afvallen, haalt er geen met de extra uitleenkans het normale verwachte aandeel voor een reserve van 19%. De mediaan van hun extra aandeel is 0,63 procentpunt. Bij de 40 die positief blijven is de mediaan 9,99 procentpunt. Van hen halen er 25 de reserveverwachting. Zo blijft de afweging voor Giacomo Marini bij Bologna positief bij € 2.705.000 en 93 minuten thuis met 18,21 procentpunt extra uitzicht op verhuur. De club ontvangt daarvoor vooraf geen geld of extra wedstrijdminuten.

De afweging kan ook bij een kleine bezetting veranderen. Bij een tussenvariant met de nieuwe koopkosten zonder sportieve correctie voor lopende aanvragen bekeek Paris Saint-Germain in S2 op dag 23 Thiago Ramos voor € 1.927.000. Er waren zes spelers en al drie lopende aanvragen, onder wie de eigen jeugdspeler Wesley Morin. De bezetting kon daardoor al vóór de volgende wedstrijd toereikend worden. Na de controle op gelijktijdige aanbiedingen kreeg de club in deze herhaling Morin en de huurling Érick González en had zij op dag 27 acht spelers. In de oorspronkelijke kalender kocht de club op dag 21 Sebastián Correa voor € 16.546.000 en verhuurde hem op dag 25 buiten het speelgebied voor € 406.000. De verkoopwaarde bij terugkeer is bij de aankoop onzeker.

### De kalender opnieuw gespeeld

Alle getallen hieronder zijn getekende transacties tussen de begin- en eindstand, inclusief buitenlandse bestemmingen. De laatste kolom betreft de speelbare clubs met een negatieve basisraming op het eindmeetpunt. Dit is een verwachting vóór eventuele latere inkomsten of verdere besluiten. Of de club daadwerkelijk een loon of termijn mist, blijkt pas uit het latere betalingsregister.

| Periode | Koop eerder → proef | Huur | Transfervrij | Negatieve raming |
|---|---:|---:|---:|---:|
| S1, 0–26 | 66 → 31 | 290 → 324 | 85 → 85 | 115 → 122 |
| S1, 19–26 | 37 → 20 | 97 → 96 | 8 → 8 | 115 → 117 |
| S1, 164–171 | 120 → 104 | 0 → 0 | 0 → 0 | 9 → 10 |
| S2, 19–26 | 50 → 32 | 115 → 114 | 3 → 3 | 102 → 112 |

Bij de inschrijving op dag 17 ontbrak in beide volledige openingskalenders geen club. Eerder hadden Villarreal en Lazio elk zes spelers. In de herhaling had AC Milan er precies vijf. De komst van Nicolò Costa met een eerste profcontract en Davide Ferrara uit de vrije markt bracht Milan op zeven. Op de vier eindmeetpunten hadden alle clubs ten minste zeven spelers. De wachtclubs kochten in de openingsperiode 12 spelers voor € 1.860.000 en in de herhaling 8 voor € 986.000. Bij de herhaling vanaf S2 dag 19 ging het bij de wachtclubs juist van één aankoop voor € 9.000 naar twee voor € 278.000.

Wie pas op S1 dag 19 ingrijpt, ziet in Parijs een andere huurkeuze dan bij een herhaling vanaf dag 0. De koop van Knudsen krijgt op exact het oorspronkelijke voorstel een negatief oordeel. Ook de tweede optie, € 10.425.000 met € 5.212.000 later, blijft negatief. De club sluit vervolgens een huurcontract met Nicolai Nielsen voor € 74.000 en driekwart van € 2.357 per week. Ook hij heeft weinig zicht op minuten. De duur en de verplichtingen zijn veel beperkter. Wie al op dag 0 begint, houdt in deze proef onder anderen Bilal Rekik en Désiré Robert bij de club. Dat blijkt voldoende om bij zeven uit te komen zonder de aankoop van Knudsen en zonder Nielsen te huren.

## Waar het verschil in de eerste markt vandaan komt

Voor de vergelijking van grotere en kleinere kassen is de mediaan van de openingsdag van elke proef gebruikt. In S1 dag 0–26 gaat het om 136 clubs per helft. In onderstaande uitsplitsing worden afspraken met een buitenlandse speler of huurder meegenomen bij de speelbare partij. Het zijn de volle afgesproken bedragen. Een latere termijn, opleidingsvergoeding of winstdeling kan de werkelijke kas bij de handtekening anders maken.

### De afgesproken aankopen bij de bovenste helft van de markt

Alle 35 getekende aankopen van oorspronkelijk € 59.879.000 zijn gekoppeld aan hun beoordeling. Bij 33 geeft het in het bod gebruikte onderhandelingsobject de doorslag, bij twee bestaat slechts één passende beoordeling. Hetzelfde voorstel is opnieuw berekend met dezelfde geschatte speler, dezelfde financiële voorwaarden en dezelfde club op dat moment. Eerst is de waarde van het gebruik aangepast. Dan is de vergelijking met het normale salaris meegenomen, gevolgd door het risico van gelijktijdige voorstellen en het cumulatieve vervangingsbedrag. Dit onderscheid berust op afzonderlijke termen in de formule en op de tussenversie met de oorspronkelijke kasvergelijking. De volgorde kan uitmaken bij het aanwijzen van één doorslaggevende term.

| Eerste stap waar het voorstel niet meer positief was | Aantal | Afgesproken som |
|---|---:|---:|
| Gewijzigde gebruikswaarde van de plek | 5 | € 9.812.000 |
| Vergelijking onbenutte rechten met normaal salaris | 18 | € 38.343.000 |
| Overlap tussen te tekenen contracten | 0 | € 0 |
| Meerjarige vervangingskosten | 0 | € 0 |
| Bleef positief tot het eind | 12 | € 11.724.000 |

Van de 23 afgevallen aankopen waren er in de oorspronkelijke wereld 18 inzetbaar zonder enige minuut bij de koper. Hun aanschaf kostte samen € 41.496.000. Ook na een eventuele terugkeer speelden zij bij die club tot de opening van S4 geen minuut. De andere vijf maakten er samen 323,43 in de eerste periode, met in totaal twee basisplaatsen. Dat zijn Kevin Blanc, Alessandro D'Angelo, Oliver Williams, Archie Johnson en Bram de Bruijn. Hun speelgelegenheden zijn een reden om de kans op een plaats in te schatten, ook als zij oorspronkelijk buiten de zeven vielen. Bij de twaalf nog positieve beoordelingen stonden er acht bij de afweging buiten de eerste vijf. Hun aanschaf kostte € 7.725.000 en ze speelden daarna in de eerste periode samen 1.374,30 minuten.

Er is ook werkelijke waarde buiten de wedstrijd. Acht van de 23 afgevallen spelers werden later verkocht voor samen € 15.111.000 op € 13.349.000 aan aanschaf. Inter kocht Rúnar Skúlason met een tweede termijn voor in totaal € 5.054.000 en verkocht hem voor € 5.872.000. Porto kocht Simone Esposito voor € 3.266.000 en verkocht hem voor € 4.357.000. Dit zijn brutobedragen zonder onder meer loon, tekengeld, eventuele doorverkooprechten of rentelasten. Drie van de 23 voorstellen bevatten een afkoopsom en vier een aandeel in de doorverkoopwinst. In de rechtstreekse test kan een lage afkoopsom de terugverdienkans verkleinen. Een beding over het deel boven de kostprijs vermindert de waardering vervolgens alleen als er nog winst mogelijk is.

### Wat na doorverkoop overbleef

Voor de werkelijk afgeronde verkopen zijn de afgesproken prijs, het tekengeld, de historische opbrengst bij de verkopende club en de vervallen termijnen naast elkaar gelegd. De controle loopt tot en met de eerste overdracht na S3, aan de hand van de jaarovergang en de volgende dag 17. Een vaste termijn is al onderdeel van de prijs. De werkelijk verschuldigde prestatievergoeding komt er afzonderlijk bij. In deze drie jaren was er geen boedel. Bij een boedel of bij een naverkoop buiten de gecontroleerde overdrachten stopt de controle, omdat dan een afgeboekte of nog niet vervallen post kan ontbreken.

| Openingskas en selectie van gerealiseerde verkopen | Verkocht | Totale aankoop met tekengeld en bijbetaling | Ontvangen na winstdeling en bijbetaling | Handelsresultaat |
|---|---:|---:|---:|---:|
| Boven mediaan, alle 35 oorspronkelijke aankopen | 14 | € 20.408.000 | € 23.417.000 | +€ 3.009.000 |
| Waarvan anders beoordeeld | 8 | € 13.389.000 | € 15.111.000 | +€ 1.722.000 |
| Op of onder mediaan, alle 26 oorspronkelijke aankopen | 8 | € 3.054.000 | € 2.096.000 | −€ 958.000 |
| Waarvan anders beoordeeld | 4 | € 725.000 | € 847.000 | +€ 122.000 |

Bovenin gaat van € 23.466.000 aan verkoopsommen € 104.000 naar eerdere rechthebbenden. Er komt € 55.000 bij. De koper betaalde daarnaast bij zijn oorspronkelijke aanschaf € 99.000 extra aan vervallen prestatievergoedingen. Onderin gaat van € 2.060.000 aan verkopen € 6.000 naar eerdere rechthebbenden en komt er € 42.000 bij. De bedragen zijn handelsresultaten vóór loon, huur of verhuur gedurende het bezit, financiering en andere bedrijfskosten. Er is geen verkoopwaarde verzonnen voor de overige spelers. Minder kopen kan dus ook een werkelijk winstgevende vervolgtransactie kosten. Deze opbrengsten waren bij de afweging nog onbekend.

### De onderste helft en het belang van de bank

Onder de 26 aankopen van € 6.175.000 haalden er elf van samen € 2.199.000 bij dezelfde uitgangspunten geen positief oordeel meer. Twee daarvan vielen af door het gewijzigde gebruik, negen door de vergelijking met het normale salaris. Negen waren beschikbaar en kwamen in de eerste periode geen minuut in actie. Ook na terugkeer kregen die negen bij de koper nog geen minuten. De andere twee, Kevin Lopes bij Eibar en Tom Touré bij Portsmouth, maakten wel 199,13 en 57,86 minuten. Lopes begon zes keer, ondanks een verwachting van nog geen 77 minuten. In de afzonderlijke herhaling hield Eibar onder anderen Iván Santos en huurde het Carlos Suárez voor 44,67 weken, zonder huursom en met € 73.052 voor het eigen deel van het loon. Portsmouth huurde Jayson Fitzgerald voor 47,5 weken en € 142.571 aan eigen loon. Geraamde speeltijd bij een andere speler bewijst niet dat de oorspronkelijke bijdrage werkelijk is opgevangen.

In de nieuwe openingskalender koopt de bovenste helft elf spelers voor € 20.233.000 en de onderste achttien voor € 4.959.000. De bovenste helft koopt nog zeven spelers buiten de eerste vijf, de onderste drie. Twee spelers onderin hebben zelfs minder dan één geraamde minuut. Morgan King tekent bij Villarreal voor drie jaar, met € 617.000 aan transferrechten. Kenneth Nwabali gaat voor twee jaar en € 289.000 naar Moreirense. Groei en de bezetting na de volgende zomer kunnen een investering nog aantrekkelijk maken. Er geldt geen harde grens aan de verwachte speeltijd.

Aan de verkoopkant is het effect voor de onderste helft groot. De 31 verkopen voor € 13.884.000 worden er vijftien voor € 3.755.000. De extra verhuur, van 50 voor € 8.507.000 naar 55 voor € 9.624.000, compenseert dit verschil maar deels. Het aantal negatieve basisramingen stijgt daar van 81 naar 89. Bij de bovenste helft verschuiven 32 verkopen voor € 52.506.000 naar vijftien voor € 22.988.000, de verhuur van 204 voor € 78.713.000 naar 217 voor € 89.048.000 en het aantal negatieve ramingen van 34 naar 33. Bij de afzonderlijke herhalingen vanaf dag 19 daalt de afgesproken verkoopopbrengst van de onderste helft in S1 van € 8.099.000 naar € 3.896.000 en in S2 van € 14.774.000 naar € 5.005.000. Een andere doorstroming van geld kan dus ook clubs raken die zelf geen dure reserve wilden kopen.

De sterkte op ochtend 27 is onafhankelijk bepaald door de werkelijke selectie te sorteren op kwaliteit. De eerste vijf en de eerste twee reserves zijn apart genomen. Posities in deze rangorde zeggen op zichzelf niets over vorm, schorsing of de keuze van de trainer.

| Openingskas | Eerste vijf eerder → proef | Clubs lager | Nr. 6 en 7 eerder → proef | Clubs lager | Precies zeven spelers |
|---|---:|---:|---:|---:|---:|
| Boven mediaan | 75,212 → 75,307 | 41 | 69,809 → 70,077 | 43 | 9 → 11 |
| Op of onder mediaan | 60,441 → 60,346 | 27 | 54,474 → 54,386 | 25 | 8 → 8 |

Een gemiddelde kan veel verbergen. Bij AC Milan blijft de eerste vijf even sterk en daalt het gemiddelde op zes en zeven met zestien punten. Er was daar geen enkel aanvankelijk positief koopvoorstel dat bij de tweede beoordeling afviel. Wel verhuurt de club in deze herhaling Sandro Ferrari aan Genoa en Vitale tot dag 86 aan Palermo. De eerste prof en de vrije speler die daarna aansluiten zijn aanzienlijk minder sterk. Een onderzoek naar rechtstreekse afwijzingen alleen mist dat effect. Ook de verkoopcijfers en veranderingen in de kas van andere clubs kunnen niet uitsluitend aan een afzonderlijke speler worden toegeschreven.

### Duur en prijs van huur

De loonraming hieronder gebruikt voor elk van de 205 en 237 getekende huurovereenkomsten de ingangsdag, de overeengekomen einddag, het weekloon en het aandeel voor rekening van de huurder. Er is gerekend met de 52 betaalweken uit de kalender, ook voor gebroken weken. De bedragen zijn afgerond per overeenkomst. Dag 172 betekent het seizoenseinde. Bij de eerste vergelijking hadden 33 van 35 aankopen bovenin en 21 van 26 onderin een looptijd van twee jaar of langer. In de herhaling zijn dat negen van elf en dertien van achttien. De huurder verwerft bij ondertekening geen verkooprechten.

| Openingskas en einde | Aantal eerder → proef | Mediane weken | Huursom | Loon voor de resterende duur |
|---|---:|---:|---:|---:|
| Boven, 86 | 21 → 23 | 23 → 21,5 | € 13.514.000 → € 13.975.000 | € 6.451.227 → € 6.126.268 |
| Boven, 172 | 127 → 153 | 47,75 → 47,75 | € 47.099.000 → € 67.137.000 | € 48.872.380 → € 62.585.838 |
| Onder, 86 | 4 → 6 | 18,5 → 19,67 | € 351.000 → € 729.000 | € 185.055 → € 420.197 |
| Onder, 172 | 53 → 55 | 47,25 → 46,33 | € 3.126.000 → € 2.432.000 | € 5.042.136 → € 6.006.106 |

Per helft gaat het bij twee respectievelijk vier van de lange huren om een gewone koopoptie. Geen van deze overeenkomsten bevat een verplichte aankoop. Bij Feyenoord komt bijvoorbeeld Christoph Gruber tot dag 86 voor € 403.000 en € 187.768 aan loon met een raming van 657 minuten op 720 mogelijke. Eerder kocht de club Alessandro D'Angelo voor € 2.622.000 en kwam hij tot 100,32 minuten. Bij Tottenham gaat het om grotere verplichtingen. De club huurt Abdelhamid Rahimi op dag 5 voor € 1.417.000 tot dag 86 en Amadou Bakambu op dag 10 voor € 2.885.000 tot het seizoenseinde. De berekening bij het tweede contract komt uit op € 681.320 verwacht saldo, € 4.846.461 tekort bij tegenvallers en € 2.788.012 over bij meevallers. De waarschuwing voor tegenvallers blijft zichtbaar. Beiden hebben vrijwel de hele periode uitzicht op minuten.

Er is ook verschuiving naar huur met weinig gebruik. Alle prognoses zijn teruggevonden, inclusief negen en vijftien vanuit de buitenlandse markt. Vijf contracten voor € 876.000 in de eerdere wereld en veertien voor € 2.615.000 in deze proef hebben minder dan één geraamde minuut. Allemaal bij clubs boven de openingsmediaan en tot het seizoenseinde. In de herhaling huurt Real Madrid op dag 26 zowel Nicolai Nielsen als Rúben Oliveira voor samen € 354.000. Barcelona betaalt € 677.000 en neemt € 649.928 aan loon voor zijn rekening voor Dániel Szilágyi met 0,92 geraamde minuut. De koopafweging lost de afzonderlijke keuze voor huur dus niet op. Werkelijke minuten, doorverkopen en achterstanden in de jaren na de gewijzigde kalender zijn hier nog onbekend.

## Herhalen en tegenlezen

De drie compacte tabellen in [meting-3.0/koop](meting-3.0/koop/) zijn met puntkomma gescheiden. In `koop11.csv.gz` staan getekende aankopen, de vergelijking op hetzelfde voorstel en uitsluitend in de eerdere carrière het werkelijke gebruik en de doorverkoop. In `huur11.csv.gz` staan duur, loon en de gekoppelde inschatting van de speeltijd. In `breedte11.csv.gz` staan de twee ranggroepen per club. Lege velden betekenen dat de gegevens voor die waarneming niet van toepassing of nog onbekend zijn.

Gebruik een eigen kopie met de ongewijzigde bron van proef 121 en de bewaarde verschillen in `meting-3.0/koop/afweging-f.json`. De optie `--meting-121` controleert de nieuw opgebouwde werker voordat de testmap wordt geschreven. Voor een afzonderlijke vergelijking met de afweging uit een eigen build kan in plaats daarvan `dist/site` worden meegegeven. De SHA-256 van de oorspronkelijke werker is `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510`. Bij dit onderzoek kreeg de versie met uitsluitend de nieuwe koopafweging `3e0ade23a24a6d84649766caa15e3c26afcfcd08f340bba5ebb22993911e6a51` en de tussenversie `cc0c9e5c6dc01de903eb68492f908a13f80383d2a9e35a5259cc1cf1db734348`. Een latere aanpassing in dezelfde functie levert een andere proef. De bronmap bevat de oorspronkelijke dagstanden en de drie complete jaarovergangen. De selectiemap is gemaakt met de opdrachten van [clubselecties-3.0.md](clubselecties-3.0.md) tot en met S3.

```bash
node --test --test-concurrency=1 tests/reserverechten11.test.mjs
python3 -B tests/koopgevolgen11.py
python3 -B tools/koopwerkers11.py "$bron" --meting-121 "$proef"
site="$proef/dist/site"
for vak in '1 0 27' '1 19 27' '1 164 172' '2 19 27'
do
  read -r j start einde <<< "$vak"
  for soort in proef basis
  do
    node tools/waardering11.mjs "$bron" "$site" "$uit" "$j" "$start" "$einde" "$soort" "$proef/inzet"
  done
done
python3 -B tools/bankrechten11.py "$uit"
for soort in basis proef
do
  SSL_KOOP11=1 node tools/waardering11.mjs "$bron" "$site" "$uit-details" 1 0 27 "$soort" "$proef/inzet"
done
node tools/nettokopen11.mjs "$bron" 3 "$uit/boek.json.gz"
python3 -B tools/koopgevolgen11.py "$uit-details" "$selecties" "$uit/boek.json.gz" "$uit/controle" "$uit"
node tools/huurkosten11.mjs "$bron" "$site" "$uit/biedingen-proef-1-0-27.json.gz" c40
python3 -B tests/koopgevolgen11.py "$uit/controle"
```

De tweede dag-0-proef controleert ook dat het volgen van de afzonderlijke onderhandelingen de getekende contracten, dagstanden, totale kosten en beoordelingen niet heeft veranderd. De rechtstreekse speltests beproeven onder meer een echte plaats in de vijf, een reserve met bruikbare minuten, concurrerende aanvragen, een speler die te laat herstelt, doorverkoopbeperkingen, de optelling van eigen en extra uitleenkansen en cumulatieve vervanging. Het doel van de proef is het verklaren van de afweging. De gevonden aantallen en bedragen zijn geen streefwaarden voor een nieuw seizoen.
