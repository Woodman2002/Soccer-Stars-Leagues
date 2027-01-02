import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

const {world_career:C,world_training:T,world_deals:D,world_emergency:E,core_players:P,
 core_match:K,world_market:M,world_abroad:B,core_random:R,talent29:Y}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const H=T.health21,base=oudeBeginstand(23901),t=base.teams.c0;
const pool=Object.values(base.teams).flatMap(t=>t.roster);
const ids=pool.map(p=>p.id),keys=Object.keys(P.attributes);
const sum=list=>list.reduce((s,x)=>s+x,0),avg=list=>sum(list)/list.length;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,'verschil '+a+' en '+b);
const log=(k,v)=>console.log(k,JSON.stringify(v,(_,x)=>typeof x==='number'?+x.toFixed(5):x));
const compact=(list,ks)=>Object.fromEntries(ks.map(k=>[k,list.map(x=>x[k])]));
const repeat=w=>S.backupFile(w).then(blob=>S.readBackupFile(blob));
const player=(id,age,level)=>({id,age,fit:100,contract:3,...Object.fromEntries(keys.map(k=>[k,level]))});
// A learning experiment, without fabricated official appearances in the
// actual career. Control minutes, comparable opposition and current level.
function growth(id,age,minutes,{prior=0,level=65,prev=level+4,last,injury,work=172,instruction=.75}={}){
 const w={...base,year:2,day:172,unemployed20:{}},p=player(id,age,level);
 if(last!=null)p.development=[{year:1,minutes:last}];
 if(injury)p.med12={injuries:[{days:injury,year:2}]};
 D.year20(w,t,p)[4]=minutes;
 p.life20.min=prior+minutes;p.life20.challenge42=keys.map(()=>prev);
 const c=D.cycle12(w,p);
 c.work42=[172,work,work,work*instruction];
 c.test42=keys.map(()=>Math.min(99,level+4)*minutes);
 c.measured42=minutes;
 const terms=[],row=D.develop12(w,t,p,v=>terms.push(v));
 for(const [j,x] of terms.entries()){
  assert.equal(row.attrs[j],Math.max(1,Math.min(99,level+x.gained-x.lost)));
  x.drillGain=x.effort?x.gain*x.drills*(x.key==='aim'?.84:.93)/x.effort:0;
  x.useGain=x.effort?x.gain*x.application*(x.key==='aim'?1.54:1.26)/x.effort:0;
  close(x.drillGain+x.useGain,x.gain);
  x.expected=x.gain-2*(-Math.expm1(-x.loss));
 }
 return {id,age,row,terms};
}
const average=(xs,k)=>avg(xs.map(x=>x[k]));
const details=['aptitude','learning','drills','experience','application','gain','wear','rust','trauma','gained','lost'];
test('09-18 · twee achttienjarigen van 65, vier vaardigheden, met en zonder speeltijd',()=>{
 const aptitude=ids.map(id=>({id,work:D.persona20(player(id,18,65)).pro,
  power:P.ability12({id},'power'),aim:P.ability12({id},'aim')}));
 const power=aptitude.filter(x=>x.power>.7&&x.power-x.aim>.25);
 const aim=aptitude.filter(x=>x.aim>.7&&x.aim-x.power>.25);
 const match=power.flatMap(x=>aim.map(y=>({x,y,gap:Math.abs(x.work-y.work)}))).sort((a,b)=>a.gap-b.gap)[0];
 assert.ok(match.gap<.01);
 const indexes=[match.x.id,match.y.id];
 assert.notEqual(indexes[0],indexes[1]);
 for(const id of indexes){
  const first=growth(id,18,0),played=growth(id,18,900);
  for(const [j,x] of first.terms.entries()){
   const next=played.terms[j];
   assert.equal(x.aptitude,next.aptitude);assert.equal(x.useGain,0);
   close(x.gain,next.drillGain);
   assert.ok(next.gain>x.gain);
   assert.equal(x.wear>0,true);
  }
  log('Achttien',{id,zonder:first.row.delta,met:played.row.delta,details:compact(played.terms,details)});
 }
});

