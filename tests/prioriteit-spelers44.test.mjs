import {voorClubwissels49} from './clubstart49.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {oudeBeginstand} from './beginstand.mjs';
// Beide aantallen profs zijn vastgelegd voor dezelfde seed. De schoolinschrijvingen staan daar los van.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {mkdtempSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {observePlayers44} from '../tools/players44-audit.mjs';
const {world_career:C,world_deals:D,world_abroad:B,world_international:I,world_competitions:K,data_clubs:Clubs,
 world_recruitment:R,core_players:P,talent29:T}=await engine();
const sample=C.createWorld(null,23901);
sample.day=1;C.academy14.open(sample);
const world=()=>structuredClone(sample);
const keys=Object.keys(P.attributes),mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const round=n=>+n.toFixed(3);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
const students=w=>Object.values(w.teams).concat(B.schools42(w)).flatMap(t=>T.list(w,t).map(p=>[p,t]));

test('V1 De oorspronkelijke opleiding houdt de vrije eerste overeenkomst en latere opbrengst bij',()=>{
 for(const next of ['extECU','extURU']){
  const w=world(),school=B.employer42(w,'extECU'),p=school.intake14.players[0];
  const id=p.id,nat=p.nat,r=P.overall(p);
  assert.equal(p.school29[0],school.id);
  w.day=172;
  assert.equal(T.route42(w,school,p,2,false,{before:r,after:r}),'free');
  school.roster.splice(school.roster.indexOf(p),1);
  assert.equal(w.free.filter(x=>x.id===id).length,1);
  w.year=2;w.day=1;
  const t=B.employer42(w,next),q=B.contract42(w,t,null,p,2);
  assert.ok(q?.willing);assert.ok(B.signFree42(w,t,p,q));
  assert.equal(B.signFree42(w,t,p,q),false);
  assert.equal(w.free.includes(p),false);
  assert.equal(t.roster.filter(x=>x.id===id).length,1);
  assert.equal(p.nat,nat);
  assert.equal(p.school29[3],2);assert.equal(p.school29[4],t.id);
  const own=t===school;
  T.sale(w,p,t.id,0);
  assert.equal(t.alumni29.sold,undefined);
  T.sale(w,p,t.id,173.125);
  console.log('Vrij vervolg',JSON.stringify({next,id,school:school.alumni29,employer:t.alumni29}));
  assert.equal(school.alumni29.trialContracts,1);
  assert.equal(school.alumni29.lost||0,Number(!own));
  assert.equal(t.alumni29.promoted,Number(own));
  assert.equal(t.alumni29.other||0,Number(!own));
  assert.equal(t.alumni29.sales||0,own?173.125:0);
  assert.equal(t.alumni29.sold||0,Number(own));
 }
});

test('V2 De buitenlandse doorstroom weegt alleen werkelijk toegewezen kansen en schrijft geen debuut',()=>{
 const results=[];
 for(const id of ['extURU','extECU','extARG']){
  let w=world(),t=B.employer42(w,id),p=t.intake14.players[0];
  const key=p.id,year=w.year;
  const contract=T.ask(w,t,t,p,undefined,2);
  assert.equal(T.offer(w,t,t,p,contract.weekly,2,true),'');
  w.day=p.race29.due;
  assert.ok(T.conclude(w,t,p));
  assert.equal(t.alumni29.promoted,1);
  const initial=T.staff(t).path;
  let missed=1,minutes=0;
  p.injuredUntil=34;
  for(const day of K.leagueDays){
   w.day=day;
   if(day===34)w.nationalCamp={year,start:day,end:day,squads:{['n'+p.nat]:[p.id]},members:{[p.id]:true}};
   if(day===48){delete w.nationalCamp;p.suspended20=49}
   if(day===55){
    w=structuredClone(w);t=B.employer42(w,id);p=t.roster.find(a=>a.id===key);
   }
   const old=p.growth12?.outside42||0;
   B.day42(w);
   const delta=(p.growth12?.outside42||0)-old;
   if(day<=48)assert.equal(delta,0);
   else assert.ok(delta>0&&delta<=90);
   minutes+=delta;missed*=1-delta/90;
   const before=T.staff(t).path;
   B.day42(w);
   assert.equal(T.staff(t).path,before);
  }
  const path=T.staff(t).path;
  results.push({id,key,minutes,initial,path,expected:(.5+1-missed)/2});
  assert.equal(t.alumni29.played,0);assert.ok(!p.school29[5]);
  assert.equal(p.life20.min,0);assert.ok(!p.life20.firstGame26);
  w.day=172;
  const end=D.develop12(w,t,p);
  assert.equal(end.minutes,0);close(end.outside42,minutes);
  assert.equal(T.staff(t).path,path);
 }
 console.log('Ervaring buiten de acht landen',JSON.stringify(results));
 for(const r of results){close(r.path,r.expected);assert.ok(r.path>r.initial&&r.path<=.75)}
 assert.ok(results[0].path>results[1].path&&results[1].path>results[2].path);
});

