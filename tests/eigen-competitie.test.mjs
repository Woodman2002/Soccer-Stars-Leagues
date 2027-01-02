import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T}=await engine();

function fixtures(n){
 const ids=Array.from({length:n},(_,i)=>'c'+i);
 const w=C.createWorld(ids[0],2493740+n,ids);
 w.perHalf=6;
 return w;
}

for(const n of [4,6,8]){
 test('Eigen competitie · evenwichtige heen- en terugronde voor '+n+' teams',()=>{
  const w=fixtures(n),days=[...new Set(w.fixtures.map(f=>f.day))];
  assert.equal(days.length,2*(n-1));
  assert.equal(w.fixtures.length,n*(n-1));
  assert.deepEqual(w.fixtures.slice(0,n/2).map(f=>[f.h,f.a]),T.rounds(w.custom)[0]);
  for(const d of days){
   const ids=w.fixtures.filter(f=>f.day===d).flatMap(f=>[f.h,f.a]);
   assert.deepEqual(ids.sort(),w.custom.slice().sort());
  }
  for(const id of w.custom){
   const games=w.fixtures.filter(f=>f.h===id||f.a===id);
   const other=games.map(f=>f.h===id?f.a:f.h);
   for(const away of w.custom.filter(i=>i!==id)){
    const meetings=games.filter(f=>[f.h,f.a].includes(away));
    assert.deepEqual(meetings.map(f=>f.h).sort(),[id,away].sort());
    assert.ok(other.lastIndexOf(away)-other.indexOf(away)>=n-2);
   }
   for(const start of [0,n-1]){
    assert.equal(new Set(other.slice(start,start+n-1)).size,n-1);
    const home=games.slice(start,start+n-1).filter(f=>f.h===id).length;
    assert.equal(Math.abs(home-(n-1-home)),1);
   }
   const pattern=games.map(f=>f.h===id?'T':'U').join('');
   assert.doesNotMatch(pattern,/TTT|UUU/);
  }
 });
}

for(const n of [4,6,8]){
 test('Eigen competitie · complete stand en hervatting na de heenronde voor '+n+' teams',()=>{
  let w=fixtures(n);
  const halfway=w.fixtures[(n-1)*n/2-1].day;
  C.advance(w,{until:halfway,stop:false});
  assert.equal(w.fixtures.filter(f=>f.sc).length,(n-1)*n/2);
  const original=structuredClone(w.fixtures.filter(f=>f.sc));
  w=structuredClone(w);
  C.advance(w,{until:160,stop:false});
  assert.equal(w.finished,true);
  const games=w.fixtures.filter(f=>f.type==='custom');
  assert.deepEqual(games.slice(0,original.length),original);
  assert.ok(games.every(f=>f.sc?.length===2));
  const table=T.decided21(w,'custom',T.table(w.custom,games,w.teams));
  assert.equal(table.length,n);
  const total=k=>table.reduce((v,row)=>v+row[k],0);
  assert.equal(total('w'),total('l'));
  assert.equal(total('gf'),total('ga'));
  assert.equal(total('pts'),3*games.length-games.filter(f=>f.sc[0]===f.sc[1]).length);
  for(const row of table){
   assert.equal(row.gp,2*(n-1));
   assert.equal(row.gp,row.w+row.l+row.d);
   assert.equal(row.pts,row.w*3+row.d);
  }
  assert.ok(!table[0].shared21);
 });
 test('Eigen competitie · beslissingsduels na volledige gelijkstand voor '+n+' teams',()=>{
  // The initial tie is a classification fixture. Only the engine decides
  // the knockout games. A resumed tie must not affect league points.
  const w=fixtures(n);
  for(const f of w.fixtures)f.sc=[0,0];
  const last=w.fixtures.at(-1).day;
  w.day=last;
  C.advance(w,{until:160,stop:false});
  assert.equal(w.finished,true);
  assert.equal(w.tie21.custom.done,true);
  const finals=w.fixtures.filter(f=>f.type==='decider');
  assert.equal(finals.length,n-1);
  assert.ok(finals.every(f=>f.sc&&f.ko&&[f.h,f.a].includes(f.winner)&&f.day>last));
  const table=T.decided21(w,'custom',T.table(w.custom,w.fixtures.filter(f=>f.type==='custom'),w.teams));
  assert.equal(table[0].id,finals.at(-1).winner);
  assert.ok(table.every(r=>r.gp===2*(n-1)&&r.pts===r.gp&&r.d===r.gp));
 });
}
