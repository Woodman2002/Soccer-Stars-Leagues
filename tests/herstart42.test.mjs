import {oudeBeginstand} from './beginstand.mjs';
// De vervanging na de doorstart vergt dezelfde voorafgaande uitgaande huur.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_loans:L,world_licence:V,world_finance:F,world_deals:D,
 world_competitions:K,core_players:Q,data_nations:N}=await engine();
const sample=C.createWorld('c0',23901);

function bankrupt(w,clubs){
 // Een tekort dat ook met alle verkoopbare bezittingen ongedekt blijft.
 for(const t of clubs)t.cash=-1e7;
 w.day=21;V.distress22(w);
 for(const t of clubs){
  assert.deepEqual(t.deadline22,{year:w.year,day:35});
  assert.ok(!t.insolvent22);
 }
 w.day=35;V.distress22(w);
 for(const t of clubs){
  assert.equal(t.licence.action,'bankrupt');
  assert.ok(t.insolvent22&&t.pending22);
  assert.equal(t.roster.length,0);
  assert.equal(t.cash,0);
 }
}
async function reload(w){
 const backup=await S.backupFile({format:'ssl-backup-1',w});
 const saved=(await S.readBackupFile(backup)).w;
 assert.ok(S.validWorld(saved));
 return saved;
}

test('De eerste doorstart vervangt de failliete selectie door zeven lokale jaarcontracten met echte loonkosten',async()=>{
 let w=oudeBeginstand(23901),t=w.teams.c0;
 const own=t.roster.map(p=>p.id),parent=w.teams.c34,borrower=w.teams.c19;
 const out=t.roster.find(p=>p.id==='p104gbqj-6'),incoming=parent.roster.find(p=>p.id==='pii32l3-5');
 assert.ok(L.lend(w,out.id,borrower.id));
 assert.ok(L.borrow(w,parent.id,incoming.id));
 assert.ok(borrower.roster.includes(out)&&t.roster.includes(incoming));
 const fee=incoming.loan.fee;
 assert.ok(fee>0);
 // Eén faillissement per land. Arsenal blijft als verhuurder actief.
 const clubs=Object.keys(K.initialCo).map(c=>Object.values(w.teams).find(a=>a.country===c&&a.division===0&&a!==parent));
 const restarting=new Set(clubs.map(a=>a.id));
 assert.ok(restarting.has(t.id));
 bankrupt(w,clubs);
 assert.ok(!out.loan&&!borrower.roster.includes(out));
 assert.ok(!incoming.loan&&parent.roster.includes(incoming)&&!w.free.includes(incoming));
 const {amount,index}=t.bridge22;
 assert.ok(amount>0);
 assert.deepEqual(new Set(w.estates22[index].released11),new Set(own));
 for(const id of own){
  const found=w.free.filter(p=>p.id===id);
  assert.equal(found.length,1);
  assert.equal(found[0].contract,0);
  assert.equal(found[0].prior20.exit42,'insolvent');
 }
 w=await reload(w);
 // Sluit zonder wedstrijden af. Het gewone jaarproces voert de herstart uit.
 w.day=172;w.finished=true;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 t=w.teams.c0;
 assert.deepEqual([t.cash,t.debt20,w.estates22[index].loan],[amount,amount,amount]);
 const ids=new Set([...own,...w.free.map(p=>p.id)]);
 for(const a of Object.values(w.teams)){
  if(!restarting.has(a.id))for(const p of a.roster)ids.add(p.id);
  for(const p of a.intake14?.players||[])ids.add(p.id);
 }
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])ids.add(p.id);
 const ratings=[];
 for(const id of restarting){
  const a=w.teams[id];
  assert.equal(a.division,4);
  assert.equal(a.roster.length,7);
  assert.ok(!a.pending22&&!a.insolvent22&&K.eligible22(w,a));
  // De afrekening van het oude jaar bevat uitsluitend de eerdere huursom.
  assert.equal(a.ledger.signings||0,a===t?fee:0);
  assert.equal(a.flows.signings||0,0);
  assert.equal(a.cash,a.debt20);
  for(const p of a.roster){
   assert.match(p.id,/^herstart-/);
   assert.ok(!ids.has(p.id));ids.add(p.id);
   assert.equal(p.nat,N.LEAGUE[a.country]);
   assert.ok(p.contract===1&&!p.loan&&p.coverSlot==null);
   assert.equal(p.joined17,w.year);
   assert.equal(p.mood17.club,a.id);
   assert.ok(p.week17>0&&p.week17<=.26);
   ratings.push(Q.overall(p));
  }
 }
 const mean=ratings.reduce((sum,n)=>sum+n,0)/ratings.length;
 assert.ok(Math.abs(mean-32)<=2&&new Set(ratings).size>1);
 const weekly=t.roster.reduce((sum,p)=>sum+p.week17,0);
 const signed=t.roster.map(p=>[p.id,p.week17,p.contract]);
 w=await reload(w);t=w.teams.c0;
 V.restart22(w,t);
 assert.deepEqual(t.roster.map(p=>[p.id,p.week17,p.contract]),signed);
 assert.equal(F.playerCost11(w,t).payroll,F.round9(52*weekly));
 F.accruePlayers11(w,t,1/52);F.settlePlayers11(w,t);
 assert.equal(t.flows.playerPaid11,F.round9(weekly));
 assert.equal(t.cash,F.round9(amount-weekly));
 assert.equal(t.debt20,amount);
 // Ook bij een later inschrijvingstekort mag de oude uitspraak geen aanvulling geven.
 t.roster.length=3;t.pending22=true;
 V.restart22(w,t);
 assert.equal(t.roster.length,3);
 assert.ok(t.pending22);
});

test('Een gewone wachtclub met te weinig spelers krijgt geen herstartkrediet of automatische aanwinsten',()=>{
 const w=structuredClone(sample),t=Object.values(w.teams).find(t=>t.division===4);
 t.roster.length=3;t.pending22=true;
 const before=structuredClone(t);
 V.restart22(w,t);
 assert.deepEqual(t,before);
});

test('Een opgerichte club begint zonder spelers en wordt bij faillissement definitief gesloten',()=>{
 const w=structuredClone(sample);
 D.payPrivate21(w,10000,'Loopbaan','c1');
 assert.match(D.foundOwner21(w,{name:'Sport & Staal',place:'Alkmaar',stadium:'Sterrenpark',
  country:'Nederland',capital:8000,mark:'Bal',vision:'Jeugd',colour:'#ffeedd',trim:'#221122'}),/opgericht/);
 const t=w.teams[w.owner21.active];
 V.restart22(w,t);
 assert.equal(t.roster.length,0);
 bankrupt(w,[t]);
 V.restart22(w,t);
 assert.equal(t.roster.length,0);
 assert.ok(!t.bridge22&&!t.debt20&&t.insolvent22);
 V.finishClosures22(w);
 assert.equal(w.teams[t.id],undefined);
 assert.equal(w.defunct22[t.id].name,t.name);
});
