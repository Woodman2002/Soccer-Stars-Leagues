import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_coach_finance:I,world_finance:F,world_market:M}=await engine();
const sample=C.createWorld('c23',23901);
const world=()=>structuredClone(sample);
const euro=n=>Math.round((n||0)*1000);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function buy(w,t,n,extra=0){
 const offer=D.shareQuote22(w,t,n).ask;
 assert.ok(D.payPrivate21(w,offer+extra,'Loopbaan',w.club));
 const pct=D.ownerValue21(w,t).held;
 const message=D.tradeOwner21(w,t,n,offer);
 assert.equal(D.ownerValue21(w,t).held,pct+n,message);
 return offer;
}
function total(w){
 const z=w.owner21;
 return euro(z?.market42)+euro(w.private21?.cash)+Object.values(z?.investors34||{}).reduce((s,x)=>s+euro(x),0)+Object.values(w.teams).reduce((s,t)=>s+euro(t.cash),0);
}
function shareholderMarket(){
 const w=world(),t=w.teams.c1;
 t.owner20='Lokale aandeelhouders';
 Object.assign(t.board20,{business:1,investment:.4,growth:.1,finance:.8});
 w.year++;w.day=1;
 t.cash+=1000;t.ledger={year:1,balance9:{profit:200}};
 D.shareholderDay42(w,t);
 assert.ok(t.flows.dividend21<0);
 // A second independent capital provider, from its own published distribution.
 const r=w.teams.c0;
 r.owner20='Lokale aandeelhouders';
 Object.assign(r.board20,{business:1,investment:.2,growth:.1,finance:.8});
 r.cash+=12000;r.ledger={year:1,balance9:{profit:10000}};
 D.shareholderDay42(w,r);
 w.day=2;
 return {w,t,r};
}

test('29-01/02/08 · stemrecht bij 1, 49, 50, 51 en 100%, geld naar de werkelijke verkoper',async()=>{
 const w=world(),t=w.teams.c1;
 t.owner20='Lokale aandeelhouders';
 const before=t.cash,contract=structuredClone(t.boss20.deal21);
 let old=0,paid=0;
 for(const n of [1,49,50,51,100]){
  const q=D.shareQuote22(w,t,n-old);
  assert.equal(q.control,n===51);
  paid+=buy(w,t,n-old);
  assert.equal(t.cash,before);
  assert.equal(w.owner21.investors34[t.id],paid);
  assert.equal(w.private21.cash,0);
  assert.equal(!!D.office42(w,t),n>50);
  assert.equal(D.stake22(w,t).basis,paid);
  assert.equal(D.ownerValue21(w,t).max,100-n);
  assert.deepEqual(t.boss20.deal21,contract);
  assert.ok(D.validOwner21(w,Object.values(w.teams)));
  old=n;
 }
 const restored=await restore(w);
 assert.equal(restored.owner21.portfolio[t.id].pct,100);
 assert.equal(restored.owner21.investors34[t.id],paid);
 assert.equal(restored.teams[t.id].cash,before);
});

test('29-11 · nul houdt de volledige winst in de club, één besluit per boekjaar ook na herladen',async()=>{
 const w=world(),t=w.teams.c1;
 t.owner20='Lokale aandeelhouders';
 const paid=buy(w,t,51);
 w.year++;w.day=1;t.ledger={year:1,balance9:{profit:200}};
 t.cash+=5000;
 const start=total(w),before=t.cash;
 assert.ok(D.ownerDividend21(w,t)>=100);
 D.ownerFund21(w,t,'dividend',0);
 assert.equal(t.cash,before);
 assert.equal(w.private21.cash,0);
 const fresh=await restore(w),club=fresh.teams[t.id];
 D.ownerFund21(fresh,club,'dividend',100);
 assert.equal(club.cash,before-100);
 assert.equal(fresh.private21.cash,51);
 assert.equal(fresh.owner21.investors34[t.id],paid+49);
 const again=await restore(fresh);
 D.ownerFund21(again,again.teams[t.id],'dividend',100);
 assert.equal(again.private21.cash,51);
 assert.equal(total(again),start);
});