test('09-02, 03, 04, 19, 25, H-065, H-081, H-P08 · minuten, slijtage en ritme in dezelfde invoer',()=>{
 const n=384;
 const annual=(age,minutes,options={})=>{
  const sample=ids.slice(0,n).map(id=>growth(id,age,minutes,options));
  const terms=sample.flatMap(s=>s.terms);
  return {age,minutes,...Object.fromEntries(['drillGain','useGain','rust','wear','expected'].map(k=>[k,average(terms,k)])),
   delta:avg(sample.flatMap(s=>s.row.delta)),byAttribute:keys.map((_,j)=>avg(sample.map(s=>s.row.delta[j]))),
   rising:sample.filter(s=>s.row.after>s.row.before).length};
 };
 for(const age of [18,20,21,22]){
  const rows=[0,450,900,1350,1800].map(m=>annual(age,m,{last:0}));
  let increment=Infinity;
  for(const [i,x] of rows.entries()){
   close(x.drillGain,rows[0].drillGain);
   if(age<=21)assert.equal(x.rust,0);
   if(i===0){assert.equal(x.useGain,0);continue}
   const diff=x.useGain-rows[i-1].useGain;
   assert.ok(diff>0&&diff<increment);increment=diff;
   assert.ok(x.wear>rows[i-1].wear);
   if(age===22)assert.ok(x.rust<rows[i-1].rust);
  }
  log('Minuten en toepassing',{n,rows});
 }
 const rows=[];
 for(const age of [18,25,30,34,38]){
  for(const [scenario,prior,prev] of [['debuut',0,69],['ervaren',13500,69],['zwaarder',13500,49]]){
   const zero=annual(age,0,{prior,prev}),use=annual(age,900,{prior,prev});
   rows.push({...use,scenario,added:use.delta-zero.delta});
  }
  const [starter,regular,step]=rows.slice(-3);
  assert.ok(starter.useGain>step.useGain&&step.useGain>regular.useGain&&regular.useGain>0);
  assert.ok(step.added>0);
 }
 assert.ok(rows.some(x=>x.age>=30&&x.rising>0));
 log('Uitdaging',{n,rows});
});

function pair(extra,mode='starter',index=3){
 const first=structuredClone(t),second=structuredClone(base.teams.c1),p=first.roster[index];
 const w={...base,day:0,club:first.id,teams:{c0:first,c1:second},free:[],news:[],fixtures:[],
   globe20:{...base.globe20,records:{}}};
 const initial=keys.map(k=>p[k]),cash=first.cash,exposure=p.exposure42;
 w.fixtures=[11,13].map(day=>({day,h:first.id,a:second.id,type:'league'}));
 first.facilities.training=9;second.facilities.training=1;
 first.lastDay=second.lastDay=0;
 const plan=extra&&T.scheduleTraining(w,p.id,'aim')&&w.training;
 assert.equal(!!plan,extra);
 const days=[],club=()=>p.loan?second:first;
 for(let day=1;day<=172;day++){
  w.day=day;
  C.recover(w,first);C.recover(w,second);
  if(day===8){w.nationalCamp={end:8,members:{[p.id]:true}};p.caps15=(p.caps15||0)+1;
   D.record20(w,{id:'n'+p.nat},p,{type:'intl'},null,0,0,45);
   H.used(w,p,45,P.exert12(p,10),'Interland');}
  if(day===9)delete w.nationalCamp;
  if(day===17){p.fit=60;H.injury(w,p,{kind:'Verrekking',days:6},first)}
  if(day===41&&mode==='loan'){first.roster.splice(index,1);second.roster.push(p);p.loan={owner:first.id}}
  if(day===111&&mode==='loan'){second.roster.pop();first.roster.splice(index,0,p);delete p.loan}
  if(day===75)club().absent9=['training'];
  if(day===85)delete club().absent9;
  const minutes=mode==='starter'?[11,13,35,51,55,61,71,77,92,114,135].includes(day)?90:0:
   mode==='loan'&&[52,68,85].includes(day)?30:0;
  if(minutes){
   const m=K.createMatch({...club(),roster:[p,...club().roster.filter(x=>x!==p).slice(0,8)]},base.teams.c2,{perHalf:6,first:0});
   m.clock.elapsed=m.clock.regular;
   D.record20(w,club(),p,{type:'league',sc:[1,0]},m,0,0,minutes);
   if(minutes===90)p.starts=(p.starts||0)+1;
   H.used(w,p,minutes,P.exert12(p,minutes*.28),'Competitie');
  }
  H.prepare(w);H.prepare(w);T.completeTraining(w);
  D.instructionDay42(w);D.instructionDay42(w);
  const c=p.growth12,h=H.read(w,p);
  days.push({day,club:club().id,fit:p.fit,acute:h.acute,rhythm:h.rhythm,
   access:c.work42[2],coaching:c.work42[3],aim:p.aim});
 }
 const c=p.growth12;
 close(c.work42[2],172-1-6-10*.85);
 assert.equal(p.exposure42,exposure);
 assert.equal(c.intl,45);
 const immediate=p.aim-initial[1];
 const copy=structuredClone(p);
 if(extra){
  assert.equal(plan.trained21+plan.rest21,7);assert.equal(plan.slots49[1],'i');assert.equal(plan.slots49[2],'w');
  assert.equal(plan.slots49[4],'b');assert.equal(plan.slots49[5],'r');
  close(cash-first.cash,T.trainingFee(t.roster[index]));
  const [attr,dose,access,staff]=c.replaced49[0];
  assert.equal(attr,1);assert.equal(dose,plan.trained21);assert.equal(access,plan.trained21);
  close(staff,access*days[0].coaching);assert.ok(days[3].fit<100);
  delete copy.growth12.replaced49;
 }
 const terms=[],old=[];
 const row=D.develop12(w,first,p,v=>terms.push(v));
 const legacy=D.develop12(w,first,copy,v=>old.push(v));
 assert.equal(D.develop12(w,first,p),row);
 assert.equal(row.intl,45);assert.equal(row.minutes,mode==='starter'?990:mode==='loan'?90:0);
 assert.equal(row.loanMinutes||0,mode==='loan'?90:0);
 assert.equal(row.lost42,6);
 assert.equal(p.growth12,undefined);
 return {initial,player:p.name,mode,fee:cash-first.cash,days,terms,row,immediate,slots:plan?.slots49,
  low:Math.min(...days.map(d=>d.fit)),legacy:old[1].drills,old:legacy.delta,
  replaced:c.replaced49,work:c.work42,form:p.life20.form};
}

