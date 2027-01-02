# Wat de vijf op het veld kunnen

Voor de actuele proef met Real Madrid en Helmond Sport, de verklaring van de 0–4 en de correctie van de trainer bij hervattingen zie [de nieuwe veldproef](helmond/README.md). De vier oudere verslagen hieronder gebruikten een neutrale carrière en misten de computerinstelling voor de volgende herstart. Deze zijn uitsluitend met `--archief` reproduceerbaar.

## Rekenproef en zelf gekozen zetten uit elkaar houden

Ik koos voor vier duels steeds zelf de volgende zet vanuit de afgeronde posities, zonder de volgende actie op te vragen, terug te spoelen of de uitslag eerst te simuleren. De computer speelde rechts. De motor rekende vijf seconden voor elke eigen invoer en de echte voorbereiding voor de computer. Alle duels duurden 2 × 120 seconden. Dit test de keuzes en gevolgen via invoer in de wedstrijdmotor. Het is geen proef met een menselijke speler die het touchscreen vasthoudt. De toelichting hieronder is een terugblik bij de vastgelegde invoer. Zij bevat geen gemeten gevoel van zekerheid of menselijke nauwkeurigheid.

Met `--verslag` staan de gekozen invoerregels op dezelfde plek in het resultaat als bij de oorspronkelijke terminalproef. Zonder die optie toont het hulpprogramma alleen de reactie van het spel. De volgende controle vergelijkt de vier verslagen inclusief alle 67 ingevoerde zetten met de tekstblokken in de Markdown-bestanden. De oorspronkelijke terminalbestanden van beide Roda-duels blijven bewaard. Daar stond bij een lege wissellijst nog `undefined`. De verslagen en het hulpmiddel tonen nu 0.

```bash
set -eo pipefail
veld=docs/meting-3.0/veld
for paar in c103-c32 c32-c103 c23-c30 c23-c2
do
  node tools/veldproef.mjs "${paar%-*}" "${paar#*-}" --archief --verslag < "$veld/$paar.txt" \
    | cmp - <(sed -n '/^```text$/,/^```$/p' "$veld/$paar.md" | sed '1d;$d')
done
node tools/niveau.mjs | cmp - docs/meting-3.0/niveau-2.48.jsonl
```

Alle vier de transcripties kwamen bij een tweede uitvoering in 3.0 exact terug, inclusief balposities, score en klok. De [controle bij 2.48](../niveau-2.48.jsonl) is een andere proef, met een **vast patroon** van invoer, aftrappen, beide selecties en de controlegetallen van het veld. De vier regels uit `node tools/niveau.mjs` waren bij herhaling in 3.0 bytegelijk.

## N-01 · openingsselecties

Carrière 23901, dag nul, iedereen bij aftrap 100% fit. De vier kwaliteiten per speler, naam, ID, snelheid en hoekstap staan in het controlebestand. De volgorde is de werkelijke wedstrijdvolgorde.

| Ploeg | Vijf | Beschikbare bank | Trainer |
|---|---|---|---|
| Real Madrid | 95, 91, 92, 91, 93 | 89, 90, 87, 85 | Danny Bennett 82 |
| MVV Maastricht | 47, 41, 42, 43, 43 | 41, 33, 36, 33 | Lucas Prins 61 |
| Roda JC | 47, 55, 56, 56, 57 | 50, 46, 45 | Jari Mulder 61 |
| TOP Oss | 51, 51, 47, 45, 49 | 40, 42, 39, 37 | Boaz Veenstra 50 |
| Ajax | 85, 72, 75, 74, 78 | 66, 64, 63, 62, 60 | Jens Bos 59 |

In twee afzonderlijke controles viel de beste speler van Real weg. Bij schorsing of verhuur bleef de vervangende vijf met dezelfde massa, snelheid en ploegklok staan, ook als ik alle vaardigheden van de afwezige verlaagde tot 1. De verhuur in dit onderdeel is een gecontroleerde testopstelling. Een werkelijk voorstel om deze ster naar België te sturen werd geweigerd. Zie [de spelersproeven](../../spelerscijfers-3.0.md) voor een wél afgesloten buitenlandse huur.

## N-02 tot N-04 · vier volledige partijen

