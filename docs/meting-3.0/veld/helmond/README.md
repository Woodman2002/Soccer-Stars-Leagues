# Real Madrid en Helmond Sport op het veld

## Hoe de 0–4 ontstond

Voor de eerste proef koos ik vanaf afgeronde posities de plaats om op te mikken en de inzet. Ik zag vooraf geen varianten of reactie. De eerste actie ging bij Helmond over de lijn. Het was een aftrap. Die mag in SSL geen doelpunt opleveren. Dat gebeurde ook bij zet 26 en 36. Ik gaf daarmee de aftrap weg. In het open spel had Real maar twee pogingen. Eén was op doel. Helmond kreeg vijf pogingen op doel en scoorde bij zet 10, 12, 25 en 35. Bij alle vier bestond al een directe lijn naar het doel. De toets probeert vijf punten op de doellijn, vanaf elke inzetbare schijf met volle inzet. Dat zegt dat een lijn bestaat, niet dat de computer precies die lijn koos.

Ook de proefopstelling klopte niet helemaal. Het oude gereedschap begon in een neutrale wereld en stelde de computer bij een hervatting niet in zoals het speelscherm dat doet. De aftrapregel zelf klopte. Door alleen die computerinstelling te herstellen en alle coördinaten letterlijk te herhalen, werd het 0–2. Na de eerste andere veldstand slaan dezelfde opdrachten op andere posities. Deze controle bewijst dus niet dat twee van de goals door die instelling kwamen. Voor de volgende drie duels koos ik opnieuw, steeds op het actuele bord.

| Proef | Score | Pogingen | Op doel | xG | Zetten |
|---|---:|---:|---:|---:|---:|
| [Oude proef](oud.log) | 0–4 | 2–5 | 1–5 | 0,058–3,050 | 37 |
| [Zelfde invoer na correctie](herstel.log) | 0–2 | 1–3 | 0–3 | 0,050–1,775 | 37 |
| [Los duel met Real](snel.log) | 1–1 | 7–3 | 5–1 | 0,717–2,300 | 39 |
| [Carrière met Real](club.log) | 2–2 | 10–2 | 7–2 | 2,275–1,250 | 38 |
| [Carrière met Helmond](omkeer.log) | 2–5 | 2–9 | 2–7 | 1,100–4,125 | 34 |

Alle duels op 2 × 120 seconden, met vijf seconden speeltijd per eigen keuze. In de eerste vier regels koos ik voor Real. Bij de laatste regel nam de computer Real over. Dit is geen menselijke bediening op een telefoon. Het zijn keuzes via een terminal. Het losse duel en beide carrières hebben verschillende startomstandigheden. Ook de aanstelling van de eigen trainer verschilt. De tabel meet geen winstkans.

## Wat de schutter kan en wat je ermee doet

In het tweede carrièreduel scoorde Helmond eerst. Real kwam terug en scoorde vijfmaal. Bij de 2–2 had Real al veel vaker op doel geschoten. Helmond benutte zijn beide kansen. Twee voorbeelden uit dat laatste duel tonen waarom juist de laatste richtstap belangrijk is.

* Zet 9 met Nahuel Barco. De invoer was 1,688° bij 94% en werd 1,765°. De bal ging er niet in. Een kwart graad naar de andere kant van de dichtstbijzijnde stap, dus 0,25° van de invoer af, leverde op een kopie een goal op.
* Zet 33 met Matías Pérez. De invoer was 33,224° bij 95%. Op 33,2° viel de 2–2. Met een kwart graad méér of minder invoer ging de bal er in beide gevallen niet in.

