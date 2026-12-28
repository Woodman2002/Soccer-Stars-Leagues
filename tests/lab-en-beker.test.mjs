import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_tactic_library:L,ui_friends_cup:F,core_formations:G,core_match:M,core_players:U,
 core_ai:A,core_replay:R,core_physics:P,data_clubs:{clubs}}=await engine('ui/game.js','ui/app.js');
const space=new Map();
globalThis.localStorage={getItem:k=>space.get(k)??null,setItem:(k,v)=>space.set(k,v),removeItem:k=>space.delete(k)};

test('een tactiekcode is begrensd, versiegebonden en bewaart ook tekenprecisie',()=>{
 for(const layout of [...Object.values(G.forms),...clubs.slice(0,20).map(t=>G.teamForm(U.teamFrom(t,4711)))]){
  const code=L.encode(layout);
  assert.deepEqual(L.decode(code),layout);
  for(const old of [code.slice(1),code+'A',code.replace('SSL1','SSL0'),code.replace('SSL1','SSL2'),
    'SSL1.'+'a'.repeat(107)+'.deadbeef',code.slice(0,-1)+(code.endsWith('f')?'0':'f'),'x'.repeat(9000),null,'<svg>']){
   assert.equal(L.decode(old),null);
  }
 }
 assert.throws(()=>L.encode(Array(5).fill([.12,.5])));
 assert.equal(L.save('Links',G.forms.Balans,'Probeer tegen twee spitsen.'),'');
 assert.ok(L.save('links',G.forms.Breed,''));
 assert.ok(L.save('__proto__',G.forms.Breed,''));
 assert.equal(L.note('Links',G.forms.Balans),'Probeer tegen twee spitsen.');
 assert.equal(L.note('Links',G.forms.Breed),'');
 assert.equal(L.save('Links',G.forms.Breed,'Tweede versie',true),'');
 assert.equal(L.note('Links',G.forms.Breed),'Tweede versie');
});
const entrants=Array.from({length:6},(_,i)=>({id:clubs[i].id,name:'Speler '+(i+1)}));
test('knock-out vanaf 2 t/m 6 deelnemers, echte motor en hervatten in iedere ronde',()=>{
 assert.throws(()=>F.draw(entrants.slice(0,1),20,1));
 assert.throws(()=>F.draw([...entrants,entrants[0]],20,1));
 assert.throws(()=>F.draw([entrants[0],entrants[0]],20,1));
 for(let n=2;n<=6;n++){
  let c=F.draw(entrants.slice(0,n),6,24830000+n);
  const losers=new Set();
  assert.equal(c.waiting.length,2**Math.ceil(Math.log2(n))-n);
  assert.deepEqual(c,F.draw(entrants.slice(0,n),6,24830000+n));
  while(c.winner==null){
   const s=F.match(c),g=F.next(c);
   assert.deepEqual(s.controls,[0,1]);
   assert.ok(g.pair.every(i=>!losers.has(i)));
   assert.ok(F.valid(c,s));
   assert.throws(()=>F.record(c,s));
   const resumed=structuredClone(s);
   A.simulate(s.m);
   A.simulate(resumed.m);
   assert.deepEqual(s.m,resumed.m);
   losers.add(g.pair[1-s.m.winner]);
   c=structuredClone(F.record(c,resumed));
   assert.equal(F.valid(c,s),false);
   assert.throws(()=>F.record(c,s));
  }
  assert.equal(c.games.length,n-1);
  assert.equal(losers.size,n-1);
  assert.equal(losers.has(c.winner),false);
  assert.equal(F.match(c),null);
 }
});
test('helften zijn geen dubbele duels, wisselen van vorm en strafschoppen worden uitgesplitst',()=>{
 const s=F.match(F.draw(entrants.slice(0,2),6,24830101));
 s.controls=[1];
 L.begin(s);
 s.m.periods=[{half:1,score:[1,2]}];s.m.half=2;s.m.count=15;
 s.m.active21[1]={name:'Pressie',points:G.forms.Pressie};
 L.begin(s);
 s.m.periods.push({half:2,score:[3,3]});s.m.phase='done';s.m.series={goals:[4,1]};
 assert.deepEqual(L.halves(s).map(h=>[h.half,h.for,h.against]),[[1,2,1],[2,1,2]]);
 const before=structuredClone(s);
 L.finish(s);L.finish(structuredClone(s));
 assert.deepEqual(s,before);
 assert.equal(L.history().length,2);
 const same=L.history().map(r=>({...r,code:L.encode(G.forms.Pressie)}));
 assert.deepEqual(L.summary(same,G.forms.Pressie),{games:1,halves:2,scored:3,conceded:3});
 s.m.shapeEvents21=[{half:2,s:1,turn:16,points:G.forms.Balans}];
 assert.equal(L.halves(s)[1].mixed,true);
 assert.equal(L.summary(L.halves(s),G.forms.Pressie).games,0);
 assert.deepEqual(L.halves({...s,controls:[]}),[]);
 assert.deepEqual(L.halves({...s,lab:true}),[]);
 assert.deepEqual(L.halves({...s,controls:[0,1]}),[]);
});
test('contact per fysicastap, ook bij strafschoppen, ongewijzigde film en eindpositie',()=>{
 const pair=entrants.slice(0,2).map(p=>U.teamFrom(clubs.find(t=>t.id===p.id),99));
 for(const penalties of [false,true]){
  const m=M.createMatch(...pair,{seed:24830201,perHalf:6,penalties});
  m.recordReplays=true;A.simulate(m);
  let total=0;
  for(const shot of penalties?m.penReplays21:m.shots20){
   const plain=R.replayFrames(shot),hits=[],film=R.replayFrames(shot,hits);
   assert.equal(plain.seconds,film.seconds);
   assert.deepEqual(film.frames.filter(f=>f.step%4===0||f===film.frames.at(-1)),plain.frames);
   for(const hit of hits){
    assert.ok(hit.step>0&&hit.step/P.HZ<=plain.seconds);
    assert.ok(hit.a>=0&&hit.a<=10);
    assert.equal(film.frames[hit.index].step,hit.step);
    assert.ok(['disc','post','rail'].includes(hit.kind));
    total++;
   }
  }
  assert.ok(total>0);
 }
});