test('09-04, 06, 11, 16, 17, 20, 21, H-064, H-P09 · gepaarde 172 dagen inclusief interland, huur en uitval',()=>{
 for(const mode of ['starter','reserve','loan']){
  const a=pair(false,mode),b=pair(true,mode);
  const aim=b.terms[1],regular=a.terms[1];
  close(aim.drills+aim.displaced,regular.drills);
  close(aim.prepared,regular.prepared);
  assert.ok(aim.displaced>0&&aim.legacy===0);
  assert.ok(b.legacy>aim.drills);
  for(const j of [0,2,3])assert.equal(a.terms[j].drills,b.terms[j].drills);
  const {days,terms,...values}=b;
  for(const d of [4,8,11,13,17,28,42,76,111,172]){
   assert.equal(days[d-1].access,a.days[d-1].access);
  }
  log('Jaarrekening',{...values,zonder:a.row,training:compact(terms,details),
   routine:regular.drills,gecorrigeerd:aim.drills,vervangen:aim.displaced,
   steekproef:[4,8,11,13,17,28,42,76,111,172].map(i=>days[i-1])});
 }
});

test('35-10 · één sessie, zes vrije dagen en het betaalde blok blijven herkenbaar na laden',async()=>{
 const w=structuredClone(base),team=w.teams.c0,p=team.roster[3];
 w.day=3;
 assert.ok(T.scheduleTraining(w,p.id,'aim'));
 const paid=team.cash;
 assert.ok(T.changeTraining49(w,p,'-------'));
 const paused=await repeat(w);
 assert.equal(paused.training.slots49,'-------');
 assert.equal(paused.teams.c0.cash,paid);
 assert.ok(T.changeTraining49(paused,paused.teams.c0.roster[3],'-+-----'));
 for(const x of [w,paused]){
  for(x.day=4;x.day<=31;x.day++)H.prepare(x);
  const expected=x===w?0:1;
  assert.equal(x.training.trained21,expected);
  assert.equal(x.training.rest21,7-expected);
  T.completeTraining(x);
  T.completeTraining(x);
  const reports=x.news.filter(n=>n.msg.includes('Trainingsrapport')&&n.msg.includes(p.name));
  assert.equal(reports.length,1);
  assert.match(reports[0].msg,expected?/1 sessie, 6 overgeslagen/:/0 sessies, 7 overgeslagen/);
  assert.equal(x.teams.c0.cash,paid);
  assert.equal(x.teams.c0.roster[3].life20.block24.sessions,expected);
 }
});

