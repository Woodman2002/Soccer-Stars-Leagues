# Solliciteren en overstappen

## Waar de beslissing valt

De startkeuze legt vooraf uit wanneer je kunt vertrekken of ontslagen worden. Je kunt zonder werkgever verder. In de clubstart blijft de kalender op de eerste dag staan tot je tekent of afziet. Je selectie, begroting en bestuursdoel komen uit dezelfde wereld als de eerste bespreking. De vergelijking gebruikt de werkelijke vijf, inzetbare reserves, verwachte eindkas, betaalbaarheid en bestuurlijke opdracht. In de gerichte geldproef had Brighton met een lege openingskas de titelopdracht, acht inzetbare spelers en een verwachte min van € 3.366.608. Excelsior stond qua sterkte vierde van acht, met acht inzetbare spelers en € 40.157 verwacht saldo. Na het bekijken waren de spelgegevens identiek. De aparte proef voor alle 272 starters controleert de aansluiting van alle posten.

De speler kiest bij het solliciteren zelf de koers. De club legt per antwoord vast of het hielp, tegenwerkte of neutraal bleef. Die beoordeling gebruikt de werkelijke richting van het verschil in de selectie, inclusief de vergelijking met de eigen speelwijze. De hogere sportieve afspraak wordt pas bij de onderhandeling beoordeeld. Een ander bestuur na een overstap kan het antwoord uit het archief niet herschrijven. Na de bewaarperiode voor gespreksdetails blijft de oorspronkelijke post leesbaar zonder link naar een nieuwe procedure.

Kaatsvoetbal houdt het gesprek rond de gesprekspartner, de vacature en de voorliggende voorwaarden leesbaar in ui17m.js en trainers17.js. In SSL staan de eigen selectieafweging, de onderhandelingen en het latere dienstverband bij dezelfde club. De speler kan de eerdere voorstellen en de gewijzigde onderdelen terugvinden. Eerst komen de gesprekken die een beslissing vragen, op vervaldatum. De eigen aanvraag waar nog geen antwoord op is volgt daarna.

## Wat er na een afwijzing overblijft

Op dag 44 van de uitgewerkte situatie kwam AZ met een uitnodiging en kon FC Twente de aanstelling niet betalen. Beide clubs kregen dezelfde aanpak. Jeugd, aanvallend spelen en snel resultaat hielpen, een ruim mandaat en de kas bewaken botsten. De sportieve opdracht was neutraal. De afwijzing is via Post te openen, inclusief de reden en alle zes antwoorden. De tweede club blijft onafhankelijk bespreekbaar. Een hernieuwde sollicitatie bij FC Twente na de wachttijd verandert de oude reactie niet. Een afwijzing geeft geen dienstverband, loon of inzage in dossiers van de club.

Een tweede proef liet beide clubs bieden. De keuze lag tussen AZ met € 111.000 per seizoen tot en met 24 augustus en FC Twente met € 114.000 tot en met 27 augustus. AZ kreeg eerst een voorlopig akkoord. Na herladen was de andere aanbieding nog te openen onder Trainer, Gesprekken en Aanbod. Bij ondertekening voor AZ bleef Oranje behouden en werd het andere voorstel teruggetrokken. De oorspronkelijke einddag 53 bleef staan. Verlenging bij PSV naast Oranje liet het oude looncontract doorlopen. Het overeengekomen tekengeld van € 1.000 verscheen precies één keer bij de start van seizoen 2, dag 0, voor rekening van PSV.

## Van zoeken naar een nieuw dienstverband

De weekselectie kan zelf een concreet voorstel uitbrengen wanneer dezelfde kandidaat opnieuw wordt gevolgd en bovenaan staat. Een positie op de lijst alleen volstaat niet. De begroting, werkelijke afkoop, overige verplichtingen, beschikbaarheid, alternatieven en eisen blijven meetellen. Direct beginnen in het laatste contractjaar kost nog afkoop als die contractueel is verschuldigd. Na afloop hoeft die afkoop niet meer. Een club kan dus wel over het nieuwe seizoen praten als direct instappen te duur is.

In de proef met een ervaren vrij beschikbare trainer en een gelijk gehouden concurrentieveld bouwde de zoekroutine de lijsten op dag 63, 70 en 77 zelf. FC Groningen bood € 62.000. Ondertekenen voor Vizela in Portugal tegen € 39.000 legde alleen het komende seizoen vast. De aparte proef voor de wissel midden in het jaar begon werkloos, onderhandelde, startte op dag 44 bij AZ, kreeg op dag 63 een aanbieding van FC Twente, werd op dag 65 ontslagen en kon na herladen direct aan de slag bij FC Twente. Het interimbeheer bij AZ en de bondscoachfunctie bleven intact. Deze keten gebruikt een gecontroleerde voordracht en ontslagbeslissing. De afzonderlijke bestuurstest laat een ontslag uit resultaten ontstaan.

De tests voor vertrek volgen het oude en nieuwe salaris, onbetaalde vorderingen, schikking en faillissement. Een opdracht en vertrouwelijk scoutingsrapport blijven bij de betalende club. Een eigenaar met een tweede kantoor en een trainer met een nationale ploeg behouden hun afzonderlijke bevoegdheden. Tijdelijke waarneming heeft één aanstelling, eigen cijfers en salaris. Onder trainers-3.0.md staan de onderzoeksmethode en concrete loopbanen. De [herhaling van tien seizoenen in 2.41](meting-3.0/trainers/241/README.md) vindt de historische aantallen van 416 ontslagen met vervanging op dezelfde dag, 184 directe overstappen en 637 tijdelijke overnames door assistenten terug. Inclusief de jaarwisselingen waren er 554 ontslagen. [Het onderzoek bij 17-17](ketens-trainers-3.0.md) volgt daarnaast overstappen, ontslagen, tijdelijke vervangingen en terugkeer in twee andere reeksen.

## Herhalen

Bouw met `python3 tools/build.py --release` en voer daarna de gerichte controles uit. De proeven met vaste situaties toetsen beslissingen en boekingen. Ze meten geen frequentie van vacatures of ontslagen.

```bash
node --test --test-concurrency=1 tests/{sollicitatie49,eerste-stappen,coach-*,trainerpremie47,bondscoach44,inbox45,owner-authority42,owner-replacement42,scout-handover42}.test.mjs
python3 tests/sollicitatie49.py
python3 tests/coach_talk.py --a36
python3 tests/coach_owner.py
python3 tests/bondscoach44.py
```
