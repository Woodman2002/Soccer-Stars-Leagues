import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,core_match:M,core_match_stats:S}=await engine('world/game-worker.js');
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:storage,ui_statistics:stats,ui_player_profile:profile,ui_transfer_terms:terms}=await engine('ui/game.js','ui/month.js');
const world=C.createWorld('c0',4231);
const [home,away]=[world.teams.c0,world.teams.c1];

test('alle kloklengtes, vroege wissel en invalbeurt van één tick in verlenging',()=>{
  for(const perHalf of [6,10,16,20,25]) {
    const m=M.createMatch(home,away,{perHalf,first:0,ko:true});
    const regular=m.clock.regular, tick=90/regular;
    m.clock.elapsed=1;
    assert.ok(M.substitute(m,0,0,5));
    m.clock.elapsed=regular*4/3-1;
    m.half=4;
    assert.ok(M.substitute(m,0,1,6));
    m.clock.elapsed++;
    const report=S.report21(m);
    for(const [i,minutes] of [[0,tick],[1,120-tick],[2,120],[5,120-tick],[6,tick]]){
      const row=report.rows.find(x=>x.s===0&&x.i===i);
      assert.equal(row.minutes,minutes);
      assert.equal(C.usage14.clock(m,0,i).minutes,minutes);
    }
    assert.deepEqual(S.unpackReport23(S.packReport23(report)),JSON.parse(JSON.stringify(report)));
  }
});

test('clubminuten uit meerdere wedstrijden in rapport, seizoen, contract, ontwikkeling en loopbaan',()=>{
  const w=structuredClone(world), t=w.teams.c0, opp=w.teams.c1, p=t.roster[0];
  const base=w.fixtures.find(f=>f.type==='league'&&f.h===t.id);
  for(let j=0;j<3;j++){
    const f={...base,id:'minutes-'+j,h:t.id,a:opp.id};
    w.fixtures.push(f);
    const m=M.createMatch(t,opp,{perHalf:6,first:0});
    m.clock.elapsed=1571;
    assert.ok(M.substitute(m,0,0,5));
    m.clock.elapsed=m.clock.regular;
    assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[t,opp]));
    assert.equal(C.commitMatch(w,f,[0,0],null,m,null,[t,opp]),false);
  }
  const exact=1571*3/80;
  const values={clock:C.usage14.summary(w,p).minutes,season:p.seasonStats.minutes,
    history:p.life20.years.at(-1)[4],career:p.life20.min,role:p.mood17.minutes,
    detail:p.life20.detail21[0][5]/10,coached:p.growth12.coached};
  console.log('3 × 1571 ticks (60 seconden)',values);
  assert.deepEqual(values,Object.fromEntries(Object.keys(values).map(k=>[k,exact])));
  assert.equal(p.med12.recent[0].minutes,1571/80);
  assert.equal(D.develop12(w,t,p).minutes,exact);
  assert.match(stats.careerRows21(p.life20),/Minuten<b>58,9</);
  assert.match(profile.season12(w,p),/58,9′ club/);
  assert.match(terms.mood17(w,p),/58,9 min dit seizoen bij deze club/);
  assert.equal(storage.validWorld(w),true);
});

test('beloften worden op werkelijke tijd beoordeeld, ook vlak onder en boven de grens',()=>{
  for(const [kind,goal,values,kept] of [
    ['minutes',60,[19.8,19.8,19.8],false],['minutes',60,[19.2,19.4,21.4],true],
    ['recover',45,[45.0125],false],['recover',45,[45],true]
  ]){
    const w=structuredClone(world), t=w.teams.c0,p=t.roster[0];
    p.mood17.promise20={kind,goal,total:0,left:values.length,hard:true,coach:t.boss20.id,start:0,season:1};
    for(const minutes of values)D.track17(w,t,p,minutes/90,90);
    assert.equal(p.rel21.review.kept,kept,p.rel21.review.reason);
  }
});

