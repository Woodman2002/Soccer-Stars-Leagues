import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_international:I,world_international_duty:D,core_formations:F,
 core_ai:A,core_match_stats:M,world_training:H,world_abroad:B,world_competitions:K,world_deals:L,talent29:Y,hall32}=await engine();
const id='nNED';
const byId=(w,uid)=>I.registered42(w).get(uid);
const keys=list=>list.map(x=>x.id);
const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function playDay(w,player,day){
 w.day=day;D.prepareDuty(w);
 const f=w.fixtures.find(g=>g.day===day&&g.type==='intl'&&[g.h,g.a].includes(id));
 const side=Number(f.a===id);
 const team=I.generateNational(w,id),t=w.teams[w.club],p=byId(w,player);
 const order=[player,...keys(team.roster).filter(k=>k!==player).slice(0,4)];
 assert.ok(C.nationalPlan44(w,f,order,F.forms.Breed,'Breed'));
 const before=p.life20?.countryMin21||0,caps=p.caps15||0;
 const own=p.seasonStats?.minutes||0;
 const m=A.simulate(C.matchFor(w,f));
 const i=m.teams[side].roster.findIndex(q=>q.id===player);
 assert.equal(i,0);
 const worked=M.minutes21(m,side,i);
 assert.ok(worked>0);
 assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
 assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
 assert.equal(p.life20.countryMin21,M.addMinutes21(before,worked));
 assert.equal(p.caps15,caps+1);
 assert.equal(p.seasonStats?.minutes||0,own);
 assert.ok(t.roster.includes(p)&&D.awayOnDuty(w,p));
 assert.equal(p.fit,m.teams[side].roster[i].fit);
 const after=p.fit;
 const expected=Math.min(100,after+H.health21.recovery(t,p,day,day+1,w));
 w.day=day+1;
 D.prepareDuty(w);D.prepareDuty(w);C.recover(w,t);
 assert.equal(p.fit,expected);
 console.log('PSV / Nederland',day,p.id,p.name,p.caps15,worked,after,expected);
}
test('X-25 · club én bond, afzeggingen, twee perioden met interlands en één uitgesteld competitieduel',async()=>{
 let w=C.createWorld('c0',23901);
 w.coach=id;hall32.sync(w);
 const roster=w.teams[w.club].roster;
 const own=roster.filter(p=>I.nation49(p)==='NED').slice(0,4);
 const other=I.eligibleNationals(w,id).filter(p=>!roster.includes(p)).slice(0,5);
 const selected=keys(own.concat(other)),uid=own[0].id;
 const initial=I.registered42(w).size;
 const match=w.fixtures.find(f=>f.type==='league'&&f.h===w.club&&f.day===34);
 // This controlled conflict tests an existing postponement mechanism.
 match.day=40;w.day=38;
 assert.ok(I.chooseNationals(w,id,selected));
 w.day=39;D.prepareDuty(w);D.prepareDuty(w);
 assert.deepEqual(w.nationalCamp.squads[id],selected);
 assert.ok(own.every(p=>D.awayOnDuty(w,p)));
 assert.ok(match.day>=46&&match.originalDay===40&&match.postponedFor===w.club);
 const planned=match.day;
 assert.equal(w.calls15.length,1);
 own[2].injuredUntil=45;other[4].suspended20=45;
 w=await reload(w);w.day=40;
 D.prepareDuty(w);D.prepareDuty(w);
 const squad=w.nationalCamp.squads[id];
 assert.equal(squad.length,9);
 assert.equal(new Set(squad).size,9);
 assert.equal(squad.filter(k=>!selected.includes(k)).length,2);
 for(const p of [own[2],other[4]])assert.ok(!squad.includes(p.id)&&!D.awayOnDuty(w,p));
 assert.equal(w.calls15[0].players.find(p=>p.id===own[2].id).hurt16,true);
 assert.equal(I.registered42(w).size,initial);
 playDay(w,uid,40);
 w=await reload(w);playDay(w,uid,43);
 w.day=45;D.prepareDuty(w);
 assert.ok(!D.awayOnDuty(w,byId(w,uid)));
 const postponed=w.fixtures.filter(f=>f.id===match.id);
 assert.equal(postponed.length,1);
 assert.equal(postponed[0].day,planned);
 assert.equal(w.calls15.length,1);
 w.day=67;assert.ok(I.chooseNationals(w,id,selected));
 w.day=68;D.prepareDuty(w);
 assert.equal(w.calls15.length,2);
 assert.ok(D.awayOnDuty(w,byId(w,uid)));
 playDay(w,uid,69);
 w.day=74;D.prepareDuty(w);
 assert.ok(!D.awayOnDuty(w,byId(w,uid)));
 assert.equal(byId(w,uid).caps15,3);
 assert.deepEqual(keys(w.teams[w.club].roster),keys(roster));
 assert.equal(I.registered42(w).size,initial);
 console.log('Eén verplaatsing',match.id,40,planned);
});