De proef na afloop wisselt uitsluitend kracht, precisie, massa en conditie van de vijf spelers aan zet met die op de overeenkomstige plekken bij de tegenpartij. De schijven krijgen de bijbehorende massa. Positie, fitheid vóór de actie, staf, eerdere besluiten, persoon, verstreken tijd en andere ploeg blijven staan. De beurtlimiet kan door de eigenschappen veranderen. Een verstreken limiet wordt apart gemeld. Bij de 2–2 bleven alle 32 open zetten beschikbaar. Bij ongewijzigde eigen invoer leverden de zestien Real-posities met de oorspronkelijke vijf tweemaal een directe treffer op, met de Helmond-kwaliteiten eenmaal.

Op dezelfde zestien borden liet ik achteraf ook de computer aanleggen. Met de oorspronkelijke kwaliteiten vielen zeven onmiddellijke treffers, met die van Helmond één. Gemiddeld bekeek de computer 141 tegenover 26 mogelijke lanceringen. Op de zestien andere borden maakte Helmond twee treffers en met de kwaliteiten van Real zeven. In het losse duel waren dat voor Real vier tegen één en voor Helmond één tegen negen. Dit zijn afzonderlijke zijpaden. Ze mogen niet opgeteld worden tot een wedstrijdscore. Een andere keuze verandert het hele vervolg.

## Wat is hersteld

Een rechtstreeks doelpunt uit de aftrap krijgt uitleg bij de wedstrijdkeuze en bij de herstart zelf. Ook twee opeenvolgende ongeldige treffers geven een melding. Bij weinig ruimte blijft de korte tekst staan en wijst de wedstrijdkop aan wie aftrapt. De melding zoekt een vrije plaats tussen de schijven. De schermcontrole toetst ook of de hele melding binnen het zichtbare deel van het veld past.

Bij fijn richten op 320 beeldpunten ging de bewuste stap van 0,3° bij 90% inzet verloren als de eerste vinger twee beeldpunten verschoof na het optillen van de tweede. Bij 2,9 beeldpunten versprong de richting zelfs naar 358,4°. De tolerantie was uitgedrukt in veldafstand en kromp mee met het scherm. Bij de overdracht blijft de instelling nu staan binnen drie CSS-pixels, met de bestaande minimumafstand op grote schermen. Daarbuiten pak je de besturing geleidelijk weer op. Er is geen doelherkenning en geen verandering aan de schotfysica.

De regressies staan in tests/shot-input.test.mjs, tests/vasthouden49.py, tests/overdracht49.py, tests/lijn49.py, tests/aftrap49.py en tests/tegenpartij49.py. Bij de proeven met Real en Helmond op 320 × 568, 390 × 844 en de twee gedraaide maten zijn 1, 2 en 2,9 pixels gecontroleerd in de richting van de pijl en er dwars op. Een grotere beweging kan de pijl weer bijstellen. Chromium simuleert de schermafmetingen. Het loslaten van uitsluitend de tweede vinger is apart als pointergebeurtenis aangeboden. Er waren geen menselijke proefpersonen.

## Herhalen

Gebruik de bijbehorende versie van de wedstrijdmotor. De invoer staat in de vier tekstbestanden. De gecomprimeerde regels bevatten per zet de gemeten en de afgeleide uitkomsten. De controle gebruikt geen gegevens uit latere beurten bij het kiezen.

```bash
set -eo pipefail
d=docs/meting-3.0/veld/helmond
uit=$(mktemp -d)
function vergelijk_duel {
  naam=$1
  invoer=$2
  shift 2
  node tools/veldproef.mjs "$@" --controle --vijf --verslag <"$d/$invoer.txt" >"$uit/$naam.log" 2>"$uit/$naam.jsonl"
  cmp "$d/$naam.log" "$uit/$naam.log"
  gzip -dc "$d/$naam.jsonl.gz" | cmp - "$uit/$naam.jsonl"
}
vergelijk_duel oud real c103 c33 5 23901 --archief
vergelijk_duel herstel real c103 c33 5 23901 --archief --hervatten
vergelijk_duel snel snel c103 c33 5 23902 --los
vergelijk_duel club club c103 c33 5 23901
vergelijk_duel omkeer omkeer c33 c103 5 23901
```
