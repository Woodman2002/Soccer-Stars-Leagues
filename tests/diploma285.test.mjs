import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_jobs:J,world_coach_talk:T,world_deals:D,world_education:E,hall32:H,world_competitions:L,world_coach_market:M,world_coach_record:R}=await engine();
const sample=C.createWorld(null,23901);
const all=['tactics','youth','social','market'];
// Isolate the hiring signal. Nothing about the coach, squad, ranking,
// performance, money, experience or working knowledge changes here.
function qualified(t,id,courses){
 return t.mock.method(E,'diplomas',(_w,who)=>who===id?courses:[]);
}
test('285 · Alleen een passend behaald diploma telt. Onbekend, onvoltooid en ontbrekend zijn geen minpunt.',t=>{
 const w=structuredClone(sample),team=w.teams.c0,b=H.me(w),before=structuredClone(b);
 Object.assign(team.board20,{immediate:0,investment:0,patience:0,youth:1});
 const zero=J.suitability(w,team,b);
 const mock=qualified(t,'me',[]);
 for(const keys of [[],['market'],['tactics','social'],['onbekend']]){
  mock.mock.mockImplementation(()=>keys);
  assert.equal(J.suitability(w,team,b),zero);
 }
 mock.mock.mockImplementation(()=>['youth']);
 const one=J.suitability(w,team,b);
 assert.ok(one>zero);
 mock.mock.mockImplementation(()=>all);
 assert.equal(J.suitability(w,team,b),one);
 mock.mock.mockImplementation(()=>all.concat(all));
 assert.equal(J.suitability(w,team,b),one);
 assert.deepEqual(b,before);
});
test('285 · Dezelfde selectie en afweging voor een AI-kandidaat. Eerst een startersvoordeel, daarna steeds meer waargenomen werk.',t=>{
 const w=structuredClone(sample),team=w.teams.c0,b=H.me(w),colleague={...structuredClone(b),id:'gelijke'};
 const mock=qualified(t,'me',[]);
 function delta(p){
  mock.mock.mockImplementation(()=>[]);
  const without=J.suitability(w,team,p);
  mock.mock.mockImplementation(()=>all);
  return J.suitability(w,team,p)-without;
 }
 const beginner=delta(b);
 assert.ok(beginner>0);
 assert.ok(Math.abs(beginner-delta(colleague))<1e-10);
 b.record22=[{w:2,d:3,l:2,opposition:7*50}];
 const busy=delta(b);
 assert.ok(busy>0&&busy<beginner);
 b.record22.push({w:7,d:0,l:0,opposition:7*50});
 const longer=delta(b);
 assert.ok(longer>0&&longer<busy);
 const before=R.track(w,b.id);
 const form=w.track32.form[b.id]=Array.from({length:14},()=>[0,'c0','league',1,1,0,50,0,50]);
 R.invalidate(w);
 assert.equal(R.track(w,b.id),before);
 assert.ok(Math.abs(delta(b)-longer)<1e-10,'dezelfde veertien duels niet tweemaal tellen');
 form.push([0,'nNED','intl',0,0,0,50,0,50]);R.invalidate(w);
 assert.ok(delta(b)<longer);
});
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,world_jobs:UIJobs,world_education:UISchool,world_coach_market:UIMarket,ui_coach_talk:U,ui_career:page}=await engine('ui/game.js','ui/team-picker.js',src=>
 src.replace('return {careerAction,getW,','return {readProfile(world,id){w=world;return cabinet32.profile(id)},careerAction,getW,'));