test('09-06, 17, 20, H-064 · echte vervanging bij verschillende toegang, begeleiding en belasting, ook na een import',async()=>{
 const w=structuredClone(base),team=w.teams.c0,p=team.roster[3];
 w.day=3;
 assert.equal(T.scheduleTraining(w,p.id,'aim','-------'),false);
 assert.equal(T.scheduleTraining(w,p.id,'aim','+'),false);
 assert.ok(T.scheduleTraining(w,p.id,'aim'));
 const b=w.training,paid=team.cash;
 assert.ok(T.changeTraining49(w,p,'-++++++'));
 assert.equal(T.changeTraining49(w,team.roster[4],'-------'),false);
 w.day=7;H.prepare(w);
 assert.equal(b.rest21,1);assert.equal(b.slots49,'o++++++');
 assert.ok(T.changeTraining49(w,p,'+++-+++'));
 assert.equal(b.slots49,'o++-+++');assert.equal(team.cash,paid);
 w.day=11;H.prepare(w);assert.ok(p.growth12.focus49);
 const copy=await repeat(w);
 const source=structuredClone(w.training);
 for(const x of [w,copy]){
  const home=x.teams.c0,a=home.roster[3];
  D.instructionDay42(x);D.instructionDay42(x);
  assert.equal(a.growth12.focus49,undefined);
  assert.equal(a.growth12.replaced49[0][2],1);
  assert.ok(S.validWorld(x));
  const checked=a.growth12.replaced49;
  a.growth12.replaced49=[[1,1,1,2]];assert.equal(S.validWorld(x),false);
  a.growth12.replaced49=checked;
  x.training.slots49='zzzzzzz';assert.equal(S.validWorld(x),false);
  x.training.slots49=source.slots49;
  x.day=15;
  H.prepare(x);D.instructionDay42(x);
 }
 assert.deepEqual(copy.teams.c0.roster[3].growth12,p.growth12);
 assert.deepEqual(copy.training,b);
 const imported=structuredClone(w);
 const old=imported.training,learner=imported.teams.c0.roster[3];
 delete old.slots49;delete old.paid49;
 delete learner.growth12.replaced49;
 assert.ok(S.validWorld(imported));
 const clone=await repeat(imported);
 assert.ok(T.changeTraining49(clone,clone.teams.c0.roster[3],'---+---'));
 assert.ok(clone.training.slots49.startsWith('???'));
 w.owner21={active:'c1'};
 const office=D.office42(w,w.teams.c1);
 assert.equal(T.changeTraining49(office,p,'-------'),false);
 assert.equal(T.scheduleTraining(office,w.teams.c1.roster[0].id,'aim'),false);
 w.unemployed20={};
 assert.equal(T.changeTraining49(w,p,'-------'),false);
 T.releaseTraining12(w);assert.equal(w.training,null);assert.deepEqual(team.course12,b);
 assert.equal(team.cash,paid);
 log('Betaald voor overdracht',{paid,plan:b,legacy:clone.training.slots49});
});

test('09-04, 17, 20 · afwijkende dosis van de opleiding, geen gewone sessie bij uitval of nationale dienst',()=>{
 const run=(release=false)=>{
  const w={...base,day:0,teams:{},free:[]},p=player('school',17,67);
  for(let day=1;day<=172;day++){
   w.day=day;
   if(day===1)D.practice12(w,t,p,'aim',.65);
   if(day===2)D.practice12(w,t,p,'aim',1.25);
   if(day===3){
    D.practice12(w,t,p,'mass',1.15);
    if(release)w.nationalCamp={end:3,members:{},released42:{day:3,ids:[p.id]}};
   }
   D.outsideDay42(w,p,day===1?.4:.8,0,null,day===1?.15:1);
  }
  const terms=[],c=structuredClone(p.growth12);
  D.develop12(w,t,p,x=>terms.push(x));
  close(c.replaced49[0][1],1.9);close(c.replaced49[0][2],1.15);
  close(c.replaced49[0][3],.15*.4+.8);
  assert.equal(c.replaced49[1][2],release?0:1);
  assert.equal(terms[2].displaced>0,!release);
  assert.equal(terms[1].legacy,0);
  log('Dagdosis',{release,work:c.work42,days:c.replaced49,drills:terms.map(x=>x.drills)});
 };
 run();run(true);
});

