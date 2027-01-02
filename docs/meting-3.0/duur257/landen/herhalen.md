# Herkomst en herhaling van de landencontrole

[Uitkomsten](README.md) · [Tv-geld](televisie.md) · [Vingerafdrukken van beide meetreeksen](bronnen.csv)

De [controle op competitiegegevens](../../../../tools/landen257.mjs) leest vertrouwde V8-standen van iedere eerste en laatste speeldag en de opgeslagen opening na seizoen 10. De trainer is werkloos zonder beslissingsrecht. Bij iedere overgang berekent de controle de gemiddelde speelsterkte opnieuw uit de gespeelde minuten en gewogen ratings per club. Ook de gewone functie `updateLeagues` draait op die kopie. Beide moeten de vastgelegde nieuwe niveaus opleveren. Alle 800 controles slagen. Ook de Europese rang en het puntentotaal van elk land vanaf de tweede opening sluiten aan op de opgeslagen historie.

De huidige spelmotor maakte met startwaarde 23901 voor 257 dezelfde clubnamen, landen, divisies, startkassen, prestige en spelersreeksen per club met ID, leeftijd, rating, weekloon en contractduur. De oudere aanvang van 121 wijkt af. De vergelijking telt clubs steeds binnen hun eigen reeks. Beide metingen gebruiken de werkelijke slagings- en uitvalgevallen. De rapportage van een verschil in uitkomst tussen de twee reeksen bewijst op zichzelf geen effect van een enkele spelregel.

De controle gebruikte Node 24.22.3 en Python 3, zonder optimalisatie van de asserties.

| Motor | SHA-256 |
| --- | --- |
| Proef 257 | `b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f` |
| Proef 121 | `99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510` |
| Eerste herberekening competitie | `edada7d1cd2ff8f4563662ce81ec09db203b1478a0dc86410d00afd85abcc988` |
| Hercontrole competitie en tv | `cf25d2c726b3659bf437028e3c33c8b2e20ca217bf16430a453c8545469cc5a9` |
| Wedstrijdmotor bij de twee herberekeningen | `12300f6493807a2adfc4ce815659f1aaa4bdbb60febad40d6e3adf610ba15b06` |

De [compacte competitiemeting](competities.json.gz) en de [tv-tegenproeven](tv.json.gz) bewaren de eerste berekeningen. Met de nieuwere motor zijn de uitkomsten gelijk met uitzondering van de motorvingerafdruk. De afzonderlijke tv-tegenproef gebruikte eerst de originele motor van 257. Hij voegt in de tijdelijke testkopie een keuze toe voor de invoer van `bid` en `audience`. De oorspronkelijke spelbestanden en de langdurige simulaties blijven ongewijzigd.

## Met de bewaarde reeksen

Deze opdrachten lopen vanuit de projectmap met de gebouwde worker in `dist/site`. Stel `b` en `c` in op de desbetreffende meetmappen. De controle bewaart tijdelijke uitvoer apart. Er worden geen wedstrijden gespeeld.

```bash
set -euo pipefail
b=/workspace/scratch/controle257/dist/sim-23901-20
c=/workspace/scratch/controle121/dist/sim-23901-20
map=docs/meting-3.0/duur257/landen
uit=$(mktemp -d)
python3 -B tools/landen257.py "$b" "$c" "$uit"
for pad in "$map"/*.csv
do
  cmp "$pad" "$uit/$(basename "$pad")"
done

node --expose-gc tools/landen257.mjs "$b" "$c" | gzip -n -9 >"$uit/competities.json.gz"
SSL_SITE="$b/../site" node --expose-gc tools/landentv257.mjs "$b" | gzip -n -9 >"$uit/tv.json.gz"
node --expose-gc tools/landentv257.mjs "$b" | gzip -n -9 >"$uit/nieuwe-tv.json.gz"
python3 -B - "$map" "$uit" <<'PY'
from pathlib import Path
import gzip,json,sys
def read(folder,file):
    with gzip.open(Path(folder)/(file+'.json.gz')) as f:
        return json.load(f)
a,b=sys.argv[1:]
assert read(a,'tv')==read(b,'tv')
for original,repeat,key in [('competities','competities','worker'),('tv','nieuwe-tv','hash')]:
    x,y=read(a,original),read(b,repeat)
    print(original,x.pop(key),y.pop(key))
    assert x==y
PY
```

[De tabelcontrole](../../../../tools/landen257.py) gebruikt per proef 31 ongecorrigeerde clubmomenten en tien kasboeken. De reekshash in bronnen.csv verwerkt in deze volgorde per seizoen de bestandsnaam in UTF-8 gevolgd door de 32 bytes SHA-256 van het gecomprimeerde bestand. Volgorde per seizoen is opening, after-window, last-match, cash en ten slotte alleen opening voor S11. Clubidentiteiten moeten aansluiten en de beste vijf worden opnieuw berekend. In 121 ontbreekt bij drie latere faillissementen de vermelding van een eerdere mislukte inschrijving in het jaarboek. De [historische inschrijflijst](../../duur121/Inschrijving.csv) bevestigt die drie gevallen. Alle 18 en 28 gemiste inschrijvingen in respectievelijk 121 en 257 vallen hier samen met minder dan vijf spelers op dag 28. Dat is geen algemene inschrijfregel.

