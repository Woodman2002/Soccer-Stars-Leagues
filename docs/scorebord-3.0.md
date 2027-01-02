# Zien wie er speelt en wie aan de beurt is

![Roda JC tegen FC Barcelona op het oefenveld](meting-3.0/beelden/rand-video-320-none.png)
![Hetzelfde duel, gedraaid met volledige simulatie van kleurenblindheid](meting-3.0/beelden/rand-video-568-achromatopsia.png)

De aanvalsrichting staat bij de clubnaam. Een geel vlak achter de pijl markeert de ploeg die mag schieten. Bij draaien veranderen beide pijlen met het veld. De uitploeg heeft een doorlopende ivoorkleurige ring. De thuisschijven hebben een donkerdere metalen rand. De ring blijft binnen de schijf en laat het embleem even groot. De bal, straal, massa en botsingen blijven gelijk. Bij een schijf van de andere ploeg verschijnt ‘Alleen bekijken’. De uitleg is bereikbaar vanuit Bediening en de speluitleg.

## Wat paste op het scherm?

Op de geïnstalleerde distributie volgde `tests/scorebord49.py` één lokale wedstrijd met twee lange testnamen. De clubnamen horen alleen bij deze ruimteproef. Op 320, 390 en 568 pixels breed passen SAZ en PSG. De volledige naam blijft in de toegankelijkheidsinformatie staan. Het eerdere ‘Paris Saint’ verloor een deel van het laatste woord. Op 1024 en 1366 pixels past de hele naam. De afmetingen hieronder zijn CSS-pixels, afgerond op een tiende. De doelen en de ruimte voor de achterlijn horen bij het tekenoppervlak.

| Scherm | Speelveld met doelen | Thuis valt aan naar |
| --- | --- | --- |
| 320 × 568 | 260,5 × 496,7 | boven |
| 568 × 320 | 419 × 219,7 | rechts |
| 360 × 640 | 304,7 × 581 | boven |
| 390 × 844 | 390 × 743,7 | boven |
| 844 × 390 | 689 × 361,3 | rechts |
| 412 × 915 | 412 × 785,7 | boven |
| 768 × 1024 | 506,5 × 966 | boven |
| 1024 × 768 | 1024 × 537 | rechts |
| 1366 × 900 | 1366 × 716,3 | rechts |

Per maat controleert de proef de grenzen van namen, emblemen, beide instructiepijlen, beurt, klok, score, bediening en wisseltellers. De zichtbare ruimte langs de doelen kan in portretstand ook knoppen bevatten. Na een wissel thuis veranderden de twee tellers van 2 en 2 naar 1 en 2, op identieke veldcoördinaten. Dezelfde invaller stond na opnieuw openen op de oorspronkelijke positie.

## Meting per schijf

In Chromium met aanraakbediening bekijkt `tests/schijfrand49.py` de vijf thuisschijven en vijf uitschijven op 320 × 568, 568 × 320, 390 × 844 en 844 × 390. Per maat wordt de normale weergave gevolgd door simulaties van deuteranopie, protanopie en achromatopsie. Bij beide ploegen is de kaart aan te raken. De proef controleert de toestand van de wedstrijd en de toegestane gegevens op de kaart.

De proef kiest Roda JC tegen FC Barcelona en herhaalt alle zestien combinaties met hetzelfde embleem en dezelfde shirtkleuren voor beide teams. Op de schermafdruk worden per schijf 128 punten op de rand gemeten. De helderheid is 0,299 R + 0,587 G + 0,114 B op een schaal van 0 tot 255. De donkerste uitring moet gemiddeld meer dan 50 punten lichter zijn dan de lichtste thuisrand op hetzelfde scherm. De absolute afwijking tussen de vier diagonalen en de vier hoofdassen van elke uitring moet onder de 50 liggen, gemeten met drie punten per richting.

Bij de controle van de veldtekenaar in Chromium was het kleinste verschil 67 punten en de grootste afwijking binnen een uitring 41. De eerste, dunnere uitvoering haalde de grens op 320 × 568 niet. De bredere ring past nog steeds buiten het embleem. Dit meet de helderheid van gerenderde pixels. Een leesproef met mensen en een WCAG-contrastverhouding vallen buiten deze meting.

