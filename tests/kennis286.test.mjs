import test from 'node:test';
import {studyAll} from './lesdossier49.mjs';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_education:E,world_coach_record:R,hall32:H,world_deals:D,world_competitions:T,world_opposition:O,
 core_ai:A,core_strategy:G,core_match:M,world_recruitment:RC,talent29:Y}=await engine();
const {ui_coach_record:Q,ui_opposition:U,world_storage:Store}=await engine('ui/game.js','ui/career.js');
const L=R.study49,base=C.createWorld('c0',23901),world=()=>structuredClone(base);
const all=['tactics','youth','social','market'];
const sign=(w,b=H.me(w),quality=.82)=>all.forEach(k=>assert.equal(L.certify(w,b,k,quality),true));
async function backup(w){
 const copy=(await Store.readBackupFile(await Store.backupFile({format:'ssl-backup-1',w}))).w;
 assert.equal(Store.validWorld(copy),true);
 return copy;
}
const gains=x=>Object.values(x.changes).reduce((a,b)=>a+b,0);

test('286 · Afronden is geen hoger cijfer. Geen werk, geen effect en geen dubbele verwerking',async()=>{
 const w=world(),b=H.me(w),t=w.teams.c0,before=structuredClone(b);
 assert.equal(L.valid(undefined),true);
 assert.deepEqual(L.summary(w,b),[]);
 assert.deepEqual(L.previous(w,b),[]);
 assert.equal(L.certify(w,b,'social',NaN),false);
 assert.equal(L.certify(w,b,'new',.2),false);
 assert.equal(L.certify(w,b,'__proto__',.2),false);
 assert.equal(L.certify(w,{id:'constructor'},'social',.8),false);
 assert.equal(w.practice49,undefined);
 studyAll(w,E,D,H);
 assert.equal(L.valid(w.practice49),true);
 const enrolled=structuredClone(w.practice49);
 assert.equal(L.certify(w,b,'youth',1),false);
 assert.deepEqual(w.practice49,enrolled);
 assert.deepEqual(b,before);
 assert.equal(L.summary(w,b).length,4);
 assert.deepEqual(L.summary(w,b.id),L.summary(w,b));
 assert.deepEqual(G.staff20(t),before.craft32);
 const saved=await backup(w);
 assert.deepEqual(saved.practice49,enrolled);
 assert.ok(L.valid(saved.practice49));
 saved.practice49.me.youth.samples[1]=-1;
 assert.equal(Store.validWorld(saved),false);
 H.development(w);
 assert.ok(L.previous(w,b).every(x=>x.count===0&&gains(x)===0));
 assert.deepEqual(b.craft32,before.craft32);
 const assessed=structuredClone(w.practice49);
 H.development(w);
 assert.deepEqual(w.practice49,assessed);
 for(const x of [null,[],{me:[]},{me:{bogus:{}}},{me:{social:null}},{me:{...enrolled.me,social:{...enrolled.me.social,quality:2}}}])
  assert.equal(L.valid(x),false);
});
test('286 · Geen terugwerkende kracht, ook niet via een lesdag of een heropend dossier',()=>{
 const w=world(),b=H.me(w),t=w.teams.c0,p=t.roster[0];
 H.contact(w,t,p,4,'Eerder gesprek');w.day=2;sign(w);
 const count=()=>L.summary(w,b).find(x=>x.key==='social').count;
 assert.equal(count(),0);
 t.lesson49={year:w.year,day:w.day,id:b.id};
 H.contact(w,t,p,3,'Door assistent');
 assert.equal(count(),0);
 w.day++;H.contact(w,t,p,3,'Zelf');
 assert.equal(count(),1);
 t.lesson49.day=w.day;t.lesson49.id='ander';
 H.contact(w,t,p,3,'Andere les');
 assert.equal(count(),2);
 const state=structuredClone(w.practice49);
 L.summary(w,b);L.previous(w,b);Q.skills(w,b.craft32,{social:'Spelersmanagement'});
 assert.deepEqual(w.practice49,state);
});
test('286 · Tactiek interpreteert uitsluitend de zichtbare gespeelde duels van deze tegenstander',()=>{
 const w=world(),start=()=>({h:'c0',a:'c1',day:2,sc:[1,2],stats:[[30,13,6,3,3,0,1],[27,12,7,5,2,1,18]]});
 w.day=6;w.fixtures=[start(),{...start(),day:4},{...start(),day:6},{...start(),day:7}];
 const text=(own='c0')=>{
  const [ours,theirs]=['c0','c1'].map(id=>O.report(w,id).summary);
  return U.reading49(w,own,theirs,ours)
 };
 assert.equal(text(),'');
 sign(w);const report=text();
 assert.match(report,/kaats/);
 assert.equal(text('c2'),'');
 const state=structuredClone(w.practice49);
 w.fixtures[2].stats[1][6]=0;w.fixtures[3].stats[1][6]=0;
 w.teams.c1.formation='PRIVATE';w.teams.c1.roster.length=5;
 assert.equal(text(),report);assert.deepEqual(w.practice49,state);
 w.day=3;
 assert.match(text(),/Weinig houvast/);w.day=2;assert.equal(text(),'');
 w.day=6;w.unemployed20={boss:H.me(w)};
 assert.equal(text(),'');w.coach='nNED';
 assert.equal(text('nNED'),report);
 w.games=[];assert.equal(U.reading49(w,'nNED',{turns:2,faced:4}), '');
});
test('286 · Zelfde match met en zonder erkende lesstof, zelfde fysica. De echte verrichtingen tellen aan beide kanten',()=>{
 const play=(cert)=>{
  const w=world();w.day=6;w.perHalf=20;
  const f=T.fixture(w,6,'c0','c1','league','Nederland/0');
  if(cert)for(const id of ['c0','c1'])sign(w,w.teams[id].boss20);
  const m=C.matchFor(w,f);
  A.simulate(m);C.commitMatch(w,f,m.score,m.winner,m);
  const after=structuredClone(w.practice49);
  assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
  assert.deepEqual(w.practice49,after);
  if(cert)for(const id of ['c0','c1']){
   const a=L.summary(w,w.teams[id].boss20);
   assert.equal(a.find(q=>q.key==='tactics').count,1);
  }
  return {m,f};
 };
 const old=play(false),fresh=play(true);
 assert.deepEqual(old,fresh);
});
test('286 · Een werkelijk afgeronde scoutingsopdracht en een geslaagde oefensessie, ook na opnieuw laden',async()=>{
 const w=world(),t=w.teams.c0,b=t.boss20;
 const p=t.roster.find(a=>a.age<=22);assert.ok(p);
 studyAll(w,E,D,H);
 const tasks=()=>Object.fromEntries(L.summary(w,b).map(q=>[q.key,q.count]));
 D.practice12(w,t,p,'aim',1);assert.equal(tasks().youth,1);
 assert.ok(Y.start(w,'Nederland','aim',null,0,{},w.teams.c1.roster[0].id));
 w.day=w.scout.due;Y.complete(w);
 assert.equal(tasks().market,1);
 Y.complete(w);assert.equal(tasks().market,1);
 const copy=await backup(w);
 assert.deepEqual(copy.practice49,w.practice49);
 assert.equal(L.summary(copy,b).find(x=>x.key==='market').count,1);
});
test('286 · Afronding, beoordeling en terugkijken in een nieuw seizoen met een eigen en een AI-trainer',async()=>{
 const w=world(),b=H.me(w),t=w.teams.c0,second=w.teams.c1,id=second.boss20.id;
 studyAll(w,E,D,H,['me',second.boss20.id]);
 const game={stats:[[25,17,8,4,4,0,9],[24,18,8,4,4,0,5]],changes:[{side:0}]};
 for(let i=0;i<14;i++){
  L.match(w,t,t.boss20,game,0,[]);
  L.match(w,second,second.boss20,game,1,[]);
 }
 const state=structuredClone(w.practice49);
 assert.equal(L.valid(state),true);
 state.me.tactics.work[0]=-4;assert.equal(L.valid(state),false);
 state.me.tactics.work[0]=1;delete state.me.tactics.start;assert.equal(L.valid(state),false);
 w.day=172;w.finished=true;w.fixtures=[];
 // Keep the stock league order, isolate the real closing and opening path.
 for(const country of Object.keys(T.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>T.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 assert.equal(w.year,2);
 const previous=L.previous(w,'me');
 assert.ok(previous.every(x=>x.year===1));
 assert.equal(previous.find(r=>r.key==='tactics').count,14);
 assert.equal(L.previous(w,id).find(r=>r.key==='tactics').count,14);
 assert.ok(L.summary(w,'me').every(r=>!r.count));
 const y=w.history[0].track32;
 assert.deepEqual(L.yearly(y),previous.map(({quality,...row})=>row));
 assert.match(Q.studies49(w,y),/14 gemeten duels/);
 assert.equal(L.valid(w.practice49),true);
 const copy=await backup(w);
 assert.deepEqual(copy.practice49,w.practice49);
 assert.deepEqual(L.previous(copy,'me'),previous);
 assert.deepEqual(L.yearly(copy.history[0].track32),L.yearly(y));
});
// Fixed exposure, never a forecast of the frequency of these activities.
function exposure(w,t){
 const b=t.boss20,p=t.roster.find(a=>H.age(w,a)<=22);
 for(let i=1;i<=14;i++){
  const game={stats:[[25,17,8,4,4,0,9],[24,18,8,4,4,0,5]],changes:i%2?[{side:0}]:[]};
  const rows=p?[{id:p.id,minutes:80}]:[];
  L.match(w,t,b,game,0,rows);
  if(p&&i<=7)L.session(w,t,p,1);
  if(i<=10)L.contact(w,t,i%4?4:-3);
  if(i<=5)L.report(w,t);
  if(i<=3){
   const r={id:b.id,role:1,n:8,miss:0,m:610,fee:300,signing:0,wage:1.6,sum:67,marks:1,q:63,level:60};
   L.transfer(w,t,r);
   w.track32.moves.push(r);
  }
 }
}
function tactics(w,t,opponent){
 const m=M.createMatch(t,opponent,{perHalf:20,first:0,seed:42});M.setupCoaches(m,[]);
 m.count=20;
 const plans=Array.from({length:11},(_,n)=>{
  m.play20=[[],Array.from({length:10},(_,i)=>[i<n,0])];
  return G.gamePlan(m,0);
 });
 return ['pressure','banks','mode','reason'].map(k=>plans.map(x=>x[k]).join('|'));
}
function different(w,ref,t,u,key){
 if(key==='tactics'){
  const opponent=base.teams[t.id==='c0'?'c1':'c0'];
  const right=tactics(w,t,opponent),left=tactics(ref,u,opponent);
  return right.map((v,i)=>Number(v!==left[i]));
 }
 if(key==='market'){
  const squad=base.teams[t.id==='c0'?'c1':'c0'].roster;
  const samples=squad.map(p=>{
   const a=RC.observation42(w,t,p),b=RC.observation42(ref,u,p);
   const x=D.potential12(w,t,p),y=D.potential12(ref,u,p);
   return [a.confidence>b.confidence,x.confidence>y.confidence,
    ['aim','power','mass','stamina'].some(k=>a[k]!==b[k]),x.estimate!==y.estimate,x.high-x.low<y.high-y.low];
  });
  return [...samples[0].map((_,i)=>Number(samples.some(a=>a[i]))),
   Number(RC.plans14(w,t).insight>RC.plans14(ref,u).insight)];

 }
 if(key==='youth'){
  let affected=false,total=0;
  for(const [i,p] of t.roster.entries()){
   if(H.age(w,p)>22)continue;
   const q=u.roster[i],x=D.practiceForecast49(w,t,p,'aim',7),y=D.practiceForecast49(ref,u,q,'aim',7);
   assert.ok(x>=y);
   if(x>y)affected=true;
   // Same seven sessions and the same rounding draw per subject.
   for(const k of ['aim','power','mass','stamina']){
    const a=D.practice12(w,t,structuredClone(p),k,7),b=D.practice12(ref,u,structuredClone(q),k,7);
    if(a>b)total++;
   }
  }
  return [+affected,total];
 }
 const respond=(w,t,p)=>{
  const r=D.relations21;
  p.fit=64;r.request(w,t,p,'recover');
  const reply=r.answer(w,t,p,'care');
  return [reply,p.life20.trust,p.rel21.feel];
 };
 let trust=0,feel=0;
 for(const [i,p] of t.roster.entries()){
  const a=respond(w,t,p),b=respond(ref,u,u.roster[i]);
  assert.equal(a[0],b[0]);assert.ok(a[1]>=b[1]&&a[2]>=b[2]);
  if(a[1]>b[1])trust++;
  if(a[2]>b[2])feel++;
 }
 return [trust,feel];
}
test('286 · Identieke profielen en werkzaamheden met en zonder één opleiding, gevolgd door dezelfde praktijksituatie',()=>{
 for(const key of all){
  const w=world(),control=world();
  for(const t of Object.values(w.teams)){
   assert.equal(L.certify(w,t.boss20,key,.82),true);
   exposure(w,t);exposure(control,control.teams[t.id]);
  }
  L.review(w);L.review(control);
  const rows=Object.values(w.teams).map(t=>{
   const b=t.boss20,u=control.teams[t.id],r=L.previous(w,b)[0];
   for(const [skill,v] of Object.entries(b.craft32))assert.equal(v,u.boss20.craft32[skill]+(r.changes[skill]||0));
   return {id:b.id,work:r.count,gain:gains(r),effects:different(w,control,t,u,key)}
  });
  const active=rows.filter(x=>x.work),better=active.filter(x=>x.gain>0);
  const affected=rows[0].effects.map((_,i)=>rows.filter(r=>r.effects[i]).length);
  const total=rows[0].effects.map((_,i)=>rows.reduce((s,r)=>s+r.effects[i],0));
  const sum=better.reduce((s,r)=>s+r.gain,0);
  console.log('Werkproef 286',JSON.stringify({key,n:rows.length,active:active.length,better:better.length,sum,affected,total}));
  assert.ok(active.length&&better.length&&better.length<active.length);
  assert.ok(rows.every(r=>r.gain||!r.effects.some(Boolean)));
  assert.ok(affected[0]>0&&affected[1]>0,key);
  if(key==='market')assert.ok(affected[3]>0&&affected[4]>0&&affected[5]>0);
  if(key==='tactics')assert.ok(affected[2]>0&&affected[3]>0);
 }
});
test('286 · Alleen de eigen aankoop na de opleiding die ook beoordeeld kan worden levert een leerervaring op',()=>{
 const w=world(),b=H.me(w),[p,q,r,s]=w.teams.c1.roster;
 const buy=(p,id)=>{
  H.transaction(w,p,'c1','c0',230,'Koop',id);
  return w.hall32.buys['c0|'+p.id];
 };
 const old=buy(p);assert.ok(old);
 sign(w,b);
 const early=buy(q),mine=buy(r),other=buy(s,w.teams.c2.boss20.id);
 assert.equal(early.studied49,true);
 assert.equal(mine.studied49,true);
 assert.equal(old.studied49,undefined);
 assert.equal(other.studied49,undefined);
 for(const x of [old,early,mine,other]){
  x.n=x===early?1:6;x.m=x.n*75;x.sum=64*x.n;x.marks=x.n;
  H.transaction(w,w.teams.c1.roster.find(p=>p.id===x.p),'c0','c2',240,'Koop');
 }
 assert.equal(L.summary(w,b).find(x=>x.key==='market').count,0);
 H.development(w);
 assert.equal(L.previous(w,b).find(x=>x.key==='market').count,1);
 const result=structuredClone(w.practice49);
 L.review(w);assert.deepEqual(w.practice49,result);
});
test('286 · Reeds toegewezen groei, negatieve reacties, ontslag, terugkeer en verandering van werkgever',()=>{
 const w=world(),t=w.teams.c0,b=t.boss20,other=w.teams.c1;
 sign(w,b);
 const p=t.roster[0];
 for(let i=0;i<15;i++)H.contact(w,t,p,-3,'Verbroken afspraak');
 for(let i=0;i<50;i++)L.report(w,t);
 const start=b.craft32.market;
 b.craft32.market+=5;
 const assisted=structuredClone(w);
 L.review(assisted);
 const result=L.previous(assisted,b);
 assert.equal(assisted.teams.c0.boss20.craft32.market,start+5);
 assert.equal(gains(result.find(x=>x.key==='social')),0);
 assert.match(result.find(x=>x.key==='social').text,/geen positieve reactie/i);
 assert.match(result.find(x=>x.key==='market').text,/gewone beoordeling/);
 w.unemployed20={boss:b,rating:t.manager};delete t.boss20;
 L.review(w);
 assert.deepEqual(L.previous(w,b),result);
 assert.equal(L.previous(w,other.boss20).length,0);
 delete w.unemployed20;w.year++;w.club=other.id;other.boss20=b;
 L.report(w,other);L.review(w);
 assert.equal(L.previous(w,b).find(x=>x.key==='market').count,1);
 assert.equal(L.yearly(assisted.track32).find(x=>x.key==='market').count,50);
});
test('286 · Twee decennia identieke praktijk bij drie startwerelden, met de gewone beoordeling intact',()=>{
 for(const seed of [23901,12826,821]){
  const w=C.createWorld(null,seed),control=structuredClone(w);
  const teams=Object.values(w.teams);
  for(const t of teams)sign(w,t.boss20);
  let first=0,last=0;
  const iteration=(w,year)=>{
   w.year=year;delete w.track32;
   const y=H.current(w);
   for(const t of Object.values(w.teams)){
    const b=t.boss20;
    if(year>1)for(const p of t.roster)if(p.birth)p.birth.year++;
    exposure(w,t);
    y.grade[b.id]=[.5,3];
    // Hold the age and duty mix constant, no pretend transfers or
    // league results affecting the career outside this isolated sample.
    y.form[b.id]=Array.from({length:14},(_,i)=>[i+1,t.id,'league',1,1,0,60,0,60]);
   }
   H.review(w);
   H.development(w);
  };
  for(let year=1;year<=20;year++){
   iteration(w,year);iteration(control,year);
   assert.ok(L.valid(w.practice49));
   if(year===1||year===20){
    const amount=teams.flatMap(t=>L.previous(w,t.boss20)).reduce((a,r)=>a+gains(r),0);
    if(year===1)first=amount;else last=amount;
   }
  }
  const change=teams.map(t=>t.manager-control.teams[t.id].manager).sort((a,b)=>a-b);
  const avg=change.reduce((x,y)=>x+y)/teams.length;
  console.log('Herhaling 286',JSON.stringify({seed,n:teams.length,first,last,
   mean:+avg.toFixed(3),min:change[0],median:change[Math.floor(change.length/2)],max:change.at(-1),unchanged:change.filter(x=>!x).length}));
  assert.ok(last<first);
  assert.ok(change.some(x=>x>0)&&change.some(x=>x<=0));
 }
});
test('286 · Alleen een passend en positief ontvangen antwoord werkt door, één keer per kwestie',()=>{
 function respond(skill,action,question,injured){
  const w=world(),t=w.teams.c0,b=t.boss20,p=t.roster[0],r=D.relations21;
  sign(w,b);b.craft32.social=skill;r.ensure(w,t,p);
  p.fit=injured?64:95;r.request(w,t,p,question);
  assert.equal(p.rel21.ask,question);
  const own=r.answer(w,t,p,action);
  const trust=p.life20.trust,feel=p.rel21.feel,record=structuredClone(w.practice49);
  r.answer(w,t,p,action);
  assert.equal(p.life20.trust,trust);
  assert.equal(p.rel21.feel,feel);
  assert.deepEqual(w.practice49,record);
  return {own,trust,feel};
 }
 for(const trial of [['care','training',true],['care','recover',false],['circumstances','minutes',false]])
  assert.deepEqual(respond(95,...trial),respond(5,...trial));
});
test('286 · De aangewezen vervanger voert het gesprek met eigen kwaliteiten. Alleen op de lesdag en bij deze werkgever',()=>{
 function response(skill,cover){
  const w=world(),t=w.teams.c0,b=t.boss20,r=D.relations21;
  sign(w,b);b.craft32.social=skill;w.day=7;
  if(cover)t.lesson49={year:w.year,day:w.day,id:b.id,...cover};
  const result=t.roster.map(p=>{
   r.ensure(w,t,p);p.fit=62;r.request(w,t,p,'recover');r.answer(w,t,p,'care');
   return [p.life20.trust,p.rel21.feel];
  });
  return {result,credit:L.summary(w,b).find(x=>x.key==='social').count,ordinary:w.track32.contacts34};
 }
 const own=response(5),best=response(95),help=response(5,{social:95});
 assert.notDeepEqual(own.result,best.result);
 assert.deepEqual(help.result,best.result);assert.equal(help.credit,0);assert.equal(help.ordinary,undefined);
 assert.ok(own.credit>0&&own.ordinary);
 for(const wrong of [{year:0},{day:6},{id:'collega'}])assert.deepEqual(response(5,{social:95,...wrong}),own);
});
test('286 · Ook bij aankopen zonder voorafgaand zoekrapport telt de gewone groei één keer, over de jaargrens heen',()=>{
 for(const nextYear of [false,true]){
  const w=world(),t=w.teams.c0,b=t.boss20;
  L.certify(w,b,'market',1);
  const purchases=Array.from({length:15},()=>{
   const r={id:b.id,role:1,n:8,miss:0,m:610,fee:300,signing:0,wage:1.6,sum:67,marks:1,q:63,level:60};
   L.transfer(w,t,r);
   return r;
  });
  assert.equal(L.summary(w,b)[0].count,0);
  if(nextYear){L.review(w);delete w.track32;w.year++}
  H.current(w).moves.push(...purchases);
  b.craft32.market+=5;b.craft32.finance+=5;
  const before=structuredClone(b.craft32);
  L.review(w);
  assert.equal(L.previous(w,b)[0].count,purchases.length);
  assert.deepEqual(b.craft32,before);
 }
});
test('286 · Veel goede oefening laat ook uitkomsten zonder extra groei toe, opnieuw laden loot nooit opnieuw',()=>{
 const results=[];
 for(let seed=1;seed<=128;seed++){
  const t={...base.teams.c0,boss20:structuredClone(base.teams.c0.boss20)},b=t.boss20;
  const w={...base,seed,teams:{...base.teams,c0:t},track32:{moves:[]},hall32:{people:{}}};
  b.values32={...b.values32,learning:91,discipline:87,stubborn:10};b.craft32.market=55;
  L.certify(w,b,'market',.82);
  for(let i=0;i<16;i++)L.report(w,t);
  const pending=structuredClone(w.practice49);
  function assess(){
   w.practice49=structuredClone(pending);w.track32={moves:[]};b.craft32.market=55;
   L.review(w);return L.previous(w,b)[0].changes.market;
  }
  const outcome=assess();
  assert.equal(assess(),outcome);
  results.push(outcome);
 }
 const mean=results.reduce((a,b)=>a+b)/results.length;
 console.log('Herhaalde oefening 286',JSON.stringify({mean:+mean.toFixed(3),zero:results.filter(x=>!x).length,n:results.length}));
 assert.ok(mean>1&&results.includes(0));
});