test('29-13 · ook zonder menselijke order mag het fonds van een externe partij kopen',()=>{
 const {w,t,r}=shareholderMarket(),z=w.owner21;
 const before=total(w),balances=Object.values(w.teams).map(x=>x.cash),purse=z.market42;
 const prior=structuredClone(z.investors34),saved=structuredClone(w);
 D.fundMarket49(w);
 const holdings=Object.entries(z.fund49||{});
 assert.ok(holdings.length);
 for(const [id,p] of holdings){
  const company=w.teams[id],initial=saved.teams[id],v=D.ownerValue21(w,company);
  assert.ok(id===t.id||id===r.id);
  assert.equal(p.basis,D.shareQuote22(saved,initial,p.pct).ask);
  assert.equal(euro(z.investors34[id]),euro(prior[id])+euro(p.basis));
  assert.equal(v.local+v.fund+v.held,100);
  assert.equal(v.max,v.local);
  assert.equal(v.fund,p.pct);
 }
 assert.equal(euro(purse)-euro(z.market42),holdings.reduce((n,[,p])=>n+euro(p.basis),0));
 assert.deepEqual(Object.values(w.teams).map(x=>x.cash),balances);
 assert.equal(total(w),before);
 assert.equal(w.private21.cash,0);
 assert.ok(D.validOwner21(w,Object.values(w.teams))&&I.validate(w));
 assert.deepEqual(z.portfolio,{});
 const fixed=structuredClone(z);
 D.fundMarket49(w);assert.deepEqual(z,fixed);
 const dry=structuredClone(saved);dry.owner21.market42=0;dry.owner21.origins44={};
 D.fundMarket49(dry);
 assert.deepEqual(dry.owner21.fund49||{},{});
 console.log('Fonds',purse,z.market42,holdings);
});

test('29-06/07/12 · een oud bureau mag na verlies van de meerderheid de klaarliggende verkoop niet meer tekenen',async()=>{
 const {world_incoming:I,world_recruitment:R,core_players:Q}=await engine();
 for(const player of ['pw7y67x-0','pvnyytz-2']){
  const w=world(),t=w.teams.c219,b=w.teams.c0;
  t.owner20='Consortium';buy(w,t,51,6500);
  w.year++;w.day=1;
  const d=D.office42(w,t);
  const p=t.roster.find(x=>x.id===player);
  assert.ok(D.canRelease11(d,t,p));
  const report=R.report9(w,b,p);
  if(player==='pw7y67x-0'){
   // The earlier case began with PSV's more favourable report of Mayele.
   // Today PSV backs out on wages. Preserve both that refusal and the
   // former live quote, then verify the entire flow with Michiels today.
   const reason={};
   assert.equal(D.aiDeal(w,b,p,t,100,0,{},100,report,reason),null);
   assert.equal(reason.rejection,'wage');
   assert.equal(Q.overall(report),70);
   Object.assign(report,{power:67,aim:77,mass:78,stamina:65});
   report.profile=Q.shape24(report);report.week17=Q.scale11(Q.overall(report));
  }else assert.equal(Q.overall(report),64);
  const deal=D.aiDeal(w,b,p,t,100,0,{},100,report);
  assert.ok(deal);
  I.submit28(w,b,{seller:t,p,deal,fee:100});
  const quote=M.saleQuote(d,p.id);
  assert.ok(quote);
  const source=structuredClone([t.roster,t.boss20.deal21,t.cash,b.cash,w.teams[w.club].cash]);
  const sale=D.shareQuote22(w,t,1).sale,cash=w.private21.cash;
  assert.ok(sale>0);
  D.tradeOwner21(w,t,-1,0);
  assert.equal(D.ownerValue21(w,t).held,50);
  assert.equal(w.owner21.active,null);
  assert.equal(D.office42(w,t),null);
  assert.equal(euro(w.private21.cash),euro(cash)+euro(sale));
  assert.equal(I.acceptInterest(d,0,quote),false);
  assert.equal(I.decline42(d),false);
  assert.equal(M.revisedBid(d,p.id,500),false);
  assert.equal(M.acceptCounter(d,p.id),false);
  assert.equal(M.renew(d,p.id,5),false);
  assert.equal(M.offer(d,'free',w.free[0].id,0),false);
  assert.deepEqual([t.roster,t.boss20.deal21,t.cash,b.cash,w.teams[w.club].cash],source);
  assert.ok(!t.policy21&&!t.desk42&&!t.offers22);
  assert.ok(D.validOwner21(w,Object.values(w.teams)));
 }
});