## Twee mankementen bij het tekenen

* Bij snel draaien zagen schijven er tijdelijk ovaal uit. Bij ‘minder beweging’ kreeg elk element een overgang van 0,01 milliseconde. Ook de breedte en hoogte van het veld begonnen te animeren. Het draaiverzoek naar 419 × 219,7 kon daardoor een tussenbeeld van 260 × 320 opleveren, terwijl de projectie al was omgezet. De overgang is uitgeschakeld. Bij een geometriewijziging wordt het veld meteen getekend als het tekenoppervlak beschikbaar is. De test vergelijkt bij iedere gemelde verandering de zichtbare maat en het werkelijke aantal beeldpunten inclusief pixelschaal. Drie volledige herhalingen met vier schermmaten en vier kleurweergaven gaven geen afwijking.
* Een embleem kon na een langdurige netwerkstoring op de vervanger blijven staan. `tests/logo49.py` controleert herstel na één en na vijf mislukte aanvragen. Bij terugkeer van de verbinding probeert het spel zichtbare emblemen opnieuw te laden. Een stilstaand oefenveld stopt daarna weer met tekenen. `tests/tenue49.py` vergelijkt bij twee eigen clubs de opgeslagen naam en kleuren met het werkelijke embleem. `tests/richting42.py` controleert ook een richting vlak voor 360° en maximale inzet.

## Wat heb ik nog nodig?

![Pauze bij een voorsprong in de return en een achterstand over beide wedstrijden](meting-3.0/beelden/tweeluik-320.png)

De pauze toonde de totaalscore. De bestaande uitleg over plaatsing verwachtte een competitiedoel, dat bij een return juist niet van toepassing is. De extra uitleg voor een knock-outwedstrijd gebruikt nu het doelsaldo inclusief de eerste wedstrijd en de gespeelde periode. ‘Wat staat er op het spel?’ toont beide clubs, inclusief het onderscheid tussen verlenging, strafschoppen en directe winst. Bij Golden Goal in de verlenging is de volgende goal beslissend.

In een tijdelijke browserkopie van het duel PSV–Arsenal is de heenwedstrijd als een 1–3 ingevoerd. Voor die kopie controleert `tests/tempo.py` zeven situaties, inclusief de omgekeerde achterstand, een gelijke stand na negentig minuten, een achterstand in de tweede verlenging en Golden Goal. De effectieve wedstrijdgegevens bleven bij elk geopend overzicht identiek. De eerste controle vond geen uitleg voor een return. Na de wijziging klopten alle zeven. Voor de wedstrijdregels zelf zie ook [de veldproeven](veld-3.0.md).

Bij groepsduels toont het pauzemenu de virtuele ranglijst en het programma. In de competitie en het toernooi telde een 2–1 mee voor de twee betrokken clubs. De nog onbekende uitslagen van de speelronde bleven open. In de afzonderlijke test van de werkelijke ploegklok telde tijdens het sluiten en meteen heropenen van de pauze één tick bij 41,5 milliseconden tussen de handelingen. De tijd in het geopende venster telt niet.

## Wissel en rust

* In een lokale proef met een geplaatste beginsituatie wisselde het vijfde vak bij 100% fitheid van kracht 75 en precisie 75 naar kracht 71 en precisie 69. `scorebord49.py` leest de schijf direct via het aanraakpunt en daarna opnieuw vanuit de offline herstelde wedstrijd. Het actieve vijftal en de bewaarde plannen zijn met de beginsituatie vergeleken.
* In `cijfers49.py` veranderde het actuele gemiddelde van 78 naar 77,6. Joep Wolters kwam in het veld. De ploegklok voor de volgende beurt ging van 9,68 naar 9,54 seconden. De lopende beurt behield zijn oorspronkelijke limiet. De spelerskaart na herladen toonde 9,54 seconden.
* `voorbereiden49.py` testte een afmelding, rotatie en het bewaren, spiegelen en terughalen van een eigen opstelling. `mobile.py` controleerde onder meer de uitploeg met Breed bij de aftrap na het doelpunt en de thuisploeg met Ruit en een nieuwe speler na de rust. Na drie wissels over beide teams bleven het juiste vijftal en de juiste tweede helft bewaard. Bij `uitduel49.py` werd een keer het venster voor de aftrap na een doelpunt gemist. In twee nieuwe installaties lukten de echte goal, het openen en bevestigen van het plan, de rust en het herladen. Alle tien positiecoördinaten van de uitploeg bleven gelijk.