test('contractbonus en beoordeling een tick onder, op en boven de drempel',()=>{
  const w=structuredClone(world), t=w.teams.c0,p=t.roster[0];
  p.terms20={appearance:31};
  for(const ticks of [1599,1600,1601,2399,2400,2401]){
    const m=M.createMatch(t,away,{perHalf:6,first:0});
    m.clock.elapsed=ticks;
    assert.ok(M.substitute(m,0,0,5));
    m.clock.elapsed=m.clock.regular;
    const row=S.report21(m).rows.find(x=>x.id===p.id);
    assert.equal(row.grade==null,ticks<2400);
    const cash=t.cash;
    D.record20(w,t,p,{type:'league',sc:[0,0]},m,0,0);
    assert.equal(t.cash,cash-(ticks<1600?0:31));
  }
  assert.equal(S.minuteText21(1599/80),'bijna 20');
  assert.equal(S.minuteText21(2399/80),'bijna 30');
  assert.equal(S.minuteText21(1/400),'<0,1');
  assert.equal(S.minuteText21(45.0125),'ruim 45');
  assert.equal(S.minuteText21(45+1e-13),'45');
  assert.equal(S.minuteText21(undefined),'–');
});

test('blessure, noodwissel, vermoeidheid en onderbroken belofte',()=>{
  const w=structuredClone(world), t=w.teams.c0, opp=w.teams.c1, p=t.roster[0];
  const m=M.createMatch(t,opp,{perHalf:6,first:0});
  m.clock.elapsed=1571;
  p.mood17.promise20={kind:'minutes',goal:150,total:0,left:3,coach:t.boss20.id,start:0,season:1};
  m.injuries21=[{s:0,id:0,days:12,severity:3,kind:'Enkelbandletsel'}];
  M.injured21(m);
  const into=m.on[0][0];
  assert.ok(into>=5);
  m.clock.elapsed=m.clock.regular;
  const played=1571/80;
  assert.deepEqual(C.usage14.clock(m,0,0),{minutes:played,available:played,duration:90,forced:true});
  assert.equal(S.minutes21(m,0,into),90-played);
  const f=w.fixtures.find(x=>x.type==='league'&&x.h==='c0');
  f.a=opp.id;
  assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[t,opp]));
  assert.equal(p.mood17.promise20.left,3);
  assert.equal(p.mood17.promise20.interrupted14,true);
  assert.equal(p.mood17.minutes,played);
  assert.equal(p.med12.recent[0].minutes,played);
  assert.equal(p.fit,m.teams[0].roster[0].fit);
  assert.equal(p.med12.injuries[0].days,12);
  assert.equal(p.life20.min,played);
  assert.equal(C.usage14.summary(w,p).forced,1);
});

test('een gewijzigde rustopstelling telt pas na hervatten, ook na tussentijds bewaren',()=>{
  const m=M.createMatch(home,away,{perHalf:20,first:0});
  m.clock.elapsed=m.clock.regular/2;
  m.phase='break';
  assert.ok(M.substitute(m,0,0,5));
  assert.equal(S.minutes21(m,0,0),45);
  assert.equal(S.minutes21(m,0,5),0);
  const saved=structuredClone(m);
  M.resumeHalf(saved);
  saved.clock.elapsed+=7;
  assert.equal(S.minutes21(saved,0,0),45);
  assert.equal(S.minutes21(saved,0,5),7/320);
});

test('interlandminuten blijven gescheiden van club en bonus',()=>{
  const w=structuredClone(world), f=w.fixtures.find(x=>x.type==='intl');
  const teams=C.matchTeams(w,f), t=teams[0],p=t.roster[0];
  const m=M.createMatch(...teams,{perHalf:10,first:0});
  const club=Object.values(w.teams).find(t=>t.roster.includes(p));
  const cash=club?.cash;
  p.terms20={appearance:31};
  m.clock.elapsed=4173;
  assert.ok(M.substitute(m,0,0,5));
  m.clock.elapsed=m.clock.regular;
  assert.ok(C.commitMatch(w,f,[0,0],null,m,null,teams));
  const actual=4173/160;
  assert.equal(p.caps15,1);
  assert.equal(p.life20.countryMin21,actual);
  assert.equal(p.life20.detail21[0][5]/10,actual);
  assert.equal(p.growth12.intl,actual);
  assert.equal(p.life20.min,0);
  assert.equal(C.usage14.summary(w,p).minutes,0);
  assert.equal(club?.cash,cash);
});

