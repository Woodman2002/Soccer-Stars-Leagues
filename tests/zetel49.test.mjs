import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,K,mine} from './lotingspad49.mjs';
test('23-04/05 · twee gelijktijdige uitvallers, één bond zonder reserves en één binnenlandse opvolger',()=>{
 const w=setup(),old=structuredClone(w.entries),before=structuredClone(w.euroGroups);
 const fixtures=structuredClone(w.fixtures.filter(f=>f.type==='euro'));
 const prior=(w.placements11||[]).length;
 for(const t of Object.values(w.teams)){
  if(t.country==='Engeland'&&!['c34','c35'].includes(t.id))for(const p of t.roster.slice(4))p.injuredUntil=18;
 }
 K.registration22(w);
 const added=w.placements11.slice(prior).filter(r=>r.source&&K.euros.some(c=>r.reason.includes('voor '+c+' volgens')));
 assert.equal(new Set(w.entries.flat()).size,32);
 assert.equal(added.length,5);
 for(const [k,g] of w.entries.entries()){
  const changes=new Map();
  for(const id of g.filter(id=>!old[k].includes(id))){
   const row=added.find(r=>r.id===id&&r.reason.includes(K.euros[k]));
   assert.ok(row&&old[k].includes(row.source));
   assert.ok(!changes.has(row.source));changes.set(row.source,id);
   const from=before[k].findIndex(x=>x.includes(row.source));
   const to=w.euroGroups[k].findIndex(x=>x.includes(id));
   console.log(K.euros[k],w.teams[id].name,'volgt',w.teams[row.source].name,'op in groep',from+1,'werkelijk',to+1);
   assert.equal(to,from);
  }
  for(const f of fixtures.filter(f=>+f.code===k)){
   const current=w.fixtures.find(x=>x.id===f.id);
   assert.deepEqual(current,{...f,h:changes.get(f.h)||f.h,a:changes.get(f.a)||f.a});
  }
 }
 assert.equal(added.find(r=>r.id==='c2').source,'c1');
 const ajax=w.fixtures.filter(f=>f.type==='euro'&&mine('c2')(f));
 assert.deepEqual(ajax.map(f=>f.id),fixtures.filter(mine('c1')).map(f=>f.id));
});
test('23-04/05 · één vacature zonder geldige reserve verloot uitsluitend de afgeslankte beker opnieuw',()=>{
 const w=setup(),old=structuredClone(w.entries),before=structuredClone(w.euroGroups);
 const fixtures=structuredClone(w.fixtures.filter(f=>f.type==='euro'&&f.code!=='2'));
 // 31 qualified clubs remain. All other clubs can play at home, but received
 // a binding ruling against European admission for this qualifying year.
 const usable=new Set(old.flat().filter(id=>id!==old[2][0]));
 for(const t of Object.values(w.teams)){
  for(const p of t.roster)delete p.injuredUntil;
  if(!usable.has(t.id))t.licence={year:w.year,action:'refuse'};
 }
 for(const p of w.teams[old[2][0]].roster.slice(4))p.injuredUntil=18;
 K.registration22(w);
 assert.deepEqual(w.entries.map(g=>g.length),[16,8,7]);
 assert.deepEqual(w.entries.slice(0,2),old.slice(0,2));
 assert.deepEqual(w.euroGroups.slice(0,2),before.slice(0,2));
 assert.deepEqual(w.fixtures.filter(f=>f.type==='euro'&&f.code!=='2'),fixtures);
 assert.equal(new Set(w.fixtures.map(f=>f.id)).size,w.fixtures.length);
 assert.equal(w.fixtures.filter(f=>f.type==='euro'&&f.code==='2').length,9);
});
test('23-05 · alle 28 paren van bonden zonder reserve, vergelijking met elke toegestane verschuiving',()=>{
 const base=setup(),countries=Object.keys(K.initialCo);
 const old=base.entries,before=base.euroGroups,country=id=>base.teams[id].country;
 // Distinct association count. Incumbents keep their original group.
 const score=groups=>groups.reduce((sum,g)=>sum+new Set(g.map(country)).size,0);
 let pairs=0,tries=0,alternatives=0;
 for(const [i,a] of countries.entries())for(const b of countries.slice(i+1)){
  pairs++;
  const w=structuredClone(base);
  for(const t of Object.values(w.teams)){
   for(const p of t.roster)delete p.injuredUntil;
   if([a,b].includes(t.country)){
    t.licence={year:w.year,action:'refuse'};
    if(old.flat().includes(t.id))for(const p of t.roster.slice(4))p.injuredUntil=18;
   }
  }
  K.registration22(w);
  assert.deepEqual(w.entries.map(g=>g.length),[16,8,8]);
  for(const [k,g] of w.entries.entries()){
   const newcomers=g.filter(id=>!old[k].includes(id));
   const vacant=old[k].filter(id=>!g.includes(id));
   const replace=new Map();
   assert.ok(vacant.length>=2);
   const potential=()=>score(before[k].map(group=>group.map(id=>replace.get(id)||id)));
   let highest=0,lowest=Infinity;
   function permute(remaining){
    if(!remaining.length){
     const n=potential();tries++;
     highest=Math.max(highest,n);lowest=Math.min(lowest,n);return;
    }
    const source=vacant[remaining.length-1];
    for(const id of remaining){
     replace.set(source,id);
     permute(remaining.filter(x=>x!==id));
     replace.delete(source);
    }
   }
   permute(newcomers);
   if(highest>lowest)alternatives++;
   assert.equal(score(w.euroGroups[k]),highest,[a,b,K.euros[k]].join(' '));
   for(const [j,group] of before[k].entries())for(const [n,id] of group.entries()){
    if(!vacant.includes(id))assert.equal(w.euroGroups[k][j][n],id);
   }
  }
 }
 assert.equal(pairs,28);assert.ok(alternatives>0);
 console.log('Bondenparen',pairs,'mogelijke verdelingen',tries,'met verschil',alternatives);
});
