import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_prices:P,world_loans:L,
 world_deals:D,world_competitions:T,world_recruitment:R,world_market:M,world_abroad:B,world_emergency:E}=await engine();
const sample=C.createWorld(null,23901);

// A controlled sale. Keep player qualities, prices, personal demands,
// actual lending rules and the buyer's opening cash unchanged.
function sale(){
 const w=structuredClone(sample),t=w.teams.c25,buyer=w.teams.c0;
 w.day=22;w.registered42=w.year;
 t.roster.splice(5);
 const p=t.roster[0];
 delete p.exit20;delete p.terms20;delete p.available20;delete t.watch11;
 t.cash=-25.29;t.playerDue11=61;
 Object.assign(t.board20,{risk:.3,finance:.85,ambition:.7,patience:.7});
 w.fixtures=Array.from({length:15},(_,i)=>T.fixture(w,27+9*i,t.id,'c24','league','Test'));
 const accept=(fee,split=false)=>D.combinedSale42(w,t,p,new Map([[p.id,{buyer,best:{p,fee,deal:{options20:{split}}}}]]));
 return {w,t,p,buyer,accept};
}

test('Een kort gehuurde zesde speler vervangt de vijfde slechts tot de afgesproken terugkeer',()=>{
 const {w,t,p,buyer,accept}=sale();
 t.watch11={level:6,ban:true};t.board20.risk=.6;p.available20=w.year;
 const loan=w.teams.c2.roster.pop();
 loan.contract=1;loan.loan={owner:'c2',year:w.year,start:0,end42:L.halfLoanEnd42(w),share:1};
 t.roster.push(loan);L.loanChange22(w);
 const quote=P.acceptance28(w,t,p,buyer,{});
 assert.ok(quote.min<=1000);
 assert.equal(D.releaseRisk42(w,t,p).short,0);
 assert.deepEqual(D.fixtureRisk46(w,t,p),{games:8,first:90});
 assert.equal(accept(1000),false);
 assert.equal(D.deliveryRisk46(w,t,p,buyer,1000),true);
 p.exit20=1000;
 assert.ok(accept(1000));
 assert.equal(D.deliveryRisk46(w,t,p,buyer,1000),false);
 delete p.exit20;
 const reserve=w.teams.c3.roster.pop();reserve.suspended20=89;t.roster.push(reserve);
 assert.deepEqual(D.fixtureRisk46(w,t,p),{games:0,first:null});
 assert.equal(D.deliveryRisk46(w,t,p,buyer,1000),false);
});

test('Bij een concrete koop tellen ook de eerste termijn en de doorverkoopclausule',()=>{
 const {w,t,p,buyer,accept}=sale();
 assert.ok(!P.closed17(w,t,p)&&!P.closed17(w,t,p,buyer));
 assert.ok(D.sellerOpen11(w,t,p,buyer));
 assert.equal(accept(3000),true);
 assert.equal(accept(3000,true),false);
 assert.equal(D.deliveryRisk46(w,t,p,buyer,3000,{split:true}),true);
 p.sellOn={club:'c1',holder:t.id,price:0,percent:20};
 assert.equal(D.deliveryRisk46(w,t,p,buyer,3000),!accept(3000));
 assert.equal(accept(3000),false);
 assert.ok(accept(6000));
});

test('Verkoop in eigen land beslist pas na prijs, loon, dekking en sportief risico',()=>{
 for(const route of ['laag','risico','afkoop','haalbaar']){
  const {w,t,p,buyer}=sale();
  w.club=buyer.id;delete w.unemployed20;
  const price=P.acceptance28(w,t,p,buyer,{}),before=t.cash;
  const fee=route==='laag'?1:route==='haalbaar'?3000:price.ask;
  if(route==='afkoop')p.exit20=fee;
  assert.ok(M.offer(w,t.id,p.id,fee,3,0,undefined,undefined,{today14:true}));
  M.settleOffers(w);
  const agreed=route==='haalbaar'||route==='afkoop';
  assert.equal(buyer.roster.includes(p),agreed,route);
  assert.equal(t.roster.includes(p),!agreed);
  if(!agreed){
   assert.equal(t.cash,before);
   assert.match(w.bidLog[0].reason17,route==='laag'?/te ver onder/:/vervanging/);
  }
 }
});

test('Ook over de grens blijven een tegenvraag, sportieve afwijzing, afkoop en ongedekt bod apart',()=>{
 const {w,t,p}=sale();
 for(const id of ['extESP','extMAR']){
  const buyer=B.employer42(w,id);
  const {ask,min}=P.acceptance28(w,t,p,buyer,{});
  const q=B.contract42(w,buyer,t,p,3);
  assert.ok(q.willing&&min>0);
  const check=fee=>B.check42(w,buyer,t,p,{fee,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years});
  assert.equal(check(min-1).counter,ask);
  assert.match(check(ask).reason,/houdt de speler/);
  if(id==='extESP')assert.ok(check(6000).deal);
  else assert.match(check(6000).reason,/onvoldoende ruimte/);
  p.exit20=ask;assert.ok(check(ask).deal);delete p.exit20;
  assert.ok(t.roster.includes(p)&&!buyer.roster.includes(p));
 }
});

