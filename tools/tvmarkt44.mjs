// Fixed domestic TV component. Quote the very same D1 club against each
// package in a detached copy. Do not change players or advance the clock.
import {engine} from '../tests/bundle.mjs';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_market:M}=await engine();
const pre=process.argv.includes('--opening');
const dir='dist/sim-23901-20',out='../Onderzoek-2.44/data/';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(readFileSync('dist/site/world/game-worker.js'));
const rows=[['S','land','niveau','clubs','recht_op_deelname','bruto_gemiddeld','bruto_min','bruto_max','afgestaan_gemiddeld','netto_gemiddeld','competitiewaarde','zelfde_club_bruto','bieding_niveau','zelfde_club_zonder_europees_effect','zelfde_club_europees_effect']];
const euro=x=>Math.round(x*1000),avg=a=>Math.round(a.reduce((s,n)=>s+n,0)/a.length);
const show=x=>x.toLocaleString('nl-NL');
const tables=[];
for(let y=1;y<=(pre?1:11);y++){
 const file=y===1?dir+'/before-1-0.v8.gz':dir+'/after-'+(y-1)+'.v8';
 if(!pre&&!existsSync(file))break;
 const snap=pre?{w:C.createWorld(null,23901),build}:deserialize(y===1?gunzipSync(readFileSync(file)):readFileSync(file));
 const {w}=snap;assert.equal(snap.build,build);
 assert(w.year===y&&w.day===0&&w.seed===23901);
 const before=hash(JSON.stringify(w));
 const model=w.teams.c0;
 const reference=(country,d)=>({...model,country,division:d,pending22:false,media44:null});
 const quote=(country,d)=>F.settlement(w,reference(country,d)).grossRights44;
 const domestic={...w,tv44:undefined};
 const table=[];
 for(const country of Object.keys(w.strength)){
  const line=[country];
  for(let d=0;d<5;d++){
   const group=Object.values(w.teams).filter(t=>t.country===country&&t.division===d);
   const rights=group.map(t=>F.settlement(w,t));
   const gross=rights.map(x=>euro(x.grossRights44));
   const sold=rights.map(x=>euro(x.ceded44)),net=rights.map(x=>euro(x.rights));
   assert(gross.every((v,i)=>v===sold[i]+net[i]));
   const bid=[...w.strength[country]].sort((a,b)=>b-a)[d];
   const same=euro(quote(country,d)),local=euro(F.settlement(domestic,reference(country,d)).grossRights44);
   assert.equal(same-local,euro(F.tvValue44(w,reference(country,d))));
   rows.push([y,country,d===4?'W':'D'+(d+1),group.length,gross.filter(x=>x>0).length,
    gross.length?avg(gross):'',gross.length?Math.min(...gross):'',gross.length?Math.max(...gross):'',
    gross.length?avg(sold):'',gross.length?avg(net):'',w.strength[country][d].toFixed(4).replace('.',','),same,Math.round(bid),local,same-local]);
   line.push(gross.length?show(avg(gross)):'–');
  }
  line.push(show(euro(quote(country,0))));
  table.push(line);
 }
 if(pre){
  // Hold demand, history and all other clubs fixed. The same 450 minutes
  // are valued on either side of the current level, then quoted afresh.
  const country=model.country,div=model.division,level=w.strength[country][div];
  const values=[],index=[];
  for(const delta of [-12,-8,0,8,12]){
   const v=structuredClone(w),t=v.teams.c0;
   v.globe20.clubs[t.id]={minutes42:450,quality42:450*(level+delta)};
   M.updateLeagues(v,{[t.id]:{division:div}});
   index.push(v.strength[country][div]);
   values.push(euro(F.settlement(v,t).grossRights44));
  }
  console.log({values,index,level,div});
  assert(values.every((v,i)=>!i||v>=values[i-1]));
  assert(index.every((v,i)=>!i||v>index[i-1]));
  assert.deepEqual(index.map(v=>Math.round(v)),[70,71,71,72,72]);
  assert.equal(values[1],values[2]);assert.equal(values[3],values[4]);
  assert(values[0]<values[2]&&values[2]<values[4]);
  assert.equal(values[2],euro(quote(country,div)));
  console.log(model.name,country,'gespeelde kwaliteit versus uitgangswaarde −12, −8, 0, +8, +12',values);
  console.table(table);
 }
 assert.equal(before,hash(JSON.stringify(w)));
 tables.push(table);
}
const csv='\ufeff'+rows.map(row=>row.join(';')).join('\n')+'\n';
const n=tables.length;
if(pre)writeFileSync(out+'tvopening44.csv',csv);
else{
 assert.equal(n,11);
 assert(csv.startsWith(readFileSync(out+'tvopening44.csv','utf8')));
 writeFileSync(out+'tvmarkt44.csv',csv);
 const md=['## Wat bepaalt het tv-geld?','De vaste binnenlandse rechten volgen de markt van de competitie én het bereik van de club. Het duurste binnenlandse bod gaat naar de hoogste divisie, het tweede naar D2 en zo verder. De gespeelde minuten en kwaliteit kunnen de competitieprijs veranderen. Vanaf de eerste afgeronde Europese campagne werkt ook het resultaat van de clubs uit hetzelfde land door in het vaste landelijke deel. Een club kan ook bij een kleinere competitie een groot publiek hebben. Er is geen vaste toeslag voor de naam van een land.',
 'Gemiddelde per club in euro bij opening, vóór een eventuele afdracht aan een fonds. Kaartverkoop, de afzonderlijke premie voor de eindplaats, Europese premies, verhuur en sponsoring zijn weggelaten. De laatste kolom van de drie tabellen houdt het profiel van PSV in dat jaar gelijk en wisselt het pakket, inclusief het Europese effect van het betreffende land. De bestanden geven beide onderdelen apart. Het gemiddelde hier telt ook een eventuele nul voor een club zonder rechten. Het scherm met coëfficiënten vergelijkt uitsluitend actieve clubs uit de hoogste divisie. Dit is een prijsvergelijking. Er is geen club naar een ander land verhuisd. Een openingsbedrag kan nog wijzigen bij uitsluiting, doorschuiven of een korte deelname.'];
 md.push('Bij dezelfde PSV-achterban geeft het Nederlandse pakket aan het begin € 3.535.000 en het Engelse € 6.441.000 bruto. In een losse kopie veranderde alleen de gemeten kwaliteit van 450 speelminuten in de Nederlandse hoogste divisie. De marktindex bewoog bij elke stap mee. Niveaus worden voor de prijs op een hele waarde gelezen. Daardoor gaf een daling van 71,125 tot 70,605 dezelfde prijs. Bij 70,345 werd dat € 3.470.000 en bij 71,645 € 3.606.000. Een stap verandert de prijzen, zonder dat deelname, clubsterkte of een uitslag daardoor vastligt.');
 for(const i of [0,5,10])md.push('### Opening seizoen '+(i+1),'| Land | D1 | D2 | D3 | D4 | Wachtkamer | Zelfde profiel in D1 |\n|---|---:|---:|---:|---:|---:|---:|\n'+tables[i].map(r=>'| '+r.join(' | ')+' |').join('\n'));
 md.push('Zie [alle elf openingen](#tabel-tvmarkt44) voor de spreiding binnen een competitie. De gegevens in de fondsboeken betreffen de gerealiseerde jaarbedragen.');
 writeFileSync(out+'tvmarkt44.md',md.join('\n\n')+'\n');
}