| Duel en uitvoer | Eigen acties | Alle beurten | Score | Wat de volgende keuze bepaalde |
|---|---:|---:|---:|---|
| [Real – MVV](c103-c32.md) | 17 | 35 | 1–4 | Veel bereik, ook veel risico als de laatste verdediger mee naar voren gaat. |
| [MVV – Real](c32-c103.md) | 17 | 35 | 0–9 | Op eigen helft was de bal nog doseerbaar. Een te lange kaats gaf Real direct ruimte. |
| [Roda – TOP](c23-c30.md) | 18 | 35 | 0–4 | Een ingesloten bal vlak bij de korte hoek kwam moeilijk terug voor het doel. |
| [Roda – Ajax](c23-c2.md) | 15 | 31 | 0–9 | Dezelfde basis liet bij een mislukte diepe aanval een lange tegenzet toe. |

Bij Real koos ik in beurt twee vanaf (391, 428) voor de onderband. De bal lag ter hoogte van (668, 447). Met richtpunt (642, 477) en 76% lag hij na de kaats op (770, 230). Bij de vierde actie verplaatste ik de achterste schijf met 23% om af te schermen. De bal bleef op (323, 150). Bij de dertiende actie mikte ik op een smalle doorgang met 99%. De aansluitingstreffer kwam pas in de tegenzet. Het was geen rechtstreeks geslaagd schot.

Bij MVV ging de zwakst beoordeelde starter met 9% van (233, 48) naar (229, 54). Dit was een kleine verplaatsing zonder onbedoelde harde uithaal. De veertiende actie hield een schijf dicht bij het eigen doel. De vijftiende bracht de bal vanuit de eigen hoek naar (523, 220). Het leverde geen treffer op. Een winbare kans na een fout van Real kan ik uit deze ene nederlaag niet afleiden.

Roda kwam bij beide tegenstanders tot voorbij x = 790. Tegen TOP was een schot uit de eigen doelmond riskant. De bal belandde kort voor de vierde tegentreffer op (31, 233). Tegen Ajax lag de bal na de eerste aanval op (797, 117), na de reactie al op (68, 81). Een schijf bij de kaatslijn houden en de aanvallende kracht verlagen als de bal de achterwand gaat halen zijn concrete alternatieven. Alleen de gepaarde meetreeks kan iets zeggen over gemiddeld verschil tussen de tegenstanders.

## N-05 en N-06 · vrije lijn

Op een veld van 840 bij 480 stond de aanvaller op (240, 240) en de bal op (430, 240). Zestien gekoppelde startwaarden 23901 t/m 23916. Iedere trainer koos zelf. De poging van MVV ging zestienmaal op doel en erin. Real scoorde veertienmaal. Bij 23914 en 23915 was de voorgenomen richting exact horizontaal met 35,55% kracht. Beide voorgenomen acties gingen bij exacte uitvoering erin. Na loslaten werd dat 31,29% bij +0,70° en 30,32% bij −0,35°. De bal strandde op x = 815,19 en 770,13. Beiden hadden dus zicht op een goede kans. De marge in de gekozen kracht en de uitvoering waren hier doorslaggevend. De steekproef meet één open lijn.

Voor het kleine verschil tussen 67, 69, 70 en 73 zie [de verre bal bij oplopende kracht](../../spelerscijfers-3.0.md). Tussen 67 en 73 ging de onderste scorende inzet van 85% naar 78%. Een vergelijkbaar schot met 90% kon bij alle vier lukken.

## N-10 tot N-12 · identiteit, trainer en spelvorm

De tests staan in `tests/niveau49.test.mjs`. De clubnaam en het embleem omwisselen veranderde noch de computerkeuze noch de uitkomst bij dezelfde invoer. Bij omwisselen van de spelers volgde het voordeel de speler. Recht vooruit met volle kracht vanaf (75, 240) naar de bal op (600, 240) gaf 1.202,86 veldeenheden per seconde en een doelpunt voor de Real-speler. De MVV-speler kwam tot 515,27 en scoorde niet. De eerste controle vergeleek ook de opstelling ná een doelpunt. Die verschilde bij de omgekeerde clubs omdat daarbij ook het formatieplan wisselde. Met de herstartformatie vast stond dezelfde schijf ook weer op dezelfde plaats.

[Zes beurten per trainerpaar](trainer.json) met verder dezelfde spelers en opstelling. In de volgende tabel telt dekking alleen schijven op het eigen achterste kwart na de eerste beurt. De zoekruimte is het aantal te onderzoeken mogelijkheden volgens de planner. Het zijn geen bonussen op de snelheid. De proef wisselde alle vakvaardigheden van de trainers. Andere eigenschappen en de omstandigheden bleven gelijk.