test('09-02, 05, 06, 12, 14, H-064 · een echte trainingsblessure heeft één oorzaak en geen lesopbrengst',()=>{
 const w=structuredClone(base),team=w.teams.c0,p=team.roster[3];w.day=0;
 assert.ok(T.scheduleTraining(w,p.id,'mass'));
 w.day=4;
 const key=[w.year,w.day,p.id,'mass','oefening'].join('/');
 // Find a genuine low injury draw, do not stub the assessment.
 const risk=H.ready(w,team,p).risk;
 for(let seed=1;seed<1000000;seed++){
  if(R.random(R.hash(seed+'/'+key))()<.0001*risk){w.seed=seed;break}
 }
 const before=[p.fit,p.mass,team.cash],plan=w.training;
 H.prepare(w);H.prepare(w);
 assert.ok(p.injuredUntil>w.day);assert.ok(p.fit<before[0]);
 assert.equal(plan.slots49,'x++++++');assert.equal(plan.trained21,0);assert.equal(plan.rest21,0);
 assert.equal(p.med12.injuries.length,1);assert.equal(p.med12.injuries[0].context,'Training');
 assert.equal(p.mass,before[1]);
 assert.equal(team.cash,before[2]);assert.equal(p.growth12?.extra[2]||0,0);
 for(w.day=5;w.day<=28;w.day++)H.prepare(w);
 w.day=28;T.completeTraining(w);
 const report=p.life20.block24;
 assert.equal(report.slots49[0],'x');
 assert.equal(report.sessions+report.rest+report.slots49.split('x').length-1,7);
 assert.equal(report.sessions,p.growth12?.extra[2]||0);
 assert.equal(team.cash,before[2]);
 log('Oefenletsel',{seed:w.seed,diagnose:p.med12.injuries[0],report});
});

test('09-09, 10, 11, 12, 14, 15, 23, H-075 · inspanning, contact, terugval, medische zorg en twee kalendergrenzen',()=>{
 const a=player(ids[1],27,74),exert=(effort,shock=0)=>{
  const p={...a,startFit12:100};P.exert12(p,effort,shock);const cost=100-p.fit;
  const before=P.effective12(p);P.pause12(p);const after=P.effective12(p);
  assert.ok(p.fit<=100&&p.fit>=100-cost);
  return {cost,fit:p.fit,before,after};
 };
 const bench=exert(0),light=exert(.1),shot=exert(P.kickCost12(1)),contact=exert(0,2);
 assert.equal(bench.cost,0);assert.ok(light.cost>0&&shot.cost>light.cost&&contact.cost>0);
 assert.ok(shot.before.power<bench.before.power&&shot.before.aim<bench.before.aim&&shot.before.range<bench.before.range);
 for(const p of [{...a,fit:42,out21:true},{...a,fit:42,hurt21:1}]){
  P.pause12(p);assert.equal(p.fit,42);
  if(p.out21){P.exert12(p,2,2);assert.equal(p.fit,42)}
 }
 const rows=[];
 for(const medical of [0,5,9])for(const mode of [-1,0,1]){
  const w={...base,day:120,teams:{},news:[],unemployed20:{}},team=structuredClone(t),p=structuredClone(a);
  team.facilities.medical=medical;team.support35={medical:{mode,year:1,day:120}};
  p.fit=50;H.used(w,p,90,35,'Oefenduel');
  const prep=H.ready(w,team,p),without=H.recovery(team,p,120,125,w);
  const split=sum(Array.from({length:5},(_,i)=>H.recovery(team,p,120+i,121+i,w)));
  close(without,split);
  const diagnose=(shock,random)=>{
   const draws=[0,.5,random];
   return P.assess12({...p,readiness12:prep},shock?0:12,shock,()=>draws.shift());
  };
  const brief=diagnose(0,.01),long=diagnose(2,.95),severe=diagnose(2,.99997);
  assert.ok(brief.days<=3&&long.days>=20&&severe.days>365);
  H.injury(w,p,severe,team);H.injury(w,p,severe,team);
  assert.equal(p.life20.inj,1);assert.equal(p.life20.lost,52);
  const advice=H.advice(w,team,p);
  assert.equal(advice.cleared,false);
  const interruption=H.recovery(team,p,120,125,w);
  assert.ok(interruption<without);
  w.day=172;
  p.fit+=H.recovery(team,p,120,172,w);
  const original=p.fit,gap=193,actual=H.recovery(team,p,172,365,w);
  const history=H.read(w,p);
  H.summer(w,p,team);
  const summer=p.fit;close(summer,Math.min(100,original+actual));
  H.summer(w,p,team);assert.equal(p.fit,summer);
  w.year=2;w.day=0;
  assert.equal(p.injuredUntil,120+severe.days-365);
  assert.equal(p.life20.lost,Math.min(172,p.injuredUntil));
  close(H.read(w,p).rhythm,Math.round(history.rhythm*Math.exp(-gap/38)*100)/100);
  const second=p.injuredUntil;
  w.day=172;H.summer(w,p,team);
  assert.equal(p.injuredUntil||0,Math.max(0,second-366));
  const minor=structuredClone(a);
  w.day=1;w.year=3;minor.fit=76;
  H.injury(w,minor,brief,team);
  assert.ok(!E.playable(w,team,minor));
  w.day=minor.injuredUntil;assert.ok(E.playable(w,team,minor));
  const again=H.ready(w,team,minor),draws=[0,0,.7,.5];
  const relapse=P.assess12({...minor,readiness12:again},8,0,()=>draws.shift());
  assert.equal(relapse.recurrence,true);assert.equal(relapse.kind,brief.kind);
  H.injury(w,minor,relapse,team);
  assert.ok(!E.playable(w,team,minor));assert.equal(minor.med12.injuries.length,2);
  rows.push({medical,mode,risk:prep.risk,brief:brief.days,long:long.days,severe:severe.days,
   interval:advice.estimate,without,interruption,summer,second,after:p.injuredUntil||0,recurrence:relapse.days});
 }
 assert.ok(rows.at(-1).risk<rows[0].risk&&rows.at(-1).risk>0);
 assert.ok(rows.at(-1).long<rows[0].long);
 log('Zorg en herstel',{bench,light,shot,contact,rows});
});