test('V3 Een nieuwe omzetraming is nog geen resultaat voor de buitenlandse school',()=>{
 const assess=({margin=0,fee=0,scouts=0,reach=1,offset=0})=>{
  const w=world(),n=w.globe20.nations.nECU;
  w.globe20.nations={nECU:n};w.day=172;
  n.depth21=n.depth21.filter(p=>!p.young42&&p.contract>1);
  const t=B.employer42(w,'extECU');
  t.market42=P.quality(t)+offset;
  const payroll=round(t.roster.reduce((s,p)=>s+52*P.wage(p),0));
  t.receipts42=round(B.tuition(t)+payroll+margin);t.reach42=reach;
  t.fees42=fee;t.scoutCost42=scouts;t.cash=round(t.opening42-fee-scouts);
  const teaching=t.education42;
  I.finishDepth12(w);
  // Keep the measured market gap independent of the development draws.
  t.market42=P.quality(t)+offset;
  B.close42(w);B.close42(w);
  const book=t.years42.at(-1),delta=round(book.closing-book.opening);
  assert.equal(delta,margin-fee-scouts);
  assert.equal(t.years42.length,1);
  return {delta,receipts:book.receipts,next:t.receipts42,
    teaching:t.education42-teaching,reach:t.reach42/reach-1};
 };
 const upper=assess({offset:-8}),lower=assess({offset:8}),loss=assess({margin:100,fee:90,scouts:20}),
  win=assess({margin:100}),large=assess({margin:100,reach:10});
 console.log('Afgerekend en geraamd',JSON.stringify({upper,lower,loss,win,large}));
 assert.ok(upper.next>upper.receipts&&lower.next<lower.receipts);
 for(const key of ['teaching','reach']){
  close(upper[key],0);close(lower[key],0);
  assert.ok(loss[key]<0&&win[key]>large[key]&&large[key]>0);
 }
});

test('V4 De bevestigde tekenpremie blijft staan na herladen, bij een nieuw contract geldt een nieuwe prijs',()=>{
 const rows=[];
 for(const id of ['c69','extECU']){
  let w=world(),t=w.teams[id]||B.employer42(w,id);
  let p=T.list(w,t).slice().sort((a,b)=>P.overall(b)-P.overall(a))[0];
  const key=p.id,old=T.ask(w,t,t,p,undefined,2),weekly=round(old.weekly*1.25);
  assert.equal(T.offer(w,t,t,p,weekly,2,true),'');
  assert.ok(p.race29.due>w.day);
  w=structuredClone(w);t=w.teams[id]||B.employer42(w,id);p=T.list(w,t).find(a=>a.id===key);
  w.day=p.race29.due;
  // A controlled change between the offer and the final decision.
  D.practice12(w,t,p,'aim',7);
  const changed=T.ask(w,t,t,p,weekly+.001,2),same=T.ask(w,t,t,p,weekly,2);
  assert.notEqual(changed.fee,old.fee);
  const legacy=structuredClone(p);
  delete legacy.race29.offers[0].fee;
  assert.equal(T.ask(w,t,t,legacy,weekly,2).fee,changed.fee);
  const budget=structuredClone(w),buyer=budget.teams[id]||B.employer42(budget,id),q=T.list(budget,buyer).find(a=>a.id===key);
  buyer.cash=0;
  assert.equal(T.conclude(budget,buyer,q),false);assert.equal(buyer.cash,0);
  assert.ok(!q.school29[4]);
  const cash=t.cash;
  assert.ok(T.conclude(w,t,p));
  assert.equal(T.conclude(w,t,p),false);
  rows.push({id,key,weekly,agreed:old.fee,revision:changed.fee,shown:same.fee,paid:round(cash-t.cash)});
 }
 console.log('Vast voorstel en gewijzigde voorwaarden',JSON.stringify(rows));
 for(const row of rows){assert.equal(row.shown,row.agreed);assert.equal(row.paid,row.agreed)}
});

