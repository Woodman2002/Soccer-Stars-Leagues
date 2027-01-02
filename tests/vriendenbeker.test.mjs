import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_friends_cup:F,ui_shared:{specs},data_clubs:{clubs}}=await engine('ui/game.js','ui/app.js');
const all=[specs.find(t=>t.nat),...clubs.slice(0,5)].map((t,i)=>({id:t.id,name:'Speler '+(i+1)}));

test('Namen zijn herkenbaar, teams uniek, opgegeven volgorde en loting blijven gescheiden',()=>{
 const pair=all.slice(0,2);
 for(const [a,b] of [['  Jo','jo'],['Één','E\u0301e\u0301n'],['A B','A  B'],['A','A\u200B'],['A','\u200B']]){
  assert.throws(()=>F.draw([{...pair[0],name:a},{...pair[1],name:b}],6,1));
 }
 assert.throws(()=>F.draw([{...pair[0],id:pair[1].id},pair[1]],6,1));
 assert.equal(F.draw([{...pair[0],name:'  Mijn   naam  '},pair[1]],6,1).players[0].name,'Mijn naam');
 assert.deepEqual(F.draw(all,12,100,true).games.map(g=>g.pair),[[0,1],[2,3]]);
 assert.deepEqual(F.draw(all,12,100,true).waiting,[4,5]);
 assert.deepEqual(F.draw(all,12,200,true).games,F.draw(all,12,100,true).games);
 const old=F.draw(all,12,100);delete old.ordered;
 assert.deepEqual(F.bracket(old),F.bracket(F.draw(all,12,100)));
 assert.deepEqual(F.match(old),F.match(F.draw(all,12,100)));
});

test('Elk schema laat ieder team eenmaal instromen en iedere winnaar precies eenmaal door',()=>{
 for(let n=2;n<=6;n++)for(const ordered of [false,true])for(let seed=0;seed<256;seed++){
  const c=F.draw(all.slice(0,n),6,seed,ordered);
  const copy=structuredClone(c);
  const schedule=F.bracket(c);
  assert.deepEqual(c,copy);
  assert.equal(schedule.length,n-1);
  assert.equal(schedule.at(-1).round,2);
  const entries=[],links=[];
  for(const [i,g] of schedule.entries()){
   assert.equal(g.pair.length,2);
   for(const p of g.pair){
    if(typeof p==='number')entries.push(p);
    else{
     assert.ok(p.from<=i);
     assert.equal(schedule[p.from-1].round,2*g.round);
     links.push(p.from);
    }
   }
  }
  assert.deepEqual(entries.sort(),Array.from({length:n},(_,i)=>i));
  assert.deepEqual(links.sort(),Array.from({length:n-2},(_,i)=>i+1));
 }
});

// Isolated ledger test. Exercise both sides of each scheduled match using
// synthetic, completed records. lab-en-beker.test.mjs also runs real matches
// through the engine and vriendenbeker.py plays using offline touch input.
test('Alle winnaarpaden van twee tot zes spelers volgen de voorvertoning, zonder dubbele uitslag',()=>{
 for(let n=2;n<=6;n++)for(const ordered of [false,true]){
  for(let branch=0;branch<2**(n-1);branch++){
   let c=F.draw(all.slice(0,n),6,24900+n,ordered);
   const preview=F.bracket(c),losers=new Set(),wins=[];
   while(c.winner==null){
    const g=F.next(c),no=c.games.indexOf(g),winner=(branch>>no)&1;
    const expected=preview[no].pair.map(p=>typeof p==='number'?p:wins[p.from-1]);
    assert.deepEqual(g.pair,expected);
    assert.ok(g.pair.every(i=>!losers.has(i)));
    const s=F.match(c);
    assert.equal(s.m.ko,true);
    assert.deepEqual(s.friends.names,expected.map(i=>all[i].name));
    assert.deepEqual(s.m.teams.map(t=>t.id),expected.map(i=>all[i].id));
    assert.ok(!F.valid(c,{...s,m:{...s.m,seed:s.m.seed+1}}));
    s.m.phase='done';s.m.winner=winner;s.m.score=[1-winner,winner];
    const before=structuredClone(c);
    c=F.record(c,s);
    assert.deepEqual(c.games[no].score,s.m.score);
    assert.equal(c.games[no].winner,expected[winner]);
    assert.throws(()=>F.record(c,s));
    assert.equal(before.games[no].winner,undefined);
    losers.add(g.pair[1-winner]);wins.push(g.pair[winner]);
   }
   assert.equal(losers.size,n-1);
   assert.equal(wins.length,n-1);
   assert.equal(c.winner,wins.at(-1));
   assert.ok(!losers.has(c.winner));
  }
 }
});