test('09-04, 17, 20, 157 · mentor was echt beschikbaar en geleerde lessen reizen mee',async()=>{
 const w=structuredClone(base),team=Object.values(w.teams).find(t=>D.relations21.mentor(t,t.roster.at(-1)));
 const p=team.roster.at(-1),mentor=D.relations21.mentor(team,p);
 D.relations21.ensure(w,team,p).mentor=mentor.id;
 const read=()=>p.growth12?.mentor49?.[0]||0;
 w.day=7;mentor.injuredUntil=8;
 D.track17(w,team,p,0,90);assert.equal(read(),0);
 w.day=11;mentor.suspended20=12;
 D.track17(w,team,p,0,90);assert.equal(read(),0);
 w.day=14;w.nationalCamp={end:14,members:{[mentor.id]:true}};
 D.track17(w,team,p,0,90);assert.equal(read(),0);
 w.day=18;delete w.nationalCamp;
 D.track17(w,team,p,.5,90);assert.equal(read(),1);
 w.day=24;D.track17(w,team,p,.6,90);assert.equal(read(),2);
 const before=structuredClone(p.growth12.mentor49),copy=await repeat(w);
 assert.deepEqual(copy.teams[team.id].roster.at(-1).growth12.mentor49,before);
 D.relations21.exit(w,team,p,false);assert.equal(p.rel21,undefined);
 const terms=[];
 const next=Object.values(w.teams).find(t=>t!==team);
 const row=D.develop12(w,next,p,x=>terms.push(x));
 close(terms[0].mentorship,before[1]/12);
 assert.ok(row.reasons.includes('Begeleiding door een mentor'));
 log('Begeleiding',{club:team.id,mentor:mentor.id,p:p.id,contact:before,waarde:terms[0].mentorship});
});

test('09-07, 24, H-P02 · afscheid, uitzicht op werk, herstel en lagere marktwaarde gescheiden',()=>{
 const w={...base,day:172,year:2},records=[];
 for(const age of [19,27,35,38,41]){
  for(const [status,years,minutes,fit,injured] of [
   ['actief',0,1350,100,false],['gemist',0,0,100,false],['herstellend',0,0,52,true],
   ['clubloos',3,0,100,false],['voorstel',3,0,100,false]]){
   const rows=[];
   for(const id of ids.slice(0,768)){
    const p=player(id,age,70);
    p.fit=fit;p.contract=years?0:1;
    const l=D.life20(p,t,w);
    if(minutes){D.year20(w,t,p)[4]=minutes;l.min=minutes}
    if(injured){l.inj=1;p.med12={injuries:[{days:45,year:2}]}}
    if(status==='voorstel')p.lead29=[2,172];
    const value=P.value(p),stop=D.stop12(w,t,p,years);
    assert.equal(stop,D.stop12(w,t,p,years));
    rows.push({id,value,stop,other:!!l.outside});
   }
   records.push({age,status,value:rows[0].value,retired:rows.filter(x=>x.stop&&!x.other).length,
    other:rows.filter(x=>x.other).length,active:rows.filter(x=>!x.stop).length,
    first:rows.find(x=>x.stop)?.id,last:rows.find(x=>!x.stop)?.id});
  }
 }
 const at=(age,status)=>records.find(x=>x.age===age&&x.status===status);
 assert.ok(at(38,'actief').value<at(27,'actief').value);
 assert.ok(at(38,'actief').active>at(38,'gemist').active);
 assert.ok(at(38,'gemist').active>at(38,'herstellend').active);
 assert.ok(at(19,'clubloos').other>at(19,'voorstel').other);
 assert.ok(at(41,'actief').active>0);
 log('Pensioen',{n:768,records});
});