## Gegevens uit een oud verslag

`tests/replay.py` opent de daadwerkelijke uitslagweergave eerst met uitsluitend clubs en score. Daarna geeft de proef ook de echte doelpunten en statistiek uit een ouder duel mee, zonder film. De namen en eindstand blijven leesbaar, de doelpunten, zetten, doelpogingen en aanwezige wisselgegevens volgen de opgeslagen regels. Bij een samenvatting zonder film staat waarom deze ontbreekt. Er verschijnt geen afspeelknop, oefenveld of schotbediening zonder bijbehorende opname. Een eerste extra controle vergeleek het aantal zetten per abuis met de bovenste rij (doelpogingen). De definitieve controle zoekt de drie rijen op hun eigen naam. De volledige en gedeeltelijke opnamen zijn afzonderlijk doorlopen, inclusief een tegenstrijdige historische doelpuntenmaker.

`tests/oud_duel.py` op de ongewijzigde 2.48-distributie en een bestaande 3.0-proefversie gebruikte loting 246147 en een competitie met vier clubs. Een eerdere wedstrijd telde elf filmzetten. Een lopend duel met drie gespeelde zetten kon verder tot de uitslag. Na export en herimport telde de competitie drie gespeelde wedstrijden, met zes filmzetten van het hervatte duel. De controle maakt geen wereldarchief en verandert het oude bronbestand niet.

## Op de achtergrond en terug

`tests/camera49.py` observeert de CSS-rechthoek, de echte afmetingen in beeldpunten en de zes getallen van de transformatie waarmee de wedstrijd wordt getekend. Bij het eerste experiment bleef een verborgen tabblad in de standaard testomgeving toch ‘zichtbaar’. In een eigen tijdelijk Chromium-profiel zonder de automatische voorgrondinstelling verschenen de vier gebeurtenissen in de goede volgorde. Eerst ging de wedstrijd naar de achtergrond, vervolgens werd de pagina bevroren, hervat en opnieuw zichtbaar. Er zijn geen privéprofielen gebruikt.

Na een halve sleepbeweging, een echt tweede tabblad en het loslaten bij terugkeer bleef de score 0–0 en was de selectie gewist. In de herhaling op proefversie 112 zijn 142 beelden vanaf het richten tot na de goal, aftrap en wissel vergeleken. Alle gebruikten dezelfde transformatie en afmetingen. In `tests/tempo.py` bleven die ook tijdens de uitgestelde beslissing van de computer, het inbrengen van de wissel en de zet zelf gelijk in 211 beelden. Het aantal gemeten beelden hangt van de snelheid van de browser af.

![Arsenal neemt de eerste strafschop](meting-3.0/beelden/stip-0-568.png)
![PSV neemt de volgende strafschop](meting-3.0/beelden/stip-1-320.png)

De strafschopcamera kijkt voor **beide** nemers naar boven. De proef wisselt in de eerste en tweede poging samen zes keer van schermmaat of controleert de beginmaat. Beide nemers konden in het midden van het schijfje beginnen en omlaag trekken. De schaal en projectie bleven vanaf het begin van de beweging tot de uitslag gelijk, inclusief de wijziging van de krachttekst. De bevestiging en de keeperkeuze vallen buiten de schotbeweging en hebben hun eigen bediening.

## Naast, paal, redding en wissel

`tests/gebeurtenis49.py` maakt in de wedstrijdmotor vier werkelijk gelanceerde zetten. Een gecontroleerde opstelling staat één simulatiestap na het loslaten op schijf. De motor berekent de afloop los van de browser. De browser hervat vanaf diezelfde stap. Bij elke zet moeten de volledige veldbezetting, statistieken, beurt, teller, score, doelpunten, laatste zet en kansen gelijk zijn.

