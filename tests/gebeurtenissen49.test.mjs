import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_deals:D,world_finance:F,world_season_record:H}=await engine();

const base=C.createWorld(null,23901);
for(const c in K.initialCo){
 const tables=base.pyramid[c]=Array.from({length:5},(_,d)=>K.division(base,c,d));
 base.winners[c]=tables[0][0];
}
function close(country,from,place,refuse=false){
 const w=structuredClone(base);
 w.day=172;w.finished=true;
 const id=w.pyramid[country][from][place-1],t=w.teams[id];
 if(refuse)t.licence={year:w.year+1,action:'refuse'};
 // Same result in each branch. The runners-up did not win promotion.
 const tabs=w.pyramid[country];
 const play=K.fixture(w,161,tabs[0][6],tabs[1][1],'playoff',country,0,true);
 play.sc=[1,0];play.winner=play.h;
 const records=H.clubSeasonRecords(w);
 K.reseat11(w,records);
 assert.equal(t.division,records[id].next);
 assert.equal(records[id].place,place);
 w.nextEntries41=K.qualifying28(w);
 return {w,t,pos:records[id]};
}
const euro=x=>Math.round(x*1000);
for(const country of ['Nederland','Engeland','Spanje'])test(country+' · Zelfde kampioen en contracten, alleen de licentiebeslissing verschilt',()=>{
 const pair=[false,true].map(refuse=>close(country,1,1,refuse));
 const cases=pair.map(({w,t,pos})=>{
  assert.equal(pos.division,1);
  // One fixed and one conditional contract, identical in both branches.
  for(const p of t.roster)p.terms20={};
  const [a,b]=t.roster;
  for(const p of [a,b]){p.contract=2;p.week17=2}
  a.terms20={promotion:10,adjust:true};
  const players=t.roster.map(x=>x.id),cash=t.cash;
  const earned=F.settlement(w,t,pos);
  D.movement11(w,t,pos);
  const next=F.settlement(w,t,undefined,1,true);
  assert.deepEqual(t.roster.map(x=>x.id),players);
  assert.equal(b.week17,2);
  return {id:t.id,d:t.division,players,cash,old:earned.rights,place:earned.merit,transition:earned.transition,
   paid:euro(cash-t.cash),week:euro(a.week17),next:euro(next.rights)};
 });
 const [up,stay]=cases;
 assert.equal(up.id,stay.id);
 assert.deepEqual(up.players,stay.players);
 assert.equal(up.cash,stay.cash);
 assert.equal(up.old,stay.old);
 assert.equal(up.place,stay.place);
 assert.deepEqual([up.d,stay.d,up.week,stay.week,up.paid,stay.paid],[0,1,2240,2000,10000,0]);
 assert.ok(up.next>stay.next);
 assert.equal(stay.transition,0);
 // Refusing a promotion creates no vacancy while the top tier has
 // eight eligible teams. The bottom club keeps its place in that case.
 const [first,second]=pair[1].w.pyramid[country];
 for(const [i,{w}] of pair.entries()){
  assert.equal(w.teams[first[7]].division,1-i);
  assert.equal(w.teams[second[1]].division,1);
  assert.deepEqual([0,1,2,3,4].map(d=>K.division(w,country,d).length),[8,8,8,8,2]);
 }
 console.log('Omhoog',country,up.id,up.next,stay.next,'behoud bij weigering',first[7]);
});
test('Een verloren play-off raakt het nieuwe loon en de rechten, de eindplaats blijft staan',()=>{
 const country='Duitsland';
 function play(lose){
  const w=structuredClone(base),tabs=w.pyramid[country];
  const h=tabs[0][6],a=tabs[1][1],t=w.teams[h];
  w.day=172;w.finished=true;
  const game=K.fixture(w,161,h,a,'playoff',country,0,true);
  game.sc=lose?[0,1]:[1,0];game.winner=lose?a:h;
  const positions=H.clubSeasonRecords(w),pos=positions[h];
  K.reseat11(w,positions);
  const [p,q,y]=t.roster;
  for(const x of [p,q,y]){x.contract=2;x.week17=5;x.terms20={}}
  p.terms20={adjust:true,release:true,dropPrice42:1700};
  y.contract=1;y.terms20={adjust:true,release:true,dropPrice42:1700};
  const prev=F.settlement(w,t,pos);
  D.movement11(w,t,pos);
  assert.equal(q.week17,5);
  assert.equal(y.week17,5);
  assert.equal(y.exit20,undefined);
  assert.equal(t.division,Number(lose));
  return {club:t.name,rank:pos.place,week:euro(p.week17),exit:p.exit20,
   place:prev.merit,old:prev.rights,transition:prev.transition,next:euro(F.settlement(w,t,undefined,1,true).rights)};
 }
 const stay=play(false),drop=play(true);
 assert.equal(stay.club,drop.club);
 assert.equal(stay.place,drop.place);
 assert.equal(stay.old,drop.old);
 assert.deepEqual([stay.rank,drop.rank,stay.week,drop.week,stay.exit,drop.exit],[7,7,5000,4400,undefined,1700]);
 assert.ok(drop.next<stay.next&&drop.transition>0&&stay.transition===0);
 console.log('Omlaag',stay.club,stay.next,drop.next,euro(drop.transition));
});
test('Dezelfde landskampioen met of zonder toelating tot Europa. Begroot startgeld en echte boeking blijven apart',()=>{
 const pair=[false,true].map(refuse=>close('Engeland',0,1,refuse));
 const values=pair.map(({w,t})=>{
  const before=t.cash;
  const which=w.nextEntries41.findIndex(teams=>teams.includes(t.id));
  const plan=F.wagePlan10(w,t);
  assert.equal(before,t.cash);
  return [which,euro(plan.outlook.known),before];
 });
 const [free,refused]=values;
 assert.deepEqual(free.slice(0,2),[0,4300000]);
 assert.deepEqual(refused.slice(0,2),[-1,0]);
 assert.equal(free[2],refused[2]);
 for(const {w} of pair)assert.equal(new Set(w.nextEntries41.flat()).size,32);
});
test('Dezelfde loting met verlies, gelijkspel en winst. Alleen het resultaatgeld wijzigt',()=>{
 for(const [code,entry,draw,win] of [[0,4300,180,550],[1,1634,68,209],[2,817,34,105]]){
  for(const [goals,result] of [[0,0],[1,draw],[2,win]]){
   const t=structuredClone(base.teams.c0),cash=t.cash;
   const f={type:'euro',code,stage:0,group:0,h:t.id,a:'c1',sc:[goals,1]};
   F.creditPrize(t,f,0,[f]);
   assert.equal(euro(t.cash-cash),(entry+result)*1000);
   const other=JSON.parse(JSON.stringify(f));
   F.creditPrize(t,other,0,[other]);
   assert.equal(euro(t.cash-cash),(entry+result)*1000);
   assert.equal(t.flows.entry,entry);
   assert.equal(t.flows.result??0,result);
  }
 }
});