test('09-08, 22, H-066, H-A10 · verleden verandert geen wedstrijd of slijtage en wordt niet opnieuw geschat',()=>{
 const w=structuredClone(base),team=w.teams.c0,next=w.teams.c1,p=team.roster[0];
 w.day=1;
 C.startExperience42(p);const estimate=p.exposure42;
 const others=ids.slice(0,256).map(id=>{
  const candidate=player(id,27,60);candidate.mood17={role:2};C.startExperience42(candidate);
  assert.equal(candidate.life20,undefined);
  return candidate.exposure42;
 });
 assert.ok(new Set(others).size>16);
 const before=structuredClone(p);
 const effects=(stored,events)=>{
  const a=structuredClone(before);a.exposure42=stored;
  const start=[D.experience24(a),P.effective12(a),D.persona20(a)];
  if(events){
   D.record20(w,team,a,{type:'league',sc:[1,1]},null,0,0,45);
   a.caps15=(a.caps15||0)+1;
   D.record20(w,{id:'n'+a.nat},a,{type:'intl'},null,0,0,21);
   w.day=2;D.outsideDay42(w,a,.8,45,79);
  }
  const terms=[];
  const row=D.develop12(w,team,a,q=>terms.push(q));
  w.day=1;
  return {start,minutes:row.minutes,intl:row.intl,outside:row.outside42,
    prior:terms[0].prior,games:terms[0].games,wear:terms[0].wear,experience:terms[0].experience,
    min:a.life20.min,country:a.life20.countryMin21,activity:a.life20.outside42};
 };
 for(const events of [false,true]){
  const a=effects(0,events),b=effects(estimate,events);
  assert.equal(b.prior-a.prior,estimate);assert.deepEqual(a.start,b.start);
  assert.equal(a.wear,b.wear);
  assert.equal(a.minutes,b.minutes);assert.equal(a.intl,b.intl);assert.equal(a.games,b.games);
  if(events){
   assert.ok(a.experience>b.experience);
   assert.deepEqual([b.min,b.country,b.activity,b.games],[45,21,45,111]);
  }else assert.equal(a.experience,b.experience);
  const {start,...record}=b;
  log('Startverleden',{events,record,min:Math.min(...others),max:Math.max(...others),levels:new Set(others).size});
 }
 const sign=p=>D.sign17(p,next,w,{years:2,weekly:4,role:2,fee:8});
 sign(p);C.startExperience42(p);assert.equal(p.exposure42,estimate);
 C.academy14.open(w);
 const youth=Y.list(w,team)[0];
 assert.equal(youth.exposure42,undefined);
 youth.free20=w.year;
 sign(youth);assert.equal(youth.exposure42,undefined);
 sign(youth);assert.equal(youth.exposure42,undefined);
});