test('V5 De club beoordeelt het geboden weekloon en niet de looneis als eigen voorstel',()=>{
 const w=world();
 let checked=0,different=0,score=0,disputed=0;
 for(const [p,t] of students(w)){
  const d=R.view14(w,t);
  const proposal=T.approach42(w,t,t,p,d);
  if(!proposal)continue;
  const q=proposal.q,offered=T.ask(w,t,t,p,q.weekly,q.years);
  checked++;
  if(q.weekly!==q.indication)different++;
  if(q.accept!==offered.accept)disputed++;
  if(q.score!==offered.score)score++;
 }
 console.log('Eerste concepten',JSON.stringify({checked,different,disputed,score}));
 assert.ok(checked>0&&different>0);
 assert.equal(disputed,0);assert.equal(score,0);
});

const levels=[70,75,80,85,90,93,95,99];
const distribution=values=>{
 const sorted=values.toSorted((a,b)=>a-b);
 return {n:sorted.length,median:sorted[Math.floor(sorted.length/2)],thresholds:Object.fromEntries(levels.map(k=>[k,sorted.filter(x=>x>=k).length]))};
};

for(const start of ['2.46.1','voor loonstappen','voor clubwissels','actueel'])test('V6 '+start+' · De openingsmarkt en de schoolinschrijvingen zijn afzonderlijke populaties',()=>{
 const w=start==='2.46.1'?oudeBeginstand(23901,null):start==='voor loonstappen'?voorLoonstap49():
  start==='voor clubwissels'?voorClubwissels49(C,Clubs,null):world();
 if(start!=='actueel'){w.day=1;C.academy14.open(w);}
 const people=students(w);
 const adults=Object.values(w.teams).concat(B.schools42(w)).flatMap(t=>t.roster.filter(p=>!p.young42)).concat(w.free);
 const registered=I.registered42(w);
 assert.equal(registered.size,people.length+adults.length);
 for(const [p,t] of people){
  assert.ok(t.intake14.players.includes(p));
  assert.equal(registered.get(p.id),p);assert.equal(p.school29[2],P.overall(p));
  assert.ok(!p.school29[4]&&!p.life20?.min);
 }
 const members=distribution(adults.map(P.overall));
 const opening=distribution(people.map(([p])=>P.overall(p)));
 const abroad=distribution(people.filter(([,t])=>t.outside42).map(([p])=>P.overall(p)));
 const atLimit=people.reduce((s,[p])=>s+keys.filter(k=>p[k]===99).length,0);
 console.log('Verdeling op dezelfde datum',JSON.stringify({members,opening,abroad,atLimit}));
 assert.equal(opening.n,start==='actueel'?661:656);assert.equal(abroad.n,104);
 const counts=t=>[t.roster.filter(p=>!p.young42).length,T.list(w,t).length];
 if(start==='voor clubwissels'){
  assert.deepEqual(['c66','c67','c133'].map(id=>counts(w.teams[id])),[[8,1],[8,1],[9,1]]);
  for(const [id,t] of Object.entries(w.teams)){
   if(!['c66','c67','c133'].includes(id))assert.deepEqual(counts(t),counts(sample.teams[id]),id);
  }
 }
 if(start==='actueel'){
  assert.deepEqual(['c900066','c900067','c900133'].map(id=>counts(w.teams[id])),[[7,3],[10,2],[10,3]]);
  assert.equal(registered.size,4141);
 }
 if(start==='2.46.1')assert.equal(members.n,3550);
 else{
  // Salary negotiations alter which previous employees open as free agents.
  const [employed,free,total]={
   'voor loonstappen':[3399,86,3485],'voor clubwissels':[3399,77,3476],'actueel':[3401,79,3480]
  }[start];
  assert.equal(members.n-w.free.length,employed);
  assert.equal(w.free.length,free);
  assert.equal(members.n,total);
 }
 assert.ok(opening.median<members.median);
 assert.ok(opening.thresholds[85]/opening.n<members.thresholds[85]/members.n);
 assert.ok(opening.thresholds[90]>0&&opening.thresholds[95]<opening.thresholds[90]);
});