test('29-02/05/13 · verdeling onder drie aandeelhouders, daarna beide tegenpartijen bij een volledige overname',async()=>{
 const {w,r:t}=shareholderMarket(),id=t.id;
 // The fund is still bound by a media offer. Its first review needs the
 // final outcome, releasing the same reservation twice must not pay again.
 t.media44={year:w.year,status:'held'};
 D.fundMarket49(w);
 assert.equal(w.owner21.fund49,undefined);
 delete t.media44;
 D.fundMarket49(w);
 const v=D.ownerValue21(w,t);
 assert.ok(v.fund>0&&v.locked);
 const rejected=D.shareQuote22(w,t,100).ask;
 D.payPrivate21(w,rejected,'Salaris',w.club);
 const unchanged=structuredClone(w.owner21);
 assert.match(D.tradeOwner21(w,t,100,rejected),/gaan niet zo ver/);
 assert.deepEqual(w.owner21,unchanged);
 buy(w,t,51);
 const copy=await restore(w),club=copy.teams[id],z=copy.owner21;
 assert.deepEqual(z.fund49,w.owner21.fund49);
 copy.year++;copy.day=1;
 club.ledger={year:copy.year-1,balance9:{profit:200}};
 const treasury=club.cash,purse=z.market42,savings=copy.private21.cash,local=z.investors34[id],combined=total(copy);
 assert.ok(D.ownerDividend21(copy,club)>=100);
 D.ownerFund21(copy,club,'dividend',100);
 assert.equal(club.cash,treasury-100);
 assert.equal(euro(z.market42),euro(purse)+euro(v.fund));
 assert.equal(euro(z.investors34[id]),euro(local)+euro(49-v.fund));
 assert.equal(copy.private21.cash,savings+51);
 assert.equal(total(copy),combined);
 assert.equal(D.ownerValue21(copy,club).max,49-v.fund);
 copy.day++;
 const before=D.ownerValue21(copy,club);
 assert.equal(before.max,49);
 const amount=D.shareQuote22(copy,club,49).ask;
 const parts=D.sellers49(before,49,amount);
 const account=copy.private21.cash,fund=z.market42,other=z.investors34[id];
 const msg=D.tradeOwner21(copy,club,49,amount);
 assert.equal(D.ownerValue21(copy,club).held,100,msg);
 assert.equal(z.fund49[id],undefined);
 assert.equal(euro(account)-euro(copy.private21.cash),euro(amount));
 assert.equal(euro(z.market42)-euro(fund),euro(parts.toFund));
 assert.equal(euro(z.investors34[id])-euro(other),euro(parts.toLocal));
 assert.equal(total(copy),combined);
 assert.equal(club.cash,treasury-100);
 assert.ok(D.validOwner21(copy,Object.values(copy.teams)));
});

test('29-03/13 · verlies, onvoldoende bereidheid en verval bij faillissement',()=>{
 const {w,r:t}=shareholderMarket(),id=t.id;
 D.fundMarket49(w);
 const z=w.owner21,basis=z.fund49[id].basis,pct=z.fund49[id].pct;
 assert.ok(basis&&pct);
 w.year++;w.day=2;t.ledger={year:w.year-1,balance9:{profit:-1}};
 const lost=structuredClone(w),company=lost.teams[id];
 company.licence={action:'bankrupt'};
 const before=total(lost);
 D.ownerYear21(lost,company,null);
 assert.equal(lost.owner21.fund49[id],undefined);
 assert.equal(total(lost),before);
 // Without a funded counterparty a loss cannot trigger a fictitious exit.
 const dry=structuredClone(w);
 dry.owner21.investors34[id]=0;
 D.fundMarket49(dry);
 assert.equal(dry.owner21.fund49[id].pct,pct);
 const bad=structuredClone(w);
 bad.owner21.fund49[id].pct=101;
 assert.equal(D.validOwner21(bad,Object.values(bad.teams)),false);
 const old=z.market42,all=total(w);
 D.fundMarket49(w);
 assert.equal(z.fund49[id],undefined);
 assert.ok(z.market42>old);
 assert.ok(z.market42-old<basis);
 assert.equal(total(w),all);
});

