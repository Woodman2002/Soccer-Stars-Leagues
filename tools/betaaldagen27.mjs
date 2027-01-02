// Uitvoer in euro per betaaldag, met dezelfde oude grensbedragen als budget43.
// node tools/betaaldagen27.mjs > docs/meting-3.0/verlengingen-27.csv
import {oudeBeginstand} from '../tests/beginstand.mjs';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_finance:F,world_deals:D}=await engine();
const euro=x=>Math.round(x*1000);
console.log('club;speler;extra_vierjarige_verplichtingen;oud_weekloon;nieuw_weekloon;tot_en_met;toegestaan;seizoen;week;dag;toets;zonder;met;verschil;zonder_loonproef;met_loonproef');
for(const [id,long] of [['c233',0],['c235',0],['c233',8],['c235',4]]){
 const d=id==='c235',w=oudeBeginstand(23901),t=w.teams[id],p=t.roster[0];
 t.board20.risk=0;
 for(const a of t.roster.slice(0,7))a.contract=1;
 for(const a of t.roster.slice(1,1+long))a.contract=4;
 p.week17=d?.183:.078;t.cash=d?9.05:34.07;
 const terms={renew:true,weekly:d?(long?.170:.183):.055,years:d?3:4,fee:0};
 const prior=structuredClone(t),plan=F.commitment42(w,t,p,terms);
 const years=F.paymentCalendar43(w,t,p,terms);
 assert.deepEqual(t,prior);
 assert.equal(plan.rows[0].without,d?-11.938:-5.573);
 assert.equal(plan.ok,!long);
 assert.equal(D.renewPermit11(w,t,p,0,terms.weekly,terms).ok,!long);
 if(long){
  assert.match(plan.reason,/seizoen 2/);
  assert.ok(plan.rows[0].delta>0&&plan.rows[1].without>0&&plan.rows[1].cash<0);
 }
 // Recalculate the first-year payroll independently in two isolated
 // copies. No discretionary activity, prizes, purchases or gate receipts.
 function payroll(signed){
  const copy=structuredClone(w),a=copy.teams[id],q=a.roster[0];
  copy.teams={[id]:a};
  if(signed){
   F.splitPastWages(copy,a,q.week17,a,terms.weekly);
   q.week17=terms.weekly;q.contract=terms.years;
  }
  copy.day=1;F.licence9(copy,a);
  const values=[];
  for(let week=1;week<=52;week++){
   copy.day=D.payDay11(copy,week);
   F.month11(copy,week/52);D.payroll21(copy,week/52,a);
   values.push(euro(a.cash-(a.playerDue11||0)-(a.salaryDue22||0)));
  }
  return values;
 }
 const no=payroll(false),yes=payroll(true);
 let delta=0;
 for(const [i,y] of years.entries()){
  let week=0;
  for(const z of y.events){
   const pay=z.kind==='pay';
   if(pay){
    week++;
    assert.equal(z.day,D.payDay11(w,week));
    delta+=(i===0?euro(p.week17):0)-(y.year<=terms.years?euro(terms.weekly):0);
   }
   if(!pay&&z.kind!=='close')continue;
   assert.equal(euro(z.delta),delta);
   assert.equal(euro(z.cash)-euro(z.without),delta);
   const live=i===0&&pay;
   if(live){
    assert.equal(euro(z.without),no[week-1]);
    assert.equal(euro(z.cash),yes[week-1]);
    assert.equal(yes[week-1]-no[week-1],delta);
   }
   console.log([t.name,p.name,long,euro(p.week17),euro(terms.weekly),terms.years,plan.ok?'ja':'nee',
    y.year,pay?week:'',z.day,pay?'loon':'afrekening',euro(z.without),euro(z.cash),delta,
    live?no[week-1]:'',live?yes[week-1]:''].join(';'));
  }
  assert.equal(week,52);
  assert.equal(y.events.at(-1).cash,plan.rows[i].cash);
 }
}
