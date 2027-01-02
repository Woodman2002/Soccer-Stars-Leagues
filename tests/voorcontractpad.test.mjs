import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import {signed,summer,bankruptcy} from './voorcontractpad.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_incoming:I,world_licence:V,world_competitions:K,world_abroad:B,world_market:M,world_deals:D,world_loans:L,talent29:Y}=await engine();
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const count=(p,event)=>p.life20.events.filter(x=>x[2]===event).length;
test('X-17 · De oude werkgever valt weg. De speler is vrijgegeven en heeft één geldige toekomstige aansluiting',async()=>{
 const {w,s,t,p,x,cash,places}=signed();
 bankruptcy(w,s);
 assert.ok(w.free.includes(p)&&!s.roster.includes(p));
 assert.equal(M.agreement14(w,p).to,t.id);
 assert.equal(count(p,'Voorcontract blijft geldig'),1);
 assert.equal(count(p,'Faillissement'),1);
 assert.equal(count(p,'Voorcontract vervallen'),0);
 assert.equal(w.news.filter(x=>/Het voorcontract blijft gelden/.test(x.msg)).length,1);
 const later=await restore(w),club=later.teams[t.id],man=Y.sourceOf(later,p.id).p;
 assert.ok(later.free.includes(man));
 assert.equal(M.summers42(later,club).weekly,x.weekly);
 assert.equal(L.availablePlaces(later,club),places-1);
 assert.equal(club.cash,cash-x.signing);
 const alternative=B.employer42(later,'extESP');
 assert.equal(B.signFree42(later,alternative,man,{years:3,weekly:man.prior20.wage,fee:0}),false);
 later.year++;later.day=0;
 M.arrivePre42(later);M.arrivePre42(later);
 assert.ok(club.roster.includes(man)&&!later.free.includes(man));
 assert.equal(man.week17,x.weekly);assert.equal(man.contract,x.years);
 assert.equal(M.summers42(later,club).weekly,0);
 assert.equal(L.availablePlaces(later,club),places-1);
 assert.equal(club.cash,cash-x.signing);
 assert.equal(count(man,'Voorcontract uitgevoerd'),1);
 assert.equal(count(man,'Transfervrij'),1);
});
test('X-17 · Nieuwe werkgever valt weg. Geen toekomstige loonsom of restitutie van de uitgekeerde tekenpremie',async()=>{
 const {w,s,t,p,x}=signed();
 const before=s.cash;
 bankruptcy(w,t);
 assert.ok(!M.agreement14(w,p));
 assert.ok(s.roster.includes(p)&&!w.free.includes(p));
 assert.equal(s.cash,before);
 assert.equal(count(p,'Voorcontract vervallen'),1);
 assert.deepEqual(p.life20.events.at(-1),[1,105,'Voorcontract vervallen',t.id,0,'Faillissement nieuwe werkgever']);
 assert.ok(w.news.some(a=>a.msg.includes('Faillissement nieuwe werkgever')&&a.msg.includes('tekengeld blijft')));
 assert.equal(M.summers42(w,t).weekly,0);
 assert.equal(w.estates22.find(x=>x.id===t.id).claims.some(claim=>claim.id===p.id),false);
 const later=await restore(w),man=Y.sourceOf(later,p.id).p,club=later.teams[t.id];
 const money=club.cash;
 M.endPre42(later,club);
 later.year++;later.day=0;
 M.arrivePre42(later);M.arrivePre42(later);
 assert.equal(club.cash,money);
 assert.ok(!club.roster.includes(man));
 assert.equal(count(man,'Voorcontract uitgevoerd'),0);
 assert.equal(count(man,'Voorcontract vervallen'),1);
 assert.ok(!M.agreement14(later,man));
});
test('12-38 · Dezelfde veteraan sluit aan of gaat na een terugval met pensioen. Eén handtekening, één eindbesluit',async()=>{
 for(const tired of [false,true]){
  const {w,s,t,p,x}=signed(true);
  assert.equal(p.name,'Amadou Kalulu');assert.equal(p.age,36);
  assert.equal(x.signing,12);
  w.day=172;
  if(tired)p.fit=18;
  assert.equal(D.stop12(w,s,p,0,true),tired);
  const fees=t.flows.fees;
  summer(w);M.arrivePre42(w);
  const recovered=await restore(w);
  const retired=recovered.globe20.retired.filter(r=>r[0]===p.id);
  const active=Y.sourceOf(recovered,p.id);
  assert.equal(retired.length,Number(tired));
  assert.equal(Boolean(active.p),!tired);
  assert.ok(!recovered.free.some(a=>a.id===p.id));
  assert.ok(!M.agreement14(recovered,p.id));
  const person=active.p||{life20:JSON.parse(retired[0][9])};
  assert.equal(count(person,'Voorcontract'),1);
  assert.equal(count(person,'Voorcontract uitgevoerd'),Number(!tired));
  assert.equal(count(person,'Voorcontract vervallen'),Number(tired));
  if(tired){
   assert.equal(person.life20.events.at(-1)[5],'Speler met pensioen');
   assert.equal(person.life20.events.at(-1)[3],t.id);
  }else{
   assert.equal(active.t.id,t.id);assert.equal(person.week17,x.weekly);assert.equal(person.contract,x.years);
   assert.equal(count(person,'Transfervrij'),1);
  }
  assert.ok(fees>=x.signing);
 }
});
test('12-38 · Een ontbrekende vrijgave mag geen verzonnen pensioen, dubbele registratie of nieuw loon veroorzaken',()=>{
 const {w,s,t,p,x,cash}=signed();
 w.year++;w.day=0;
 M.arrivePre42(w);M.arrivePre42(w);
 assert.ok(w.news.some(r=>r.msg.includes('Geen geldige vrijgave')&&!r.msg.includes('pensioen')));
 assert.equal(count(p,'Voorcontract vervallen'),1);
 assert.equal(count(p,'Voorcontract uitgevoerd'),0);
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,cash-x.signing);
});
test('12-38 · Pas ná de handtekening ontstaat een belangenconflict. De vrijgekomen speler komt niet dubbel op de loonlijst',()=>{
 const {w,s,t,p,x,cash}=signed();
 bankruptcy(w,s);
 w.owner21={portfolio:{[s.id]:{pct:5},[t.id]:{pct:5}}};
 assert.ok(D.linked21(w,t.id,s.id));
 w.year++;w.day=0;
 M.arrivePre42(w);M.arrivePre42(w);
 assert.deepEqual(p.life20.events.at(-1),[2,0,'Voorcontract vervallen',t.id,0,'Belangenconflict door gewijzigd eigendom']);
 assert.equal(count(p,'Voorcontract vervallen'),1);
 assert.equal(count(p,'Voorcontract uitgevoerd'),0);
 assert.ok(w.free.includes(p)&&!t.roster.includes(p));
 assert.equal(M.summers42(w,t).weekly,0);
 assert.equal(t.cash,cash-x.signing);
});
test('12-38 · Ilias Michiels en MVV. Afwijzing, bindende toezegging, aansluiting en pas een jaar later vrij',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c32,s=w.teams.c230;
 const p=s.roster.find(a=>a.id==='p1t52ekv-1');
 assert.equal(p.name,'Ilias Michiels');assert.equal(p.contract,1);
 assert.equal(t.name,'MVV Maastricht');assert.equal(t.division,4);
 // A controlled sporting comparison using the player's original job.
 // The historical result cannot be inferred from this counterfactual.
 w.day=86;t.cash=500;
 const offer={role:7,weekly:.8,sign:3,years:1};
 assert.match(M.preBid42(w,t,s,p,offer).reason,/sportieve/);
 assert.equal(t.cash,500);
 w.teams[K.division(w,t.country,3).at(-1)].division=4;t.division=3;
 const reply=M.preBid42(w,t,s,p,offer);
 assert.equal(reply.reason,'');
 w.day=reply.due;M.resolvePre42(w);
 assert.equal(M.agreement14(w,p)?.to,t.id);
 assert.equal(t.cash,497);
 function settle(){
  const positions={};
  w.day=172;w.finished=true;
  for(const country in K.initialCo){
   const tiers=Array.from({length:5},(_,i)=>K.division(w,country,i).sort());
   w.pyramid[country]=tiers;
   tiers.forEach((g,d)=>g.forEach((id,i)=>positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
  }
  M.annual(w,positions,t.id);
  assert.ok(w.free.includes(p));
 }
 settle();
 assert.equal(p.prior20.exit42,'preSigned42');
 assert.equal(M.agreement14(w,p)?.to,t.id);
 const cash=t.cash;
 w.year++;w.day=0;w.finished=false;
 M.arrivePre42(w);
 assert.equal(t.cash,cash);
 assert.ok(t.roster.includes(p)&&!w.free.includes(p)&&!s.roster.includes(p));
 assert.equal(p.contract,1);assert.equal(p.week17,.8);
 assert.equal(count(p,'Voorcontract uitgevoerd'),1);
 // A second settlement without negotiating or signing an extension.
 settle();
 assert.equal(p.prior20.exit42,'releasedUser');
 assert.equal(p.prior20.club,t.id);assert.equal(p.prior20.year,2);
 assert.equal(count(p,'Voorcontract vervallen'),0);
 assert.equal(count(p,'Contract afgelopen'),2);
 assert.ok(!M.agreement14(w,p));
});

test('12-38 · Zonder club na faillissement, pas beschikbaar als ook zijn nieuwe werkgever wegvalt',async()=>{
 const {w,s,t,p,x,cash}=signed(true,'c23');
 const owner=w.teams.c16;
 owner.owner20='Consortium';
 const price=D.shareQuote22(w,owner,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,owner,51,price);
 assert.equal(w.owner21.active,owner.id);
 // Ook vóór het faillissement mag de huidige club zichtbaar zijn.
 const visitor=w.teams[w.club],atClub=Y.inspect(w,visitor,s,p,{status:'Onder contract'});
 assert.ok(atClub&&atClub.club===s&&atClub.weekly===null&&atClub.interest===null);
 for(const status of ['Vrij','Huur','Transferlijst'])assert.equal(Y.inspect(w,visitor,s,p,{status}),undefined);
 bankruptcy(w,s);
 assert.equal(t.cash,cash-x.signing);
 const check=async(base,open)=>{
  const v=await restore(base),man=v.free.find(a=>a.id===p.id);
  assert.ok(man&&man.contract===0);
  assert.equal(M.agreement14(v,man)?.to,open?undefined:t.id);
  const own=v.teams[owner.id];
  for(const [desk,buyer] of [[v,v.teams[v.club]],[D.office42(v,own),own]]){
   const query={text:p.name};
   const row=Y.inspect(desk,buyer,null,man,query);
   assert.ok(row);
   assert.equal(!!Y.inspect(desk,buyer,null,man,{...query,status:'Vrij'}),open);
   assert.deepEqual(Y.filter(desk,buyer,{...query,status:'Vrij'}).map(x=>x.p.id),open?[man.id]:[]);
   assert.equal(row.weekly===null,!open);
   assert.equal(row.price===null,!open);
   assert.equal(row.interest===null,!open);
   // Isolate recommendations. The three top free agents otherwise
   // fill every slot, even in the broken version.
   const pool=desk.free;
   desk.free=[man];
   I.reviewInterest(desk);
   desk.free=pool;
   assert.equal(desk.pitches28.some(z=>z.id===man.id),open);
   if(open)continue;
   for(const interest of ['Hoog','Open','Laag'])assert.equal(Y.inspect(desk,buyer,null,man,{...query,interest}),undefined);
   const balance=buyer.cash;
   I.reviewInterest(desk);
   assert.ok(!desk.pitches28.some(z=>z.id===man.id));
   const q=D.proposal(desk,buyer,man,null,3);
   if(buyer===own)assert.ok(q.willing);
   assert.equal(M.offer(desk,'free',man.id,0,3,0,q.role,q.weekly,{sign28:q.fee}),false);
   assert.equal(buyer.cash,balance);
   assert.ok(!desk.offers.some(z=>z.id===man.id));
  }
  assert.equal(count(man,'Voorcontract blijft geldig'),1);
  assert.equal(count(man,'Voorcontract vervallen'),Number(open));
 };
 await check(w,false);
 // A second bankruptcy is later, with neither a rewind nor an edit
 // to the player's agreement. The game decides the outcome.
 t.cash=-1e7;
 for(const day of [112,119,126]){w.day=day;V.distress22(w)}
 assert.ok(t.insolvent22);
 assert.equal(p.life20.events.at(-1)[5],'Faillissement nieuwe werkgever');
 M.endPre42(w,t);
 await check(w,true);
});
