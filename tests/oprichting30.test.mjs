import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_owner:O}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_deals:D,world_finance:F,world_competitions:K,world_market:M,world_licence:V,
 world_prices:P,world_emergency:E,world_facilities:B,talent29:T}=await engine();
const sample=C.createWorld('c0',23901),country='Nederland';
const cfg={name:'Olympia uit Leiden',place:'Leiden',short:'OLY',country,stadium:'Polderpark',capital:2700,
 colour:'#325695',trim:'#ffefac',away:'#efefdf',mark:'Kroon',vision:'Jeugd',shape:'Ruit',pattern:'Helften'};
function start(w=structuredClone(sample),settings={}){
 const x={...cfg,...settings},quote=D.openingOwner21(w,x.country);
 const bank=w.private21.cash;
 assert.ok(D.payPrivate21(w,4000,'Proeftegoed','c0'));
 assert.match(D.foundOwner21(w,x),/opgericht/);
 const t=w.teams[w.owner21.active];
 assert.equal(w.private21.cash,bank+4000-x.capital);
 assert.equal(t.cash,x.capital-quote.cost);
 return {w,t,quote};
}
test('30-01/02/03/16 · unieke naam, geldgrens, dubbele opdracht en zichtbare openingsbalans',async()=>{
 const w=structuredClone(sample);
 const price=D.openingOwner21(w,country).cost;
 for(const x of [{capital:price}, {capital:price-1}, {capital:price+.5}]){
  assert.match(D.foundOwner21(w,{...cfg,...x}),/Investeer/);
  assert.equal(w.private21.cash,0);
 }
 const dup=Object.values(w.teams).find(t=>t.name.includes(' '));
 assert.match(D.foundOwner21(w,{...cfg,name:dup.name.toUpperCase().replace(' ','   ')}),/unieke naam/);
 for(const x of [{name:'a'.repeat(33)},{short:'ABCDEF'},{place:'-.'},{stadium:' '},{colour:cfg.trim}]){
  assert.doesNotMatch(D.foundOwner21(w,{...cfg,...x}),/opgericht|Investeer/);
 }
 assert.equal(Object.keys(w.teams).length,272);
 const {t,quote}=start(w,{name:'  Olympia  uit  Leiden ',capital:price});
 assert.match(D.foundOwner21(w,cfg),/meerderheidsbelang/);
 assert.equal(t.name,cfg.name);assert.equal(t.cash,0);assert.equal(w.private21.cash,4000-price);
 assert.deepEqual(t.founded21.fees,quote.fees);assert.equal(t.licenceYear9,w.year);
 assert.equal(t.roster.length,0);assert.equal(t.support20,0);assert.equal(F.fans9(t),0);
 assert.equal(w.owner21.portfolio[t.id].pct,100);assert.ok(t.founded21.opening42);
 assert.equal(w.owner21.foundings.length,1);assert.equal(Object.keys(w.teams).length,273);
 assert.ok(S.validWorld(w));const resumed=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.deepEqual(resumed.teams[t.id].founded21,JSON.parse(JSON.stringify(t.founded21)));
 assert.equal(resumed.private21.cash,4000-price);
 console.log('30-16',t.id,quote.fees,t.founded21.opening42);
});
test('30-05/13 · vaste lasten en eerste loon in alle landen aan het begin en halverwege',()=>{
 const rows=[];
 for(const country of Object.keys(K.initialCo)){
  for(const day of [1,83]){
   const {w,t,quote}=start({...structuredClone(sample),day},{country});
   const {recurring:r,first,running}=quote;
   for(const k of ['stand','medical','training'])assert.equal(B.effective(t,k),1);
   for(const k of ['academy','commerce','scouting'])assert.equal(B.effective(t,k),0);
   const deal=t.boss20.deal21,s=F.settlement(w,t);
   assert.equal(F.staffCost45(w,t),r.staff);assert.equal(s.maintenance,r.maintenance);
   assert.equal(s.operating,r.operating);assert.equal(F.round9(deal.pay-deal.paid),r.coach);
   assert.equal(F.round9(r.staff+r.maintenance+r.coach+r.operating),running);
   const cash=t.cash;w.day=first.day;
   D.payroll21(w,first.week/52,t);
   assert.equal(F.round9(cash-t.cash),first.amount);
   D.payroll21(w,first.week/52,t);
   assert.equal(F.round9(cash-t.cash),first.amount);
   rows.push([country,day,first.day,first.amount,running]);
  }
 }
 console.log('30-13',rows);
});
function settle(w,desk){
 const due=desk.offers[0].due;
 if(due===w.day)D.ownerDay22(w);
 while(w.day<due){
  ++w.day;
  M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
 }
}
function hire(w,t,n){
 const desk=D.office42(w,t);
 while(t.roster.length<n){
  assert.ok(w.day<17);
  const rows=w.free.map(p=>({p,q:D.negotiate20(desk,t,p,D.proposal(desk,t,p,null,3),{})}));
  const {p,q}=rows.filter(x=>x.q?.willing).sort((a,b)=>a.q.weekly-b.q.weekly)[0];
  const before=t.cash;
  assert.ok(M.offer(desk,'free',p.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee}));
  settle(w,desk);
  assert.ok(t.roster.includes(p)&&!w.free.includes(p));
  assert.equal(F.round9(before-t.cash),q.fee);
 }
}
function close(w,preserve=false){
 // Controlled final order for a real season transition. No artificial victories.
 w.day=172;w.finished=true;w.fixtures=preserve?w.fixtures.filter(f=>f.sc):[];
 for(const c of Object.keys(K.initialCo)){
  w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
  w.winners[c]=w.pyramid[c][0][0];
 }
 assert.ok(C.newSeason(w));
}
test('30-06/14 · vrije spelers, afwijzing en een betaalde transfer in de echte markt',()=>{
 const {w,t}=start(),desk=D.office42(w,t);
 const notInterested=Object.values(w.teams).filter(x=>x!==t&&x!==w.teams[w.club])
  .flatMap(a=>a.roster.map(p=>({a,p}))).find(({a,p})=>{
   const q=D.negotiate20(desk,t,p,D.proposal(desk,t,p,a,3),{});
   return q&&!q.willing;
  });
 assert.ok(notInterested);
 const cash=t.cash,priv=w.private21.cash,{a,p}=notInterested;
 assert.ok(!M.offer(desk,a.id,p.id,100,3));assert.equal(t.cash,cash);
 assert.ok(!t.roster.length&&a.roster.includes(p));
 hire(w,t,5);assert.ok(!t.pending22);
 const pre=t.cash;
 const ids=Object.values(w.teams).filter(a=>a!==t&&a.id!==w.club&&a.division>=3);
 let bought;
 for(const seller of ids)for(const player of [...seller.roster].reverse()){
  if(bought)break;
  const price=P.askingPrice(desk,seller,player,0,t);
  const deal=D.negotiate20(desk,t,player,D.proposal(desk,t,player,seller,3),{},price);
  if(!deal?.willing||!Number.isSafeInteger(price)||!price)continue;
  if(!M.offer(desk,seller.id,player.id,price,deal.years,0,deal.role,deal.weekly,{sign28:deal.fee,today14:true}))continue;
  settle(w,desk);
  if(!t.roster.includes(player))continue;
  assert.ok(!seller.roster.includes(player));bought={player:player.name,seller:seller.name,price,fee:deal.fee,day:w.day};
 }
 console.log('30-06',p.name,'geweigerd',bought,t.roster.length,pre,t.cash);
 assert.ok(bought);assert.equal(F.round9(pre-t.cash),F.round9(bought.price+bought.fee));
 assert.equal(t.roster.length,6);assert.equal(priv,w.private21.cash);
 assert.ok(S.validWorld(w));assert.ok(t.roster.every(p=>p.contract>0&&p.week17>0));
});
test('30-08/09/15 · aanmelding tegen de deadline en los daarvan een zieke op de speeldag',()=>{
 for(const shortage of [false,true]){
  const {w,t}=start();hire(w,t,4);
  const ids=K.division(w,country,4);assert.equal(ids.length,2);
  if(shortage)w.teams[ids[0]].pending22=true;
  const existing=K.division(w,country,4);
  const office=D.office42(w,t);
  w.day=17;
  assert.ok(K.registrationOpen42(w,t));assert.equal(K.registrationGap42(w,t),1);
  assert.ok(!K.enrol22(w,t));
  const emergency=w.free.find(p=>D.negotiate20(office,t,p,D.proposal(office,t,p,null,2),{})?.willing);
  const q=D.negotiate20(office,t,emergency,D.proposal(office,t,emergency,null,2),{});
  assert.ok(M.offer(office,'free',emergency.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee,today14:true}));
  settle(w,office);
  assert.equal(w.day,17);assert.ok(!t.pending22);
  const games=w.fixtures.filter(f=>[f.h,f.a].includes(t.id));
  const wait=games.filter(f=>f.type==='wait');
  console.log('30-09',existing.length,games.map(f=>[f.day,f.type,f.h,f.a]));
  assert.deepEqual(K.division(w,country,4),[...existing,t.id]);
  assert.ok(ids.every(id=>w.teams[id]));assert.ok(wait.length>=existing.length);
  assert.ok(K.eligible22(w,t));
  for(const key of ['stand','medical','training']){
   const absent={...t,absent9:[...t.absent9,key]};
   assert.ok(!K.eligible22(w,absent));
   assert.match(O.registration30(w,absent,(_,day)=>'dag '+day),/Nog nodig op niveau 1/);
  }
  w.day=games[0].day;
  t.roster[0].injuredUntil=w.day+3;
  assert.equal(t.roster.filter(p=>E.playable(w,t,p)).length,4);
  assert.ok(!t.pending22);assert.equal(t.roster.length,5);
 }
});
test('30-15 · na controle of na de bekerloting geen nieuwe wedstrijd, ook met vijf',()=>{
 for(const [day,closed]of [[17,true],[18,false]]){
  const w=structuredClone(sample);w.day=day;
  if(closed)w.registered42=w.year;
  const {t}=start(w,{wait42:true});
  assert.equal(t.founded21.wait42,undefined);
  assert.match(O.registration30(w,t,(_,day)=>'dag '+day),/Volgende controle in seizoen 2 op dag 17/);
  assert.ok(!K.registrationPeriod30(w,t.country));
  assert.equal(K.registrationGap42(w,t),5);
  assert.ok(!K.registrationOpen42(w,t));assert.ok(!K.enrol22(w,t));
  const test={...t,roster:w.teams.c99.roster.slice(0,5)};
  assert.ok(K.eligible22(w,test));w.teams[t.id]=test;
  assert.ok(!K.enrol22(w,test));assert.ok(!w.fixtures.some(f=>[f.h,f.a].includes(t.id)));
 }
});
test('30-10/11 · opheffing wist het gespeelde bekerduel niet. Tweede oprichting heeft een nieuw dossier',async()=>{
 const {w,t}=start(),employer=w.club;
 hire(w,t,6);
 const game=w.fixtures.find(f=>f.type==='cup'&&[f.h,f.a].includes(t.id));
 w.day=game.day;
 F.saleDay9(w);assert.ok(C.simulateFixture(w,game,true));assert.ok(game.sc);
 const saved=JSON.parse(JSON.stringify(game));
 const bank=w.private21.cash;
 t.cash=-1e7;
 w.day=21;V.distress22(w);
 w.day=35;V.distress22(w);
 assert.ok(t.insolvent22&&t.pending22);assert.equal(w.private21.cash,bank);
 console.log('30-11 uitslag',saved.h,saved.a,saved.sc,'na uitspraak',w.fixtures.find(x=>x.id===game.id)?.sc);
 close(w,true);
 assert.equal(w.teams[t.id],undefined);assert.equal(w.defunct22[t.id].name,cfg.name);
 assert.equal(w.owner21.active,null);assert.equal(w.owner21.portfolio[t.id],undefined);
 assert.equal(w.owner21.book.filter(x=>x.id===t.id&&x.what==='Aandelen vervallen').length,1);
 assert.equal(w.club,employer);
 const before=w.private21.cash;
 assert.ok(before>=bank);
 const {t:newClub}=start(w,{name:'Lugdunum Oranje',short:'LUG'});
 const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.ok(S.validWorld(copy));assert.notEqual(newClub.id,t.id);
 assert.deepEqual(copy.owner21.foundings,[t.id,newClub.id]);
 assert.equal(copy.defunct22[t.id].name,cfg.name);
 const previous=copy.history[0];
 const matches=previous.reports.concat(previous.scores.map(([h,a,x,y])=>({h,a,sc:[x,y]})));
 assert.ok(matches.every(m=>![m.h,m.a].includes(newClub.id)));
 const old=matches.find(m=>m.h===game.h&&m.a===game.a);
 console.log('30-11',game.id,t.id,'naar',newClub.id,'archief',old?.sc,'privé',bank,before);
 assert.deepEqual(old?.sc,saved.sc);
});
test('30-14/15 · eerste sponsor pas na publiek, een afgewezen tegenbod en tekenen bij een andere sponsor',()=>{
 const {w,t}=start();
 hire(w,t,6);
 assert.equal(F.fans9(t),0);assert.deepEqual(F.sponsors42(w,t),[]);
 w.day=18;F.saleDay9(w);
 for(const game of w.fixtures.filter(f=>f.h===t.id).sort((a,b)=>a.day-b.day)){
  w.day=game.day;F.gameSales9(w,game,t,w.teams[game.a]);assert.ok(game.attendance>0);
 }
 assert.ok(F.fans9(t)>0);close(w);
 const [first,other]=F.sponsors42(w,t),cash=t.cash;
 assert.ok(first&&other);
 F.sponsorAction42(w,t,'search');
 assert.match(F.sponsorAction42(w,t,'ask',first.id,100),/trekt zich terug/);
 assert.match(F.sponsorAction42(w,t,'sign',first.id),/Geen geldig/);
 assert.ok(!t.sponsor42.signed);assert.equal(t.cash,cash);
 assert.match(F.sponsorAction42(w,t,'sign',other.id),/tekent/);
 assert.equal(t.cash,cash);
 console.log('30-15',F.fans9(t),first.name,other.name,t.sponsor42.signed.deal);
});
test('X-24 · nieuw stadion, betaalde school, eigen trainer en eerste profcontract op de dag van trainerswissel',async()=>{
 const {w,t}=start(C.createWorld('c0',24211),{wait42:true});hire(w,t,6);
 const hireCoach=()=>{
  const candidate=D.ownerCandidates21(w,t).find(o=>!o.reason);
  assert.ok(candidate);
  assert.match(D.offerOwner21(w,t,candidate.id,candidate.pay,candidate.freedom),/Aangesteld/);
  return t.boss20.id;
 };
 assert.match(D.ownerSelf21(w,t),/contract elders/);
 const first=hireCoach();
 const spent=B.buildingProposal(w,t,'academy').cost,before=t.cash;
 assert.ok(B.buildFacility(w,t,'academy'));assert.equal(t.cash,before-spent);
 w.day=t.construction.due;B.completeBuildings(w);
 assert.equal(B.effective(t,'academy'),1);
 close(w);D.ownerDay22(w);
 assert.ok(t.boss20.id===first);
 assert.ok(T.delegate42(w,t,true));assert.ok(!t.policy21.sponsorMandate);
 const pupils=T.list(w,t);
 console.log('X-24',t.id,spent,pupils.map(p=>[p.id,p.age,p.contract,T.ask(w,t,t,p)?.weekly]));
 const p=pupils.find(x=>x.contract>=1);
 assert.ok(p);
 const proposal=T.ask(w,t,t,p);
 assert.equal(T.offer(w,t,t,p,proposal.weekly,proposal.years,true),'');
 w.day=p.race29.due;
 const bound=structuredClone(w),own=bound.teams[t.id],signed=T.list(bound,own).find(y=>y.id===p.id);
 assert.ok(T.conclude(bound,own,signed));assert.ok(own.roster.includes(signed));
 const terms=[signed.week17,signed.contract];
 assert.ok(T.delegate42(bound,own,false));assert.match(D.ownerDismiss21(bound,own),/beëindigd/);
 assert.deepEqual([signed.week17,signed.contract],terms);assert.ok(own.roster.includes(signed));
 assert.ok(T.delegate42(w,t,false));
 assert.match(D.ownerDismiss21(w,t),/beëindigd/);
 const second=hireCoach();assert.notEqual(second,first);assert.ok(!T.delegated42(w,t));
 const saved=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 const team=saved.teams[t.id],player=T.list(saved,team).find(y=>y.id===p.id),cash=team.cash;
 assert.ok(T.pending42(saved,team,player));T.finishReplies42(saved);
 assert.equal(team.cash,cash);assert.ok(!team.roster.includes(player));
 const next=saved.fixtures.filter(f=>f.day>=saved.day&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 assert.ok(D.ownerMatch21(saved,next));saved.day=next.day;
 assert.ok(C.simulateFixture(saved,next,true));assert.ok(next.sc);
 assert.equal(team.boss20.id,second);assert.ok(!T.delegated42(saved,team));
 assert.ok(S.validWorld(saved));
});
test('30-09 · wachtcompetitie spelen, de werkelijke volgorde gebruiken en de tweede een play-off geven',()=>{
 const {w,t}=start();hire(w,t,6);
 const games=w.fixtures.filter(f=>f.type==='wait'&&f.code===country).sort((a,b)=>a.day-b.day);
 assert.equal(games.length,6);
 for(const game of games){
  w.day=game.day;
  assert.ok(C.simulateFixture(w,game,true));assert.ok(game.sc);
 }
 w.day=157;const order=K.waitOrder21(w,country);K.afterDomestic(w,w.day);
 const po=w.fixtures.find(f=>f.type==='playoff'&&f.stage===3&&f.code===country);
 assert.equal(po.a,order[1]);assert.equal(po.day,161);assert.equal(w.pyramid[country][4][0],order[0]);
 w.day=161;assert.ok(C.simulateFixture(w,po,true));assert.ok(po.winner);
 // Only these seven matches have been played. The ordinary final tables
 // supplied by afterDomestic are used as controlled input elsewhere.
 w.day=172;w.finished=true;w.fixtures=w.fixtures.filter(f=>f.sc);
 for(const c in K.initialCo)w.winners[c]=w.pyramid[c][0][0];
 assert.ok(C.newSeason(w));
 assert.equal(w.teams[order[0]].division,3);
 assert.equal(w.teams[order[1]].division,po.winner===po.a?3:4);
 assert.equal(w.teams[order[2]].division,4);
 console.log('30-09',order,po.h,po.a,po.sc,po.winner,t.name,'naar',t.division);
});
test('31-14/15 · trainer aanstellen, overleggen vóór en na een bekerduel, verlengen en ontslag betalen',()=>{
 const {w,t}=start();hire(w,t,6);
 const a=D.ownerCandidates21(w,t).find(c=>!c.reason);
 assert.ok(a);
 assert.match(D.offerOwner21(w,t,a.id,a.pay,a.freedom,1),/Voor één seizoen/);
 assert.match(D.offerOwner21(w,t,a.id,Math.ceil(a.pay*1.12),a.freedom,1),/Aangesteld/);
 const game=w.fixtures.filter(f=>[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 const other=w.teams[game.h===t.id?game.a:game.h];
 assert.ok(D.ownerMatch21(w,game));
 const pre=D.talkOwner21(w,t,'preview');
 assert.ok(pre.includes(other.name));
 w.day=game.day;
 assert.ok(C.simulateFixture(w,game,true));assert.ok(game.sc);
 assert.equal(game.trainers22[t.id],a.id);assert.notEqual(game.human22,t.id);
 const report=D.talkOwner21(w,t,'report');assert.ok(report.includes(other.name));
 const question=D.talkOwner21(w,t,'question');assert.ok(question.includes(report));
 assert.match(D.talkOwner21(w,t,'question'),/al beoordeeld/);
 const contract=t.boss20.deal21,prior=t.cash;
 assert.equal(contract.until,w.year);
 const extension=D.extendCoach22(w,t,Math.ceil(contract.pay*1.6),2);
 assert.match(extension,/Verlengd/);
 assert.equal(contract.until,w.year+2);assert.equal(t.cash,prior);
 assert.match(D.ownerDismiss21(w,t),/beëindigd/);
 assert.ok(t.cash<prior);assert.notEqual(t.boss20.id,a.id);assert.ok(S.validWorld(w));
 console.log('31-14',a.id,game.sc,report.slice(0,110),extension,prior-t.cash);
});
test('30-10/13 · geen gratis redding bij te krappe inleg tijdens een leeg opbouwjaar',()=>{
 const min=D.openingOwner21(sample,country).cost;
 for(const capital of [min,min+80]){
  const {w,t,quote}=start(structuredClone(sample),{capital,wait42:true});
  assert.equal(t.cash,capital-min);assert.ok(t.pending22&&!t.roster.length);
  assert.ok(!w.fixtures.some(f=>[f.h,f.a].includes(t.id)));
  const bank=w.private21.cash;
  const {day,week,amount}=quote.first;w.day=day;
  D.payroll21(w,week/52,t);
  assert.equal(w.private21.cash,bank);
  console.log('30-10',capital,'loon',amount,'kas',t.cash,'achterstand',t.salaryDue22);
  assert.equal(F.round9((capital-min)-t.cash+(t.salaryDue22||0)),amount);
  assert.ok(!F.sponsors42(w,t).length);
  close(w);
  console.log('30-10',capital,'jaar 2',t.cash,t.debt20,t.salaryDue22,t.licence?.action);
  assert.ok(!t.roster.length);
  if(capital===min){
   assert.equal(t.licence.action,'bankrupt');assert.ok(!w.teams[t.id]&&!w.owner21.active);
  }else{
   assert.equal(t.licence.action,'ok');assert.equal(t.cash,F.round9(capital-min-quote.running));
   assert.ok(w.teams[t.id]&&w.owner21.active===t.id);
  }
  assert.ok(S.validWorld(w));
 }
});

test('526 · een zelf opgerichte club neemt een trainer en medische begeleiding aan naast een andere werkgever',async()=>{
 const {w,t}=start(C.createWorld('c0',24211),{wait42:true});
 const employer=w.teams[w.club],old=structuredClone([employer.boss20,employer.cash,w.private21.contract,w.private21.cash]);
 hire(w,t,6);
 const who=D.ownerCandidates21(w,t).find(o=>!o.reason);
 assert.ok(who&&who.id!==t.boss20.id);
 const before=t.cash;
 assert.match(D.offerOwner21(w,t,who.id,who.pay,who.freedom),/Aangesteld/);
 assert.equal(t.boss20.id,who.id);
 assert.equal(t.boss20.deal21.pay,who.pay);
 const booked=t.cash;
 const medical=F.settlement(w,t).medical35,offer=B.supportOffer(w,t,'medical',1);
 assert.ok(offer&&!offer.reason,offer?.reason);
 assert.ok(B.setSupport(w,t,'medical',1));
 assert.equal(B.setSupport(w,t,'medical',1),false);
 assert.equal(F.settlement(w,t).medical35,offer.season49);
 assert.equal(F.round9(offer.season49-medical),offer.change);
 assert.ok(offer.change>0);
 assert.equal(t.cash,booked);
 assert.deepEqual([employer.boss20,employer.cash,w.private21.contract,w.private21.cash],old);
 const raw=await S.backupFile({format:'ssl-backup-1',w});
 const copy=(await S.readBackupFile(raw)).w,own=copy.teams[t.id];
 const wage=D.nextSalary10(copy,own.boss20.deal21);
 assert.ok(wage?.amount>0);
 copy.day=wage.day;D.payroll21(copy,wage.week/52,own);D.payroll21(copy,wage.week/52,own);
 assert.equal(own.boss20.id,who.id);
 assert.equal(own.support35.medical.mode,1);
 assert.equal(F.round9(booked-own.cash),wage.amount);
 assert.equal(copy.private21.cash,w.private21.cash);
 assert.equal(copy.teams[copy.club].cash,employer.cash);
 console.log('526',t.name,own.boss20.name,who.pay,before,booked,wage.amount,medical,offer.season49,offer.change);
});

test('27-19, X-20 · schuldeiser na opheffing, zes contracten en het andere arbeidscontract van de oprichter',async()=>{
 const {w,t}=start(C.createWorld('c0',24211),{wait42:true});
 const employer=w.club,id=t.id;
 hire(w,t,6);
 const players=t.roster.map(p=>p.id),who=D.ownerCandidates21(w,t).find(o=>!o.reason);
 assert.ok(who);assert.match(D.offerOwner21(w,t,who.id,who.pay,who.freedom),/Aangesteld/);
 assert.ok(B.setSupport(w,t,'medical',1));
 const personal=w.private21.cash;
 w.globe20.bills.push({year:2,day:3,to:'c1',from:id,amount:1});
 t.cash=-1e7;
 w.day=21;V.distress22(w);w.day=35;V.distress22(w);
 const estate=w.estates22.find(x=>x.id===id);
 assert.ok(estate.closed&&estate.unpaidCoach>0&&estate.unpaidCoach<1&&estate.unpaidPlayers11>0&&!t.bridge22);
 assert.equal(estate.stake11,100);assert.equal(estate.loan,0);assert.equal(estate.basis11,cfg.capital);
 assert.ok(!t.support35&&!w.owner21.active&&!w.owner21.portfolio[id]);
 assert.equal(w.private21.cash,personal);assert.equal(w.private21.contract.club,employer);
 for(const key of players)assert.equal(w.free.filter(p=>p.id===key&&p.prior20?.exit42==='insolvent').length,1);
 assert.equal(w.globe20.coaches.filter(b=>b.id===who.id).length,1);
 close(w);
 const z=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.ok(S.validWorld(z)&&z.defunct22[id]&&!z.teams[id]&&z.club===employer);
 const e=z.estates22.find(x=>x.id===id),money=z.private21.cash;
 const records=()=>Object.values(z.teams).map(a=>a.boss20).concat(z.globe20.coaches).filter(b=>b?.id===who.id);
 assert.equal(records().length,1);
 const opening=euro27(records()[0].earned21),payer=euro27(z.teams.c1.cash);
 z.day=2;D.day20(z);assert.equal(e.received,0);
 z.day=3;D.day20(z);D.day20(z);
 assert.equal(e.received,1);assert.equal(e.paid11,1);
 assert.deepEqual(e.payments11.map(x=>x.kind),['salary','players']);assert.equal(e.payments11[0].to,who.id);
 assert.equal(e.payments11[0].amount,e.unpaidCoach);assert.equal(euro27(e.payments11[1].amount),1000-euro27(e.unpaidCoach));
 assert.equal(euro27(records()[0].earned21),opening+euro27(e.unpaidCoach));
 assert.equal(euro27(z.teams.c1.cash),payer-1000);
 assert.equal(z.private21.cash,money);
 assert.ok(!z.teams[id]&&!z.fixtures.some(f=>f.h===id||f.a===id));
 assert.equal(z.owner21.book.filter(x=>x.id===id&&x.what==='Aandelen vervallen').length,1);
 function euro27(n){return Math.round((n||0)*1000)}
});
