# Welke investering liet een Europese winnaar liggen?

**Arsenal kon op dag 20 van seizoen 8 de tribune met 8.500 plaatsen uitbreiden.** Het bestuur liet die mogelijkheid voorbijgaan, hoewel de geraamde jaarlijkse opbrengst € 42.193 boven de kosten lag vóór de risicoafweging. De feitelijke capaciteit bleef tot en met seizoen 10 op 82.000 plaatsen.

Dit zijn waarnemingen uit proef 257. Net als bij de [tweede keuze van VVV](../vooruitkijken/README.md) is de uitvoerbaarheid afzonderlijk getoetst op het moment van de beslissing. De echte uitkomsten staan in de [clubboeken](boeken.csv.gz) en [transfers](koop.csv.gz).

## Arsenal na de Europese titel

In seizoen 7 ontving Arsenal € 4.467.000 aan Europese premies, inclusief € 950.000 voor de titel. Het begon seizoen 8 met € 193.129.073. De Europese inkomsten waren een van de bijdragen aan die kas. Op de vergaderochtend rekende het bestuur [vier alternatieven](../../duur257/degradatie/overleg.json.gz) door. Geen kreeg een positief eindoordeel.

| Eén extra stadionvak | Bedrag |
|---|---:|
| Kas op het beslismoment | € 200.420.064 |
| Ruimte voor een investering na de reserveringen van het bestuur | € 44.509.436 |
| Eenmalige projectprijs | € 3.790.000 |
| Geraamde tijdelijke inkomstenderving | € 420.736 |
| Jaarlast inclusief verdeling van de prijs en hinder over de horizon | € 531.706 |
| Geraamde jaarlijkse baten na weging van de bezoekersgegevens | € 573.899 |

Het bestuur woog de jaarlast zwaarder bij een voorzichtig financieel beleid en onzekerheid over de aanhang. Inclusief de prioriteit voor uitbreiding bleef het eindoordeel negatief. Het laten liggen van de bouw is daarmee verklaarbaar. In een aparte kopie accepteerde de normale bouwfunctie de opdracht zonder bijstorting. Ze boekte de prijs meteen af naar € 196.630.064 en registreerde 275 dagen werk met tijdelijk 4.100 geblokkeerde plaatsen. De oorspronkelijke wereld bleef gelijk. Daar kwam later in seizoen 9 medisch werk en in seizoen 10 een commercieel project. Geen van beide betrof de tribune.

Dit bewijst een destijds uitvoerbare, overgeslagen investering met een positieve opbrengstraming vóór de risicoafweging. Of de extra stoelen bezet zouden zijn, hoe de bouw de transfers zou beïnvloeden en welk rendement werkelijk zou zijn behaald, blijft open.

## Newcastle en Milan betaalden ook voor oude afspraken

* **Newcastle United na promotie.** De kampioen van divisie 2 betaalde in seizoen 5 op dag 1 € 4.438.000 vast voor Kamaldeen Frimpong en door promotie nog € 409.000 voor hem en € 226.000 voor Raphaël Dupont. Daar stond € 534.000 aan ontvangen termijnen tegenover. Op dag 9 verkocht de club Frimpong voor € 11.175.000. Op dag 26 opende Newcastle voor Christ Mbaye bij Lyon op € 8.458.000. De geregistreerde beginvraag was € 14.689.000 en de marktwaarde € 10.354.000. Newcastle tekende uiteindelijk op zijn grens van € 15.001.000, dus € 312.000 boven de beginvraag. De betaling was gespreid. Er ging € 7.501.000 direct af. De resterende € 7.500.000 staat zowel bij de slotverplichtingen als bij de echte afschrijving op dag 1 van seizoen 6. Na die betaling resteerde € 1.833.323. Mbaye kwam in seizoen 5 bij Newcastle tot twee competitiebasisplaatsen en 338 minuten in alle geregistreerde duels. De spreiding maakt een vergelijking met een lagere prijs bij directe betaling onvolledig.
* **AC Milan na Europese winst.** De club ontving in seizoen 3 € 4.396.000 Europees geld. Op dag 1 van seizoen 4 betaalde ze € 12.446.000 voor Borja Vázquez en ontving € 13.447.000 voor Stefano Bianco. De oude afspraken leverden per saldo € 1.001.000 op. Milan kocht op dag 2 Unai Iglesias voor de vraagprijs van € 15.021.000 bij € 13.858.000 marktwaarde. Hij werd op dag 4 verhuurd aan Rayo Vallecano. Tegenover nul minuten bij Milan staan [veertien competitiebasisplaatsen en 1.260 minuten bij Rayo](../../duur257/negen/aanwinsten.csv.gz). Een prijs boven marktwaarde en nul eigen minuten zijn onvoldoende om achteraf een miskoop vast te stellen.

## Herhalen vanuit de projectmap

