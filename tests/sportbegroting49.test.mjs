import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F}=await engine();
const sample=C.createWorld('c0',23901);
function world(){
 const w=structuredClone(sample),country=w.teams.c0.country;
 const tabs=w.pyramid[country]=[0,1,2,3,4].map(d=>Object.values(w.teams).filter(t=>t.country===country&&t.division===d).map(t=>t.id));
 assert.deepEqual(tabs.map(t=>t.length),[8,8,8,8,2]);
 w.day=164;
 const playoffs=[0,1,2,3].map(d=>({type:'playoff',code:country,stage:d,h:tabs[d][6],a:tabs[d+1][1],day:161}));
 w.fixtures.push(...playoffs);
 return {w,country,tabs,playoffs};
}
test('Na publicatie zien alle betrokken clubs het sportieve niveau, met een open nacompetitie als onzekerheid',()=>{
 const {w,tabs,playoffs}=world();
 const forecast=id=>F.wagePlan10(w,w.teams[id]).outlook.field49?.division;
 for(const d of [0,1,2,3]){
  const game=playoffs[d],home=game.h,away=game.a;
  assert.equal(forecast(tabs[d][7]),d+1);
  assert.equal(forecast(tabs[d+1][0]),d);
  assert.equal(forecast(tabs[d][4]),d);
  assert.equal(forecast(home),undefined);
  assert.equal(forecast(away),undefined);
  game.winner=home;
  assert.equal(forecast(home),d);
  assert.equal(forecast(away),d+1);
  game.winner=away;
  assert.equal(forecast(home),d+1);
  assert.equal(forecast(away),d);
 }
});
test('Geen degradatie of promotie zonder tweede wachtclub, geen tweede beweging na het licentiebesluit',()=>{
 const {w,tabs,country}=world();
 tabs[4].pop();w.fixtures=w.fixtures.filter(f=>f.type!=='playoff');
 const forecast=id=>F.wagePlan10(w,w.teams[id]).outlook.field49?.division;
 assert.equal(forecast(tabs[4][0]),4);
 assert.equal(forecast(tabs[3][7]),3);
 const t=w.teams[tabs[1][7]];
 assert.equal(forecast(t.id),2);
 w.reseated42=w.year;
 assert.equal(forecast(t.id),1);
 t.division=2;
 assert.equal(forecast(t.id),2);
 delete w.reseated42;delete w.pyramid[country];
 assert.equal(forecast(t.id),undefined);
});
test('Een verwachte val naar de wachtkamer geeft één thuisdatum, een verse sponsor en geen plaatsingsgeld',()=>{
 const {w,tabs}=world(),t=w.teams[tabs[3][7]],next={...t,division:4};
 const before=JSON.stringify(w);
 const expected=F.settlement(w,next,null,1,true);
 const after=F.wagePlan10(w,t);
 const field=after.outlook.field49;
 assert.equal(field.division,4);
 assert.equal(field.home,1);
 assert.equal(field.rights,expected.rights);
 assert.equal(field.merit,0);
 assert.equal(after.staff,Math.round(F.marketIncome(w,next,4,true)*(.008+t.manager*.000067)));
 assert.ok(field.sponsor>0);
 const timeline=F.commitment42(w,t);
 assert.equal(timeline.rows[1].income,after.next);
 assert.equal(timeline.rows[1].fixed,after.operations);
 assert.equal(JSON.stringify(w),before);
});
test('Na gemiste terugkeer telt de kans op promotie niet langer mee in de eerstvolgende jaaromzet',()=>{
 const {w,tabs,playoffs}=world(),t=w.teams[tabs[4][1]],game=playoffs[3];
 game.winner=game.h;
 const standing=F.wagePlan10(w,t),known=standing.outlook.field49;
 assert.equal(known.division,4);
 assert.equal(known.home,1);
 assert.deepEqual(standing.outlook.movement,[0,0,0]);
 game.winner=game.a;
 const climb=F.wagePlan10(w,t);
 assert.equal(climb.outlook.field49.division,3);
 assert.equal(climb.outlook.field49.home,7);
 assert.ok(climb.outlook.field49.merit>0);
 assert.equal(standing.outlook.current,climb.outlook.current);
 assert.equal(F.commitment42(w,t).rows[1].income,climb.next);
 assert.equal(t.division,4);
});
test('Onbesliste play-off en verschoven uitslag veranderen uitsluitend de toekomstige raming',()=>{
 const {w,playoffs}=world(),game=playoffs[3],club=w.teams[game.h];
 const first=F.commitment42(w,club);
 game.winner=game.a;
 const second=F.commitment42(w,club);
 assert.deepEqual(second.rows[0],first.rows[0]);
 assert.equal(second.outlook.current,first.outlook.current);
 assert.notEqual(second.rows[1].income,first.rows[1].income);
 assert.equal(second.outlook.field49.division,4);
 assert.deepEqual(F.commitment42(w,club),second);
 const loaded=JSON.parse(JSON.stringify(w));
 assert.deepEqual(F.commitment42(loaded,loaded.teams[club.id]),second);
});
test('Laagste betaalsaldo gebruikt dezelfde toekomstige rechten als het loonplan',()=>{
 const {w,playoffs}=world(),game=playoffs[3];
 for(const t of [w.teams[game.h],w.teams[game.a]]){
  const read=winner=>{
   game.winner=winner;
   const plan=F.commitment42(w,t),calendar=F.paymentCalendar43(w,t,null,{},plan);
   const last=calendar[1].events.filter(e=>e.kind==='pay').at(-1);
   const field=plan.outlook.field49;
   return {last:last.cash,amount:plan.rows[1].dayOne44+field.income-plan.rows[1].payroll,now:calendar[0]};
  };
  const keep=read(game.h),swap=read(game.a);
  assert.deepEqual(keep.now,swap.now);
  assert.notEqual(keep.amount,swap.amount);
  assert.equal(F.round9(keep.last-swap.last),F.round9(keep.amount-swap.amount));
 }
});
test('Een bank verwerkt het verlies van de hogere afdeling en beleent geen gehoopte promotie',()=>{
 const {w,playoffs}=world(),game=playoffs[3],top=w.teams[game.h],bottom=w.teams[game.a];
 top.cash=bottom.cash=50000;
 game.winner=game.h;
 const standing=F.credit9(w,top),waiting=F.credit9(w,bottom);
 assert.ok(standing>waiting);
 game.winner=game.a;
 assert.ok(F.credit9(w,top)<standing);
 assert.equal(F.credit9(w,bottom),waiting);
});
test('Na een bekende degradatie kijkt de club naar haar toekomstige tegenstand en blijft een latere terugkeer mogelijk',()=>{
 const {w,tabs}=world(),t=w.teams[tabs[0][7]];
 const next=F.wagePlan10(w,t).outlook;
 assert.equal(next.field49.division,1);
 assert.ok(next.laterHigh>next.ambitious-next.known+next.repeat);
 assert.ok(next.laterLow<next.cautious-next.known);
 const old=next.field49.merit;
 w.strength[t.country][1]+=3;
 const rate=F.middlePrize41(w,t,1,true);
 assert.ok(old/F.middlePrize41(sample,t,1,true)>F.wagePlan10(w,t).outlook.field49.merit/rate);
});