test('speler wisselt halverwege het seizoen van club en houdt zijn totale speeltijd',()=>{
  const w=structuredClone(world), first=w.teams.c0,second=w.teams.c2,opp=w.teams.c1,p=first.roster[0];
  for(const [t,ticks] of [[first,1599],[second,2321]]){
    if(t===second){
      first.roster.shift();second.roster.unshift(p);
      D.recordDeal(w,p,first.id,second.id,0,'Transfer');
      D.reset17(p,4,second.id,w.year);
    }
    const m=M.createMatch(t,opp,{perHalf:6,first:0});
    m.clock.elapsed=ticks;
    assert.ok(M.substitute(m,0,0,5));
    m.clock.elapsed=m.clock.regular;
    const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id);
    f.a=opp.id;
    assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[t,opp]));
    assert.equal(C.usage14.summary(w,p,w.year,t.id).minutes,ticks/80);
    assert.equal(p.life20.years.at(-1)[4],ticks/80);
    assert.equal(p.mood17.minutes,ticks/80);
  }
  assert.equal(p.life20.min,49);
  assert.equal(C.usage14.summary(w,p).minutes,49);
  assert.equal(p.seasonStats.minutes,49);
  assert.equal(D.develop12(w,second,p).minutes,49);
});

test('eenmalig herstel uit dezelfde klok, oude waarden bij ontbrekende of onvolledige meting en back-up',async()=>{
  const w=structuredClone(world), t=w.teams.c0, opp=w.teams.c1,p=t.roster[0];
  const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id);
  f.a=opp.id;
  const m=M.createMatch(t,opp,{perHalf:6,first:0});
  m.clock.elapsed=1571;
  assert.ok(M.substitute(m,0,0,5));
  m.clock.elapsed=m.clock.regular;
  assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[t,opp]));
  delete w.clockMinutes32;
  p.mood17.minutes=p.life20.min=p.life20.years[0][4]=20;
  p.life20.detail21[0][5]=196;
  for(const kind of ['missing','other','partial']){
    const legacy=structuredClone(p);
    if(kind==='missing')delete legacy.usage14;
    if(kind==='other')for(const r of legacy.usage14.rows)r[1]='c283';
    if(kind==='partial')for(const r of legacy.usage14.rows)r[10]=0;
    const snap=structuredClone(legacy);
    C.usage14.reconcile(legacy);
    assert.deepEqual(legacy,snap);
  }
  const old=await storage.readBackupFile(await storage.backupFile(w));
  assert.ok(storage.validWorld(old));
  D.init20(old);
  const fresh=old.teams.c0.roster[0], full=1571/80;
  assert.equal(fresh.life20.min,full);
  assert.equal(fresh.life20.detail21[0][5]/10,full);
  assert.equal(fresh.mood17.minutes,full);
  const snapshot=JSON.stringify(fresh);
  D.init20(old);
  assert.equal(JSON.stringify(fresh),snapshot);
  const restored=await storage.readBackupFile(await storage.backupFile(old));
  assert.ok(storage.validWorld(restored));
  assert.equal(JSON.stringify(restored.teams.c0.roster[0]),snapshot);
  for(const bad of [NaN,-.05,Infinity,'19.6']){
    restored.teams.c0.roster[0].mood17.minutes=bad;
    assert.equal(storage.validWorld(restored),false);
  }
});