test('29-04/06/09/10 · meerdere belangen naast de baan, geen onderlinge transfer, verkoop begrensd door koper',()=>{
 const w=world(),a=w.teams.c1,b=w.teams.c2,me=w.teams[w.club];
 for(const t of [a,b])t.owner20='Lokale aandeelhouders';
 const cost=buy(w,a,49,30);
 buy(w,b,51,60);
 assert.equal(w.owner21.active,b.id);
 assert.equal(D.office42(w,a),null);
 assert.ok(D.linked21(w,a.id,b.id)&&D.linked21(w,b.id,me.id));
 const desk=D.office42(w,b),employer=structuredClone(me);
 assert.ok(!M.offer(desk,a.id,a.roster[0].id,1,3));
 assert.deepEqual(me,employer);
 assert.equal(w.private21.cash,90);
 const start=a.cash;
 w.year++;w.day=1;
 const buyer=I.investors(w,a,D.ownerValue21(w,a));
 w.owner21.investors34[a.id]=buyer.per;
 assert.equal(D.shareQuote22(w,a,2).sale,0);
 const shares=structuredClone(w.owner21.portfolio);
 assert.match(D.tradeOwner21(w,a,-2,0),/geen koper/);
 assert.deepEqual(w.owner21.portfolio,shares);
 const purse=w.private21.cash;
 assert.match(D.tradeOwner21(w,a,-1,0),/Verkocht voor/);
 assert.equal(euro(w.private21.cash-purse),euro(buyer.per));
 assert.equal(a.cash,start);
 assert.equal(w.owner21.investors34[a.id],0);
 const mark=D.stake22(w,a),before=w.private21.cash;
 assert.equal(mark.pct,48);
 assert.equal(euro(mark.basis),euro(cost*48/49));
 assert.equal(euro(mark.realised),euro(buyer.per-cost/49));
 a.cash+=1000;
 assert.ok(D.stake22(w,a).unrealised>mark.unrealised);
 assert.equal(w.private21.cash,before);
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
 console.log('Beperkte koper',a.name,cost,buyer.per,mark.basis,mark.realised);
});

test('29-03/08/13 · ledenvereniging, te laag bod en veranderend perspectief',()=>{
 const w=world(),t=w.teams.c23;
 D.payPrivate21(w,10000000,'Salaris',w.club);
 t.owner20='Ledenvereniging';
 assert.match(D.tradeOwner21(w,t,1,1000000),/ledenclub/);
 t.owner20='Lokale aandeelhouders';
 const ask=D.shareQuote22(w,t,49).ask;
 assert.match(D.tradeOwner21(w,t,49,ask-1),/Tegenvoorstel/);
 assert.match(D.tradeOwner21(w,t,49,1),/breekt/);
 assert.match(D.tradeOwner21(w,t,49,ask*2),/gaan niet zo ver/);
 assert.equal(w.private21.cash,10000000);
 assert.equal(D.ownerValue21(w,t).max,0);
 w.year++;
 assert.equal(D.ownerValue21(w,t).max,100);
 w.globe20.clubs[t.id]={w:5,l:1,d:1};
 const value=D.ownerValue21(w,t);
 w.globe20.clubs[t.id]={w:1,l:5,d:1};
 assert.ok(D.ownerValue21(w,t).value<value.value);
 const low=D.ownerValue21(w,t).value;
 t.rep20.history+=10;t.rep20.world+=10;t.rep20.sport+=10;
 assert.ok(D.ownerValue21(w,t).value>low);
 const clear=D.ownerValue21(w,t).value;
 t.debt20=1000;
 assert.ok(D.ownerValue21(w,t).value<=clear-1000);
 t.cash=-1e7;
 assert.equal(D.ownerValue21(w,t).value,0);
 assert.equal(D.ownerValue21(w,t).max,0);
});

test('29-06/13 · een lopend transferdepot gaat voor op een vrijwillige fondsaankoop',()=>{
 const {w,t,r}=shareholderMarket();
 const z=w.owner21;
 // One passive stake is already present before the optional order in r.
 z.fund49={[t.id]:{pct:1,since:1,day:1,basis:7}};
 const alternative=structuredClone(w);
 D.fundMarket49(alternative);
 assert.ok(alternative.owner21.fund49[r.id]?.pct>0);
 assert.ok(D.linked21(alternative,r.id,t.id));
 for(const [from,to] of [[r.id,t.id],[t.id,r.id]]){
  const copy=structuredClone(w);
  copy.forward14=[{from,to}];
  D.fundMarket49(copy);
  assert.equal(copy.owner21.fund49[r.id],undefined);
  assert.equal(D.linked21(copy,r.id,t.id),false);
  assert.equal(copy.owner21.market42,z.market42);
  assert.deepEqual(copy.forward14,[{from,to}]);
 }
});