De eerste controle gebruikt de historische worker en de echte ochtend uit het archief, in geheugen tot het overleg. De lijst van alternatieven moet overeenkomen met de [eerder gecontroleerde herhaling](../../duur257/degradatie/README.md). De extra opdracht loopt alleen in een afzonderlijke kopie tijdens dit overleg. De latere clubhistorie komt rechtstreeks uit het bewaarde slotbestand. Alle bedragen uit de ruwe bestanden zijn duizenden euro's.

<details>
<summary>Bouwopdracht en later projectregister</summary>

```bash
node --input-type=module <<'JS'
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='../scratch/controle257/dist/';
const path=root+'sim-23901-20/';
const source=file(root+'site/world/game-worker.js','utf8');
const book=JSON.parse(unpack(file('docs/meting-3.0/duur257/degradatie/overleg.json.gz')));
const hash=v=>createHash('sha256').update(v).digest('hex');
assert.equal(hash(source),book.build);
const input=deserialize(unpack(file(path+'before-8-19.v8.gz')));
assert.deepEqual([input.build,input.w.seed,input.w.year,input.w.day],[book.build,23901,8,19]);
const original=book.trace.find(a=>a.id==='c34');
const mark='considerBuilding(w,club,tables);';
assert.equal(source.split(mark).length,2);
const hook=`{
 const audit=[];
 considerBuilding(w,club,tables,audit);
 if(club.id==='c34')check(w,audit,module17);
}`;
let count=0;
function check(w,audit,F){
 count++;
 assert.equal(w.day,20);
 assert.deepEqual(audit,original.audit);
 const t=w.teams.c34;
 const expected=audit.find(x=>x.type==='section');
 assert.equal(t.cash,original.before);
 assert.equal(t.cash,original.cash);
 assert.equal(original.projects,0);
 const snapshot=hash(JSON.stringify(w));
 const copy=structuredClone(w),u=copy.teams.c34;
 const offer=F.buildingProposal(copy,u,'stand','section');
 assert.ok(offer&&!offer.reason);
 assert.equal(offer.cost,expected.cost);
 const before=u.flows.projects||0;
 assert.equal(F.buildFacility(copy,u,'stand','section'),true);
 assert.equal(Math.round((t.cash-u.cash)*1000),offer.cost*1000);
 assert.equal(Math.round((u.flows.projects-before)*1000),offer.cost*1000);
 const job=[u.construction,u.parallel37].find(j=>j?.kind==='stand');
 assert.equal(job.type,'section');
 assert.equal(job.cost,offer.cost);
 assert.deepEqual(u.projects9.at(-1).slice(0,3),[8,20,'stand']);
 assert.equal(snapshot,hash(JSON.stringify(w)));
 console.log({voor:t.cash,na:u.cash,plaatsen:t.site37.seats,werk:job,afweging:expected});
}
const C=Function('self','check',source.slice(0,source.indexOf('const module49=')).replace(mark,hook)+'\nreturn module48;')({},check);
C.advance(input.w,{until:20,arrive:20,stop:false});
assert.equal(count,1);
const end=deserialize(file(path+'after-10.v8'));
assert.deepEqual([end.build,end.w.year,end.w.day],[book.build,11,0]);
const club=end.w.teams.c34;
const later=club.projects9.filter(a=>a[0]>=8);
assert.ok(!later.some(a=>a[2]==='stand'));
console.log({plaatsen:club.site37.seats,later});
JS
```

</details>

<details>
<summary>Ontvangsten, afschrijvingen en biedingen</summary>

```bash
python3 -B - <<'PY'
import gzip, json
from pathlib import Path
src = Path('../scratch/controle257/dist/sim-23901-20')
for y,club,pid,day in [(4,'c138','p1njitz3-0',2),(5,'c41','p1g9038v-1',26),(6,'c41','p1g9038v-1',0)]:
    with gzip.open(src/f'journaal-{y}.jsonl.gz') as f:
        for a in map(json.loads,f):
            if a['event']=='invoice' and club in (a['bill']['to'],a['bill']['from']):
                print(y,a['bill'],a['isDue'])
            if a['event']=='flow' and a['phase']=='day20' and a['id']==club:
                print(y,a['amount'],a['balance'])
    if not day:
        continue
    with gzip.open(src/f'season-{y}-events.jsonl.gz') as f:
        for line in f:
            if pid.encode() not in line:
                continue
            r=json.loads(line)
            if r['year']!=y or r.get('player')!=pid:
                continue
            if r['day']>day:
                break
            if r['day']==day and r.get('club')==club and r['event'] in ('fee-opening','transfer-proposal','signed'):
                print({k:r[k] for k in ('event','marketValue','ask','openingFee','limit','fee','split') if k in r})
    with gzip.open(src/f'season-{y}-players.json.gz') as f:
        print([m for m in json.load(f)['market'] if m[2]==pid])
PY
```

</details>
