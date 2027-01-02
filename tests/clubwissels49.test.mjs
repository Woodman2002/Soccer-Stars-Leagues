import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_shared:H,data_clubs:UI,data_identity:identity}=await engine('ui/game.js','ui/app.js');
const {world_career:C,world_competitions:K,world_finance:F,world_deals:D,world_incoming:B,data_clubs:A}=await engine();
const newClubs=[
 ['c900066','Ipswich Town',69,30500,'c59'],
 ['c900067','Hull City',69,25500,'c48'],
 ['c900133','Deportivo La Coruña',70,32500,'c110']
];
const ids=newClubs.map(c=>c[0]),old=['c66','c67','c133'];
const countries=Object.keys(K.initialCo);
const involves=id=>f=>[f.h,f.a].includes(id);
function field(w){
 assert.equal(Object.keys(w.teams).length,272);
 assert.equal(countries.length,8);
 for(const country of countries){
  const divisions=[0,1,2,3,4].map(d=>K.division(w,country,d));
  assert.deepEqual(divisions.map(x=>x.length),[8,8,8,8,2],country);
  assert.equal(new Set(divisions.flat()).size,34);
 }
}
test('CL-01/02/03 · de keuzelijst wijzigt de volgorde in de spelmotor niet',()=>{
 assert.deepEqual(UI.clubs,A.clubs);
 assert.equal(A.clubs.length,272);
 assert.equal(new Set(A.clubs.map(t=>t.id)).size,272);
 assert.equal(new Set(A.clubs.map(t=>t.name)).size,272);
 assert.deepEqual(A.former.map(t=>t.id),old);
 const snapshot=structuredClone(UI.clubs);
 const html=H.teamSelect('club','c900067',false);
 assert.deepEqual(UI.clubs,snapshot);
 assert.equal(html.match(/<option /g).length,272);
 for(const t of A.former){
  assert.deepEqual(H.byId[t.id],t);
  assert.ok(!H.specs.some(x=>x.id===t.id||x.name===t.name));
  assert.ok(!html.includes(t.name));
  assert.ok(!A.openingRivals.some(r=>r.includes(t.id)));
 }
 const order=A.clubs.filter(t=>t.country==='Engeland'&&t.division===2).sort(H.byStrength49);
 assert.deepEqual(order.slice(-3).map(t=>[t.name,t.rating]),[['Ipswich Town',69],['Hull City',69],['Middlesbrough',67]]);
 for(const [i,t] of order.entries()){
  assert.ok(html.includes(t.name));
  if(i)assert.ok(html.indexOf(order[i-1].name)<html.indexOf(t.name));
 }
 for(const [id,,rating,,rival] of newClubs){
  assert.equal(H.byId[id].rating,rating);
  assert.ok(A.openingRivals.some(r=>r.includes(id)&&r.includes(rival)));
  assert.match(identity.clubs[id][2],/^#[a-f0-9]{6}$/i);
 }
 for(const t of [...A.former,...A.clubs])assert.ok(existsSync((process.env.SSL_SITE||'dist/site')+'/'+t.logo),t.name);
});
function enrol(w){
 w.day=17;K.registration22(w);w.registered42=w.year;w.day=18;F.saleDay9(w);
}
test('CL-04 · landelijke inschrijving, thuis en uit, voorronde en loting voor de laatste 32',()=>{
 const w=C.createWorld(null,23901);
 field(w);
 for(const id of old)assert.equal(w.teams[id],undefined);
 for(const [id,level] of Object.entries({c55:3,c57:3,c64:4,c65:4,c125:3}))assert.equal(w.teams[id].division,level);
 enrol(w);
 for(const id of ids){
  const games=w.fixtures.filter(involves(id));
  assert.equal(games.length,14);
  assert.ok(games.every(f=>f.type==='league'));
  const opponents=K.division(w,w.teams[id].country,2).filter(o=>o!==id).sort();
  assert.deepEqual(games.filter(f=>f.h===id).map(f=>f.a).sort(),opponents);
  assert.deepEqual(games.filter(f=>f.a===id).map(f=>f.h).sort(),opponents);
 }
 const prelim=w.fixtures.filter(f=>f.type==='cup'&&f.day===18);
 assert.equal(prelim.length,16);
 for(const f of prelim){C.simulateFixture(w,f,true);assert.ok(f.winner)}
 K.afterDomestic(w,18);
 for(const country of ['Engeland','Spanje']){
  const round=w.fixtures.filter(f=>f.type==='cup'&&f.code===country&&f.stage===1);
  assert.equal(round.length,16);
  assert.equal(new Set(round.flatMap(f=>[f.h,f.a])).size,32);
 }
 for(const id of ids){
  const cup=w.fixtures.filter(f=>f.type==='cup'&&involves(id)(f));
  assert.equal(cup.length,1);
  const f=cup[0];w.day=f.day;
  if(!f.sc)C.simulateFixture(w,f,true);
  assert.ok([f.h,f.a].includes(f.winner));
 }
});
function standings(w){
 for(const c of countries){
  w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
  w.winners[c]=w.pyramid[c][0][0];
 }
}
// Controlled tables isolate the two boundaries. No game rules are changed.
for(const up of [true,false])test('CL-04 · seizoenwissel met '+(up?'Ipswich bovenaan':'Hull bovenaan')+' en een bekerwinnaar uit de derde divisie',()=>{
 const w=C.createWorld('c0',23901);
 w.day=172;w.finished=true;w.fixtures=w.fixtures.filter(f=>f.sc);
 standings(w);
 const first=ids[up?0:1],last=ids[up?1:0];
 const england=w.pyramid.Engeland,spain=w.pyramid.Spanje;
 england[2]=[first,...england[2].filter(id=>!ids.includes(id)),last];
 spain[2]=spain[2].filter(id=>id!==ids[2]);
 spain[2][up?'unshift':'push'](ids[2]);
 w.winners.Engeland=first;w.winners.Spanje=ids[2];
 const next=K.qualifying28(w);
 for(const id of [first,ids[2]])assert.ok(next[1].includes(id));
 assert.ok(!next.flat().includes(last));
 assert.ok(C.newSeason(w));
 assert.deepEqual([first,last,ids[2]].map(id=>w.teams[id].division),[1,3,up?1:3]);
 assert.equal(w.history[0].winners.Engeland,first);
 field(w);
 assert.ok(w.entries[1].includes(first));
 // In this deliberately skipped transfer window Ipswich is left with
 // only three contracts. A cup win cannot exempt it from registration.
 if(up)assert.equal(w.teams[first].roster.length,3);
 enrol(w);
 assert.equal(new Set(w.entries.flat()).size,32);
 if(up){
  assert.ok(!w.entries.flat().includes(first));
  assert.ok(w.placements11.some(r=>r.source===first&&w.entries[1].includes(r.id)));
 }
});
for(const [id,name] of newClubs)test('CL-04 · '+name+' speelt als ingeschreven bekerwinnaar in Europa',()=>{
 const w=C.createWorld(null,23901);
 standings(w);
 w.winners[w.teams[id].country]=id;
 const next=K.qualifying28(w);
 K.updateEurope(w);
 assert.deepEqual(w.entries,next);
 const clubs=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,{division:t.division,place:w.pyramid[t.country][t.division].indexOf(t.id)+1}]));
 w.history.unshift({year:w.year,clubs,winners:w.winners});
 w.year++;K.setupSeason(w);
 enrol(w);
 assert.equal(new Set(w.entries.flat()).size,32);
 assert.ok(w.entries[1].includes(id),id);
 const f=w.fixtures.find(f=>f.type==='euro'&&involves(id)(f));
 assert.ok(f);
 w.day=f.day;
 C.simulateFixture(w,f,true);
 assert.ok(f.sc);
 assert.equal(w.teams[id].flows.entry,1634);
});
for(const [id,name,rating,seats] of newClubs)test('CL-04/05 · '+name+' verkoopt na opslaan en hervatten aan de AI',async()=>{
 const w=C.createWorld(id,23901),t=w.teams[id],buyer=w.teams.c3;
 assert.deepEqual([t.name,t.prestige,t.site37.seats,t.division],[name,rating,seats,2]);
 assert.ok(Number.isFinite(F.budgetForecast(w,t).closing));
 assert.ok(t.facilities.maintenance>0);
 let deal;
 const p=t.roster.find(a=>deal=D.aiDeal(w,buyer,a,t,37,0,{},37));
 assert.ok(p);
 B.submit28(w,buyer,{seller:t,p,fee:37,deal,sellOn:10});
 assert.ok(S.validWorld(w));
 const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.equal(copy.incoming.price,37);
 assert.ok(B.acceptInterest(copy));
 assert.equal(B.acceptInterest(copy),false);
 assert.equal(Math.round((copy.teams[id].cash-t.cash)*1000),37000);
 assert.ok(!copy.teams[id].roster.some(x=>x.id===p.id));
 const bought=copy.teams[buyer.id].roster.find(x=>x.id===p.id);
 assert.equal(bought.sellOn.club,id);
 assert.equal(bought.sellOn.percent,10);
 assert.ok(S.validWorld(copy));
});