// Follow the real course, fees, recorded lessons and examination. Retain
// only this applicant's file so unrelated AI choices and other team finances
// are identical in both branches of a hiring comparison.
const trained=new Map(),interviewDay=95;
function certify(w,id,keys){
 const cache=id+'|'+keys.join('|');
 if(!trained.has(cache)){
  const source=structuredClone(sample),person=H.live(source).get(id).b;
  if(id==='me')assert.ok(D.payPrivate21(source,10,'Opgebouwde spaarrekening','c1'));
  else person.earned21=10;
  for(const key of keys){
   const q=E.offer(source,id,key);
   assert.ok(q.ok,q.reason);
   const answer=E.enrol(source,q);
   assert.ok(answer.ok,answer.reason);
  }
  while(keys.some(key=>!E.diplomas(source,id).includes(key))){
   const pending=E.current(source,id).filter(p=>keys.includes(p.key));
   for(const p of pending)if(p.state==='resit')assert.ok(E.action(source,id,p.key,'resit').ok);
   const day=Math.min(...pending.filter(p=>p.state==='active').map(p=>p.due));
   assert.ok(day>source.day&&day<interviewDay,'Nog geen diploma op de gespreksdag');
   source.day=day;E.day(source);E.closeDay(source);
  }
  assert.ok(E.valid(source));
  trained.set(cache,{student:source.education49?.people[id],record:source.practice49?.[id],
   ledger:id==='me'?source.private21:null,earned:person.earned21});
 }
 const {student,ledger,earned,record}=structuredClone(trained.get(cache));
 w.day=interviewDay;
 if(ledger)w.private21=ledger;
 else H.live(w).get(id).b.earned21=earned;
 if(student)w.education49={people:{[id]:student}};
 if(record)w.practice49={[id]:record};
 assert.deepEqual(E.diplomas(w,id),keys);
 assert.ok(E.valid(w));
}
function application(id,keys,prepare=()=>{}){
 const w=structuredClone(sample),team=w.teams[id];
 certify(w,'me',keys);J.cover(w,team);H.sync(w);
 assert.ok(T.apply(w,id));
 const r=T.current(w,id);
 prepare(w,team);
 w.day=r.due;J.coachInterest(w);
 return {w,r}
}
test('285 · Vier vakken, verschillende clubs, echte uitnodigingen én afwijzingen. Na laden blijft de toenmalige afweging zichtbaar.',()=>{
 for(const [club,key] of [['c1','tactics'],['c2','market'],['c53','youth']]){
  const without=application(club,[]);
  assert.equal(without.r.state,'Afgewezen');
  assert.match(without.r.message,/geen diploma/);
  const {w,r}=application(club,[key]);
  assert.equal(r.state,'Uitnodiging');
  assert.match(r.message,new RegExp(E.courses[key].name+' gaf de doorslag voor de uitnodiging'));
  const save=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(save));
  assert.ok(UISchool.valid(save));
  const html=U.conversation(save,T.current(save,club));
  save.teams[club].board20={...save.teams.c0.board20};
  assert.equal(U.conversation(save,T.current(save,club)),html);
 }
 const irrelevant=application('c1',['youth']).r;
 assert.equal(irrelevant.state,'Afgewezen');
 assert.match(irrelevant.message,/Talentontwikkeling speelde geen rol/);
 const missed=application('c102',all).r;
 assert.equal(missed.state,'Afgewezen');assert.match(missed.message,/telde mee/);
 const broke=application('c0',all,(_w,t)=>t.cash=-500).r;
 assert.equal(broke.state,'Afgewezen');assert.match(broke.message,/betaalbaarheid/);
});
test('285 · Kandidaten concurreren om hetzelfde gesprek. Een beter alternatief kan zwaarder wegen dan alle diploma’s.',()=>{
 const rival=score=>(w,team)=>{
  const id=w.globe20.coaches[0].id;
  w.hall32.watch.push({id,c:team.id,score,stage:3});
 };
 const base=application('c0',[]);
 const neutral=J.suitability(base.w,base.w.teams.c0,H.me(base.w));
 const qualified=application('c0',['social']);
 const better=J.suitability(qualified.w,qualified.w.teams.c0,H.me(qualified.w));
 assert.ok(better>neutral);
 const narrow=rival(4+(neutral+better)/2);
 assert.equal(application('c0',[],narrow).r.state,'Afgewezen');
 const {r}=application('c0',['social'],narrow);
 assert.equal(r.state,'Uitnodiging');assert.match(r.message,/doorslag/);
 const strong=application('c0',all,rival(better+8)).r;
 assert.equal(strong.state,'Afgewezen');assert.match(strong.message,/andere kandidaat/);
});
test('285 · Hetzelfde loonvoorstel aan PSV. Een passend diploma geeft hier ruimte zonder de loonbasis of de kwaliteiten te verhogen.',()=>{
 const before=structuredClone(H.me(sample).craft32);
 for(const [keys,expected] of [[[],'Tegenvoorstel'],[['social'],'Aanbod']]){
  const {w,r}=application('c0',keys);
  assert.ok(T.bargain(w,r));assert.equal(r.terms.pay,242);
  assert.equal(T.propose(w,r,{...r.terms,pay:254}),"");
  assert.equal(r.state,expected);
  if(!keys.length)continue;
  assert.match(r.message,/Leiderschap gaf de doorslag voor dit akkoord/);
  assert.equal(T.sign(w,r),'');assert.equal(w.private21.contract.pay,254);
  assert.deepEqual(H.me(w).craft32,before);
 }
 const {w,r}=application('c0',all);
 assert.ok(T.bargain(w,r));
 assert.deepEqual(E.available(w),[]);
 assert.doesNotMatch(U.conversation(w,r),/studyTalk49:c0/);
 assert.equal(T.propose(w,r,{...r.terms,pay:999999}),'');
 assert.equal(r.state,'Afgewezen');assert.match(r.message,/begroting/);assert.doesNotMatch(r.message,/doorslag/);
});
test('285 · Gelijke autonome AI-aanstellingen in scherm en worker. Eén passend diploma kan de eindkeuze veranderen.',()=>{
 const candidate='F23901-ENG-2';
 for(const [jobs,market] of [[J,M],[UIJobs,UIMarket]]){
  for(const [keys,wins] of [[[],false],[['youth'],false],[['social'],true]]){
   const w=structuredClone(sample),team=w.teams.c0;
   certify(w,candidate,keys);
   const person=w.globe20.coaches.find(x=>x.id===candidate),before=structuredClone(person.craft32);
   jobs.cover(w,team);
   const expected=D.draftCoach21(w,team,w.year,person);
   const result=market.coachReview(w,team,2,2,true);
   assert.ok(result);
   assert.equal(team.boss20.id===candidate,wins);
   if(wins){
    assert.equal(team.boss20.deal21.pay,expected.pay);
    assert.deepEqual(team.boss20.craft32,before);
    assert.deepEqual(E.diplomas(w,team.boss20.id),keys);
   }
  }
 }
});
test('285 · Het profiel onderscheidt diploma, lopende opleiding en pauze. Ook volledig actief zonder diploma.',()=>{
 const w=structuredClone(sample),team=w.teams.c0,b=H.me(w);
 certify(w,'me',['youth','market']);
 const baseline=J.suitability(w,team,b);
 const name=E.courses.social.name;

 assert.ok(E.enrol(w,E.offer(w,'me','social')).ok);
 assert.equal(J.suitability(w,team,b),baseline);
 assert.ok(E.action(w,'me','social','pause').ok);
 assert.equal(J.suitability(w,team,b),baseline);
 assert.deepEqual(E.diplomas(w),['youth','market']);
 const html=page.readProfile(w,'me');
 assert.match(html,/Talentontwikkeling · Scouting/);
 assert.ok(html.includes(name+' (gepauzeerd)'));
 assert.doesNotMatch(html,/NaN|undefined|Infinity/);
 assert.ok(S.validWorld(w));assert.ok(E.valid(w));
});
function request(w,r,key='tactics',share=0){
 const offer=E.offer(w,'me',key,share,false,r);
 assert.ok(offer.ok,offer.reason);
 const ack=E.request(w,r,offer);
 assert.ok(ack.ok,ack.reason);assert.ok(E.proposal(w,r));
 assert.ok(E.valid(w));
 assert.match(U.conversation(w,r),/data-act="studyTalk49:c0"/);
 assert.ok(U.conversation(w,r).includes(E.courses[key].name));
 return offer
}
function refresh(w){
 const save=JSON.parse(JSON.stringify(w));
 D.init20(save);H.sync(save);T.migrate(save);
 assert.ok(E.valid(save));assert.ok(S.validWorld(save));
 return save
}
test('2/285 · Eerste aanstelling werkt zonder diploma, geen studie bij afwijzen, pas bij tekenen één inschrijving.',()=>{
 for(const accept of [false,true]){
  let w=C.createWorld('c0',23901);
  assert.ok(T.first(w));
  const offer=request(w,T.current(w,'c0'),'tactics',100);
  assert.ok(offer.share>0);
  assert.equal(E.current(w).length,0);
  w=refresh(w);
  const r=T.current(w,'c0');
  if(accept){
   assert.equal(T.sign(w,r),'');assert.ok(T.sign(w,r));
   assert.equal(w.teams.c0.boss20.id,'me');
   assert.match(r.message,/Opleiding bij dit contract/);
   assert.equal(E.current(w).length,1);assert.equal(E.current(w)[0].share,offer.share);
  }else{
   assert.ok(T.respond(w,r,'decline'));assert.equal(E.current(w).length,0);
  }
  assert.equal(r.study49,undefined);
  assert.equal(w.private21.cash,0);
  assert.ok(E.valid(w));assert.ok(S.validWorld(w));
 }
});
test('2/285 · Gewijzigde duur vraagt een nieuwe afspraak. Pauze, voorlopig akkoord en herladen geven geen voortijdige kosten.',()=>{
 let {w,r}=application('c0',[]);
 assert.ok(T.bargain(w,r));
 request(w,r,'social');
 const years=r.terms.years===1?2:1;
 assert.equal(T.propose(w,r,{...r.terms,years,pay:Math.floor(.72*r.terms.pay)}),'');
 assert.ok(['Aanbod','Tegenvoorstel'].includes(r.state));
 const issue=E.clause(w,r);
 assert.ok(issue&&!E.proposal(w,r));
 assert.equal(T.respond(w,r,'accept'),false);
 assert.equal(T.sign(w,r),issue);
 assert.match(U.conversation(w,r),/data-act="studyTalk49:c0"/);
 assert.ok(E.request(w,r,null).ok);
 assert.ok(!E.clause(w,r));
 request(w,r,'youth');
 assert.ok(T.respond(w,r,'pause'));assert.ok(T.sign(w,r));
 assert.ok(T.respond(w,r,'resume'));assert.ok(T.respond(w,r,'accept'));
 assert.equal(E.current(w).length,0);
 w=refresh(w);r=T.current(w,'c0');
 assert.equal(T.sign(w,r),'');assert.ok(T.sign(w,r));
 assert.equal(E.current(w).length,1);assert.equal(E.current(w)[0].key,'youth');
 assert.equal(E.current(w)[0].selfPaid,0);assert.equal(E.current(w)[0].clubPaid,0);
 assert.ok(E.valid(w));assert.ok(S.validWorld(w));
});
test('2/285 · Verlenging en overstap voor volgend seizoen gaan pas op de startdag in.',()=>{
 for(const same of [true,false]){
  let w,r;
  if(same){
   w=C.createWorld('c0',23901);
   w.private21.contract.until=w.year;w.private21.contract.years=1;
   r=T.invite(w,w.teams.c0);
  }else ({w,r}=application('c0',[]));
  assert.ok(T.bargain(w,r));
  assert.equal(T.propose(w,r,{...r.terms,start:w.year+1,pay:Math.ceil(.68*r.terms.pay)}),'');
  request(w,r,'market');
  assert.equal(T.sign(w,r),'');
  assert.equal(w.private21.next.club,'c0');
  assert.equal(r.study49,undefined);
  assert.deepEqual(E.current(w),[]);
  assert.equal(w.education49.people.me.future.key,'market');
  w=refresh(w);
  assert.equal(w.education49.people.me.future.start,w.private21.next.start);
  assert.equal(w.education49.people.me.future.until,w.private21.next.until);
  // Controlled competition results, actual new-season transition.
  w.finished=true;w.day=172;
  for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=[1,1];
  w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
  assert.ok(C.newSeason(w));
  E.opening(w);
  assert.equal(w.club,'c0');assert.equal(E.current(w).length,1);
  assert.equal(E.current(w)[0].key,'market');assert.equal(E.current(w)[0].done,0);
  assert.equal(w.education49.people.me.future,undefined);
  assert.ok(E.valid(w));assert.ok(S.validWorld(w));
 }
});
test('285 · Terugkerend voorstel is geen tweede bonus. Bij een meerjarig aanbod en ruimer mandaat kan een diploma afzonderlijk de doorslag geven.',()=>{
 for(const asksMandate of [false,true])for(const held of [false,true]){
  const skill=asksMandate?'youth':'social';
  const {w,r}=application(asksMandate?'c121':'c0',held?[skill]:[]);
  assert.ok(T.bargain(w,r));
  const terms=asksMandate?{...r.terms,freedom:2,plan:'jeugd',horizon:'ontwikkeling',policy:'kas bewaken',
   style:'aanvallen',pay:Math.ceil(.8*r.terms.pay),years:2}:{...r.terms,years:3};
  assert.equal(T.propose(w,r,terms,asksMandate?'project':'none'),'');
  assert.equal(r.state,held?'Aanbod':'Tegenvoorstel');
  if(asksMandate){
   assert.equal(r.terms.freedom,held?2:1);assert.equal(r.terms.pay,terms.pay);
  }else{
   const first=structuredClone(r.terms),opinion=r.message;
   assert.equal(r.terms.years,3);
   assert.equal(T.propose(w,r,terms),'');
   assert.deepEqual(r.terms,first);assert.equal(r.message,opinion);
  }
  if(held)assert.match(r.message,/gaf de doorslag voor dit akkoord/);
 }
});
test('285 · Sterke resultaten zonder diploma wegen zwaarder dan een volledig gediplomeerde kandidaat na een slechte periode.',()=>{
 const record=net=>(w,team)=>{
  const games=14;
  H.me(w).record22=[{w:net>0?games:0,d:0,l:net<0?games:0,opposition:games*65}];
  w.track32.form.me=Array.from({length:games},()=>[0,team.id,'league',1,1,net,65,0,50]);
  R.invalidate(w);
 };
 assert.equal(application('c102',[],record(100)).r.state,'Uitnodiging');
 assert.equal(application('c102',all,record(-100)).r.state,'Afgewezen');
});
test('285 · Mijn resultaten kan alleen eerdere twijfel verminderen. De wedstrijdscore komt nooit twee keer in het contractvoorstel.',t=>{
 const quote=t.mock.method(D,'coachDeal21');
 function argue(team,games,net){
  const {w,r}=application(team,[],w=>{
   w.track32.form.me=Array.from({length:games},()=>[0,'c13','league',1,1,net,65,0,50]);
   R.invalidate(w);
  });
  assert.ok(T.bargain(w,r));
  const club=w.teams[team],coach=H.me(w),before=J.suitability(w,club,coach);
  const confidence=club.board20.skill;
  club.board20.skill=1;
  const neutral=J.suitability(w,club,coach);
  club.board20.skill=confidence;
  assert.equal(T.propose(w,r,{...r.terms},'results'),'');
  const adjustment=quote.mock.calls.at(-1).arguments[3];
  assert.ok(adjustment>=0&&adjustment<=Math.max(0,neutral-before)+1e-10);
  return adjustment
 }
 assert.equal(argue('c0',14,100),0);
 const few=argue('c3',7,100),more=argue('c3',14,100);
 assert.ok(few>0&&more>few);
 assert.equal(argue('c3',14,50),more);
});
test('2/285 · Een verlopen of ingetrokken studievoorstel overleeft het verdwijnen van de club niet.',()=>{
 for(const expired of [false,true]){
  const {w,r}=application('c0',[]);
  assert.ok(T.bargain(w,r));request(w,r);
  if(expired){w.day=r.until+1;T.expire(w);assert.equal(r.state,'Verlopen')}
  else assert.ok(T.respond(w,r,'decline'));
  assert.equal(r.study49,undefined);
  assert.deepEqual(E.current(w),[]);
  assert.ok(S.validWorld(w));
  // Isolate both validators after the employer has been archived.
  w.defunct22={c0:{name:w.teams.c0.name}};delete w.teams.c0;
  assert.ok(E.valid(w));assert.ok(T.validate(w));
 }
});
test('285 · Hetzelfde AI-bestuur en dezelfde AI-trainer. Werkervaring vermindert het diplomagewicht en resultaten kunnen de keuze omkeren.',()=>{
 const candidate='F23901-ENG-2';
 function consider(games,net,held){
  const w=structuredClone(sample),team=w.teams.c0;
  certify(w,candidate,held?['social']:[]);
  const coach=w.globe20.coaches.find(x=>x.id===candidate);
  if(games){
   coach.record22=[{w:net>0?games:0,d:net===0?games:0,l:net<0?games:0,opposition:games*50}];
   w.track32.form[candidate]=Array.from({length:games},()=>[0,'c13','league',1,1,net,50,0,50]);
   R.invalidate(w);
  }
  J.cover(w,team);
  const score=J.suitability(w,team,coach);
  assert.ok(M.coachReview(w,team,2,2,true));
  return {score,hired:team.boss20.id===candidate}
 }
 const first=consider(0,0,false),diploma=consider(0,0,true),neutral=consider(35,0,false),known=consider(35,0,true);
 assert.ok(!first.hired&&diploma.hired);
 assert.ok(!neutral.hired&&!known.hired);
 assert.ok(known.score>neutral.score);
 assert.ok(known.score-neutral.score<diploma.score-first.score);
 for(const held of [false,true]){
  assert.ok(consider(35,100,held).hired);
  assert.ok(!consider(35,-100,held).hired);
 }
});
test('2/285 · Dezelfde opleidingsaanvraag van AI en speler krijgt dezelfde reactie bij gelijke club, prestaties, vertrouwen en contract.',()=>{
 const world=C.createWorld('c0',23901);
 function compare(results,trust,cash){
  const w=structuredClone(world),team=w.teams.c0,candidate=w.globe20.coaches[0].id;
  if(cash!==undefined)team.cash=cash;
  const fixtures=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(team.id)).sort((a,b)=>a.day-b.day).slice(0,6);
  if(results){
   assert.equal(fixtures.length,6);
   w.day=fixtures.at(-1).day+1;
   for(const f of fixtures){
    f.trainers22={c0:'me'};
    f.sc=((results>0)===(f.h===team.id))?[1,0]:[0,1];
   }
  }
  w.private21.trust[team.id]=trust;
  // Same employer, CV, terms and results. The AI coach gets the same
  // trust in the council ledger. Private trust must not leak into it.
  const ai=structuredClone(w),other=ai.teams.c0;
  ai.unemployed20=structuredClone(sample.unemployed20);
  ai.globe20.coaches=ai.globe20.coaches.filter(b=>b.id!==candidate);
  other.boss20.id=candidate;
  other.boss20.deal21=ai.private21.contract;
  ai.private21.contract=null;
  ai.private21.trust[team.id]=-trust;
  other.council24={manager:candidate,trust:{[team.id]:trust},talks:[],promises:[],extra:{}};
  for(const f of ai.fixtures)if(f.trainers22?.c0==='me')f.trainers22.c0=candidate;
  const outcomes=[];
  for(const key of all)for(const [share,leave] of [[100,true],[50,false],[0,true]]){
   const human=E.offer(w,'me',key,share,leave),computed=E.offer(ai,candidate,key,share,leave);
   assert.deepEqual(computed,{...human,id:candidate});
   outcomes.push(human);
  }
  return outcomes
 }
 const start=compare(0,0),won=compare(1,0),lost=compare(-1,0);
 assert.ok(won[0].share>start[0].share&&start[0].share>lost[0].share);
 assert.ok(compare(1,6)[0].share>won[0].share);
 assert.ok(compare(-1,-6)[0].share<lost[0].share);
 const empty=compare(0,0,0);
 assert.equal(empty[0].share,0);assert.equal(empty[0].leave,true);
 assert.equal(empty[1].ok,false);
});