test('29-08 · uitgifte van nieuwe aandelen verwatert bestaande pakketten zonder fictieve verkoop',()=>{
 const {w,r:t}=shareholderMarket();
 D.fundMarket49(w);
 const z=w.owner21,a=z.fund49[t.id],start={...a};
 assert.ok(start.pct>0);
 D.payPrivate21(w,100000,'Salaris',w.club);
 t.watch11={level:3};t.cash=-9000;
 const ask=D.issue11(w,t);
 assert.ok(ask?.affordable&&ask.qty>0);
 const before=total(w),own=w.private21.cash,sellers=structuredClone([z.market42,z.investors34]);
 assert.deepEqual(D.issue11(w,t,JSON.stringify([t.id,w.year,w.day,ask])),ask);
 const v=D.ownerValue21(w,t);
 assert.equal(v.fund,Math.round(start.pct*(100-v.held)/100));
 assert.equal(a.basis,start.basis);
 assert.deepEqual([z.market42,z.investors34],sellers);
 assert.equal(v.fund+v.local+v.held,100);
 assert.equal(w.private21.cash,own-ask.cost);
 assert.equal(total(w),before);
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
});

test('29-09 · waarderingsregels sluiten bij alle clubs aan op de gepubliceerde schatting',()=>{
 const w=world();
 for(const t of Object.values(w.teams)){
  const v=D.ownerValue21(w,t),d=v.details49;
  assert.ok(Math.abs(d.players+d.ground+d.claims+d.goodwill-d.assets)<1e-6,t.name);
  assert.equal(v.value,t.insolvent22?0:Math.max(0,Math.round(d.assets+t.cash-v.due-v.shortfall+v.outlook)),t.name);
 }
});

test('29-10 · trainer benoemen, promotie mislopen en de meerderheid verkopen',()=>{
 const w=world(),a=w.teams.c1,t=w.teams.c19,me=w.teams[w.club];
 for(const club of [a,t])club.owner20='Lokale aandeelhouders';
 buy(w,a,1);buy(w,t,51);
 const employer=structuredClone([me.boss20,w.private21.contract,me.cash]);
 assert.ok(t.division>0);
 const candidate=D.ownerCandidates21(w,t).find(x=>!x.reason);
 assert.ok(candidate);
 const before=w.private21.cash;
 assert.match(D.offerOwner21(w,t,candidate.id,candidate.pay,candidate.freedom),/Aangesteld/);
 assert.equal(t.boss20.id,candidate.id);
 const policy=t.policy21,deal=structuredClone(t.boss20.deal21);
 policy.goal='Promotie';
 const division=t.division;
 D.ownerYear21(w,t,{division,place:6,next:division});
 assert.equal(policy.review.ok,false);
 assert.equal(t.boss20.id,candidate.id);
 assert.equal(w.private21.cash,before);
 w.year++;w.day=1;
 assert.match(D.tradeOwner21(w,t,-1,0),/^Verkocht/);
 assert.equal(w.owner21.active,null);
 assert.deepEqual(t.boss20.deal21,deal);
 assert.equal(D.office42(w,t),null);
 assert.deepEqual([me.boss20,w.private21.contract,me.cash],employer);
});

test('29-11/13 · geen gedeeltelijke betaling bij een niet schrijfbare tegenrekening',()=>{
 for(const key of ['market42','origins44']){
  const {w,r:t}=shareholderMarket();
  const z=w.owner21;
  Object.defineProperty(z,key,{writable:false});
  const before=structuredClone([z.market42,z.origins44,z.investors34,w.private21,t.cash]);
  D.fundMarket49(w);
  assert.deepEqual([z.market42,z.origins44,z.investors34,w.private21,t.cash],before);
  assert.deepEqual(z.fund49||{},{});
 }
 const {w,r:t}=shareholderMarket();
 D.fundMarket49(w);buy(w,t,51);
 w.year++;w.day=1;
 t.ledger={year:w.year-1,balance9:{profit:200}};
 assert.ok(D.ownerDividend21(w,t)>100);
 Object.defineProperty(w.owner21,'market42',{writable:false});
 const before=structuredClone([w.owner21,w.private21,t.cash,t.flows,t.dividend21]);
 D.ownerFund21(w,t,'dividend',100);
 assert.deepEqual([w.owner21,w.private21,t.cash,t.flows,t.dividend21],before);
});
