import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_jobs:J,world_coach_talk:T,hall32:H,
 core_match:M,core_clock:K,core_ai:A}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/career.js');

// These isolated fixtures exercise the board only. No set score is ever
// used by the season runner or for conclusions about competition balance.
const club='c68';
function season(user=false){
 const w=C.createWorld(user?club:'c0',23901),t=w.teams[club];
 const matches=w.fixtures.filter(f=>f.type==='league'&&[f.a,f.h].includes(club)).sort((a,b)=>a.day-b.day);
 const lose=(f,win=false)=>{f.sc=(f.a===club)!==win?[2,0]:[0,2];f.winner=f.sc[0]?f.h:f.a};
 for(const f of matches.slice(0,7))lose(f);
 w.day=matches[6].day+1;
 t.board20.patience=.2;t.board20.immediate=.8;
 return {w,t,matches,lose}
}
test('Het bestuur kijkt naar eigen wedstrijden, herstel en financiële ruimte',()=>{
 const {w,t,matches,lose}=season(),b=t.boss20;
 for(const f of matches.slice(0,4))f.summary23=[[[b.id],[b.id]]];
 for(const f of matches.slice(4,7))f.summary23=[[['vorige'],['vorige']]];
 J.coachInterest(w);
 assert.equal(t.boss20,b,'geen ontslag voor de reeks van een ander');
 for(const f of matches.slice(4,7))delete f.summary23;
 for(const f of matches.slice(5,7))lose(f,true);
 J.coachInterest(w);
 assert.equal(t.boss20,b,'de laatste twee duels zijn gewonnen');
 for(const f of matches.slice(5,7))lose(f);
 const cash=t.cash;
 t.cash=0;
 J.coachInterest(w);
 assert.equal(t.boss20,b,'de club kan geen vergoeding betalen');
 t.cash=cash;
 const original=w.fixtures.map(f=>f.sc);
 J.coachInterest(w);
 assert.notEqual(t.boss20.id,b.id);
 assert.deepEqual(w.fixtures.map(f=>f.sc),original);
});
test('Na een slechte reeks gaat de AI-trainer één keer naar de vrije markt en neemt de assistent over',()=>{
 const {w,t}=season(),b=t.boss20,id=b.id;
 b.record22=[{year:w.year,club:t.id,w:0,l:7,d:0,base:600,opposition:520}];
 J.coachInterest(w);
 const a=t.boss20;
 assert.ok(a.assistant40&&a.caretaker21&&a.cover11);
 assert.equal(a.deal21.club,t.id);
 assert.equal(a.deal21.exit,0);
 assert.equal(w.globe20.coaches.filter(x=>x.id===id).length,1);
 assert.equal(b.record22[0].end34,w.day);
 assert.equal(b.record22[0].shared,true);
 assert.equal(H.live(w).get(id).c,undefined);
 assert.ok(H.data(w).spells.some(x=>x.id===id&&x.why==='Ontslag'));
 const money=t.cash;
 J.coachInterest(w);
 assert.equal(t.cash,money);
 assert.equal(t.boss20.id,a.id);
 assert.equal(w.globe20.coaches.filter(x=>x.id===id).length,1);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
});
test('Dezelfde assistent kan een tweede keer waarnemen en houdt een eigen dossier',()=>{
 const {w,t}=season();
 J.coachInterest(w);
 const id=t.boss20.id;
 t.boss20.record22=[{year:w.year,club:t.id,w:1,d:0,l:0,base:94,opposition:86}];
 w.day+=28;
 J.coachInterest(w);
 assert.notEqual(t.boss20.id,id);
 assert.equal(t.assistant40.id,id);
 assert.equal(t.assistant40.record22[0].end34,w.day);
 assert.ok(S.validWorld(w));
 const damaged=structuredClone(w);
 damaged.globe20.coaches.push(damaged.teams[club].assistant40);
 assert.equal(S.validWorld(damaged),false,'een assistent kan niet ook vrij zijn');
 const copy=JSON.parse(JSON.stringify(w)),u=copy.teams[club];
 assert.ok(!copy.globe20.coaches.some(x=>x.id===id));
 copy.day++;
 J.cover(copy,u);
 assert.equal(u.boss20.id,id);
 assert.equal(u.boss20.record22[0].w,1);
 assert.equal(u.assistant40,undefined);
});
test('De kalender stopt bij sportief ontslag, laat een geldige save achter en hervat zonder herhaling',()=>{
 const {w,t}=season(true),id=w.club;
 C.advance(w,{until:w.day+1,stop:true});
 assert.equal(w.jobHistory?.at(-1).reason,'Ontslag');
 assert.equal(w.jobHistory.at(-1).from,id);
 assert.equal(w.jobHistory.at(-1).day,w.day);
 assert.ok(w.news.some(x=>x.msg.includes('ontslagen')));
 assert.equal(w.unemployed20.boss.id,'me');
 assert.equal(t.boss20.assistant40,true);
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy));
 D.init20(copy);H.sync(copy);T.migrate(copy);
 C.advance(copy,{until:w.day,stop:false});
 assert.equal(copy.jobHistory.filter(x=>x.reason==='Ontslag').length,1);
 assert.ok(S.validWorld(copy));
});
test('Een divisielabel alleen verandert de speelsterkte en de gekozen zet niet',()=>{
 const w=C.createWorld('c23',23904);
 for(const id of ['c102','c68','c23','c33']){
  const t=w.teams[id],m=M.createMatch(t,w.teams.c16,{seed:178,first:0,perHalf:20});
  M.advanceAim(m,K.preparation(m));
  const other=structuredClone(m);
  other.teams[0].division=t.division===0?1:t.division-1;
  const before={},after={};
  assert.deepEqual(A.direct13(m,before),A.direct13(other,after));
  assert.ok(Number.isFinite(before.level));
  assert.equal(before.level,after.level);
 }
});
