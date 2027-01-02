import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serialize,deserialize} from 'node:v8';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T,world_season_record:Y,core_match:M,core_clock:K,core_penalties:P}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_news:N,ui_match_effects:E,ui_fixture_report:Q,ui_shared:{byId}}=await engine('ui/game.js','ui/career.js');

// Use the real opening pair. Set the score one tick before each whistle.
// Let the match engine decide on extra time, a shootout and the winner.
const initial=serialize(C.createWorld('c32',23901));
function whistle(m,score){
 m.score=score.slice();m.clock.elapsed=K.boundary(m)-1;
 M.advanceAim(m,1);
}
function play(w,f,regular,extra){
 w.day=f.day;
 const m=C.matchFor(w,f);
 assert.deepEqual(m.teams.map(t=>t.id),[f.h,f.a]);
 E.describe23(m,f);
 m.half=2;whistle(m,regular);
 if(extra){
  for(const half of [3,4]){
   assert.equal(m.phase,'break');M.resumeHalf(m);assert.equal(m.half,half);
   whistle(m,half===3?regular:extra);
  }
  if(m.phase==='penalties'){
   for(let i=0;i<100&&m.phase!=='done';i++)P.automateSeries(m);
   assert.equal(m.resolution,'Strafschoppen');
  }
 }
 assert.equal(m.phase,'done');
 return m;
}
function publish(w,f,m){
 assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
 assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
 const messages=w.news.filter(n=>n.match32===f.id);
 assert.equal(messages.length,1);
 const articles=N.events(w).filter(e=>e.link==='report:'+f.id);
 assert.equal(articles.length,1);
 return [messages[0].msg,articles[0].title];
}
function firstLeg(){
 const w=deserialize(initial);
 const [first,second]=w.fixtures.filter(f=>f.type==='wait'&&[f.h,f.a].includes(w.club));
 assert.equal(second.leg,first.id);
 const m=play(w,first,[1,3]);
 const title='MVV Maastricht 1–3 Helmond Sport';
 assert.deepEqual(publish(w,first,m),[title,title]);
 assert.equal(first.outcome,undefined);
 return [w,second];
}
for(const [description,regular,extra,aggregate,winner] of [
 ['Helmond verliest de return en wint het tweeluik',[3,4],null,[6,5],0],
 ['Helmond wint de return na verlenging',[1,3],[4,3],[7,4],0],
 ['MVV wint na verlenging ook het tweeluik',[1,3],[1,4],[4,5],1],
 ['strafschoppen blijven gescheiden van de gelijke totaalscore',[1,3],[2,4],[5,5],null]
])test('Wachtkamer · '+description,()=>{
 const [w,f]=firstLeg();
 // Trigger the regular derby article to test its link after rollover.
 w.globe20.rivals[[f.h,f.a].sort().join('/')]={base:0,n:6};
 const m=play(w,f,regular,extra);
 assert.deepEqual(m.agg,[3,1]);
 assert.deepEqual(m.score,extra||regular);
 if(winner!==null)assert.equal(m.winner,winner);
 else assert.equal(m.winner,Number(m.series.goals[1]>m.series.goals[0]));
 const name=m.teams[m.winner].name,label=name+' wint het tweeluik';
 assert.equal(E.resultMoment(m),label);
 assert.ok(E.context23(m).includes('Totaal '+aggregate.join('–')));
 assert.ok(E.context23(m).includes(label));
 if(extra&&!m.series)assert.ok(E.context23(m).includes('Na verlenging'));
 // An older live save can still contain the old commentary at commit.
 m.outcomes=m.teams.map(t=>t.name+' wint het beslissende duel');
 const titles=publish(w,f,m);
 assert.equal(f.winner,m.teams[m.winner].id);
 assert.equal(T.waitOrder21(w,f.code)[0],f.winner);
 assert.deepEqual(f.aggregate,aggregate);
 assert.equal(f.outcome,label);
 const duel='Helmond Sport '+m.score.join('–')+' MVV Maastricht';
 const after=m.resolution==='Verlenging'?' (na verlenging)':'';
 const series=m.series?' · strafschoppen '+m.series.goals.join('–'):'';
 const title=duel+after+' · totaal '+aggregate.join('–')+series+' · '+label;
 assert.deepEqual(titles,[title,title]);
 const pulse=w.teams[f.a].pulse49.at(-1);
 assert.deepEqual(pulse.slice(5,8),[f.h,m.score[1],m.score[0]]);
 assert.equal(w.globe20.clubs[f.a].w,Number(m.score[1]>m.score[0]));
 const saved=Y.scoreRecord(JSON.parse(JSON.stringify(Y.compactResult(f))));
 assert.equal(C.waitOutcome49(saved,w.teams[saved.winner].name),label);
 assert.deepEqual(saved.aggregate,aggregate);
 if(m.series)assert.deepEqual(saved.pens,m.series.goals);
 assert.equal(C.waitOutcome49({...saved,forfeit14:{reason:'Tekort'}},name),'');
 assert.equal(C.waitOutcome49(saved,undefined),'');
 if(!extra){
  const before=JSON.stringify(f);
  w.year++;w.day=0;w.fixtures=[];
  for(const compact of [false,true]){
   w.history=[{year:1,clubs:{[f.h]:{},[f.a]:{}},reports:compact?[]:[f],scores:compact?[Y.compactResult(f)]:[]}];
   const old=N.events(w).filter(e=>e.year===1&&e.date===f.day&&e.kind==='Competitie');
   assert.equal(old.length,1);
   assert.equal(old[0].title,title);
   assert.equal(old[0].link,compact?'archscore:1:0':'oldreport:1:0');
  }
  assert.equal(JSON.stringify(f),before);
  const goals=[0,1,0,1,0,1,1].map(side=>({side}));
  Object.assign(goals.at(-1),{player:'Jan',time:'90+1′'});
  assert.match(N.details32({...f,goals}),/winnende goal van Jan in de return op 90\+1′/);
 }
});

