import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_recruitment:R}=await engine();
const sample=C.createWorld('c1',23901);

function squad(){
 const w=structuredClone(sample),t=w.teams.c1;
 t.roster=t.roster.slice(0,7);
 for(const p of t.roster)Object.assign(p,{age:25,contract:3,fit:100,injuredUntil:0,suspended20:0});
 return {w,t,p:t.roster.at(-1)};
}
function hire(){
 const {w,t,p}=squad();
 p.contract=1;
 const {t:buyer}=L.loanDestinations(w,p.id,1,false)[0];
 assert.ok(L.lend(w,p.id,buyer.id,1,false));
 assert.equal(p.loan.end42,L.halfLoanEnd42(w));
 // De huurder heeft zes eigen spelers en de tijdelijke zevende.
 buyer.roster=buyer.roster.filter(q=>q!==p).slice(0,6).concat(p);
 assert.equal(buyer.roster.length,7);
 L.loanChange22(w);
 w.day=p.loan.end42-2;
 w.fixtures=[{day:p.loan.end42,type:'friendly',h:t.id,a:buyer.id}];
 return {w,t,p,buyer};
}

test('De korte huur dekt de bank vóór terugkeer en bij de eigenaar vanaf de terugkeerdag',()=>{
 const {w,t,p,buyer}=hire();
 for(const step of [-1,0,1]){
  w.fixtures[0].day=p.loan.end42+step;
  for(const [club,n] of [[t,step<0?6:7],[buyer,step<0?7:6]]){
   const d=R.depth12(w,club),plan=R.recruitmentNeed(club,d).coverPlan;
   assert.equal(d.coverDay42,w.fixtures[0].day);
   assert.equal(d.ready42,n);
   assert.equal(R.handover42(w,club,w.day),n);
   assert.equal(plan.available,n);
   assert.equal(plan.immediate,Math.max(0,plan.required-n));
  }
 }
 assert.equal(t.roster.includes(p),false);
 assert.equal(buyer.roster.includes(p),true);
 assert.equal(R.squad42(w,t,1).players.some(q=>q.id===p.id),false);
});

test('De risicoraming telt een korte huurling op de peildatum bij precies één club',()=>{
 const {w,t,p,buyer}=hire();
 for(const step of [-1,0,1]){
  w.fixtures[0].day=p.loan.end42+step;
  const home=R.exposure14(w,t),away=R.exposure14(w,buyer);
  assert.equal(away.expected,step<0?7:6);
  assert.equal(home.expected,step<0?6:7);
  assert.equal(home.gap+away.gap,1);
 }
});

test('Terugkeer van huur heft een schorsing of interlandreis niet op',()=>{
 const {w,t,p}=hire(),end=p.loan.end42;
 function check(n){
  const d=R.depth12(w,t);
  assert.equal(R.handover42(w,t,w.day),n);
  assert.equal(d.ready42,n);
  assert.equal(R.recruitmentNeed(t,d).coverPlan.available,n);
  assert.equal(R.exposure14(w,t,d).expected,n);
 }
 p.suspended20=end+1;
 check(6);
 p.suspended20=end;
 w.nationalCamp={year:w.year,start:w.day,end,members:{[p.id]:true}};
 check(6);
 w.fixtures[0].day=end+1;
 check(7);
});

test('Een oefenduel vóór herstel vraagt aandacht zonder het vijftal en de bank bij inschrijving te wijzigen',()=>{
 const {w,t,p}=squad();
 p.suspended20=10;
 for(const day of [6,12]){
  w.fixtures=[{day,type:'friendly',h:t.id,a:'c2'}];
  const d=R.depth12(w,t),reg=R.registration43(w,t,0);
  assert.equal(d.coverDay42,day);
  assert.equal(d.ready42,day<10?6:7);
  assert.equal(R.exposure14(w,t,d).expected,d.ready42);
  assert.equal(reg.day,17);
  assert.equal(reg.available,7);
  assert.equal(reg.bench.length,2);
  assert.equal(reg.missing,0);
 }
});

test('Alleen een actueel bod bij de juiste verkoper telt mee voor een mogelijk vertrek',()=>{
 const {w,t,p}=squad();
 w.day=6;
 const offer={id:p.id,owner:t.id,state:'counter',expires:5};
 w.offers=[offer];
 const read=()=>R.exposure14(w,t).expected;
 assert.equal(read(),7);
 offer.expires=6;
 assert.equal(read(),6.55);
 offer.state='done';
 assert.equal(read(),7);
 offer.state='counter';
 offer.year=w.year-1;
 assert.equal(read(),7);
 offer.year=w.year;
 offer.owner='c2';
 assert.equal(read(),7);
});