test('24-04 · gelijke kandidaten, andere vorm, fitheid, profiel of beschikbaarheid bij twee bonden',()=>{
 const w=C.createWorld(null,23901);
 for(const id of ['nNED','nPOR']){
  const pool=I.eligibleNationals(w,id).slice(0,10);
  assert.equal(pool.length,10);
  for(const p of pool){
   Object.assign(p,{power:75,aim:75,mass:75,stamina:75,profile:'Veelzijdig',fit:100,caps15:0});
   (p.life20??={}).form=0;
  }
  const picked=()=>I.generateNational(w,id,pool).roster;
  assert.equal(picked()[0],pool[0]);
  assert.ok(!picked().includes(pool[9]));
  pool[9].life20.form=2;
  assert.equal(picked()[0],pool[9]);
  pool[9].fit=35;
  assert.ok(!picked().includes(pool[9]));
  pool[9].fit=100;pool[9].life20.form=0;pool[9].profile='Afmaker';
  assert.equal(picked()[1],pool[9]);
  pool[9].injuredUntil=40;pool[0].suspended20=40;
  for(const p of [pool[0],pool[9]])assert.ok(!I.eligibleNationals(w,id).includes(p));
  w.day=40;
  for(const p of [pool[0],pool[9]])assert.ok(I.eligibleNationals(w,id).includes(p));
  w.day=0;
 }
});
test('24-04 · Portugal en Nederland, hoog en laag Elo omgedraaid en twee andere paspoorten bij identieke spelsituatie',()=>{
 const w=C.createWorld(null,23901);
 w.day=39;D.prepareDuty(w);w.day=40;D.prepareDuty(w);
 const f=w.fixtures.find(g=>g.day===40&&g.h==='nPOR'&&g.a==='nNED');
 const a=C.matchFor(w,f);
 // Change the historical ranking after squad selection, leaving the
 // players, manager, ball, recovery, side, seed and clock intact.
 w.elo.nPOR=1200;w.elo.nNED=2300;
 const b=C.matchFor(w,f);
 for(const [side,team] of b.teams.entries()){
  team.nat=side?'NCL':'BRA';
  for(const p of team.roster)p.nat=team.nat;
 }
 const capture=m=>({score:m.score,board:m.board,stats:m.stats,on:m.on,time:m.time17,
  players:m.teams.map(t=>t.roster.map(p=>[p.id,p.fit,p.effort21,p.impacts12]))});
 const first=capture(A.simulate(a)),second=capture(A.simulate(b));
 assert.deepEqual(first,second);
 console.log('Portugal – Nederland · dezelfde veldposities, wissels, score, minuten en belasting',first.score);
});

test('24-13 · uit de Japanse opleiding naar PSV tijdens de Azië Cup, met en zonder late afmelding',async()=>{
 const base=C.createWorld('c0',23901),jp='nJPN',uid='p1ph7o09-0';
 const school=B.employer42(base,'extJPN'),student=school.roster.find(p=>p.id===uid);
 assert.ok(student.young42);
 assert.equal(student.school29[0],school.id);
 assert.equal(student.nat,'JPN');assert.equal(I.nation49(student),'JPN');
 base.day=30;
 const offer=Y.ask(base,school,school,student,undefined,3);
 assert.equal(Y.offer(base,school,school,student,offer.weekly,offer.years,true),'');
 assert.ok(Y.conclude(base,school,student));
 assert.equal(student.school29[4],school.id);assert.ok(!student.young42);
 // Last three Japanese matches from the isolated S1 run in landstart49.
 // Replay two known results to set up a live final, without prescribing it.
 base.day=161;base.coach=jp;hall32.sync(base);
 const qf=K.fixture(base,162,jp,'nAUS','intl','Azië Cup',6,true);
 const sf=K.fixture(base,164,'nIRQ',jp,'intl','Azië Cup',7,true);
 const final=K.fixture(base,166,jp,'nUZB','intl','Azië Cup',8,true);
 const choices=[uid,...keys(I.eligibleNationals(base,jp)).filter(k=>k!==uid).slice(0,8)];
 assert.ok(I.chooseNationals(base,jp,choices));
 base.day=162;D.prepareDuty(base);
 assert.equal(I.generateNational(base,jp).roster[0],student);
 assert.ok(C.commitMatch(base,qf,[4,3],0));
 base.day=164;D.prepareDuty(base);
 const buyer=base.teams.c0,q=B.contract42(base,buyer,school,student,3);
 const bid={role:q.role,years:q.years,weekly:q.weekly,sign:q.fee,fee:B.quote42(base,school,student,buyer).ask};
 const answer=B.submit42(base,buyer,school,student,bid);
 assert.equal(answer.reason,'');assert.equal(answer.due,166);
 assert.ok(C.commitMatch(base,sf,[3,5],1));
 assert.ok(school.roster.includes(student)&&D.awayOnDuty(base,student));
 for(const injured of [false,true]){
  const branch=structuredClone(base);
  branch.day=165;
  if(injured)byId(branch,uid).injuredUntil=170;
  const w=await reload(branch);
  const former=B.employer42(w,'extJPN'),t=w.teams.c0,p=byId(w,uid);
  D.prepareDuty(w);assert.equal(D.awayOnDuty(w,p),!injured);
  w.day=166;D.prepareDuty(w);B.settle42(w);B.settle42(w);
  assert.ok(!former.roster.includes(p)&&t.roster.includes(p));
  assert.equal(w.foreignFlows42.filter(x=>x).length,1);
  assert.equal(I.nation49(p),'JPN');assert.equal(p.school29[0],former.id);
  assert.equal(I.generateNational(w,jp).roster.includes(p),!injured);
  const ids=w.nationalCamp.squads[jp];
  assert.equal(ids.length,9);assert.equal(ids.includes(uid),!injured);
  if(injured)assert.ok(ids.some(k=>!choices.includes(k)));
  const f=w.fixtures.find(g=>g.id===final.id);
  assert.ok(C.nationalPlan44(w,f,ids.slice(0,5),F.forms.Breed,'Breed'));
  const m=A.simulate(C.matchFor(w,f));
  assert.equal(m.teams[0].roster.some(x=>x.id===uid),!injured);
  assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
  I.afterInternational(w,166);
  assert.equal(w.winners['Azië Cup'],f.winner);
  const done=await reload(w),next=byId(done,uid);
  assert.ok(!D.awayOnDuty(done,next));
  assert.equal(next.caps15||0,injured?0:1);
  assert.equal(next.life20.countryMin21||0,injured?0:M.addMinutes21(0,M.minutes21(m,0,0)));
  assert.equal(next.injuredUntil===170,injured);
  assert.ok(done.teams.c0.roster.includes(next));
  console.log(next.name,'Japan naar PSV',bid.fee,bid.sign,'uitval',injured,'minuten',next.life20.countryMin21||0);
 }
});

