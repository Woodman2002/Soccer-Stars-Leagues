import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_training:T,world_day_events:E,world_recruitment:R,core_match:M,core_strategy:S,core_players:P,talent29:Y,
 world_coach_market:coaches,world_jobs:J,hall32:H,data_nations:N}=await engine();
const sample=C.createWorld(null,23901);sample.day=1;C.academy14.open(sample);
const fields=['attack','defence','management','youth','social','market','finance','adapt'];
const profiles=[[95,42,45,91,36,71,55,45],[35,96,89,29,91,49,40,51]];
function coach(w,k,qualities=profiles[k]){
 const t=w.teams.c0;
 t.manager=qualities.reduce((s,n)=>s+n,0)/8;t.style=k===0?.85:.15;
 const traits={risk:k===0?91:18,stubborn:k===0?85:12,direct:k===0?90:23,academy:k===0?95:15};
 t.boss20={...t.boss20,style:t.style,values32:traits,craft32:Object.fromEntries(fields.map((f,i)=>[f,qualities[i]]))};
 return t
}
function match(w){
 return M.createMatch(w.teams.c0,w.teams.c1,{perHalf:20,first:0,seed:42});
}
function assess(w,t){
 const m=match(w);M.setupCoaches(m,[]);
 const open=m.teams[0].shapeName22;
 m.play20=[[],Array.from({length:6},()=>[1,0])];m.count=12;
 const read=S.gamePlan(m,0);m.phase='break';m.clock.elapsed=m.clock.regular/2;
 m.teams[0].roster[0].fit=64;
 const before=m.on[0].slice();M.autoSub(m,0);
 const updated=m.on[0],change=m.pending21?.[0]?.name;
 const training=E.proposal12(w,t),p=Y.list(w,t)[0],e=D.potential12(w,t,p),q=Y.ask(w,t,t,p);
 const plan=T.health21.plan14(w,t,t.roster,null,false,true);
 const projected=D.salaryGuide10(w,t);
 return {open,style:t.style,change,read:read.banks,reason:read.reason,before,updated,
  training:[training.p.name,training.attr,training.fee],talent:[p.name,P.overall(p),e.estimate,q.weekly],
  staff:Y.staff(t).education,salary:projected.pay,selection:plan.players.slice(0,5).map(x=>x.name),
  risk:R.plans14(w,t).risk,insight:R.plans14(w,t).insight};
}
test('16-02, 09 · dezelfde trainer en waardering, andere persoonlijkheid en vaardigheden',()=>{
 const a=structuredClone(sample),b=structuredClone(sample);
 const ta=coach(a,0),tb=coach(b,1);
 assert.equal(ta.manager,60);assert.equal(tb.manager,60);
 assert.deepEqual(ta.roster,tb.roster);
 const x=assess(a,ta),y=assess(b,tb);
 assert.equal(x.salary,y.salary);assert.equal(ta.cash,tb.cash);
 assert.equal(x.open.startsWith('Hoge druk'),true);assert.equal(y.open.startsWith('Laag blok'),true);
 assert.deepEqual(x.before,y.before);assert.notDeepEqual(x.updated,y.updated);assert.notDeepEqual(x.selection,y.selection);
 assert.notDeepEqual(x.training,y.training);assert.equal(x.talent[0],y.talent[0]);assert.notEqual(x.talent[2],y.talent[2]);
 // The two closest wage quotes can now fall on the same step. Keep
 // Thijs, both managers and the current term. Check every other term too.
 const wages=(w,t)=>[1,2,3,4].map(y=>Y.ask(w,t,t,Y.list(w,t)[0],undefined,y).weekly);
 assert.deepEqual([x.talent[3],y.talent[3]],[1.925,1.925]);
 assert.deepEqual(wages(a,ta),[1.9,1.925,1.95,1.95]);
 assert.deepEqual(wages(b,tb),[1.925,1.925,1.95,1.975]);
 assert.ok(x.staff>y.staff&&x.risk>y.risk);
 const insight=R.plans14(a,ta).insight;
 ta.boss20.craft32.finance=90;
 assert.ok(R.plans14(a,ta).insight>insight);
 ta.cash=0;
 assert.equal(E.proposal12(a,ta),null);
 console.log('16-09',x,y);
});
test('16-03/04 · tegenplan reageert alleen op geziene beurten, een nieuwe aanval kan de verwachting logenstraffen',()=>{
 const meet=[];
 for(const [k,q] of [[0,20],[1,90],[0,90],[1,20]]){
  const w=structuredClone(sample);coach(w,k,Array(8).fill(q));
  const m=match(w);m.play20=[[],[]];m.count=0;
  const plans=[];
  for(const bank of [1,1,1,1,0,0,0,0,0,0,0,0,0,0]){
   m.play20[1].push([bank,0]);m.count+=2;
   const plan=S.gamePlan(m,0);
   plans.push(plan);
  }
  assert.equal(plans[2].banks,0);
  assert.equal(plans[3].style,k?'Behoudend':'Aanvallend');
  assert.equal(plans[3].reason.includes('bandspel'),q===90);
  assert.equal(plans.at(-1).reason.includes('bandspel'),false);
  const x=match(w);
  const speeds=x.on[0].map((id,i)=>P.powerLimit(M.active(x,i)));
  assert.ok(M.shoot(x,{slot:0,angle:0,power:1}));
  assert.ok(Math.abs(Math.hypot(x.board[0].vx,x.board[0].vy)-speeds[0])<1e-8);
  while(x.phase==='rolling')M.tick(x);
  const after={speeds,board:x.board,score:x.score,phase:x.phase,fit:x.teams[0].roster.map(p=>p.fit)};
  if(meet.length)assert.deepEqual(after,meet[0].after);
  meet.push({after,banks:plans[3].banks,late:plans.at(-1).banks,style:plans[3].style,q});
 }
 console.log('16-03,04',meet.map(({after,...x})=>x),meet[0].after.speeds)
});
test('16-05/06/12 · vakontwikkeling is onbetaalde ervaring, geen automatisch recht',()=>{
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[0];
 for(let i=0;i<80;i++){
  const candidate=structuredClone(p);
  candidate.id='veteran-'+i;candidate.age=40;
  Object.assign(candidate.life20,{gp:245,min:14550,caps:20,countryMin21:900});
  D.retire20(w,candidate,null);
 }
 const ex=w.globe20.coaches.filter(x=>x.id.startsWith('exveteran-'));
 assert.ok(ex.some(x=>x.rating<55)&&ex.some(x=>x.rating>60));
 assert.ok(ex.every(b=>b.jobs.length===0));
 const nations=new Set(Object.values(w.teams).map(t=>t.country));
 const foreign=Array.from({length:200},(_,i)=>coaches.local25(w,t,i)).find(b=>!nations.has(b.origin22));
 assert.ok(foreign&&N.nations.some(n=>n.n===foreign.origin22));
 assert.ok(foreign.name.trim().includes(' '));
 const cash=t.cash,original=t.boss20,initial=t.manager;
 J.cover(w,t);
 const assistant=t.boss20;
 for(const [type,b,q] of [['ervaren',original,initial],['oud-speler',ex[0],ex[0].rating],['vrij',w.globe20.coaches[0],w.globe20.coaches[0].rating],
  ['nieuw',foreign,foreign.rating],['assistent',assistant,t.manager]]){
  const start=structuredClone(b);
  start.year=1;
  const idle=structuredClone(start);
  assert.equal(coaches.practice25(w,idle,q,idle.style,0),q);
  const cases={omhoog:0,gelijk:0,omlaag:0};
  for(let i=1;i<=128;i++){
   const x=structuredClone(start),v={...w,seed:i};
   const level=coaches.practice25(v,x,q,x.style,16);
   const baseline=Math.round(Object.values(start.craft32||S.staff20({manager:q,boss20:start})).reduce((n,a)=>n+a,0)/8);
   cases[level>baseline?'omhoog':level<baseline?'omlaag':'gelijk']++;
   const saved=JSON.parse(JSON.stringify(x));
   assert.equal(coaches.practice25(v,saved,level,x.style,16),level);
   assert.deepEqual(saved,JSON.parse(JSON.stringify(x)));
  }
  console.log('16-12',type,b.name,b.origin22,cases);
  assert.ok(Object.values(cases).every(Boolean));
 }
 assert.equal(t.cash,cash);
});