Een schot naast het doel toonde aanvankelijk alleen ‘Schot onderweg’. De publieksreactie werd al gekozen op weg naar de achterlijn. Nu bepaalt werkelijk contact met de eindband de misser en komt een redding uit dezelfde onderscheppingscontrole als de statistiek. De aanduiding bij de beurt wisselt tijdelijk naar ‘Naast’, ‘Paal!’, ‘Gered!’ of ‘Geblokt’. De oorspronkelijke klok en de laatste actie gaan voor. Een daadwerkelijk uitgevoerde wissel heeft applaus en de twee namen. In de proef met een vertraagde trainerskeuze hoorde de voorlopige wissel daar nog niet bij.

De eerste nieuwe proef toonde ‘Naast’ maar direct na hervatten was alleen het basisonderdeel van het publiek klaar. De browser begint nu al met openen tijdens het ophalen van de opgeslagen partij. Een paaltik mag maximaal 150 milliseconden op zijn bestand wachten. Voor een publieksreactie is dit 400 milliseconden. Het spel wacht niet mee. Een recentere reactie, pauzeren of dempen haalt een achterhaalde publieksreactie weg. Met een in de test vertraagde opname klonk de redding na 75 milliseconden. Bij 2,5 seconden vertraging en bij een doelpunt, pauze of dempen bleef deze weg.

Opnieuw getest in Chromium, vanaf een geladen oefenveld en ook met `--koud` direct na offline herladen. Naast op 390 × 844, paal op 568 × 320 en twee reddingen op 320 × 568 en 844 × 390 leverden de juiste zichtbare tekst en bijpassende bron op. Volle en verminderde beweging waren beide vertegenwoordigd. De uitslagen zijn per zet vergeleken met de afzonderlijke berekening. Bij rust en eindsignaal bewaken `mobile.py`, `audio.test.mjs` en `slotbal49.py` de overgang, de signalen en de echte eindstand inclusief het laatste schot.

## Minder stilstaande beelden opnieuw tekenen

Tijdens een pauze ging de simulatie al op slot. Toch bleef de opdracht om het veld te schilderen doorlopen voor een nog rollend schot en voor een doelpunt. Een stille tribune kreeg om de seconde een extra tekenbeurt om een laat geladen embleem zichtbaar te maken. Het spel luistert nu naar het laden van de betreffende twee emblemen. De gewone wedstrijd en de strafschoppen gebruiken die melding. Bij het verlaten van de wedstrijd stopt het luisteren. Bij pauze en minder beweging blijven actuele invoer, een andere veldmaat, hervatten, een andere schijf of fase en het herstel van de grafische context geldige redenen voor een nieuw beeld.

Bij de proef in Chromium op 390 × 844 met twee beeldpunten per CSS-pixel is dezelfde al gelanceerde slotbal uit een bewaarde 0–0 teruggezet. Beide versies eindigden op 1–0 voor dezelfde club.

| Telling van tekenbeurten in de doelpuntviering | Voor | Na |
| --- | ---: | ---: |
| 1,1 seconde volledig gepauzeerd | 24 | 0 |
| Minder beweging, geen pauze | 12 | 2 |
| Gewone viering, geen pauze | 26 | 36 |

De middelste tijd tussen getekende beelden in de laatste rij was 54,4 en 31,5 ms. De 95e percentielen waren 157,4 en 140,7 ms. De machine voerde tegelijkertijd langdurige seizoenen uit. De aantallen bij een stilstaand beeld zijn rechtstreeks te controleren. Deze losse tijden geven geen garantie voor een telefoon. Het spel rekent beweging en klok onafhankelijk van dit tekenbesluit af.

Bij de aanvullende proef zijn twee emblemen per wedstrijd eerst tegengehouden en pas na het verschijnen van het stilstaande veld vrijgegeven. De wedstrijd ging van twee naar drie tekenbeurten, de strafschop van drie naar vier. De werkelijk getekende pixels veranderden. In de volgende 1,35 seconde bleef het aantal beide keren gelijk.

Voer uit op de gebouwde ZIP met `python3 tests/tekenen49.py` en `python3 tests/veldlogo49.py`. Voor een meting op de oudere kopie zonder nieuwe grenswaarden bestaat `--meting`. De aftrap na het doelpunt, onderbreken tijdens richten, rotatie en beide richtingen bij strafschoppen staan in `camera49.py`. De afzonderlijke proeven `slotbal49.py`, `tempo.py` en `tribune49.py` controleren eindstand, audio, snelheid, bezetting en ligging van het veld.