test('Een enkel beslissingsduel houdt zijn eigen tekst, ook na strafschoppen',()=>{
 for(const penalties of [false,true]){
  const w=deserialize(initial);
  const f=T.fixture(w,158,'c33','c32','decider','Nederland',0,true,{tie21:true});
  const m=penalties?play(w,f,[1,1],[2,2]):play(w,f,[2,1]);
  const label=m.teams[m.winner].name+' wint het beslissende duel';
  assert.equal(E.resultMoment(m),label);
  assert.doesNotMatch(E.context23(m),/tweeluik|totaal/i);
  const [message,article]=publish(w,f,m);
  assert.equal(f.outcome,label);
  const score='Helmond Sport '+m.score.join('–')+' MVV Maastricht';
  assert.equal(message,score+(penalties?' · '+f.pens.join('–')+' na strafschoppen · '+label:''));
  assert.equal(article,score+(penalties?' · strafschoppen '+f.pens.join('–'):''));
 }
});

test('Een verlenging blijft in het verslag en de beknopte uitslag, zonder die bij oude rijen aan te nemen',()=>{
 const [w,f]=firstLeg();
 const m=play(w,f,[1,3],[4,3]);
 publish(w,f,m);
 const row=JSON.parse(JSON.stringify(Y.compactResult(f)));
 assert.equal(Y.scoreRecord(row).resolution,'Verlenging');
 const old=structuredClone(row);old[12]=old[12].slice(0,5);
 assert.equal(Y.scoreRecord(old).resolution,undefined);
 assert.equal(Y.scoreRecord(old.slice(0,8)).resolution,undefined);
 assert.deepEqual(Y.scoreRecord(old).aggregate,[7,4]);
 assert.equal(Y.scoreRecord(old).winner,f.winner);
 // Close a reduced season, keeping the real pair as the only played games.
 w.day=172;w.finished=true;w.fixtures=w.fixtures.filter(x=>x.sc);
 for(const country of Object.keys(T.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>T.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 const report=JSON.parse(JSON.stringify(w.history[0].reports.find(x=>x.id===f.id)));
 assert.equal(report.resolution,'Verlenging');
 assert.deepEqual(report.sc,[4,3]);
 assert.deepEqual(report.aggregate,[7,4]);
 assert.equal(report.outcome,'Helmond Sport wint het tweeluik');
});

test('Een ouder wedstrijdverslag gebruikt de vastgelegde winnaar en laat de bron intact',()=>{
 const teams=[byId.c33,byId.c32],names=teams.map(t=>t.name);
 const f={type:'wait',h:'c33',a:'c32',leg:'eerste',winner:'c33',sc:[3,4],aggregate:[6,5],
  outcome:'Helmond Sport wint het beslissende duel'};
 const html=Q.score49(Object.freeze(f),names,teams);
 assert.ok(html.includes('3 – 4')&&html.includes('Tweeluik 6–5'));
 assert.ok(html.includes('Helmond Sport wint het tweeluik'));
 assert.doesNotMatch(html,/beslissende duel/);
 const penalties={...f,winner:'c32',aggregate:[5,5],sc:[2,4],pens:[2,3],outcome:undefined};
 const series=Q.score49(penalties,names,teams);
 assert.ok(series.includes('Tweeluik 5–5')&&series.includes('2–3 na strafschoppen'));
 assert.ok(series.includes('MVV Maastricht wint het tweeluik'));
 assert.doesNotMatch(Q.score49({...penalties,winner:null},names,teams),/wint/);
 assert.doesNotMatch(Q.score49({...f,forfeit14:{}},names,teams),/wint/);
 const single={...f,type:'decider',leg:undefined,aggregate:undefined,sc:[3,1]};
 assert.ok(Q.score49(single,names,teams).includes(f.outcome));
});
