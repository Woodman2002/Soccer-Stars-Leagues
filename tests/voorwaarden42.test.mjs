import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_market:M}=await engine();
const sample=C.createWorld('c0',23901),R=D.relations21;

// Each case starts from the same person. Isolate only mutable club and
// player records; do not generate another career or consume a world draw.
function setup(){
 const t=structuredClone(sample.teams.c0),p=t.roster[0];
 const w={...sample,teams:{...sample.teams,c0:t},news:[],requests17:0};
 R.ensure(w,t,p);
 return {w,t,p,m:p.mood17};
}
test('Elke toegezegde minuut moet leverbaar zijn, voor iedere rol en elke hele procentwaarde',()=>{
 let signed=0;
 for(const role of D.roles17.keys())for(let i=0;i<=100;i++){
  const {w,t,p,m}=setup();
  m.role=role;m.recent=Array(10).fill(i/100);
  if(!R.pact(w,t,p,'minutes'))continue;
  signed++;
  const {goal,left}=m.promise20;
  const trace='rol '+role+' bij '+i+'% met doel '+goal;
  assert.ok(Number.isInteger(goal)&&goal>0&&goal<=left*90,trace);
  for(let n=0;n<left;n++)D.track17(w,t,p,1,90,true);
  assert.equal(p.rel21.review?.kept,true,trace);
  assert.equal(m.promise20,undefined,trace);
 }
 assert.ok(signed>0);
});
test('Een geleverde rol en maximaal vertrouwen kunnen ook na 100% inzet tot heroverweging leiden',()=>{
 for(const role of D.roles17.keys())for(let i=0;i<=100;i++){
  const {w,t,p,m}=setup();
  p.life20.trust=100;
  const d=m.departure42={status:'open',cause:'Doorbraak',sporting:true,noRenew:true,from:1,day:0,club:t.id,
   division:t.division,trust:100,review:1,reviewDay:20,eligible:12,share:i/100,role,request:'Transfer'};
  Object.assign(m,{state:3,role,run:0,eligible:12,recent:Array(10).fill(1),sport41:true,request:'Transfer'});
  w.day=20;
  D.track17(w,t,p,1,90,true);
  const trace='rol '+role+' na '+i+'%';
  assert.equal(d.status,'closed',trace);
  assert.equal(m.request,undefined,trace);
  assert.equal(d.noRenew,false,trace);
  assert.notEqual(m.state,3,trace);
 }
});
test('Geen huurafspraak zonder een echte open dag tussen herstel en uiterste datum',()=>{
 for(const long16 of [false,true]){
  const {w,t,p,m}=setup();
  w.long16=long16;
  p.contract=3;m.request='Verhuur';
  const last=long16?320:172;
  w.fixtures=[{day:last,h:'c2',a:'c3',type:'league'}];
  for(let day=0;day<=last;day++)for(const recovery of [0,1,27,100,101]){
   w.day=day;p.injuredUntil=day+recovery;
   const agreed=R.pact(w,t,p,'loan');
   const until=agreed?R.commitment(w,t,p).dueDay:Math.min(day+100,last);
   let possible=false;
   for(let when=p.injuredUntil;when<=until;when++){
    if(M.windowOpen({day:when,finished:false})){possible=true;break}
   }
   assert.equal(agreed,possible,'dag '+day+', herstel na '+recovery+' dagen, seizoenseinde '+last);
   delete m.promise20;
  }
 }
});
