import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_market:M,world_prices:P,world_incoming:I,world_finance:F,world_abroad:B,world_recruitment:R,talent29}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
async function restore(w){
 assert.ok(S.validWorld(w));
 const raw=await S.backupFile({format:'ssl-backup-1',w});
 const z=(await S.readBackupFile(raw)).w;
 assert.ok(S.validWorld(z));return z;
}
function setup(){
 const w=oudeBeginstand(123),{c0:b,c1:s,c2:t}=w.teams,p=s.roster.at(-1),q=t.roster.at(-1);
 b.cash=14000;s.cash=1000;
 return {w,b,s,t,p,q};
}

test('Een mogelijk verkoopbedrag blijft buiten de kas en vereist een uitvoerbare koop',()=>{
 const {w,b,s,p}=setup();
 p.sellOn={club:'c3',holder:s.id,price:700,percent:20};
 assert.equal(M.saleRoom49(w,s,7),0);
 w.crossBids42=[{year:w.year,due:3,day:0,authorized:true,loan:true,from:s.id,to:'extBRA',fee:6000,id:p.id}];
 assert.equal(M.saleRoom49(w,s,7),0);
 delete w.crossBids42;
 b.cash=1000;
 assert.ok(M.offer(w,s.id,p.id,2700,3,0,undefined,undefined,{dependent:true}));
 assert.equal(M.saleRoom49(w,s,7),0);
 b.cash=14000;
 assert.equal(M.saleRoom49(w,s,7),2300);
 assert.equal(s.cash,1000);assert.equal(w.moves,0);
 assert.equal(M.saleRoom49(w,s,0),0);
 w.day=27;
 assert.equal(M.saleRoom49(w,s,33),0);
});
test('Een halve betaling, een oud winstaandeel en de laatste zomerdag',()=>{
 const {w,b,s,t,p,q}=setup();
 p.sellOn={club:'c3',holder:s.id,price:700,percent:20};
 w.day=25;
 assert.ok(M.offer(w,s.id,p.id,2700,3,0,undefined,undefined,{split:true}));
 assert.equal(M.saleRoom49(w,s,26),950);
 const review={checkSale49:true};
 assert.equal(D.aiDeal(w,s,q,t,1800,0,{},1800,null,review),null);
 assert.ok(review.draft49);
 const opening={seller:t,p:q,deal:review.draft49};
 M.awaitSale49(w,s,{...opening,fee:2000});
 assert.ok(!w.awaitSale49?.length);
 M.awaitSale49(w,s,{...opening,fee:1800});
 assert.equal(w.awaitSale49.length,1);
 assert.equal(w.awaitSale49[0].due,26);assert.equal(w.awaitSale49[0].until,26);
 assert.equal(M.saleRoom49(w,s,26),0);
 w.offers=[];w.day=26;M.resolve28(w);
 assert.ok(!w.awaitSale49?.length);
 assert.equal(s.cash,1000);assert.equal(w.moves,0);
 w.day++;s.cash=3000;M.resolve28(w);
 assert.equal(w.moves,0);
});
function conditional(toUser=false){
 const {w,b,s,t,p,q}=setup();
 assert.ok(M.offer(w,s.id,p.id,2700));
 const seller=toUser?b:t,target=toUser?b.roster[5]:q;
 const fee=toUser?2200:1800,review={checkSale49:true};
 assert.equal(D.aiDeal(w,s,target,seller,fee,0,{},fee,null,review),null);
 assert.equal(review.rejection,'permit');
 const deal=review.draft49;
 assert.ok(deal);
 M.awaitSale49(w,s,{seller,p:target,fee,deal});
 return {w,b,s,t,p,target,fee,deal};
}
test('De verkopende manager kan wachten, weigeren of na ontvangst precies één keer tekenen',async()=>{
 const initial=conditional(true);
 for(const release of ['accept','expire','decline']){
  const w=await restore(initial.w),{c0:b,c1:s}=w.teams,id=initial.target.id;
  const proposal=w.incoming,until=proposal.until;
  assert.equal(proposal.dependent49,true);
  assert.equal(until,M.bidDates14(w,b.id,false,id).expires);
  assert.equal(M.saleQuote(w,id),null);
  assert.equal(I.acceptInterest(w),false);assert.equal(w.incoming,proposal);
  assert.equal(F.liveOffers44(w,s).held,initial.fee+initial.deal.fee);
  if(release==='decline'){
   assert.ok(I.decline42(w));w.incoming=null;I.reviewInterest(w);
  }
  if(release==='expire')w.offers=[];
  M.settleOffers(w);w.day=until;I.reviewInterest(w);
  assert.equal(I.acceptInterest(w),release==='accept');
  assert.equal(I.acceptInterest(w),false);
  assert.equal(s.roster.some(a=>a.id===id),release==='accept');
  assert.equal(w.moves,release==='accept'?2:release==='decline'?1:0);
  assert.equal(s.cash,release==='accept'?3700-initial.fee-initial.deal.fee:release==='decline'?3700:1000);
  w.day++;I.reviewInterest(w);
  assert.equal(F.liveOffers44(w,s).held,0);
  assert.ok(!w.incoming);
 }
});
test('Een onvoldoende gedekte vraag blijft buiten de vergelijking en kan geen derde tegenhouden',async()=>{
 const {w,s,t,target,deal}=conditional();
 const x=w.awaitSale49[0];
 assert.equal(x.until,7);assert.equal(x.due,2);
 assert.equal(M.decision42(w,t.id,target.id),undefined);
 assert.ok(!M.activeSale42(w,t,target));
 assert.equal(M.saleRoom49(w,t,7),0);
 assert.equal(F.liveOffers44(w,s).held,x.fee+deal.fee);
 assert.equal(s.cash,1000);assert.equal(w.moves,0);
 const revived=await restore(w);
 const invalid=structuredClone(revived);
 invalid.awaitSale49[0].until++;
 assert.equal(S.validWorld(invalid),false);
 const a=revived.teams.c0;
 revived.offers=[];
 assert.ok(M.offer(revived,t.id,target.id,2200,3,0,undefined,undefined,{today14:true}));
 for(let i=0;i<8;i++){
  revived.day=i;M.settleOffers(revived);M.resolve28(revived);
 }
 assert.ok(a.roster.some(p=>p.id===target.id));
 assert.equal(revived.moves,1);assert.equal(revived.teams.c1.cash,1000);
 assert.ok(!revived.awaitSale49?.length);
 assert.equal(F.liveOffers44(revived,revived.teams.c1).held,0);
});
test('Geen voorschot of uitstel na de laatste dag, hercontrole bij dekking of wijziging',async()=>{
 const {w,t,s,target,deal,fee}=conditional();
 for(const path of ['paid','last','expired','stop','ban','agent']){
  const z=await restore(w),buyer=z.teams[s.id],seller=z.teams[t.id];
  const end=z.awaitSale49[0].until,original=seller.cash;
  if(path!=='paid')z.offers=[];
  for(z.day=0;z.day<=end+1;z.day++){
   if(z.day===end&&!['expired','paid'].includes(path)||z.day===end+1&&path==='expired')buyer.cash=3700;
   if(z.day===end&&path==='stop')buyer.insolvent22=true;
   if(z.day===end&&path==='ban')buyer.watch11={level:6,ban:true};
   if(z.day===end&&path==='agent')z.awaitSale49[0].deal.weekly=.001;
   M.settleOffers(z);M.resolve28(z);M.resolve28(z,true);
   const live=z.tenders28?.find(x=>x.id===target.id);
   if(live)assert.ok(live.due<=end&&live.until<=end);
   if(path==='paid'&&z.day===end-1)assert.equal(buyer.cash,3700-fee-deal.fee);
  }
  const success=path==='paid'||path==='last';
  assert.equal(buyer.roster.some(p=>p.id===target.id),success,path);
  assert.equal(z.moves,path==='paid'?2:+success,path);
  assert.equal(seller.cash,original+(success?fee:0),path);
  assert.equal(F.liveOffers44(z,buyer).held,0);
  assert.ok(!z.awaitSale49?.length);
 }
});
test('Seraing kiest vóór ontvangst zelf een speler en de gewone kalender beslist',async()=>{
 const w=oudeBeginstand(123),club=w.teams.c231,b=w.teams.c0,out=club.roster[4];
 // One liquidity shock and one actual offer to buy an own player.
 // No changes to the AI shortlist, contact budget or decision order.
 club.cash=0;
 const price=P.askingPrice(w,club,out,0,b);
 assert.ok(M.offer(w,club.id,out.id,price));
 C.advance(w,{until:0,arrive:0,stop:false});
 const rows=w.awaitSale49?.filter(x=>x.buyer===club.id)||[];
 assert.equal(rows.length,1);
 const [x]=rows;
 assert.ok(x.fee>0&&x.fee+x.deal.fee<=price);
 assert.equal(club.cash,price);
 assert.equal(M.decision42(w,x.owner,x.id),undefined);
 assert.ok(w.teams[x.owner].roster.some(p=>p.id===x.id));
 const z=await restore(w),buyer=z.teams[club.id];
 C.advance(z,{until:x.due,arrive:x.due,stop:false});
 const tender=z.tenders28.find(a=>a.buyer===x.buyer&&a.id===x.id);
 assert.ok(tender&&tender.due<=x.until);
 assert.equal(tender.fee,x.fee);
 assert.ok(!z.awaitSale49?.some(a=>a.buyer===x.buyer));
 C.advance(z,{until:tender.due,arrive:tender.due,stop:false});
 assert.ok(S.validWorld(z));
 const signed=buyer.roster.find(a=>a.id===x.id);
 assert.ok(signed);
 const history=z.globe20.transfers.filter(row=>row[2]===x.id||row[2]===out.id);
 assert.deepEqual(history.map(r=>[r[1],r[4],r[5],r[6]]),[
  [tender.due,x.owner,buyer.id,x.fee],[0,buyer.id,b.id,price]
 ]);
 assert.equal(signed.week17,x.deal.weekly);
 console.log('Seraing',out.name,price,signed.name,x.fee,x.deal.fee,x.deal.weekly,x.due,tender.due);
});