// Independent player calculations on the same initial set. Supply equal
// training access and measured opposition, without progressing the world,
// distributing job offers, simulating games or playing any seasons.
function assess(w,t,original,minutes,training){
 const p=structuredClone(original),ratings=[P.overall(p)],education=T.staff(t).education;
 const sessionGain=[];
 for(let year=1;year<=10;year++,p.age++){
  const scope={...w,day:172,year};
  D.year20(scope,t,p)[4]=minutes;p.life20.min+=minutes;
  const c=D.cycle12(scope,p);
  c.work42=[172,172,172,172*education];
  c.measured42=minutes;c.test42=keys.map(k=>minutes*Math.min(99,p[k]+4));
  let additional=0;
  if(training){
   const key=keys.toSorted((a,b)=>p[a]-p[b])[0];
   for(let n=0;n<7;n++)additional+=D.practice12(scope,t,p,key,1);
  }
  sessionGain.push(additional);
  const x=D.develop12(scope,t,p);
  assert.equal(x.before,ratings.at(-1));
  assert.ok(x.attrs.every(v=>v>=1&&v<=99));
  ratings.push(x.after);
 }
 return {id:p.id,club:t.id,name:p.name,peak:Math.max(...ratings),start:ratings[0],end:ratings.at(-1),ratings,sessionGain};
}

test('V7 Alle 656 nieuwe profielen houden dezelfde aanleg bij drie minutenpakketten en bij extra oefening',()=>{
 const w=world(),cohort=students(w);
 const cases=[[0,false],[900,false],[1260,false],[1260,true]];
 const groups=cases.map(([minutes,training])=>{
  const rows=cohort.map(([p,t])=>assess(w,t,p,minutes,training));
  const achieved=distribution(rows.map(r=>r.peak)),end=distribution(rows.map(r=>r.end));
  console.log('Afzonderlijke beoordelingen',JSON.stringify({minutes,training,achieved,end,examples:rows.filter(r=>r.peak>=90)}));
  return rows;
 });
 assert.equal(w.year,1);assert.equal(w.day,1);
 assert.ok(cohort.every(([p])=>!p.development?.length));
 const [idle,regular,additional,trained]=groups;
 assert.ok(regular.some(r=>r.start<80&&r.peak>=90));
 assert.ok(regular.some(r=>r.start<95&&r.peak>=95));
 assert.ok(regular.some((r,i)=>r.peak>=90&&idle[i].peak<90));
 assert.ok(regular.some((r,i)=>r.end===idle[i].end));
 assert.ok(trained.some((r,i)=>r.end===additional[i].end));
 assert.ok(trained.some((r,i)=>r.end>additional[i].end));
 assert.ok(mean(regular.map(r=>r.end))>mean(idle.map(r=>r.end)));
 assert.ok(mean(trained.map(r=>r.end))>mean(additional.map(r=>r.end)));
 assert.ok(trained.some(r=>r.start>=70&&r.peak<80));
});

test('V8 Identieke aanleg en speelruimte bij verschillende leeftijden laten plaats voor behoud en uitstroom',()=>{
 const w=world(),t=w.teams.c0;
 w.day=172;
 const ids=Object.values(w.teams).flatMap(t=>t.roster.map(p=>p.id));
 const groups=[];
 for(const age of [19,28,35,39])for(const minutes of [0,900]){
  const summary={age,minutes,rise:0,same:0,fall:0,renew:0,without:0,loss:0};
  for(const id of ids){
   const p={id,age,contract:1,fit:100,aim:90,power:90,mass:90,stamina:90};
   D.year20(w,t,p)[4]=minutes;p.life20.min=minutes;
   const c=D.cycle12(w,p);
   c.work42=[172,172,172,129];c.measured42=minutes;c.test42=keys.map(()=>90*minutes);
   const row=D.develop12(w,t,p);
   summary[row.after>90?'rise':row.after===90?'same':'fall']++;
   summary.loss+=90-row.after;
   const stop=D.stop12(w,t,p,0,false),known=D.stop12(w,t,p,0,true);
   assert.ok(!known||stop);
   summary.renew+=Number(known);summary.without+=Number(stop);
  }
  summary.loss=round(summary.loss/ids.length);
  groups.push(summary);
 }
 console.log('Leeftijdsvergelijking bij niveau 90',JSON.stringify({n:ids.length,groups}));
 for(const index of [0,1]){
  const selected=groups.filter((_,i)=>i%2===index);
  for(const [j,g] of selected.entries()){
   assert.equal(g.rise+g.same+g.fall,ids.length);
   if(j===0)continue;
   assert.ok(g.loss>selected[j-1].loss);
   assert.ok(g.without>selected[j-1].without);
  }
 }
 assert.ok(groups[7].renew>0&&groups[7].renew<groups[7].without);
 assert.ok(groups[7].without<ids.length);
 assert.ok(groups[1].rise>groups[0].rise);
});