test('Na terugkoop dekt de bond het terrein. De serviceafkoop verandert het recht op basisonderhoud niet',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 t.cash=-1;assert.ok(G.emergencySale(w,t,'stand'));
 // Isolate the service contract. Assume the club can finance a buyback.
 t.cash=10000;
 assert.ok(G.buildFacility(w,t,'stand','section'));
 w.day=t.construction.due;G.completeBuildings(w);
 w.year++;w.day=0;
 F.groundYear42(w);
 w.day=17;
 for(const a of Object.values(w.teams))a.flows={licence9:-F.licenceCost42};
 F.groundYear42(w,true);
 const g=t.site37,before=F.settlement(w,t);
 assert.ok(g.service42>g.stand.base);
 const annual=G.expense({site37:null},'stand',-1,g.stand.base,100);
 assert.ok(before.groundCare46>0&&g.desk42.care46.rate<=annual);
 assert.ok(G.endService44(w,t));
 const after=F.settlement(w,t);
 assert.equal(after.groundCare46,before.groundCare46);
 assert.ok(after.maintenance>0&&after.maintenance<before.maintenance);
 assert.equal(F.settlement(w,t,null,1,true).groundCare46,0);
 w.year++;
 assert.equal(F.settlement(w,t).groundCare46,0);
});

test('Huesca kan vóór de deadline de aflopende vijfde huur opvangen of werkelijk een duel verliezen',()=>{
 // Controlled decision dates, not a calendar simulation. Only four of
 // Huesca's own opening contracts are retained for these alternatives.
 const w=C.createWorld('c134',23901),t=w.teams.c134;
 const remaining=t.roster.splice(4);
 const player=(owner,name)=>w.teams[owner].roster.find(a=>a.name===name);
 const refused=player('c16','Dion Brandon'),short=player('c17','Tariq Nwosu');
 const before=t.cash;
 assert.equal(T.registrationGap42(w,t),1);
 const no=L.offer27(w,w.teams.c16,t,refused,1,false,null,2);
 assert.ok(!no.ok&&no.preference>0);
 assert.equal(L.borrow(w,'c16',refused.id,1,false),false);
 assert.equal(t.cash,before);
 assert.ok(L.borrow(w,'c17',short.id,1,false));
 assert.equal(short.loan.end42,86);
 assert.equal(t.cash,before-short.loan.fee);
 w.day=17;T.registration22(w);w.registered42=w.year;
 assert.ok(!t.pending22&&T.registrationGap42(w,t)===0);
 const wait=w.fixtures.filter(f=>f.type==='wait'&&[f.h,f.a].includes(t.id));
 assert.deepEqual(wait.map(f=>f.day),[153,157]);
 w.day=26;
 assert.equal(R.handover42(w,t,26),4);
 assert.equal(L.buyLoan(w,short.id),false);
 const other=player('c16','Ryan van den Broek');
 const refusal=L.offer27(w,w.teams.c16,t,other,1,false,null,2);
 assert.ok(refusal.preference<0);
 assert.equal(L.borrow(w,'c16',other.id,1,false),false);
 const replacement=player('c17','Ruben Hendriks');
 const review=L.review42(w,w.teams.c17,t,replacement);
 const agreement=L.offer27(w,w.teams.c17,t,replacement,1,false,null,2,review);
 assert.equal(review.pathway.minutesAway,180);
 assert.ok(agreement.ok&&agreement.preference>0);
 for(const route of ['wachten','tijdig huren','eigen reserve']){
  const copy=JSON.parse(JSON.stringify(w)),club=copy.teams.c134;
  if(route==='tijdig huren'){
   assert.ok(L.borrow(copy,'c17',replacement.id,1,false));
   assert.equal(club.cash,t.cash-club.roster.at(-1).loan.fee);
  }
  if(route==='eigen reserve')club.roster.push({...remaining[0],suspended20:90});
  assert.equal(R.handover42(copy,club,26),route==='wachten'?4:5);
  copy.day=27;
  if(route==='wachten')assert.equal(L.borrow(copy,'c17',replacement.id,1,false),false);
  copy.day=85;assert.equal(L.finishShort42(copy).length,0);
  copy.day=86;assert.equal(L.finishShort42(copy).length,1);
  assert.equal(L.finishShort42(copy).length,0);
  const back=copy.teams.c17.roster.find(a=>a.id===short.id);
  assert.ok(back&&!back.loan&&M.preOpen42(copy,back));
  assert.equal(L.borrow(copy,'c17',back.id,1,false),false);
  assert.equal(M.agreement14(copy,back),null);
  for(const f of wait){
   copy.day=f.day;
   const verdict=E.shortage14(copy,f);
   if(route==='wachten'){
    assert.equal(verdict.available[Number(f.a===club.id)],4);
    assert.equal(verdict.winner,Number(f.h===club.id));
   }else assert.equal(verdict,null);
  }
 }
});