function sellReserve(w,fee){
 const {c0:psv,c1:buyer}=w.teams,p=psv.roster[5];
 buyer.cash=30000;
 const deal=D.aiDeal(w,buyer,p,psv,fee);
 assert.ok(deal);
 I.submit28(w,buyer,{seller:psv,p,fee,deal});
 assert.ok(I.acceptInterest(w));
}
test('Een ongedekte vraag verandert het uitzicht van een vrije speler op werk niet',()=>{
 const {w,b}=setup(),p=w.free.find(a=>a.id==='p1plu2ci-0');
 b.cash=0;
 const read=()=>talent29.jobOutlook(w,p,D.persona20(p),1);
 const before=read();
 assert.ok(M.offer(w,'free',p.id,0,3,0,undefined,undefined,{dependent:true,today14:true,sign28:3000}));
 const o=w.offers[0];
 for(w.day=0;w.day<=7;w.day++){
  M.settleOffers(w);
  assert.ok(!M.standing14(w,b,o,p));
  assert.equal(M.decision42(w,'free',p.id),undefined);
  assert.deepEqual(read(),before);
 }
 assert.equal(w.offers.length,0);
 assert.equal(w.moves,0);assert.equal(b.cash,0);
});
test('Een echt aanbod aan een vrije speler telt één keer, ook bij latere dekking',async()=>{
 for(const mode of ['ordinary','conditional','later']){
  const {w,b}=setup(),p=w.free.find(a=>a.id==='p1ab8jc5-0');
  // Give him options so that the live decision date survives a reload.
  w.follow28={[p.id]:{c1:14,c3:14,c4:14,c5:14,c8:14,c9:14}};
  const late=mode==='later';
  if(late)b.cash=0;
  assert.ok(M.offer(w,'free',p.id,0,3,0,undefined,undefined,{dependent:mode!=='ordinary',today14:true,sign28:3000}));
  const o=w.offers[0];
  M.settleOffers(w);
  if(late){
   assert.equal(o.wait20,'Wacht op verkoop');
   assert.equal(p.lead29,undefined);assert.equal(o.freeUntil42,undefined);
   w.day=1;sellReserve(w,9800);M.settleOffers(w);
  }
  assert.ok(M.standing14(w,b,o,p));
  assert.deepEqual(p.lead29,[w.year,w.day]);
  assert.equal(o.freeUntil42,w.day+2);
  const z=await restore(w),club=z.teams.c0,a=z.free.find(x=>x.id===p.id);
  z.day++;
  M.settleOffers(z);M.resolve28(z);
  assert.deepEqual(a.lead29,p.lead29);
  assert.equal(M.decision42(z,'free',a.id),o.freeUntil42);
  z.day++;M.settleOffers(z);M.settleOffers(z);
  assert.ok(club.roster.includes(a));
  assert.equal(a.lead29,undefined);
  assert.equal(z.moves,late?2:1);assert.equal(club.cash,late?6800:11000);
 }
});
test('Burnley begint pas over vervanging als de mogelijke afnemer kan betalen',()=>{
 for(const sold of [false,true]){
  const {w,b}=setup(),seller=w.teams.c55,p=seller.roster.find(a=>a.id==='p1a52id6-2');
  b.cash=0;
  assert.ok(M.offer(w,seller.id,p.id,13165,3,0,undefined,undefined,{dependent:true,today14:true}));
  const o=w.offers[0];
  M.settleOffers(w);
  assert.equal(o.wait20,'Wacht op verkoop');
  w.day++;
  if(sold)sellReserve(w,16000);
  M.settleOffers(w);
  assert.equal(o.wait20,sold?'Wacht op vervanger':'Wacht op verkoop');
  assert.equal(o.expires,7);
  w.day++;assert.equal(R.attention14(w,seller,'contract'),sold);
  assert.ok(!M.standing14(w,b,o,p));
  assert.equal(w.moves,sold?1:0);
 }
});
test('Een ongedekt verzoek op het andere kantoor kan de beslissing over een geldig bod niet ophouden',()=>{
 const cadiz='c131',psg='c170',id='p102v9jj-0';
 for(const [trainer,owner]of [[cadiz,psg],[psg,cadiz]]){
  // The two actual desks and free agent from loonkalender49. Only Cádiz
  // needs proceeds first. A funded counter is still covered there.
  const w=voorLoonstap49(trainer),property=w.teams[owner],p=w.free.find(x=>x.id===id);
  property.owner20='Consortium';
  const ask=D.shareQuote22(w,property,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,property,51,ask);
  assert.equal(w.owner21.active,owner);
  w.day=w.prepared=2;
  const clubs=[trainer,owner],desk=club=>club===trainer?w:D.office42(w,w.teams[club]);
  const bids=clubs.map(club=>[club,B.contract42(w,w.teams[club],null,p)]);
  w.teams[cadiz].cash=0;
  for(const [club,q]of bids){
   const flags={...q.options20,sign28:q.fee,dependent:club===cadiz};
   assert.ok(M.offer(desk(club),'free',id,0,q.years,0,q.role,club===cadiz?65:55,flags,clubs));
  }
  const short=desk(cadiz).offers.find(o=>o.id===id);
  assert.ok(!M.standing14(w,w.teams[cadiz],short,p));
  assert.equal(M.decision42(w,'free',id),w.day);
  C.advance(w,{until:2});
  assert.equal(short.personal17,undefined);
  assert.ok(!w.news.some(n=>n.msg.includes(p.name)&&n.msg.includes('per week')));
  assert.equal(w.moves,1);
  assert.ok(w.teams[psg].roster.includes(p));
  assert.equal(w.teams[cadiz].cash,0);
 }
});

