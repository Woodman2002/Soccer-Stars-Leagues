import {engine} from './bundle.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {world_career:C,world_board:B,world_deals:D,world_competitions:K,world_finance:F,
 world_prestige:P,world_season_record:S,world_coach_market:M}=await engine();
const sample=C.createWorld('c0',23901);
function duel(kind='double',type='league'){
 const w=structuredClone(sample),t=w.teams.c0,r=w.teams.c1;
 w.day=27;
 const f=K.fixture(w,w.day,t.id,r.id,type,type==='euro'?'0':t.country+'/0');
 if(kind==='play'){f.sc=[0,0];f.winner=null}
 else{
  for(const a of kind==='double'?[t,r]:[kind==='win'?r:t]){
   for(const p of a.roster.slice(4))p.suspended20=40;
  }
  const m=C.matchFor(w,f);
  assert(m.forfeit14);assert(C.commitMatch(w,f,m.score,m.winner,m));
  assert.equal(!!f.forfeit14.double,kind==='double');
  // Isolate the assessment of the result from the next date's availability.
  for(const a of [t,r])for(const p of a.roster)delete p.suspended20;
 }
 return {w,t,r,f};
}
test('K06 · 0–0 zonder twee geldige vijftallen verdient geen thuispunt of verdedigend doel',()=>{
 for(const kind of ['play','win','loss','double']){
  const {w,t,f}=duel(kind);
  t.assignment.goals=['home','clean','wins'].map(type=>({type,target:1,weight:1,label:type}));
  const q=B.boardReport(w);
  const pts=kind==='play'?1:kind==='win'?3:0;
  console.log(kind,q.points,q.goals.map(x=>x.value));
  assert.equal(q.points.at(-1),pts);
  assert.deepEqual(q.goals.map(x=>x.value),[pts,+(kind==='play'),+(kind==='win')]);
  f.withdrawn22=true;
  assert.equal(B.boardReport(w).played,0);
 }
});
test('K06 · een dubbel verstek heeft in de begroting dezelfde vormwaarde als verlies',()=>{
 const form=kind=>{const {w,t}=duel(kind);return F.wagePlan10(w,t).outlook.form};
 const xs=['win','play','double','loss'].map(form);
 console.log('vorm',xs);
 assert(xs[0]>xs[1]&&xs[1]>xs[3]);assert.equal(xs[2],xs[3]);
});
test('K06 · een dubbel verstek levert in het live- en compacte prestigeoverzicht nul Europese groepspunten op',()=>{
 for(const k of ['play','double']){
  const {w,t,r,f}=duel(k,'euro');
  const expected=k==='play'?1:0;
  for(const a of [w,{reports:[f]},{scores:[S.compactResult(f)]},JSON.parse(JSON.stringify(w))]){
   const result=P.results(a);
   assert.equal(result[t.id].points,expected);
   assert.equal(result[r.id].points,expected);
  }
  t.assignment.goals=[{type:'continental',target:1,weight:1}];
  assert.equal(B.boardReport(w).goals[0].value,expected);
 }
});
test('K05 · de trainer telt dezelfde geschorsten en tijdelijke plaatsen als de registratie',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=17;t.roster.length=6;
 const a=t.roster[4],b=t.roster[5];
 a.suspended20=18;b.coverSlot=0;
 assert.match(M.coachForecast22(w,t).preview,/4 beschikbare spelers/);
 w.day++;assert.match(M.coachForecast22(w,t).preview,/5 spelers zijn nu beschikbaar/);
});
test('K06 · eigenaar en trainer krijgen na dubbel verlies dezelfde uitslag en reden',()=>{
 const {w,t,f}=duel('double');
 const c=w.teams.c1;
 w.owner21={active:c.id,talks:[],portfolio:{}};
 c.policy21={goal:'Handhaving',relation:50};
 assert.match(D.talkOwner21(w,c,'result'),/^0 punten/);
 assert.ok(M.coachForecast22(w,c).report.includes(f.forfeit14.reason));
});