test('V9 De buitenlandse jaarafsluiting en eerste speelkans zijn identiek met en zonder registratie',async context=>{
 const dir=mkdtempSync('dist/doorstroom-');
 let offered;
 context.after(()=>rmSync(dir,{recursive:true,force:true}));
 const trial=async enabled=>{
  const {world_abroad:B,world_international:I,world_deals:D,talent29:T,core_players:P}=await engine();
  const w=world(),school=B.employer42(w,'extECU'),p=school.intake14.players[0];
  const audit=enabled?observePlayers44({international:I,youth:T,deals:D,abroad:B,players:P},w,dir):null;
  const q=T.ask(w,school,school,p,undefined,2);
  if(enabled)offered=q;
  assert.equal(T.offer(w,school,school,p,q.weekly,2,true),'');
  w.day=p.race29.due;
  assert.ok(T.conclude(w,school,p));
  for(const d of [27,34]){
   w.day=d;B.day42(w);B.day42(w);
  }
  w.day=172;I.finishDepth12(w);
  B.close42(w);B.close42(w);
  audit?.flush();
  return w;
 };
 const before=await trial(false),after=await trial(true);
 assert.deepEqual(after,before);
 const data=readdirSync(dir).flatMap(file=>gunzipSync(readFileSync(join(dir,file))).toString().trim().split('\n').map(line=>JSON.parse(line)));
 const schools=B.schools42(after);
 const outlook=data.filter(r=>r[2]==='opleiding extern');
 assert.equal(outlook.length,schools.length);
 assert.equal(new Set(outlook.map(r=>r[3])).size,schools.length);
 assert.equal(data.filter(r=>r[2]==='afloop').length,schools.length);
 const activity=data.filter(r=>r[2]==='kans extern');
 assert.equal(activity.length,2);
 assert.ok(activity[1][6]>activity[0][6]&&activity[1][6]<1);
 assert.equal(outlook.find(r=>r[3]==='extECU')[14],activity[1][6]);
 const offers=data.filter(r=>r[2]==='bod');
 assert.equal(offers.length,1);assert.equal(offers[0][10],offered.fee);
 assert.equal(offered.fee,49);assert.equal(offers[0][6],offered.weekly);
 for(const [, , , id,opening,closing,receipts,payroll,fees,scouts,proceeds,,,,,,,teaching] of outlook){
  assert.equal(teaching,B.tuition(B.employer42(after,id)));
  close(round(opening+receipts-payroll-teaching-fees-scouts+proceeds),closing);
 }
 console.log('Waarnemer',JSON.stringify({employers:schools.length,activity,agreements:offers.length}));
});

test('V10 Aantallen en kwaliteiten blijven onafhankelijk van bestaande profs, meer bereik en beter onderwijs werken apart',()=>{
 const trial=({reach=1,education=false,empty=false})=>{
  const w=world();w.year=2;w.day=0;
  const all=B.schools42(w);
  for(const t of all){
   t.reach42*=reach;
   if(education)t.education42+=(1-t.education42)/2;
   if(empty)t.roster.length=0;
  }
  I.depth21(w);I.depth21(w);
  const rows=B.schools42(w).flatMap(t=>t.intake14.players.filter(p=>p.school29[1]===w.year)
   .map(p=>[p.id,t.id,P.overall(p),p.nat,p.age,...keys.map(k=>p[k])]));
  assert.equal(rows.length,new Set(rows.map(r=>r[0])).size);
  return rows;
 };
 const base=trial({}),empty=trial({empty:true}),strong=trial({education:true}),broad=trial({reach:2});
 // Staff contacts affect a new recruit's origin, never an existing
 // player's citizenship, nor the number or skills of new applicants.
 const skills=rows=>rows.map(([id,school,rating,nat,...values])=>[id,school,rating,...values]);
 assert.deepEqual(skills(base),skills(empty));
 const ties=base.filter((r,i)=>r[3]!==empty[i][3]).length;
 assert.ok(ties>0);
 assert.equal(base.length,strong.length);
 assert.ok(broad.length>base.length);
 for(const [j,row] of base.entries()){
  const high=strong[j],more=broad.find(x=>x[0]===row[0]);
  assert.ok(high[2]>=row[2]);assert.equal(high[0],row[0]);
  assert.deepEqual(skills([more]),skills([row]));
 }
 const range=rows=>({count:rows.length,empty:B.schools42(sample).length-new Set(rows.map(r=>r[1])).size,
  mean:round(mean(rows.map(r=>r[2]))),peak:Math.max(...rows.map(r=>r[2]))});
 const a=range(base),b=range(strong),c=range(broad);
 assert.ok(b.mean>a.mean&&a.empty>0);
 console.log('Zelfde aanmeldingsdatum',JSON.stringify({base:a,better:b,broader:c,ties}));
});