| Thuis tegen uit | Trainerpaar | Eerste keuze | Zoekruimte | Dekking | Vervolg overwogen | Na zes beurten |
|---|---|---|---:|---:|---|---|
| Real – MVV | 50 / 50 | controle | 52 | 1 | ja | 0–0 |
| Real – MVV | 15 / 85 | doel | 42 | 1 | ja | 0–0 |
| Real – MVV | 85 / 15 | ruimen | 62 | 1 | ja | 1–0 |
| Roda – TOP | 50 / 50 | doel | 22 | 3 | nee | 0–0 |
| Roda – TOP | 15 / 85 | hoek opzoeken | 17 | 4 | nee | 0–0 |
| Roda – TOP | 85 / 15 | snijden | 30 | 4 | ja | 0–1 |

Het interne risico van de eerste Real-actie was respectievelijk 15,17, 7,64 en 48,14 in de beoordelingsfunctie. Het is geen percentage. Beter vooruitkijken betekende in dit voorbeeld ook meer risico aanvaarden. Na de eerste keuze zijn de borden verschillend. Alleen de eerste beurt is een zuivere vergelijking van dezelfde positie.

Vier openingsborden gingen door de carrière- en de losse wedstrijdvorm in de gewone bundel en in de rondeworker. Een vaste handeling na vijf seconden gaf dezelfde positie van alle elf objecten, fitheid, score, klok, fase, bezetting en beurt. Ook de vrije AI-keuze van de eerste zet en haar gevolgen waren bij deze vier aftrappen gelijk. De context en de gekozen tactiek kunnen verderop wel verschil maken.

## N-16 · zelf proberen

Open **Oefenveld → Kracht of precisie?** Kies een situatie. Trek op het veld naar links en laat los, of kies **Doe voor**. Beide schijven krijgen dezelfde uithaal. Tik op **Kracht** en daarna op **Precisie** om hun banen te vergelijken. De witte stippellijn volgt de schijf, de gele lijn de bal. Met het toetsenbord kun je het veld met Tab kiezen. Gebruik omhoog en omlaag om te richten, links en rechts voor de inzet en Enter om te schieten.

Beide spelers hebben rating 69, massa en conditie 69 en volledige fitheid. De eerste heeft 98 kracht en 40 precisie. De tweede heeft 40 kracht en 98 precisie. De drie onderstaande verschillen komen uit **Doe voor**. Een andere uithaal kan anders aflopen.

1. Bij **Verre bal** moet de schijf vanaf (75, 240) naar de bal op (600, 240). Beide spelers richten bij volle inzet precies naar rechts. De harde schutter scoort. De tweede schijf komt niet tot bij de bal. In vrije ruimte rollen ze bij deze inzet respectievelijk 161% en 55% van de veldlengte.
2. Bij **Smalle opening** staat de schijf op (230, 235) en de bal op (535, 240). Vanaf hier halen beiden de bal. De gevraagde richting is 1,07° omlaag. De eerste schijf vertrekt onder 1,91° en raakt de bal zonder te scoren. Met de kleinere hoekstap komt de tweede op 1,15° uit en scoort.
3. Vink **Verdediger in de schotlijn** aan. In beide situaties houdt de verdediger de spelers van de bal. De botsing is bepalend. Als de verdediger bij de verre bal in de rekenproef 23 veldeenheden hoger staat, kaatst zijn schijf de bal juist het doel in.

De proef rekent met de gewone wedstrijdmotor en geldt alleen voor deze twee oefenspelers. Er is geen uitslag ingesteld. De vergelijking wijzigt de carrière, het eigen oefenveld en de afzonderlijke schotmeting niet. Zie [spelerscijfers-3.0](../../spelerscijfers-3.0.md) voor een aankoop en een wissel die dezelfde afweging geven.

Controleer de baan per tijdstap tegen de rondeworker met `node --test tests/schotproef49.test.mjs`. Speel de bediening opnieuw in het offline Pages-archief met `python3 -B tests/schotproef49.py`. Deze controles meten de berekende uitkomst en de invoer in Chromium. Wat een menselijke speler zelf met een vinger op het scherm voelt, blijft open.
