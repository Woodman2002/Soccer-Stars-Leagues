import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_career:C,ui_transfer_terms:T,ui_shared:H}=await engine('ui/game.js','ui/career.js');

test('36-07 · het scoutingsrapport onderscheidt beoordeelde wedstrijden en totale speeltijd',()=>{
 const w=C.createWorld('c0',23901),p=w.teams.c1.roster[0];
 const row=Array(25).fill(0);
 row[0]=w.year;row[3]=1;row[5]=10;row[19]=67;
 p.life20={...p.life20,detail21:[row]};
 const report=()=>T.knowledge20(w,p);
 const first=report();
 assert.match(first,/1 beoordeeld duel\b/);
 assert.match(first,/6,7\b/);
 assert.match(first,/1 minuut\b/);
 assert.doesNotMatch(first,/1 (?:gemeten duels|minuten)\b/);
 row[3]=3;row[5]=2703;row[19]=138;row[24]=1;
 const all=report();
 assert.match(all,/2 beoordeelde duels/);
 assert.match(all,/6,9\b/);
 assert.match(all,/270,3 minuten/);
 assert.doesNotMatch(all,/Te weinig minuten/);
 row[24]=3;row[19]=0;
 assert.match(report(),/nog geen beoordelingen/);
 assert.doesNotMatch(report(),/NaN|undefined|Infinity/);
});

test('36-07 · de getoonde minuut, de grens en de eenheid blijven samen',()=>{
 for(const [input,text] of [[0,'0 minuten'],[0.01,'<0,1 minuten'],[0.96,'1 minuut'],[1,'1 minuut'],[1.12,'1,1 minuten'],[19.99,'bijna 20 minuten'],[30.01,'ruim 30 minuten'],[269.99,'bijna 270 minuten'],[3435.5,'3.435,5 minuten']]){
  assert.equal(H.minuteLabel49(input,270),text,String(input));
 }
});

test('35-10 · De grenswaarden van een raming betekenen iets anders dan weinig of vrijwel alle speeltijd',()=>{
 for(const [share,label] of [[0,'0%'],[.00007,'<1%'],[.0099,'<1%'],[.01,'1%'],[.034,'3%'],[.55,'55%'],[.99,'99%'],[.9901,'>99%'],[.99997,'>99%'],[1,'100%'],[null,'–'],[undefined,'–'],[NaN,'–']])
  assert.equal(H.minuteShare49(share),label);
 for(const [minutes,label] of [[0,'0'],[.09,'<1'],[.95,'<1'],[1,'1'],[1.9,'2'],[1234,'1.234'],[null,'–'],[NaN,'–']])
  assert.equal(H.minuteEstimate49(minutes),label);
});
test('35-10 · Het dossier van de reserve uit de echte openingsselectie maakt een kleine raming herkenbaar',()=>{
 const w=C.createWorld('c1',23901),t=w.teams.c1,p=t.roster.find(a=>a.id==='p10dn6k-6');
 const raw=JSON.stringify(p),html=T.knowledge20(w,p);
 assert.match(html,/Minutenraming <1% · <1 min in 14 duels/);
 assert.equal(JSON.stringify(p),raw);
});
