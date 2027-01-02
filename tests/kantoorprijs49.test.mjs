import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_prices:P,world_market:M,world_recruitment:R,core_players:Q}=await engine();

function offices(w){
 const owner=w.teams.c95;
 owner.owner20='Consortium';
 const amount=D.shareQuote22(w,owner,51).ask;
 D.payPrivate21(w,amount+100,'Loopbaan',w.club);
 D.tradeOwner21(w,owner,51,amount);
 const desk=D.office42(w,owner);
 assert.ok(desk);
 return desk;
}
function read(w,s,p,t){
 const pos=P.position(w,s,p),q=P.terms28(w,s,p,0,t,pos);
 const listed=P.leads42(w,s).some(x=>x.p===p&&x.listed);
 const preview=P.openingAsk49(w,t,s,p);
 const allowance=D.sellerOpen11(w,s,p,t);
 return {listed,preview,allowance,ask:q.ask,replace:q.replace,cover:pos.cover.value};
}
test('H-A07 · de beoordeling van dezelfde verkoop is gelijk bij beide kantoren, ook bij hervatten',()=>{
 const w=C.createWorld('c0',23901);w.day=1;
 const desk=offices(w),{c1:t,c2:s}=w.teams;
 const p=s.roster.find(x=>x.id==='p1nikexb-8');
 assert.equal(p.name,'Finn Janssen');
 const before=read(w,s,p,t);
 assert.ok(M.offer(w,s.id,p.id,0,3,0,undefined,.001));
 assert.equal(M.strongest14(w,p),undefined);
 assert.equal(D.agent28(w,t,p).offers,0);
 assert.deepEqual(read(w,s,p,t),before);
 assert.deepEqual(read(desk,s,p,t),before);
 assert.equal(desk.offers.length,0);
 const saved=JSON.parse(JSON.stringify(w));
 const seller=saved.teams[s.id],player=seller.roster.find(x=>x.id===p.id);
 const office=D.office42(saved,saved.teams.c95);
 assert.deepEqual(read(office,seller,player,saved.teams[t.id]),before);
 assert.deepEqual(read(saved,seller,player,saved.teams[t.id]),before);
});
test('H-A07 · ook een eigenaar kan een te laag bod doen zonder het verkoopsignaal op een ander kantoor te beïnvloeden',()=>{
 const w=C.createWorld('c0',23901);w.day=1;
 const desk=offices(w),s=Object.values(w.teams).find(t=>t.name==='FC Twente'),p=s.roster.find(x=>x.id==='pluk6mf-6');
 const t=w.teams.c1,before=read(w,s,p,t);
 assert.equal(p.name,'Jovan Simić');assert.ok(before.listed);
 assert.ok(M.offer(desk,s.id,p.id,0,3,0,undefined,.001));
 assert.equal(w.offers.length,0);
 assert.equal(D.agent28(w,t,p).offers,0);
 assert.deepEqual(read(w,s,p,t),before);
 assert.deepEqual(read(desk,s,p,t),before);
});
test('H-A07 · verkoop van één speler blijft afzonderlijk gewaardeerd als zijn ploeggenoot ook kan vertrekken',()=>{
 const w=C.createWorld('c0',23901);w.day=1;
 const {c1:t,c2:s}=w.teams;
 const [p,r]=['p1nikexb-8','p1p6i135-6'].map(id=>s.roster.find(x=>x.id===id));
 const noOffer=R.view14(w,s).pressure;
 const submit=p=>{
  const amount=P.terms28(w,s,p,0,w.teams.c0).ask;
  const terms=D.proposal(w,w.teams.c0,p,s,3);
  assert.ok(M.offer(w,s.id,p.id,amount,3,0,undefined,D.euros17(terms.weekly*1.1)));
  assert.ok(M.strongest14(w,p));
 };
 submit(r);
 const other=R.view14(w,s).pressure;
 assert.ok(other>noOffer);
 const before=read(w,s,p,t);
 submit(p);
 assert.ok(R.view14(w,s).pressure>other);
 assert.deepEqual(read(w,s,p,t),before);
 assert.equal(P.position(w,s,p).depth.pressure,other);
 assert.ok(D.agent28(w,t,p).offers>0);
});
test('H-A07 · een eerste opening zonder akkoord veroorzaakt ook bij krapte geen eigen prijsopslag',()=>{
 const w=C.createWorld('c0',23901);w.day=1;
 const t=w.teams.c1,s=Object.values(w.teams).find(t=>t.name==='FC Groningen'),p=s.roster.find(x=>x.id==='p1w236p9-5');
 const before=read(w,s,p,t);assert.equal(p.name,'Mees de Boer');
 assert.ok(M.offer(w,s.id,p.id,0,3,0,undefined,.001));
 assert.deepEqual(read(w,s,p,t),before);
});

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {ui_career:page}=await engine('ui/game.js','ui/team-picker.js',src=>
 src.replace('return {careerAction,getW,','return {read49(world){w=world;return marketPanel28()},careerAction,getW,'));

test('H-A07 · een onbereikbare volger wijzigt de marktwaarde, verkoopprijs, looneis en transferpagina niet',()=>{
 const w=C.createWorld('c0',23901);w.day=7;
 const {c0:me,c1:t,c3:r}=w.teams,p=me.roster.find(a=>a.contract>1);
 assert.equal(p.name,'Boaz Kuipers');
 function measure(){
  // Elke vergelijking krijgt één wekelijkse waardering van de hele
  // competitie, ook voor de andere spelers die op deze pagina staan.
  const x=structuredClone(w),seller=x.teams[me.id],buyer=x.teams[t.id],player=seller.roster.find(a=>a.id===p.id);
  P.refresh28(x);
  return {value:Q.value(player),ask:P.terms28(x,seller,player,0,buyer).ask,
   weekly:D.proposal(x,buyer,player,seller,3).weekly,interest:D.liveInterest42(x,seller,player),panel:page.read49(x)};
 }
 const before=measure();
 assert.ok(!before.panel.includes(p.name));
 P.follow28(w,r,p,R.plans14(w,r),4);
 r.watch11={ban:true};
 const blocked=measure();
 assert.ok(!blocked.interest.length);
 assert.deepEqual([blocked.value,blocked.ask,blocked.weekly],[before.value,before.ask,before.weekly]);
 assert.equal(blocked.panel,before.panel);
 r.watch11=null;
 const open=measure();
 assert.deepEqual(open.interest,[r.id]);
 assert.ok(open.panel.includes(p.name)&&open.panel.includes(r.name));
 assert.ok(open.value>before.value&&open.weekly>before.weekly);
 w.follow28[p.id][r.id]=w.day-1;
 assert.deepEqual(measure(),before);
});
test('H-A07 · de lijst met bekende belangstelling kan zonder toegang tot de loonvoorstellen van derden worden geopend',()=>{
 const w=C.createWorld('c0',23903);w.day=1;
 const {c0:me,c3:r}=w.teams,p=me.roster[0];
 P.follow28(w,r,p,R.plans14(w,r),4);
 const panel=page.read49(w);
 assert.ok(panel.includes(p.name)&&panel.includes(r.name));
 // Geef het scherm toegang tot de eigen inbox en de openbare contacten.
 for(const field of ['tenders28','crossBids42','preBids42'])
  Object.defineProperty(w,field,{get(){throw new Error('Afgeschermde onderhandelingen geopend via '+field)}});
 assert.equal(page.read49(w),panel);
});