test('24-11 · een vrijkomende bondscoachbaan geldt precies eenmaal, menselijke dubbelrol en vorig palmares blijven behouden',async()=>{
 const w=C.createWorld('c0',23901),jp=w.globe20.nations.nJPN;
 w.coach='nNED';hall32.sync(w);
 const former=jp.coach;
 former.age=96;
 w.day=172;w.finished=true;
 w.winners['Azië Cup']='nJPN';
 w.history=[{year:w.year,clubs:{},board:{trust:50}}];
 L.season20(w,{});hall32.sync(w);
 assert.notEqual(jp.coach.id,former.id);
 assert.equal(jp.until,w.year+4);
 const live=hall32.live(w);
 assert.ok(!live.has(former.id));
 assert.ok(!w.globe20.coaches.some(c=>c.id===jp.coach.id));
 const records=jp.history.filter(r=>r[0]===w.year);
 assert.equal(records.length,1);
 assert.equal(records[0][1],former.name);
 assert.ok(records[0][5].includes('Azië Cup'));
 const mandates=hall32.data(w).spells.filter(s=>!s.end);
 assert.deepEqual(mandates.filter(s=>s.c==='nJPN').map(s=>s.id),[jp.coach.id]);
 assert.deepEqual(new Set(mandates.filter(s=>s.id==='me').map(s=>s.c)),new Set(['c0','nNED']));
 const after=await reload(w);
 assert.equal(after.globe20.nations.nJPN.coach.id,jp.coach.id);
 assert.deepEqual(after.globe20.nations.nJPN.history,jp.history);
});

test('H-P14 · de acht bewaarde WK-data met drie tegen negen, per uitslag zonder speelminuten of Elo',()=>{
 // docs/archief/spelers44.md preserves date, availability and score.
 // Opponents and reasons for absence are controlled test inputs only.
 for(const year of [4,8]){
  const w=C.createWorld(null,23901),country='nNCL',dates=[40,43,69,97];
  w.year=year;w.fixtures=[];I.setupInternational(w);
  const pool=I.eligibleNationals(w,country),people=I.registered42(w).size;
  const opponents=w.natGroups.find(g=>g.includes(country)).filter(id=>id!==country);
  assert.equal(opponents.length,4);
  const elo=structuredClone(w.elo);
  w.fixtures=[];
  for(const [i,id] of opponents.entries())K.fixture(w,dates[i],i%2?id:country,i%2?country:id,'intl','Wereldkampioenschap',i,false,{group:0});
  for(const p of pool.slice(3))p.suspended20=98;
  for(const day of [39,40,43,68,69,96,97]){
   w.day=day;D.prepareDuty(w);
   const f=w.fixtures.find(g=>g.day===day);
   if(!f)continue;
   const side=Number(f.a===country);
   C.simulateFixture(w,f,true,I.callups(w));
   assert.deepEqual(f.forfeit14.available,side?[9,3]:[3,9]);
   assert.deepEqual(f.sc,side?[3,0]:[0,3]);
   assert.ok(pool.every(p=>!p.caps15&&!p.life20?.countryMin21));
   assert.deepEqual(w.elo,elo);
  }
  const rank=K.table([country,...opponents],w.fixtures,{}).find(r=>r.id===country);
  assert.deepEqual([rank.gp,rank.pts,rank.gf,rank.ga],[4,0,0,12]);
  w.day=98;D.prepareDuty(w);
  assert.equal(I.registered42(w).size,people);assert.equal(I.eligibleNationals(w,country).length,pool.length);
 }
});
