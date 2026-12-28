# Waarom kon Genk met een sterke basis degraderen?

Genk werd in seizoen 8 van carrière 23901 laatste in divisie 3. De werkelijke basis had gemiddeld **73,77** tegenover **63,43** bij de tegenstanders. De beste inzetbare vijf van Genk haalden naar schatting 73,93. De fitheid bij de aftrap was 100% tegen 99,87%. De trainer liet dus weinig beschikbare kwaliteit ongebruikt.

## Wat de trainer wist

In 2.40 gebruikte de trainer bij de aftrap `t.prestige ?? t.rating`. Dit was de interne clubreputatie, met de teamrating als terugvalwaarde. De visuele historische ranglijst `w.prestige36` staat hier los van. De [regressietest](../../tests/prestige.test.mjs) keerde het verschil op die ranglijst om. Dat liet in twee identieke werelden de formatie, beide plannen, alle geregistreerde acties, statistieken en de uitslag ongemoeid, zowel in de gewone als in de snelle simulatie.

Een hoger aangeschreven club koos in 2.40 eerder hoge druk, zelfs als de trainer nog geen informatie had over het spel van de tegenstander. Genk opende alle veertien duels met hoge druk. Achter de eerste lijn bleef dan ruimte voor een counter. In 2.41 kan een trainer extra dekking kiezen tegen een sterke openbare selectie. Een lagere waarde bij de tegenstander is op zichzelf geen aanleiding meer om die dekking prijs te geven.

Het carrièreprofiel toont de vijf hoogste ratings in de volledige geregistreerde selectie, inclusief eventueel onbeschikbare spelers. De trainer kent de geheime basis en het plan van zijn tegenstander niet. In losse wedstrijden geldt de gepubliceerde teamrating. Tijdens het spel blijft de trainer reageren op de zichtbare schijven en het spelverloop. De fysica, beurtklok en maximale schotkracht zijn ongewijzigd.

## Dezelfde wedstrijden opnieuw

Elk duel is vanuit het archief tot vlak vóór de tactische keuze gereconstrueerd. De veertien herhalingen met 2.40 kwamen overeen met de bewaarde uitslagen, statistieken en acties. Voor de openbare selectiekracht is de toenmalige selectie gereconstrueerd. Beide teams speelden met AI, met twee helften van twee minuten. Spelers, trainers en fitheid bleven per start gelijk. De 56 starts bevatten de 14 originele starts en dezelfde duels met de andere aftrapper, een andere geldige balpositie of beide.

| Aanpak | 14 originele starts · W–G–V en goals | Alle 56 starts · W–G–V en goals |
|---|---|---|
| 2.40 | 3–2–9 · 27–42 | 16–6–34 · 136–174 |
| 2.41 | 5–3–6 · 42–38 | 24–7–25 · 169–159 |
| Proef zonder enig niveauverschil in het openingsplan | 6–2–6 · 43–37 | 21–7–28 · 161–161 |
| Proef met ook aangepaste druk tijdens het spel | 6–3–5 · 36–35 | 22–10–24 · 157–170 |

In 2.41 koos Genk tien keer hoge druk, drie keer een middenblok en één keer drie voorin. De wijziging helpt in deze confrontaties. Zelfs nu bleef Genk kwetsbaar. De herhalingen delen dezelfde uitgangssituaties en de resultaten werkten niet door in volgende duels. Ze bewijzen geen nieuwe eindstand en leveren geen unieke oorzaak voor elke nederlaag.

## Wat de algemene rating mist

De basisspelers van Genk hadden minder spelinzicht (36,2 tegen 56,5). Dit kenmerk volgt uit de speler-ID en valt buiten de algemene rating. Het staat nu in het spelersprofiel. Het beïnvloedt de bedenktijd van beide partijen en weegt voor 11% mee in het AI-niveau. Dat geeft Genk rekenkundig 2,23 punten nadeel als alle andere kenmerken gelijk zijn. Ook de aanvalskwaliteit van de trainers lag lager (60,2 tegen 75,6). Bij een controle waarin beide ploegen zelf mochten aftrappen was het totale AI-niveau in de eerste beurt gemiddeld 65,16 tegen 63,53. Dit beschrijft alleen de openingsbeurt.

## Andere clubs en controlegroepen

De [eerdere meting](verslag-2.40.md) bevatte duels in de hoogste divisies op de eerste competitiedag met 9 tot en met 22 punten verschil tussen de beste vijf. Per wereld zijn hoogstens twee hoge en twee andere openingen van de sterkere ploeg meegenomen. Elke versie kreeg dezelfde basisspelers, trainers, aftrapper en startwaarde. De getallen zijn winst–gelijk–verlies en doelsaldo van de sterkere selectie.

