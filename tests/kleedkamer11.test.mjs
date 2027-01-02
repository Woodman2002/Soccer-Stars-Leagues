import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_loans:L,world_storage:S,core_players:Q}=await engine('ui/game.js','ui/career.js');
const R=D.relations21, sample=C.createWorld('c134',23901);
const backup=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function club(){
 const w=structuredClone(sample),t=w.teams[w.club];
 for(const p of t.roster)R.ensure(w,t,p);
 return {w,t};
}
test('197 · De band met een geblesseerde ploeggenoot blijft bestaan. Een oud nummer van een vertrokken speler verklaart geen huidige tevredenheid.',()=>{
 const {w,t}=club(),[p,friend,rival]=t.roster;
 const r=p.rel21,base=R.satisfaction(t,p);
 r.mate=friend.id;
 const withFriend=R.satisfaction(t,p);
 assert.ok(withFriend>base);
 friend.injuredUntil=w.day+8;
 assert.equal(R.satisfaction(t,p),withFriend);
 r.mate=w.teams.c0.roster[0].id;
 const before=structuredClone(r);
 assert.equal(R.satisfaction(t,p),base);
 assert.doesNotMatch(R.summary(w,t,p).reasons.join(' '),/Goede band/);
 assert.deepEqual(r,before);
 r.rival=rival.id;
 assert.ok(R.satisfaction(t,p)<base);
 r.rival=w.teams.c1.roster[0].id;
 r.ask='conflict';
 assert.equal(R.satisfaction(t,p),base);
 const expected=Math.round(Math.max(0,r.feel-4*D.persona20(p).loyal));
 R.day(w);
 assert.equal(r.feel,expected);
 R.day(w);
 assert.equal(r.feel,expected);
 assert.equal(r.mate,undefined);
 assert.equal(r.rival,undefined);
 assert.equal(r.ask,undefined);
 assert.equal(R.answer(w,t,p,'mediate'),null);
});
test('197 · Echte huur en terugkeer van Nwosu. Geen actuele frictie, begeleiding of vriendschap uit een andere kleedkamer.',async()=>{
 const {w,t}=club(),s=w.teams.c17,p=s.roster.find(a=>a.name==='Tariq Nwosu');
 t.pending22=true;t.roster.length=4;t.search28={[p.id]:[s.id,26]};
 w.fixtures=w.fixtures.filter(f=>![f.h,f.a].includes(t.id));
 delete w.invitation;
 w.day=w.prepared=17;
 const prior=s.roster.filter(a=>a!==p),original=p.mood17.role;
 R.ensure(w,s,prior[0]).mate=p.id;
 const feelings=prior[0].rel21.feel;
 const other=R.ensure(w,s,prior[1]);
 other.rival=p.id;other.ask='conflict';
 const junior=R.ensure(w,s,prior[2]);
 junior.mentor=p.id;
 D.track17(w,s,prior[2],.5,90);
 const delivered=structuredClone(prior[2].growth12.mentor49);
 assert.ok(delivered?.[0]>0);
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(prior[0].rel21.mate,undefined);
 assert.equal(prior[0].rel21.feel,Math.round(Math.max(0,feelings-4*D.persona20(prior[0]).loyal)));
 assert.equal(other.rival,undefined);
 assert.equal(other.ask,undefined);
 assert.equal(junior.mentor,undefined);
 assert.deepEqual(prior[2].growth12.mentor49,delivered);
 const [one,two,three,four]=t.roster;
 one.rel21.mate=p.id;two.rel21.rival=p.id;two.rel21.ask='conflict';three.rel21.mentor=p.id;
 four.rel21.mate=p.id;four.rel21.ask='extend';
 for(const state of [w,await backup(w)]){
  const u=state.teams[t.id],v=state.teams[s.id];
  state.day=85;L.finishShort42(state);
  assert.ok(u.roster.some(x=>x.id===p.id));
  state.day=86;L.finishShort42(state);
  assert.ok(!u.roster.some(x=>x.id===p.id));
  const returned=v.roster.filter(x=>x.id===p.id);
  assert.equal(returned.length,1);
  assert.equal(returned[0].mood17.role,original);
  assert.equal(returned[0].rel21.club,s.id);
  for(const x of [...u.roster,...v.roster])for(const key of ['mate','mentor','rival'])
   assert.notEqual(x.rel21?.[key],p.id);
  assert.equal(u.roster[1].rel21.ask,undefined);
  assert.equal(u.roster[3].rel21.ask,'extend');
  assert.deepEqual(v.roster.find(x=>x.id===prior[2].id).growth12.mentor49,delivered);
 }
});
test('197 · Geslaagde bemiddeling beëindigt hetzelfde wederzijdse conflict bij beide spelers, met behoud van andere vragen',()=>{
 for(const ask of ['conflict','extend']){
  const {w,t}=club(),[p,q]=t.roster.toSorted((x,y)=>D.persona20(y).pro-D.persona20(x).pro);
  p.life20.trust=100;
  p.rel21.rival=q.id;q.rel21.rival=p.id;
  p.rel21.ask='conflict';q.rel21.ask=ask;
  assert.match(R.answer(w,t,p,'mediate'),/spreek het uit/);
  assert.equal(p.rel21.rival,undefined);assert.equal(q.rel21.rival,undefined);
  assert.equal(p.rel21.ask,undefined);assert.equal(q.rel21.ask,ask==='conflict'?undefined:ask);
 }
});
test('190–191 · Derde aanvoerder, dubbel benoemen, plaatswisseling en hervatten. De band laat rating en afgesproken rol intact.',async()=>{
 const {w,t}=club(),[a,b,c,...rest]=t.roster;
 const roles=t=>t.roster.map(x=>[x.id,Q.overall(x),x.mood17.role]);
 const original=roles(t);
 assert.ok(R.appoint(w,t,a,1));assert.ok(R.appoint(w,t,b,2));assert.ok(R.appoint(w,t,c,3));
 assert.equal(R.appoint(w,t,a,1),false);
 assert.equal(R.appoint(w,t,w.teams.c0.roster[0],1),false);
 assert.equal(R.captain(t,[a,b,c]),a);assert.equal(R.captain(t,[b,c]),b);assert.equal(R.captain(t,[c]),c);
 assert.ok(rest.includes(R.captain(t,rest)));
 assert.ok(R.appoint(w,t,c,1));
 for(const state of [w,await backup(w)]){
  const u=state.teams[t.id];
  assert.deepEqual([u.captain21,u.vice14,u.third14],[c.id,b.id,a.id]);
  assert.deepEqual(roles(u),original);
  assert.equal(R.captain(u).id,c.id);
  assert.equal(R.summary(state,u,u.roster[0]).rank,3);
  assert.equal(R.summary(state,u,u.roster[1]).rank,2);
 }
});
test('193, 195, 197 · Een teambespreking geeft persoonlijke reacties. Hetzelfde gesprek telt eenmaal en verandert geen speelsterkte.',()=>{
 const {w,t}=club(),abilities=t.roster.map(x=>Q.overall(x));
 const first=R.speak(w,t,'critical',-1,'nawedstrijd/1');
 const all=Object.values(first).flat().sort();
 assert.deepEqual(all,t.roster.map(x=>x.name).sort());
 assert.ok(Object.values(first).filter(a=>a.length).length>1);
 const players=structuredClone(t.roster);
 assert.equal(R.speak(w,t,'praise',1,'nawedstrijd/1'),null);
 assert.deepEqual(t.roster,players);
 assert.deepEqual(t.roster.map(x=>Q.overall(x)),abilities);
});
test('197 · Importeer een oud conflict vóór de eerstvolgende speeldag. Een wedstrijdselectie mag geen echte groepsbanden wegnemen.',async()=>{
 const {w,t}=club(),[p,x]=t.roster;
 const remote=w.teams.c0.roster[0];
 p.rel21.mate=x.id;
 R.ensure(w,{...t,roster:t.roster.filter(a=>a!==x)},p);
 assert.equal(p.rel21.mate,x.id);
 p.rel21.rival=remote.id;p.rel21.ask='conflict';
 const old=await backup(w),kept=old.teams[t.id].roster[0];
 assert.equal(kept.rel21.ask,'conflict');
 D.init20(old);
 assert.equal(kept.rel21.rival,undefined);
 assert.equal(kept.rel21.ask,undefined);
 assert.equal(kept.rel21.mate,x.id);
 const once=structuredClone(kept.rel21);
 D.init20(old);
 assert.deepEqual(kept.rel21,once);
});
