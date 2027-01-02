# Worden de competities sterker en groeien clubs naar elkaar toe?

**De middenniveaus worden in beide reeksen bijna ieder jaar hoger gewaardeerd.** De marktindex van divisie 2, 3 en 4 stijgt in proef 257 bij 235 van 240 jaarovergangen. In proef 121 gebeurt dat 240 van de 240 keer. Ongeveer de helft van de stijging is al te verklaren doordat de spelers die in het eerste seizoen de minuten maken sterker zijn dan de beginwaarde van de markt.

**De clubs die overeind blijven groeien gemiddeld naar elkaar toe.** De afstand tot de clubs die failliet gaan wordt juist groter. Daardoor kan de totale spreiding stijgen terwijl die tussen de doorlopende clubs daalt. Een algemene correctie op clubgrootte of land zou dat onderscheid verhullen.

Dit is een analyse bij 40-04 t/m 40-08, 40-10, 40-11, 40-17 t/m 40-21, 40-23, 40-24, 40-29, 40-31, 40-33 en 40-37. [Proef 257](../README.md) en [vergelijkingsreeks 121](../../duur121/README.md) begonnen met dezelfde startwaarde 23901. Beide tellen 272 clubs en tien gespeelde seizoenen met twee helften van 120 seconden. De indelingen en de motoren verschillen. Ze zijn geen twee onafhankelijke trekkingen. De nieuwere motor is afzonderlijk getoetst op de historische situaties.

## Drie maatstaven per land

De [landenreeks](landen.csv) houdt de actuele beste vijf, de prijsgrondslag voor de competitie en de Europese prestaties apart. De eerste kolom met een verschil vergelijkt dezelfde clubs bij de opening van seizoen 1 en 11 met op beide dagen een compleet vijftal. De twee volgende kolommen volgen telkens de actuele deelnemers van de hoogste divisie. De Europese rang is op de peildag berekend over vijf jaren.

| Land | Clubs vergeleken | Beste vijf, verandering | Hoogste divisie, beste vijf | Marktindex hoogste divisie | Europese rang |
| --- | ---: | ---: | ---: | ---: | ---: |
| Engeland | 34 | +1,75 | 87,05 → 87,20 | 86,50 → 86,92 | 1 → 1 |
| Spanje | 34 | +1,95 | 83,75 → 85,53 | 83,13 → 83,77 | 3 → 2 |
| Italië | 34 | +0,35 | 83,13 → 83,10 | 82,50 → 82,73 | 2 → 3 |
| Duitsland | 34 | +1,91 | 82,98 → 82,55 | 82,00 → 82,19 | 4 → 4 |
| Portugal | 33 | +1,15 | 75,20 → 74,40 | 74,00 → 75,27 | 7 → 5 |
| België | 32 | +2,53 | 72,60 → 72,03 | 71,88 → 72,45 | 8 → 6 |
| Frankrijk | 33 | +0,99 | 79,20 → 81,70 | 79,13 → 80,16 | 5 → 7 |
| Nederland | 34 | +1,72 | 72,53 → 73,48 | 71,13 → 72,37 | 6 → 8 |

In beide reeksen stijgt het gemiddelde van de vergelijkbare clubs in elk land. De hoogste afdeling kan wel achteruitgaan. In 121 daalt de Engelse hoogste divisie van 87,05 naar 84,15, terwijl Engeland in beide reeksen bovenaan de Europese ranglijst eindigt. Het [Europese klassement](../../../../src/world/competitions.js) gebruikt uitslagen en telt vijf bijdragen per land. De eerste jaren bevatten nog startwaarden. De rang bij opening 11 deelt de eerder verdiende tickets niet opnieuw uit.

### Waarom de marktindex zo vaak stijgt

De [eerste prijsgrondslag](../../../../src/world/career.js) komt uit de clubwaarden in de beginindeling. [Tijdens de competitie](../../../../src/world/deals/archief-en-prijzen.js) telt per club de rating gewogen met werkelijk gespeelde minuten in de competitie of wachtkamer. Verstek levert geen minuten op. De [jaarlijkse aanpassing](../../../../src/world/market.js) neemt het gemiddelde van de deelnemende clubs met een waarneming in hun gespeelde divisie. De marktindex schuift 6,5% van het verschil mee, in de wachtkamer 2,5%. Zonder waarneming blijft de waarde staan.

