import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_random:random,core_players:U,world_career:C,world_deals:D,world_prices:P,
 world_recruitment:R,world_market:M,world_finance:F}=await engine();

function originalHash(value){
 let h=2166136261;
 for(const ch of String(value))h=Math.imul(h^ch.charCodeAt(0),16777619);
 return h>>>0;
}
function originalShape(p){
 const sorted=Object.keys(U.attributes).sort((a,b)=>p[b]-p[a]);
 if(p[sorted[0]]-p[sorted.at(-1)]<8)return 'Allrounder';
 if(p[sorted[0]]-p[sorted[1]]<3)return 'Veelzijdig';
 return {power:'Afmaker',aim:'Regisseur',mass:'Anker',stamina:'Loper'}[sorted[0]];
}

test('Exact dezelfde sleutels, ook bij emoji, losse surrogate, samengestelde tekens en nultekens',()=>{
 for(const seed of [0,null,undefined,-37,1e20,'Café','Cafe\u0301','球','⚽','⭐','𐐷','𝑓','\ud800','\udfff','\ud800\ud800\udfff','\0'])
  assert.equal(random.hash(seed),originalHash(seed));
 for(let n=0;n<65536;n++){
  const text='p'+String.fromCharCode(n,0xdc00,n,0xdbff,n)+'c23';
  assert.equal(random.hash(text),originalHash(text));
 }
});

test('Profiel- en schattingsgrenzen zijn gelijk aan de volledige rangschikking en zichtbare intervallen',()=>{
 const values=[1,53,54,55,56,60,61,62,68,82,99];
 for(const power of values)for(const aim of values)for(const mass of values)for(const stamina of values){
  const p={power,aim,mass,stamina};
  assert.equal(U.shape24(p),originalShape(p));
 }
 const p={id:'p23',power:2,aim:36,mass:90,stamina:99};
 for(const observer14 of ['A','B',undefined])for(let n=0;n<=100;n++){
  const w={seed:4711,club:'c23',observer14,teams:{c23:{boss20:{id:'B'}}}};
  const estimates=Object.fromEntries(Object.keys(U.attributes).map(k=>[k,M.guess20(w,p,k,n)[2]]));
  assert.deepEqual(M.estimates38(w,p,n),estimates);
  assert.equal(M.profile42(w,p,n),originalShape(estimates));
 }
});

test('Zelfde dag en objecten · kennis, blessure, vervanger, speelrecht, loon en krediet opnieuw beoordeeld',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c1,b=w.teams.c2;
 const {five,bench}=R.squad42(w,t);
 assert.ok(bench.length);
 const p=five[0],initial=R.report9(w,b,p);
 b.eyes29={...b.eyes29,[p.id]:[w.year,w.day,t.id,90]};
 const fresh=R.report9(w,b,p);
 assert.ok(fresh.confidence>initial.confidence);
 fresh.power=0;assert.ok(R.report9(w,b,p).power>0);
 const remembered=R.report9(w,b,p);
 p.week17+=8;p.potential+=1;
 // A private wage is not part of a rival's report.
 assert.equal(R.report9(w,b,p).week17,remembered.week17);
 p.injuredUntil=w.day+8;
 assert.ok(R.report9(w,b,p).injuredUntil>w.day);
 const replacement=R.squad42(w,t);
 assert.ok(!replacement.five.includes(p)&&replacement.five.some(x=>bench.includes(x)));
 p.injuredUntil=w.day;p.suspended20=w.day+1;
 assert.ok(R.squad42(w,t).unavailable.includes(p));
 p.suspended20=w.day;
 assert.deepEqual(R.squad42(w,t).five,five);
 const before=F.wagePlan10(w,t).weekly;
 p.week17+=10;
 assert.ok(F.wagePlan10(w,t).weekly>before+9.9);
 const line=()=>F.withBridge44(w,t,()=>F.bridgeLine44(w,t));
 const positive=line();t.cash=-1e6;
 const denied=line();assert.ok(denied.room<positive.room);
 const projected=R.withViews14(w,()=>{
  const poor=R.view14(w,t);t.cash=3e5;
  const better=R.view14(w,t);
  assert.notStrictEqual(better,poor);
  return R.spending44(t,better,w);
 });
 assert.ok(projected>=3e5);
});

test('Een herzien bod kan winnen, een ingetrokken of getekend bod kan nooit nogmaals tekenen',()=>{
 const w=C.createWorld('c0',23901);w.unemployed20={year:w.year};w.day=10;
 const s=w.teams.c2,t=w.teams.c1,b=w.teams.c0,p=s.roster.at(-1);
 p.available20=w.year;
 const [x,y]=[t,b].map(club=>{
  club.cash=3e5;club.roster.splice(4);
  const fee=P.acceptance28(w,s,p,club,{}).ask;
  const deal=D.negotiate20(w,club,p,D.proposal(w,club,p,s,3),{});
  return {buyer:club.id,id:p.id,owner:s.id,year:w.year,fee,deal,due:w.day,until:w.day};
 });
 w.tenders28=[x,y];
 const old=y.fee;
 y.fee=0;assert.ok(!M.tender28(w,y));
 y.fee=old+1500;
 const weekly=y.deal.weekly;
 y.deal.weekly=.001;assert.ok(!M.tender28(w,y));
 y.deal.weekly=weekly;assert.ok(M.tender28(w,y));
 const saved=b.cash;b.cash=0;assert.ok(!M.tender28(w,y));b.cash=saved;
 assert.ok(M.tender28(w,y));
 M.resolve28(w,true);
 assert.ok(b.roster.includes(p)&&!t.roster.includes(p)&&!s.roster.includes(p));
 assert.ok(!M.tender28(w,x)&&!M.tender28(w,y));
 const account=[w.moves,b.cash,t.cash,s.cash];
 M.resolve28(w,true);
 assert.deepEqual([w.moves,b.cash,t.cash,s.cash],account);
 assert.equal(w.globe20.transfers.length,1);
});

test('Elke gedeelde openingsprijs komt overeen met een nieuwe berekening voor die bieder',()=>{
 const saved=P.acceptance28;
 const bidders=new Set(),pairs=new Set();
 let checked=0;
 P.acceptance28=(w,t,p,b,o,basis,...args)=>{
  if(basis){
   const fresh=P.terms28(w,t,p,o.sellOn||0,b);
   assert.deepEqual(basis,fresh);
   bidders.add(b.id);pairs.add(t.id+'/'+p.id);checked++;
  }
  return saved(w,t,p,b,o,basis,...args);
 };
 try{
  const w=C.createWorld(null,23901);
  const rng=random.random(w.seed);
  R.recruitBetweenSeasons(w,rng,true);
  R.recruitBetweenSeasons(w,rng,true);
  assert.ok(checked>100&&bidders.size>10&&pairs.size>10,[checked,bidders.size,pairs.size].join('/'));
 }finally{P.acceptance28=saved}
});