test('lopende minutenbelofte uit 32.1 vereist alle gemeten duels en het oorspronkelijke totaal',async()=>{
  const w=structuredClone(world),t=w.teams.c0,p=t.roster[0];
  assert.ok(D.relations21.pact(w,t,p,'minutes'));
  assert.equal(p.mood17.promise20.goal,192);
  function play(save,ticks){
    const team=save.teams.c0;
    const f=save.fixtures.filter(x=>x.type==='league'&&x.h===team.id&&x.day>save.day).sort((a,b)=>a.day-b.day)[0];
    save.day=f.day;
    const opp=save.teams[f.a];
    const m=M.createMatch(team,opp,{perHalf:6,first:0});
    m.half=2;
    m.clock.elapsed=ticks;
    assert.ok(M.substitute(m,0,0,5));
    m.clock.elapsed=m.clock.regular;
    assert.ok(C.commitMatch(save,f,[0,0],null,m,null,[team,opp]));
  }
  play(w,5104);
  play(w,5104);
  assert.equal(p.mood17.promise20.total,127.6);
  delete w.clockMinutes32;
  p.mood17.promise20.total=p.mood17.minutes=p.life20.min=p.life20.years[0][4]=128;
  for(const kind of ['partial','different','revised','prior']){
    const legacy=structuredClone(p);
    if(kind==='partial')legacy.usage14.recent.shift();
    if(kind==='different')legacy.mood17.promise20.total=127;
    if(kind==='revised')legacy.mood17.promise20.revised14=true;
    if(kind==='prior')legacy.mood17.promise20.day14=legacy.usage14.recent[0][3]+1;
    const before=structuredClone(legacy.mood17.promise20);
    C.usage14.reconcile(legacy);
    assert.deepEqual(legacy.mood17.promise20,before);
  }
  const loaded=await storage.readBackupFile(await storage.backupFile(w));
  D.init20(loaded);
  const restored=loaded.teams.c0.roster[0];
  assert.equal(restored.mood17.promise20.total,127.6);
  play(loaded,5120);
  assert.equal(restored.mood17.minutes,191.6);
  assert.equal(restored.rel21.review.kept,false);
  assert.equal(restored.rel21.review.reason,'191,6 van 192 min');
});

test('controle van open minutenafspraken behoudt oude velden en weigert ongeldige tellers',async()=>{
  const w=structuredClone(world),t=w.teams.c0,p=t.roster[0],m=p.mood17;
  assert.ok(D.relations21.pact(w,t,p,'minutes'));
  const active=m.promise20;
  const old={kind:'minutes',goal:192,total:128,left:1,hard:true,coach:t.boss20.id,start:0,season:1};
  for(const valid of [active,old,{...old,total:127.6},{...active,left:4,revised14:true},
    {left:2,total:.75},{kind:'start',left:3,total:0,goal:1}]){
    m.promise20=valid;
    assert.ok(storage.validWorld(w));
  }
  for(const key of ['total','goal','left']){
    const invalid=[-1,'12',null,NaN,Infinity,undefined];
    if(key!=='total')invalid.push(0);
    if(key==='left')invalid.push(1.5);
    for(const bad of invalid){
      m.promise20={...old,[key]:bad};
      assert.equal(storage.validWorld(w),false,key+' = '+bad);
    }
  }
  m.promise20={...old,total:'12'};
  const data=await storage.readBackupFile(await storage.backupFile({format:'ssl-backup-1',w}));
  assert.throws(()=>storage.importBackup(data,'ssl-test'),/Ongeldige carrière/);
});

test('prijzenkast bewaart ook nabij de afrondingsgrens de exacte minuten',()=>{
  const w=structuredClone(world),t=w.teams.c0,opp=w.teams.c1,p=t.roster[0];
  const f=w.fixtures.find(x=>x.type==='league'&&x.h==='c0');
  f.a=opp.id;
  const m=M.createMatch(t,opp,{perHalf:25,first:0});
  m.clock.elapsed=7979;
  assert.ok(M.substitute(m,0,0,5));
  m.clock.elapsed=m.clock.regular;
  m.playerEvents[0][0]={goals:1};
  assert.ok(C.commitMatch(w,f,[1,0],0,m,null,[t,opp]));
  const awards={};
  D.awards21(w,awards,[],{});
  const scorer=Object.values(awards.groups21)[0].goals[0];
  assert.equal(scorer[6],7979/400);
  assert.equal(S.minuteText21(scorer[6]),'19,9');
});