In de [tegenberekening](indices.csv) krijgen alle latere jaren met waarnemingen steeds de eerste gemeten speelsterkte van dat land en niveau. Het verschil met de werkelijke index is de bijdrage van latere veranderingen. Deze berekening houdt de deelname en alle beslissingen vast.

| Niveau, proef 257 | Startindex | Gespeeld S1 | Index S11 | Stijging bij gelijk niveau aan S1 | Effect latere niveaus |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 78,78 | 80,43 | 79,48 | +0,81 | −0,11 |
| 2 | 69,28 | 71,26 | 71,09 | +0,97 | +0,84 |
| 3 | 63,30 | 65,16 | 65,02 | +0,91 | +0,82 |
| 4 | 56,92 | 58,45 | 58,62 | +0,75 | +0,95 |
| Wachtkamer | 51,31 | 51,56 | 51,81 | +0,05 | +0,45 |

39 van 40 markten eindigen boven de beginwaarde. Alleen de Nederlandse wachtkamer daalt van 44,500 naar 44,493. Er zijn 16 wachtkamerjaren zonder meting. In 121 eindigen alle 40 hoger. Voor de drie middenniveaus samen verklaart het voortzetten van het niveau van S1 ongeveer 50% van de stijging, in 121 eveneens 50%. De resterende stijging komt uit de latere waarnemingen. Die combineren verschuivingen van clubs tussen divisies, personeelswisselingen, ontwikkeling en de keuze wie daadwerkelijk speelt.

## Wie groeit en wie valt terug?

[De vaste startgroepen](groepen.csv) gebruiken de sterkte van de beste vijf. De grenzen zijn alleen meetgroepen. De [31 peildagen](stadia.csv) omvatten jaaropening, dag 28 en dag 172 en tot slot de opening van S11. Een ploeg met minder dan vijf spelers krijgt geen vervangende waarde. Annecy, Lommel, Tubize en Farense ontbreken daardoor in de eindvergelijking van 257.

| Startwaarde | Startclubs | Vergelijkbaar | Stijgt / gelijk / daalt | Verandering 257 | Zonder faillissement 257 | Verandering 121 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Onder 55 | 38 | 37 | 29 / 0 / 8 | +5,11 | +7,78 bij 26 clubs | +4,29 bij 37 clubs |
| 55 tot 70 | 126 | 123 | 90 / 2 / 31 | +1,85 | +2,81 bij 116 clubs | +1,83 bij 123 clubs |
| 70 tot 85 | 97 | 97 | 52 / 0 / 45 | +0,08 | +0,68 bij 95 clubs | +0,83 bij 94 clubs |
| Vanaf 85 | 11 | 11 | 3 / 0 / 8 | −1,11 | −1,11 bij 11 clubs | −1,51 bij 11 clubs |

De afstand in groei tussen de uitersten is hiermee 6,22 punten in 257 en 5,80 in 121. De vroegere 14,83 uit 40-31 is geen bruikbare vaste norm voor deze groepen. Acht van elf oorspronkelijke topclubs dalen, maar tien blijven boven of op 85. Tien andere clubs bereiken die grens. In beide reeksen zijn er uiteindelijk twintig. Van de oorspronkelijke 64 eersteklassers spelen er 25 bij de elfde opening op een ander niveau. De oorspronkelijke 64 verliezen gemiddeld 0,22 punten. De dan aanwezige eerste divisies winnen ten opzichte van de start 0,44.

Van de 268 vergelijkbare clubs stijgen er 174, blijven er twee gelijk en dalen er 92. De standaardafwijking van alle volledige vijftallen daalt eerst van 11,45 naar 10,31 bij opening 5 en stijgt daarna naar 11,72. Voor exact de 268 paren is het begin 11,41. Bij de 248 paren zonder faillissement daalt de spreiding van 10,86 naar 9,92. Hun gemiddelde stijgt 2,34 punten. De twintig clubnummers met 22 faillissementen en doorstarts verliezen gemiddeld 8,42 punten. Ze hebben 27 van de 28 gemiste inschrijvingen. In 121 verliezen 19 zulke clubs gemiddeld 5,69 punten. Zonder hen daalt de spreiding daar van 10,36 naar 9,71. Een vergelijking van overblijvers selecteert op een latere uitkomst en kan de risico’s onderschatten.

