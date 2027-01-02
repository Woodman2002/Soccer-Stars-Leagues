import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_desk:B}=await engine('ui/game.js','ui/app.js');
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_incoming:I,
 world_listings:L,core_players:Q,core_random:X}=await engine();
const sample=C.createWorld('c0',23901);
function office(){
 const w=structuredClone(sample),seller=w.teams.c0,buyer=w.teams.c3,p=seller.roster.find(a=>a.id==='p11sdxwd-0');
 return {w,seller,buyer,p};
}
function ready(percent=10){
 const {w,seller,buyer,p}=office();
 const deal=D.aiDeal(w,buyer,p,seller,37,0,{},37);
 assert.ok(deal);
 I.submit28(w,buyer,{seller,p,fee:37,deal,sellOn:percent});
 return {w,seller,buyer,p};
}
test('H-073 · een ontvangen winstaandeel blijft onderdeel van het bod na opslag, herladen en de echte overstap',async()=>{
 for(const percent of [0,10,20]){
  const {w,p,seller,buyer}=ready(percent);
  assert.equal(w.incoming.sellOn??0,percent);
  assert.ok(S.validWorld(w));
  const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
  const amount=copy.incoming.price,deposit=copy.teams[seller.id].cash;
  assert.equal(M.saleQuote(copy,p.id,percent).price,amount);
  assert.equal(M.saleQuote(copy,p.id,0).price,amount);
  assert.ok(I.acceptInterest(copy));
  const player=copy.teams[buyer.id].roster.find(x=>x.id===p.id);
  assert.ok(player);
  assert.equal(player.sellOn?.percent??0,percent);
  if(percent){
   assert.equal(player.sellOn.club,seller.id);
   assert.equal(player.sellOn.price,amount);
   assert.equal(D.resaleShare(player,buyer.id,amount+100),percent);
   assert.equal(D.resaleShare(player,buyer.id,amount-1),0);
  }
  assert.equal(copy.teams[seller.id].cash,deposit+amount);
  assert.equal(I.acceptInterest(copy),false);
  assert.equal(copy.teams[seller.id].cash,deposit+amount);
 }
});
test('H-073 · oude biedingen, ongeldige percentages en een tegenprijs die niet bij het bod hoort',()=>{
 const {w,p,seller,buyer}=ready(0);
 delete w.incoming.sellOn;
 assert.ok(S.validWorld(w));
 const base=M.saleQuote(w,p.id);
 assert.equal(base.price,w.incoming.price);
 assert.equal(M.saleQuote(w,p.id,30),null);
 for(const percent of [-10,1,25,'10',true]){
  const copy=structuredClone(w);copy.incoming.sellOn=percent;
  assert.equal(S.validWorld(copy),false);
  assert.equal(M.saleQuote(copy,p.id,0),null);
 }
 const money=[seller.cash,buyer.cash];
 assert.equal(I.counterInterest(w,37.001),false);
 assert.equal(I.counterInterest(w,37),false);
 assert.equal(I.counterInterest(w,Number.MAX_SAFE_INTEGER),false);
 assert.ok(I.decline42(w));
 assert.deepEqual([seller.cash,buyer.cash],money);
 assert.ok(seller.roster.includes(p));
});
test('H-073 · de menselijke verkoper krijgt de openingskeuze zonder een veronderstelde clubgrens',()=>{
 const {w,p,seller,buyer}=office();
 buyer.board20.growth=.1;
 p.age=23;
 assert.ok(L.putOnMarket(w,p.id,80,buyer.id));
 const original=P.terms28,open=P.openingFee42,asks=[],seen=[];
 try{
  P.terms28=(...args)=>{
   if(args[1]===seller)asks.push(args[2].id);
   return original(...args);
  };
  P.openingFee42=(...a)=>{
   if(a[3]===seller)seen.push([a[1].id,a[2].id,a[6],Math.min(P.clause28(a[2]),Q.value(a[4]))]);
   return open(...a);
  };
  R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 }finally{P.terms28=original;P.openingFee42=open}
 assert.equal(asks.length,0);
 assert.ok(seen.length>1);
 for(const [club,id,ask,own] of seen)assert.equal(ask,id===p.id&&club===buyer.id?80:own);
 assert.ok(I.focus28(w,p.id,buyer.id));
 assert.ok(w.incoming.price>0&&w.incoming.price<80);
 assert.equal(w.incoming.sellOn,10);
 assert.ok(seller.roster.includes(p));
});
test('12-16, 13-08 en 26-07 · € 5.000 winst bij 10% levert € 500 op, ook in het kasboek en na herladen',async()=>{
 const {w,seller,buyer,p}=ready(20),old=w.teams.c2;
 p.sellOn={price:32,percent:10,club:old.id,holder:seller.id};
 const euros=n=>Math.round(n*1000);
 const amounts=()=>[old,seller,buyer].map(c=>euros(c.cash)+euros(c.flows.fees||0));
 const before=amounts(),initial=[old.flows.sales||0,seller.flows.sales||0,buyer.flows.signings||0];
 assert.equal(euros(D.resaleShare(p,seller.id,w.incoming.price)),500);
 assert.ok(I.acceptInterest(w));
 const d=w.deals.find(q=>q.id===p.id);
 assert.equal(d.share,.5);
 assert.equal(d.beneficiary,old.id);
 assert.deepEqual(amounts().map((n,i)=>n-before[i]),[500,36500,-37000]);
 assert.equal(euros(old.flows.sales-initial[0]),500);
 assert.equal(euros(seller.flows.sales-initial[1]),36500);
 assert.equal(euros(buyer.flows.signings-initial[2]),37000);
 assert.deepEqual([old,seller,buyer].map(t=>euros(B.transferLines49(w,t,[d]).get(d).parts[0][1])),[500,36500,-37000]);
 assert.equal(p.sellOn.club,seller.id);
 assert.equal(p.sellOn.percent,20);
 const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.equal(I.acceptInterest(copy),false);
 assert.equal(copy.deals.filter(q=>q.id===p.id).length,1);
 assert.equal(copy.deals.find(q=>q.id===p.id).share,.5);
 assert.equal(euros(copy.teams[old.id].cash),euros(old.cash));
 assert.equal(euros(copy.teams[seller.id].cash),euros(seller.cash));
});
test('Een klein winstaandeel, een gelijk bedrag en een verlies volgen dezelfde voorwaarden',()=>{
 for(const pct of [0,10,20])for(const profit of [-4,0,1,2,4,5,6,9,10,11,101,5001,99003]){
  const owed=Math.max(0,profit)*pct*10;
  assert.equal(Math.round(D.resaleProfit45(4,pct,4+profit)*1000),owed);
  assert.equal(D.resaleShare({sellOn:{price:4,holder:'c95',percent:pct}},'c0',profit+4),0);
 }
});
test('H-073 · bij dezelfde koper en prijs mag een ander winstdeel niet onder de bevestiging vallen',()=>{
 const {w,seller,buyer,p}=ready(10);
 const shown=M.saleQuote(w,p.id,10);
 assert.equal(shown.price,M.saleQuote(w,p.id,0).price);
 const before=[seller.cash,buyer.cash,w.moves];
 assert.equal(I.acceptInterest(w,0,shown),false);
 assert.deepEqual([seller.cash,buyer.cash,w.moves],before);
 assert.ok(seller.roster.includes(p));
 assert.equal(w.incoming?.sellOn,10);
 assert.ok(I.acceptInterest(w,10,shown));
 assert.equal(w.bidLog[0].sellOn,10);
});
test('H-073 · de speler en het bodarchief bewaren de gekozen verdeling, ook als het eerste bod afwijkt',async()=>{
 for(const desired of [0,20]){
  const {w,seller,buyer,p}=ready(10);
  const picked=M.saleQuote(w,p.id,desired);
  assert.ok(I.acceptInterest(w,desired,picked));
  const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
  const row=copy.bidLog[0];
  const moved=copy.teams[buyer.id].roster.find(a=>a.id===p.id);
  assert.equal(moved.sellOn?.percent??0,desired);
  assert.deepEqual([row.club,row.other,row.state,row.amount,row.sellOn],[seller.id,buyer.id,'Afgerond',picked.price,desired]);
 }
});

test('Een bindende verkoop stopt de uitnodiging direct, ook bij later vertrek of oude gegevens',()=>{
 for(const day of [15,80]){
  const {w,seller,buyer,p}=office();
  w.day=day;
  assert.ok(L.invite49(w,p.id));
  const offer=D.aiDeal(w,buyer,p,seller,37,0,{},37);
  assert.ok(offer?.willing);
  I.submit28(w,buyer,{seller,p,fee:37,deal:offer});
  assert.equal(L.saleListings(w).length,1);
  assert.ok(I.acceptInterest(w));
  assert.equal(L.saleListings(w).length,0);
  assert.equal(p.available20,undefined);
  assert.equal(p.recovery43,undefined);
  if(day===15){assert.ok(buyer.roster.includes(p));continue}
  assert.equal(M.agreement14(w,p).to,buyer.id);
  assert.ok(seller.roster.includes(p));
  p.available20=w.year;
  assert.equal(L.listing49(w,seller,p),undefined);
  assert.equal(L.saleListings(w).length,0);
  assert.equal(L.invite49(w,p.id),false);
 }
});
