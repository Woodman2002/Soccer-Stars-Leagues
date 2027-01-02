import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_incoming:I,world_market:M,world_competitions:K,
 world_recruitment:R,world_player_dialogue:P,world_abroad:B,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);
function buy(club='c95'){
 const w=structuredClone(sample),t=w.teams[club];
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 w.day=1;C.academy14.open(w);
 return {w,t,p:T.list(w,t).find(x=>x.id==='p1gmrbub-1')};
}
test('Oprichting vanuit privévermogen. Geen verdringing, lege selectie en vrijwillig voorbereidingsjaar',()=>{
 const w=structuredClone(sample),init=Object.keys(w.teams);
 const cfg={short:'MRC',place:'Haarlem',name:'Mercurius',country:'Nederland',stadium:'Oranjepark',capital:1370,
  colour:'#134e36',trim:'#f4b73d',away:'#e8e7dd',mark:'Kroon',vision:'Jeugd',wait42:true,pattern:'Helften',awayPattern42:'Dwars',awayTrim42:'#ef3413'};
 const {cost,fees}=D.openingOwner21(w,cfg.country);
 assert.match(D.foundOwner21(w,cfg),/Investeer/);
 D.payPrivate21(w,2200,'Loopbaan','c0');
 assert.match(D.foundOwner21(w,{...cfg,awayTrim42:cfg.away}),/accent/);
 assert.equal(w.private21.cash,2200);
 assert.match(D.foundOwner21(w,cfg),/opgericht/);
 const t=w.teams[w.owner21.active];
 assert.equal(t.cash,cfg.capital-cost);assert.equal(w.private21.cash,2200-cfg.capital);
 assert.deepEqual(t.founded21.fees,fees);assert.equal(t.founded21.awayPattern42,'Dwars');
 assert.ok(t.pending22&&t.division===4&&t.support20===0&&!t.roster.length&&t.boss20.caretaker21);
 assert.deepEqual(Object.keys(w.teams).filter(id=>id!==t.id),init);
 assert.ok(S.validWorld(w));assert.ok(!R.mandate14(w,t));
 t.roster=w.teams.c99.roster.splice(0,5);
 assert.equal(K.enrol22(w,t),false);
 w.year++;assert.ok(K.enrol22(w,t));assert.equal(t.pending22,undefined);
});
test('Een eigenaar naast een andere werkgever heeft eigen biedingen, rapporten en opslag',async()=>{
 const {w,t}=buy(),desk=D.office42(w,t),p=t.roster.at(-1),buyer=w.teams.c83;
 assert.equal(D.world42(desk),w);assert.equal(desk.club,t.id);assert.equal(w.club,'c0');
 assert.notEqual(w.offers,desk.offers);assert.ok(D.linked21(desk,t.id,w.club));
 assert.ok(!R.mandate14(w,t)&&!R.mandate14(desk,w.teams.c0));
 const deal=D.proposal(w,buyer,p,t,2);
 I.submit28(w,buyer,{p,seller:t,deal,fee:114});
 assert.equal(I.all28(w).length,0);assert.equal(I.both42(w).length,1);assert.equal(I.all28(desk).length,1);
 desk.watchlist.push({id:p.id,day:1,year:w.year});
 assert.ok(!w.watchlist?.length);assert.ok(S.validWorld(w));
 const restored=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 const active=D.office42(restored,restored.teams.c95);
 assert.equal(active.incoming.id,p.id);assert.equal(active.watchlist[0].id,p.id);
 assert.ok(S.validWorld(restored));assert.equal(w.club,restored.club);
});
test('Jeugdmandaat is beperkt, intrekbaar en vereist een nieuwe handtekening voor oude voorstellen',()=>{
 for(const agree of [false,true]){
  const {w,t,p}=buy();
  // Keep the original reserve for this delegation test. Approval must
  // still be withdrawn and regained even when the owner can pay.
  t.cash=2479;
  assert.ok(!T.authorized42(w,t,t));assert.match(T.offer(w,t,t,p,6,2,true),/bevoegdheid/);
  assert.ok(T.delegate42(w,t,true));assert.ok(T.authorized42(w,t,t));
  assert.ok(!T.authorized42(w,t,w.teams.c98));assert.ok(!R.mandate14(w,t));
  assert.equal(T.offer(w,t,t,p,5.75,2,true),'');
  const o=p.race29.offers[0];assert.equal(o.coach42,t.boss20.id);
  assert.ok(T.delegate42(w,t,false));assert.ok(T.delegate42(w,t,true));
  assert.ok(T.approval42(w,t,o));assert.ok(T.delegate42(w,t,false));
  w.day=p.race29.due;
  assert.ok(T.pending42(w,t,p));assert.ok(S.validWorld(w));
  const opening=t.cash;
  if(agree)assert.equal(T.offer(D.office42(w,t),t,t,p,o.weekly,o.years),'');
  else T.finishReplies42(w);
  assert.equal(t.roster.includes(p),agree);assert.equal(T.list(w,t).includes(p),!agree);
  if(agree)assert.equal(p.role42.by,'Eigenaar');
  assert.equal(opening>t.cash,agree);assert.equal(w.youthReply42,undefined);assert.ok(S.validWorld(w));
 }
});
test('Rolwissel tijdens het seizoen behoudt getekende contractrol en kas, geen verborgen mandaat',()=>{
 const {w,t}=buy('c0'),p=t.roster[0];
 w.day=28;
 D.sign17(p,t,w,{years:3,weekly:3.74,role:5,options20:{extend:true},renew:true});
 const hire=D.ownerCandidates21(w,t).find(x=>!x.reason);
 assert.match(D.offerOwner21(w,t,hire.id,hire.pay,hire.freedom),/Aangesteld/);
 assert.ok(w.unemployed20);assert.equal(p.mood17.role,5);assert.equal(p.week17,3.74);assert.ok(p.terms20.extend);
 assert.equal(p.role42.by,'Eigenaar');assert.ok(!T.delegated42(w,t));assert.ok(S.validWorld(w));
 assert.ok(T.delegate42(w,t,true));
 assert.ok(!D.relations21.pact(w,t,p,'extend'));
 assert.match(D.ownerSelf21(w,t),/traint nu/);
 assert.equal(t.boss20.id,'me');assert.ok(!T.delegated42(w,t));assert.ok(S.validWorld(w));
});
test('Externe opleiding houdt één registratie bij blijven en bij buitenlandse doorbraak',()=>{
 for(const stay of [true,false]){
  const w=structuredClone(sample);w.day=26;
  const mine=w.teams.c0;
  let p,t,q;
  for(const origin of B.schools42(w)){
   for(const youth of T.list(w,origin)){
    const home=T.ask(w,origin,origin,youth,undefined,2);
    if(!home.accept||T.blocked(w,origin,origin,youth,home)||!T.ask(w,mine,origin,youth,home.weekly*3,2).accept)continue;
    p=youth;t=origin;q=home;break;
   }
   if(p)break;
  }
  assert.ok(p);(mine.eyes29??={})[p.id]=[1,26,t.id];
  assert.equal(T.offer(w,t,t,p,q.weekly,2,true),'');
  if(stay)T.finishReplies42(w,t,p);
  else assert.equal(T.offer(w,mine,t,p,q.weekly*3,2),'');
  assert.equal(p.school29[4],stay?t.id:mine.id);assert.equal(p.young42,undefined);
  assert.equal(t.roster.includes(p),stay);assert.equal(mine.roster.includes(p),!stay);
  assert.ok(!T.list(w,t).includes(p));assert.ok(S.validWorld(w));
 }
});
test('Een gedeelde reactie, verschillende openingsstrategieën en echte tegenbiedingen',()=>{
 const {w,t}=buy('c0');
 const p=w.free.find(x=>D.proposal(w,t,x,null).willing),report=R.report9(w,t,p),q=D.negotiate20(w,t,p,D.proposal(w,t,p,null),{});
 const cautious={...t.board20,finance:1,ambition:0,negotiation:1,patience:1,risk:0};
 t.board20=cautious;
 const first=D.opening42(w,t,report,q.weekly);
 t.board20={...cautious,finance:0,risk:1,ambition:1};
 const urgent=D.opening42(w,t,report,q.weekly,{urgency:1});
 assert.ok(first.opening<q.weekly&&urgent.opening>q.weekly);
 assert.ok(D.response42(w,t,p,q,q.minimum).agreed);
 assert.equal(D.response42(w,t,p,q,q.minimum*.99).counter,q.weekly);
 assert.equal(D.response42(w,t,p,q,q.minimum*.1).counter,undefined);
 const before=JSON.stringify(t.playerTalk34);
 P.consult42(w,t,p,'free',q,q.minimum,'role');assert.equal(JSON.stringify(t.playerTalk34),before);
 console.log(JSON.stringify({player:p.id,opening:first.opening,urgent:urgent.opening,ask:q.weekly}));
});
test('Leeg beginnen en de eerste vijf via echte aanbiedingen vastleggen. Alleen inschrijven na de gekozen voorbereiding',()=>{
 const rows=[];
 for(const wait42 of [false,true]){
  const w=structuredClone(sample);
  D.payPrivate21(w,2200,'Loopbaan','c0');
  const cfg={short:'MRC',place:'Haarlem',name:'Mercurius',country:'Nederland',stadium:'Oranjepark',capital:1370,
   colour:'#134e36',trim:'#f4b73d',away:'#e8e7dd',mark:'Kroon',vision:'Jeugd',wait42};
  assert.match(D.foundOwner21(w,cfg),/opgericht/);
  const t=w.teams[w.owner21.active],d=D.office42(w,t);
  const first=t.cash,priv=w.private21.cash,free=new Set(w.free.map(p=>p.id));
  let paid=0;
  while(t.roster.length<5&&w.day<16){
   assert.ok(t.pending22);
   const options=w.free.map(p=>({p,q:D.negotiate20(d,t,p,D.proposal(d,t,p,null,2),{})}))
    .filter(x=>x.q?.willing).sort((a,b)=>a.q.weekly-b.q.weekly);
   const {p,q}=options[0];
   assert.ok(M.offer(d,'free',p.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee}));
   assert.ok(!w.offers.length&&d.offers.length===1);
   paid+=q.fee;
   const until=d.offers[0].due;
   if(until===w.day)D.ownerDay22(w);
   for(;w.day<until;){
    ++w.day;
    M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
   }
   assert.ok(t.roster.includes(p)&&!w.free.includes(p)&&free.has(p.id));
   assert.equal(t.cash,first-paid);assert.equal(w.private21.cash,priv);
  }
  assert.equal(t.roster.length,5);assert.equal(!!t.pending22,wait42);
  assert.equal(w.fixtures.some(f=>[f.h,f.a].includes(t.id)),!wait42);
  rows.push(t.roster.map(p=>[p.id,p.week17,p.contract]));
 }
 assert.deepEqual(...rows);
});