test('09-04, 05, 06, 17, 20, H-064 · gemeten sessies in twee omgevingen, netto over het hele seizoen',()=>{
 const first=structuredClone(t),second=structuredClone(base.teams.c1);
 first.facilities.training=9;second.facilities.training=1;
 first.boss20.craft32={...D.staff20(first),youth:88,social:83};
 second.boss20.craft32={...D.staff20(second),youth:24,social:30};
 const results=[];
 for(const id of ids.slice(0,800)){
  const p=player(id,20,65),before=structuredClone(p);
  const w={...base,day:0,club:first.id,teams:{c0:first,c1:second},free:[],news:[],fixtures:[]};
  first.roster=[p,before];second.roster=[];
  first.lastDay=second.lastDay=0;
  let high,low;
  const start=D.practiceForecast49(w,first,p,'aim',7);
  const plan={id,attr:'aim',start21:0,due:28,trained21:0,rest21:0};
  for(let day=1;day<=172;day++){
   w.day=day;
   C.recover(w,first);C.recover(w,second);
   if(day===29){
    first.roster=[];second.roster=[p,before];
    high=p.growth12.work42[3]/28;
    low=D.practiceForecast49(w,second,before,'aim',7);
   }
   if(day===42){p.injuredUntil=before.injuredUntil=70}
   if(day<=28)H.prepareBlock12(w,first,plan);
   if(day===28)T.finishBlock12(w,first,plan);
   D.instructionDay42(w);
  }
  if(plan.trained21!==7)continue;
  const c=p.growth12;
  assert.equal(c.work42[2],144);assert.equal(c.replaced49[0][2],7);
  close(c.replaced49[0][3],7*high);
  const previous=structuredClone(p),immediate=p.aim-65;
  delete previous.growth12.replaced49;
  const now=[],old=[];
  const measure=(a,data)=>D.develop12(w,second,a,x=>data.push(x));
  const result=measure(p,now),original=measure(previous,old),without=measure(before,[]);
  assert.ok(now[1].drills<old[1].drills&&now[1].gain<=old[1].gain);
  for(const j of [0,2,3])assert.equal(now[j].drills,old[j].drills);
  results.push({id,start,low,immediate,net:result.delta[1]-without.delta[1],fixed:result.delta[1]-original.delta[1],
   newDose:now[1].drills,oldDose:old[1].drills,actual:result.delta[1],previous:original.delta[1],
   gain:now[1].gain,prior:old[1].gain});
 }
 assert.ok(results.length>700&&average(results,'net')>0&&average(results,'immediate')>average(results,'net'));
 assert.ok(results.some(x=>x.net===0)&&results.some(x=>x.net>0));
 assert.ok(average(results,'gain')<average(results,'prior'));
 log('Zeven uit zeven',{n:results.length,immediate:average(results,'immediate'),net:average(results,'net'),
  neutral:results.filter(x=>x.net===0).length,lower:results.filter(x=>x.net<0).length,
  changed:results.filter(x=>x.fixed!==0).length,example:results.find(x=>x.fixed!==0)||results[0]});
});

test('09-05, 09-17 · dezelfde richtwaarde zonder verborgen informatie en één dag vrij na terugkeer uit het nationale team',()=>{
 const w=structuredClone(base),team=w.teams.c0,p=team.roster[0];
 w.day=1;
 const quote=D.practiceForecast49(w,team,p,'power',7);
 const id=p.id;p.id='andere-aanleg';
 assert.equal(quote,D.practiceForecast49(w,team,p,'power',7));
 p.id=id;
 assert.ok(quote>D.practiceForecast49(w,team,p,'power',4));
 assert.equal(D.practiceForecast49(w,team,p,'power',8),undefined);
 assert.ok(T.scheduleTraining(w,p.id,'power'));
 w.day=5;w.nationalCamp={end:5,members:{},released42:{day:5,ids:[id]}};
 const fit=p.fit;
 H.prepare(w);D.instructionDay42(w);
 assert.equal(p.fit,fit);assert.equal(w.training.slots49,'i++++++');
 assert.equal(p.growth12.work42[2],0);
 w.day=6;D.instructionDay42(w);assert.equal(p.growth12.work42[2],1);
});

test('09-07 · club en absolute rating beslissen niet over afscheid bij gelijke conditie, inzet en eerdere terugval',()=>{
 const w={...base,day:172,year:2},bottom=Object.values(w.teams).find(x=>x.division===3);
 assert.ok(bottom&&bottom!==t);
 const sample=ids.slice(0,768);
 function cases(club,level,stamina,drop){
  return sample.filter(id=>{
   const p={...player(id,38,level),stamina};
   const l=D.life20(p,club,w);
   l.peak=P.overall(p)+drop;
   D.year20(w,club,p)[4]=l.min=900;
   return D.stop12(w,club,p);
  });
 }
 const low=cases(bottom,50,70,0),high=cases(t,90,70,0);
 assert.deepEqual(high,low);
 const decline=cases(t,90,70,6),fit=cases(t,90,90,0),fatigue=cases(bottom,50,50,0);
 assert.ok(decline.length>high.length&&fit.length<high.length&&fatigue.length>high.length);
 for(const id of fit)assert.ok(high.includes(id));
 for(const id of high)assert.ok(decline.includes(id)&&fatigue.includes(id));
 log('Afscheid met dezelfde inzet',{n:sample.length,low:low.length,high:high.length,decline:decline.length,
   stamina90:fit.length,stamina50:fatigue.length});
});
