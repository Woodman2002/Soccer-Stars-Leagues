import {oudeBeginstand} from './beginstand.mjs';
// De twee biedingen met €1,5 miljoen verschil gaan over de oorspronkelijke reserve van Ajax.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_prices:P,world_market:M,world_recruitment:R,core_players:Q}=await engine();

function transfer(){
 const w=C.createWorld('c0',23901),t=w.teams.c1,s=w.teams.c2,p=s.roster[5];
 p.contract=1;p.available20=w.year;
 const report=R.report9(w,t,p);
 const fee=(ask,maximum,pressure=0)=>P.openingFee42(w,t,p,s,report,{plan:R.plans14(w,t),pressure,available:5},ask,maximum);
 return {w,t,s,p,report,fee};
}

test('Biedruimte · bij dezelfde speler en vraagprijs kunnen clubs laag inzetten of boven de vraagprijs gaan',()=>{
 const {w,t,s,p,fee}=transfer();
 const ask=Q.value(p),limit=ask*4;
 Object.assign(t.board20,{negotiation:1,patience:1,finance:1,risk:0,ambition:0});
 const first=fee(ask,limit);
 assert.equal(first.competition,0);
 assert.ok(first.fee>0&&first.fee<ask/2);
 Object.assign(t.board20,{patience:0,finance:0,risk:1,ambition:1});
 // Neither our own lead, nor the seller, nor an expired lead is competition.
 w.follow28={[p.id]:{[s.id]:w.day+1,[t.id]:w.day+1,c8:w.day-1}};
 const alone=fee(ask,limit,4);
 assert.equal(alone.competition,0);
 assert.ok(alone.fee<=ask);
 w.follow28[p.id].c8=w.day+1;
 const race=fee(ask,limit,4);
 assert.equal(race.competition,1);
 assert.ok(race.fee>ask&&race.fee<=limit);
 assert.equal(fee(0,limit,4).fee,0);
 assert.equal(fee(ask,0,4).fee,0);
 assert.equal(fee(ask,15,4).fee<=15,true);
 p.terms20={buyout:ask-1};
 assert.equal(fee(ask,limit,4).fee,ask-1);
 assert.ok(fee(ask,ask-2,4).fee<ask-1);
 console.log({ask,limit,cautious:first.fee,alone:alone.fee,race:race.fee});
});

test('Biedruimte · een gewijzigd waarderingssignaal alleen herschrijft geen loon, mandaat of openingsbod',()=>{
 const {w,t,s,p,report,fee}=transfer();
 const d=R.view14(w,t),need=R.recruitmentNeed(t,d);
 const inspect=()=>{
  const terms=D.proposal(w,t,p,s,3);
  const ceiling=P.ceiling28(w,t,report,d,need);
  return [terms.weekly,terms.minimum,D.opening42(w,t,report,terms.weekly).opening,ceiling,fee(800,ceiling).fee];
 };
 const first=inspect(),value=Q.value(p);
 p.market28=[0,0,Math.log(3)];
 assert.ok(Q.value(p)>2*value);
 assert.deepEqual(inspect(),first);
});

test('Biedruimte · ook de buitenlandse koper heeft een eigen mandaat en geen maximum als veelvoud van de spelerswaarde',()=>{
 const {w,s,p}=transfer(),t=B.schools42(w).find(t=>t.roster.some(x=>x.contract));
 t.cash=t.receipts42=1000000;
 const {need}=B.marketPlan42(w,t);
 const r=R.report9(w,t,p);
 // A small guide and a sharply improved prospect are visible to the scout.
 const level=Math.round(need.q+4);
 Object.assign(r,{mass:level,aim:level,power:level,stamina:level,age:21,potential:level+5});
 const high=P.ceiling28(w,t,r,need.depth,need);
 assert.ok(high>2*Q.value(r));
 t.cash=1;
 assert.ok(P.ceiling28(w,t,r,need.depth,need)<=1);
 assert.equal(P.openingFee42(w,t,p,s,r,need.depth,300,1).fee,1);
});

test('Biedruimte · een werkgever kan bij tekort het bespaarde loon laten meewegen zonder een basisplaats weg te geven',()=>{
 const {w,t}=transfer();
 const s=B.schools42(w).find(t=>t.roster.filter(x=>x.contract>0&&!x.young42).length>5);
 const group=s.roster.filter(x=>x.contract>0&&!x.young42).sort((a,b)=>Q.overall(b)-Q.overall(a));
 const p=group.at(-1),star=group[0];
 s.board20.finance=1;p.week17=1000;p.contract=3;
 s.cash=1000000;
 const ask=B.quote42(w,s,p,t).ask;
 s.cash=-1000000;
 assert.ok(ask>0);
 assert.equal(B.quote42(w,s,p,t).ask,0);
 assert.ok(B.quote42(w,s,star,t).ask>0);
});

for(const start of ['2.46.1','actueel'])test('Biedruimte '+start+' · alleen een uitvoerbaar concurrerend bod opent de prijs opnieuw. Na een tegenbod beslist de speler',()=>{
 for(const reverse of [false,true]){
  const w=start==='2.46.1'?oudeBeginstand(23901):C.createWorld('c0',23901);w.unemployed20={year:w.year};w.day=10;
  const s=w.teams.c2,t=w.teams.c1,b=w.teams.c0,p=s.roster.at(-1);
  p.available20=w.year;
  const rows=[t,b].map((club,i)=>{
   club.cash=300000;club.roster.splice(4);
   const price=P.acceptance28(w,s,p,club,{});
   const deal=D.negotiate20(w,club,p,D.proposal(w,club,p,s,3),{});
   const x={buyer:club.id,id:p.id,owner:s.id,year:w.year,fee:price.ask+(i?1500:0),deal,due:w.day,until:w.day};
   assert.ok(M.tender28(w,x));
   return x;
  });
  const [x,y]=rows,original=x.fee;
  const current=P.acceptance28(w,s,p,t,{});
  const reply=()=>M.feeRace42(w,s,p,t,current,original);
  w.tenders28=reverse?rows.reverse():rows;
  assert.ok(reply().competition&&reply().ask>y.fee);
  b.cash=0;
  assert.equal(reply(),current);
  b.cash=300000;y.until=w.day-1;
  assert.equal(reply(),current);
  y.until=w.day;
  const counter=reply().ask;
  M.resolve28(w,true);
  assert.equal(x.fee,counter);
  assert.equal(w.globe20.transfers.length,1);
  if(start==='2.46.1'){
   assert.equal(w.globe20.transfers[0][6],counter);
   assert.ok(t.roster.includes(p));
  }else{
   // De nieuwe reserve verkiest het spelersaanbod van de tweede bieder.
   assert.equal(w.globe20.transfers[0][6],y.fee);
   assert.ok(b.roster.includes(p));
   assert.ok(y.fee<counter);
  }
 }
});

test('Biedruimte · revalidatie verandert de biedruimte alleen aan de hand van de schatting van de koper',()=>{
 const {w,t,s,p,report}=transfer();
 t.cash=100000;
 const d=R.view14(w,t),need=R.recruitmentNeed(t,d);
 const evaluate=x=>P.ceiling28(w,t,x,d,need);
 const healthy=P.terms28(w,s,p).ask,limit=evaluate(report);
 p.injuredUntil=w.day+60;
 assert.ok(P.terms28(w,s,p).ask<healthy);
 assert.equal(evaluate(report),limit);
 assert.ok(evaluate({...report,injuredUntil:w.day+40})<limit);
});