| Startwaarden | Duels | 2.40 | 2.41 | Neutrale opening |
|---|---|---|---|---|
| 24051–24070 | 72 | 53–2–17 · +197 | 50–4–18 · +222 | 54–6–12 · +208 |
| 24201–24230 | 109 | 73–5–31 · +254 | 72–7–30 · +208 | 79–10–20 · +303 |
| Samen | 181 | 126–7–48 · +451 | 122–11–48 · +430 | 133–16–32 · +511 |

In de groep met hoge druk veranderde de balans van 51–5–26 naar 55–7–20. Bij de overige 99 duels ging die van 75–2–22 naar 67–4–28. Er is hier **geen algemene verbetering** van de resultaten van favorieten. Ook het optreden van de tegenstander verandert. De selectie van wedstrijden en terugkerende clubs beperken wat hieruit is af te leiden.

Bij tien echte clubparen met selecties van 75 tegen 55, zestien startwaarden per paar (24101–24116) en wisselend thuisvoordeel, waren de resultaten **119–8–33 met 632–281** in 2.40 en **131–6–23 met 654–254** in 2.41. De teams zijn in 2.40 aangemaakt en in beide wedstrijdmotoren gebruikt. Er is geen selectie gewisseld of verzwakt om een verschil te maken.

## Spelers, trainers en belastbaarheid uit elkaar halen

[De gerichte proef](../../tools/quality-gap.mjs) gebruikt vier paren met dezelfde uitgangsrating, vaste formaties, wisselend thuis en uit en 24 startwaarden vanaf 24151. Uitsluitend in deze proef zijn eigenschappen per team tien punten omhoog en omlaag gezet. Elke reguliere wedstrijd is vergeleken met de snelle simulatie, inclusief acties, wissels en eindbord.

| Proef | W–G–V | Goals |
|---|---|---|
| Beide 65, beide trainers 65 | 9–3–12 | 70–70 |
| 75 tegen 55, beide trainers 65 | 16–3–5 | 86–39 |
| Idem, trainer 45 tegen 85 | 3–5–16 | 40–76 |
| Idem als de tweede rij, favoriet opent met pressie | 14–2–8 | 82–49 |
| Twee afwezigen bij de favoriet | 18–1–5 | 94–47 |
| Fitheid 65 bij de favoriet | 3–1–20 | 43–77 |

In de tweede rij hadden de opgestelde spelers gemiddeld 74,58 tegen 54,64. Hun fysieke schotlimiet was 846 tegen 645 en de kleinste richtstap 0,56° tegen 1,07°. Dat voordeel is beschikbaar voor beide besturingsvormen. Tactiek en een extreem trainersverschil kunnen het omkeren. De rij met twee afwezigen laat ook zien hoe gevoelig 24 wedstrijden zijn voor de gekozen spelers en toeval. Het gewicht van de trainer blijft een aandachtspunt.

## Wat merkt iemand die zelf speelt?

[De invoerproef](../../tools/touch-balance.mjs) laat een vaste planner uit 2.38 met leesniveau 65 via de echte aanraakinvoer spelen, in stappen van vier opnamepixels. Per club en bedieningswijze zijn 64 startwaarden vanaf 23801 gebruikt. Deze planner kan veel meer schoten onderzoeken dan een mens. De proef meet het verschil tussen teams en versies bij dezelfde bediening. Je persoonlijke winstkans is hiermee onbekend.

| Tegen Helmond | 2.40 en 2.41 · W–G–V | Goals in 2.41 | Zeges met minstens drie verschil | Proef met neutrale opening · W–G–V |
|---|---|---|---|---|
| Bayern, slepen | 52–3–9 | 254–94 | 31 | 42–11–11 |
| Roda, slepen | 42–10–12 | 152–68 | 11 | 49–9–6 |
| Bayern, fijn richten | 49–9–6 | 241–91 | 31 | 47–5–12 |
| Roda, fijn richten | 46–12–6 | 142–64 | 13 | 45–12–7 |

De volledig neutrale opening scoorde beter in de 181 duels. Ze liet bij gewoon slepen Roda vaker winnen dan Bayern en nam trainers de mogelijkheid af vooraf rekening te houden met een sterkere selectie. Daarom behoudt 2.41 die informatie en de mogelijkheid om dekking te zoeken. Bij een aparte AI-tegen-AI-proef op de nieuwe versie (24101–24116) speelde Bayern tegen Helmond 15–1–0 (110–24), Roda 5–7–4 (30–26) en Genk tegen Eupen 12–2–2 (44–17). Zestien duels geven geen betrouwbare schatting van zeldzame verrassingen.