### Welke spelers maken het verschil?

Bij 231 clubs van 257 zonder faillissement en met vijf spelers op alle 31 peildagen zijn de [veranderingen per fase](fasen.csv) sluitend te volgen. Hun spreiding daalt van 10,34 naar 9,49. De 22 onder 55 winnen gemiddeld 5,89 punten in S1–5 en nog 1,37 in S6–10. De elf vanaf 85 verliezen in die perioden 0,75 en 0,36.

| Tien seizoenen samen, per club | Opening tot dag 28 | Dag 28 tot slot | Slot tot volgende opening | Netto |
| --- | ---: | ---: | ---: | ---: |
| 22 doorlopende clubs onder 55 | +8,32 | +4,83 | −5,88 | +7,26 |
| 11 clubs vanaf 85 | +2,42 | +0,33 | −3,85 | −1,11 |

Kleine afrondingsverschillen zijn mogelijk. Bij de 22 clubs komen tijdens de vroege markt 174 andere spelersplaatsen in de beste vijf. [De herkomst](aanwas.csv) verklaart waar de tijdelijke winst zit. 82 plaatsen gaan naar huurlingen, 63 naar spelers die bij opening vrij waren. Samen vertegenwoordigen zij +7,35 van de +8,21 punten uit vervanging. De resterende +0,11 komt van spelers die op beide dagen bij de vijf horen. Bij de twintig doorlopende kleine clubs van 121 gaat het om 136 van 163 plaatsen en +8,57 van +9,86. De jaarwisseling kost in beide reeksen veel. Daarin vallen ook aflopende contracten, terugkeer na huur en de jaarlijkse ontwikkeling. De tabel kent dat verlies niet volledig aan verhuur toe.

De elf grote clubs gaan van gemiddeld 8,73 naar 10,73 spelers. Hun bank daalt van 84,08 naar 78,39. De gemiddelde leeftijd van de beste vijf stijgt van 26,76 naar 29,75 jaar. Het geraamde jaarloon gaat van € 20,27 miljoen naar € 24,59 miljoen en de gemiddelde kas van € 14,40 miljoen naar € 65,32 miljoen. Meer kasgeld en een bredere bank voorkomen dus niet elke terugval. [Chelsea](clubs.csv) gaat van 86,6 naar 82,2 en van divisie 1 naar 3. De eindkas is € 31.713.793 zonder open loon of schuld. Bayern München stijgt van 95 naar 95,8. Bij de kleine clubs daalt Felgueiras van 54,8 naar 50,6 zonder faillissement, terwijl Boavista van 28,6 naar 46,2 stijgt en in de wachtkamer eindigt. De [kasboeken per groep](boek.csv) splitsen onder meer rechten, sponsoring, publiek, prijzen, spelersbetalingen en investeringen.

## Advies voor de huidige versie

De [tegenproef met tv-geld](televisie.md) vindt een abrupte prijsstap en enkele gevoelige clubkassen. Laat het contract voorlopig intact. De stijging van de geraamde marktsterkte is al vóór de prijsberekening zichtbaar. Een gladder prijsverloop op zichzelf verklaart of herstelt die beweging niet.

De startploegen van 257, hun spelers, lonen, prestige, beginmiddelen en competitie-indices zijn voor de getoetste velden in de nieuwe motor gelijk. Alle 800 marktberekeningen van 257 en 121 en de Europese posities op de opgeslagen toestanden zijn opnieuw gecontroleerd. Intussen zijn onder andere de [werving en het streven naar twee beschikbare wissels](../../../../src/world/recruitment.js), de inschatting van groeiruimte, het herkennen van oud-spelers en wedstrijdbesluiten aangepast. [De versiecontrole](herhalen.md) onderscheidt deze wijzigingen. De jaarreeks meet de gevolgen daarvan nog niet.

Een herhaling vanaf S1 moet vooral de markt na de eerste vier jaren, het verschil tussen de vijfde en de eerste reserve, het verlies bij de jaarwisseling en de inschrijvingsrisico’s volgen. Vergelijk met dezelfde data en groepen en daarna met een andere startwaarde. Daarmee kan blijken of de herhaalde richting ook overeind blijft wanneer de eerste lichting spelers en de volgorde van marktbesluiten anders zijn.