### Tabellen lezen

* [Stadia](stadia.csv) gebruikt de gemiddelde rating van de vijf sterkste geregistreerde spelers per club, ongeacht fitheid. De bank bevat alle overige spelers. Bij een lege bank is de waarde onbekend. Elke club weegt even zwaar. Een onvolledig vijftal blijft in de telling van clubs, financiën en bezetting staan. `huurverschil` verwijdert alleen inkomende huurspelers bij clubs die dan nog vijf spelers hebben. De kolom `alleen_met_huur` telt hoeveel andere clubs dan hun volledige vijftal verliezen. Samenstelling met alle beschikbare spelers zegt niets over een fictieve terugkeer van elders verhuurde spelers.
* [Groepen](groepen.csv) gebruikt voor verschillen en spreiding de clubs met twee complete eindmetingen. ‘31 compleet’ vereist daarnaast alle tussenmetingen en geen faillissement. De standaardafwijking is die van de waargenomen populatie. [Clubs](clubs.csv) geeft de volledige reeks per clubnummer, ook bij een doorstart.
* [Fasen](fasen.csv) splitst de verandering tussen twee momenten exact in waardeverandering van dezelfde spelers en de som van de binnenkomende ratings min de vertrekkende ratings in de beste vijf, telkens gedeeld door vijf. [Aanwas](aanwas.csv) vergelijkt iedere binnenkomende speler met het gemiddelde van de vrijgekomen plaatsen in datzelfde vijftal. Bij gelijke rating bepaalt het ID de toerekening. De totale verschuiving is onafhankelijk van die volgorde. Eerst telt de zichtbare huurstatus op dag 28, anders de herkomst op dag 0. De indeling volgt plekken en waarnemingen. Er kan op een tussenliggende dag nog een andere werkgever zijn geweest. ‘Vrij’ betekent geen werkgever bij de opening en zegt niets over tekengeld of eerdere voorcontracten.
* [Jaarboeken](boek.csv), clubs.csv en stadia.csv vermelden bedragen in duizenden euro’s. `annualWages` betreft de geraamde jaarlast op de peildag. `payroll` in de boeken is de geboekte betaling. `europe` is reeds onderdeel van `prizes`. De waarden per startgroep zijn gemiddelden. [Landen](landen.csv) en [gevoeligheid](gevoeligheid.csv) gebruiken hele euro’s per betaling. De landenlijst toont de gemiddelde bruto vaste rechten van de hoogste divisie afgerond op de euro.
* In de [tv-brongegevens](tv.json.gz) begint elke regel van `rows` met seizoen, club-ID, land, niveau, prestige, netto kasmutatie en slotkas. Dan volgen vier drietallen met vaste brutorechten, afdracht en plaatsingspremie. Eerst de echte boeking, dan de marktvariant, de clubvariant en de combinatie. De laatste vier kolommen in gevoeligheid.csv tellen uitsluitend veranderingen van teken bij gelijkblijvende andere boekingen.

## Een gewijzigde planningsregel

De oude motor kende al het streefbeeld van vijf spelers en twee wissels. De recentere [bezettingsprognose](../../../../src/world/recruitment.js) neemt zeven nadrukkelijker mee in haar doel. Een herberekening op de ongewijzigde openingsstanden van 257 gaf in S1, S5 en S10 bij respectievelijk 7, 1 en 0 van de 272 clubs een doel onder zeven in de oude versie. De nieuwere versie gaf telkens nul. Op die momenten veranderde het verwachte beschikbare aantal spelers bij geen club. Dat is een vergelijking vóór beslissingen. De vraag wie later een extra speler aantrekt, behoudt of mist vereist een nieuwe reeks.

```bash
node --input-type=module - "$b" <<'JS'
import {engine} from './tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
const fresh=await engine();
process.env.SSL_SITE=process.argv[2]+'/../site';
const old=await engine();
for(const y of [1,5,10]){
 const state=()=>deserialize(unpack(file(process.argv[2]+'/before-'+y+'-0.v8.gz'))).w;
 function sample(E){
  const w=state(),R=E.world_recruitment;
  return Object.values(w.teams).map(t=>{
   const d=R.view14(w,t);
   return [t.id,d.target,d.expected,d.pressure,d.gap];
  });
 }
 const a=sample(old),b=sample(fresh);
 console.log(y,a.length,b.length,a.filter(t=>t[1]<7).length,b.filter(t=>t[1]<7).length,a.filter((t,i)=>t[3]<=0&&b[i][3]>0).length,
  a.filter((t,i)=>t[1]!==b[i][1]).length,a.filter((t,i)=>t[2]!==b[i][2]).length);
}
JS
```
