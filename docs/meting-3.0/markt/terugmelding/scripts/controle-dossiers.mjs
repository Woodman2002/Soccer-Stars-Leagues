import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
const read=n=>JSON.parse(file('bewijs/v257'+n+'.json','utf8'));
const hash=j=>createHash('sha256').update(JSON.stringify(j)).digest('hex');
const main=read(''),verified=read('-waarborg'),detail=read('-oorzaken');
const entries=main.players.map(r=>[r.id,r.events.filter(e=>e.d<5)]);
const n=entries.reduce((k,[,e])=>k+e.length,0);
function same(source){
 assert.equal(source.worker,verified.build);
 assert.equal(source.hash,hash(entries));
 assert.equal(source.players,entries.length);
 assert.equal(source.n,n);
}
same(detail);
const cases=[
 ['prwp43c-0','Rami El Idrissi','c65','Watford',3,1975,4,1800],
 ['ph4yccl-0','Eric Fofana','c164','Juve Stabia',3,1225,3,1400]
];
for(const [id,pupil,team,club,bid,offer,day,agreed]of cases){
 const p=main.players.find(x=>x.id===id);
 assert.equal(p.name,pupil);assert.equal(main.clubs[team],club);
 assert.deepEqual(p.signed,[day,'c19']);assert.equal(main.clubs.c19,'FC Volendam');
 const call=p.events.find(e=>e.k==='c'&&e.c===team);
 const offered=p.events.find(e=>e.k==='b'&&e.c===team);
 assert(call.i<offered.i&&call.d===bid);
 assert.equal(offered.d,bid);assert.equal(Math.round(offered.weekly*1000),offer);
 const award=p.events.at(-1),round=p.events.at(-2);
 assert.equal(award.k,'s');assert.equal(award.c,'c19');assert.equal(Math.round(award.weekly*1000),agreed);
 assert.equal(round.k,'r');assert.equal(round.c,award.c);
 assert.deepEqual(round.trials.find(([x])=>x===team),[team,false]);
 assert.deepEqual(round.trials.find(([x])=>x===award.c),[award.c,true]);
 const later=detail.events.filter(e=>e.p===id&&e.t===team&&e.day===day);
 assert(later.filter(e=>e.gate==='vergelijking').length>0);
 const index=later.findLastIndex(e=>e.gate==='vergelijking');
 assert.equal(later[index].value,false);
 assert.equal(later[index-1].value,true);
 assert.match(later[index-1].gate,/^!sustainableSigning\(/);
 console.log(pupil,club,offer,day,agreed,'houdbaarheid opnieuw afgewezen');
}
const davide='p4q96k1-0';
const p=main.players.find(x=>x.id===davide);
assert.equal(p.name,'Davide Ferrara');assert.equal(main.clubs.c203,'Caen');
assert.deepEqual(p.signed,[2,'c18']);assert.equal(main.clubs.c18,'Telstar');
assert.equal(Math.round(p.events.at(-1).weekly*1000),330);
const history=p.events.filter(e=>e.c==='c203');
assert.deepEqual(history.filter(e=>e.k==='c').map(e=>e.d),[1,2]);
assert.deepEqual(history.filter(e=>e.k==='a').map(e=>[e.d,e.ok]),[[0,true]]);
const visited=detail.events.filter(e=>e.p===davide&&e.gate==='beschikbaar voor contractberekening');
assert.deepEqual(visited.map(e=>[e.day,e.roster,e.value>=0]),[[0,7,true],[1,8,false],[2,8,false]]);
console.log(p.name,'Caen',visited.map(e=>e.value.toFixed(3)));
console.log(n,'gebeurtenissen',entries.length,'spelers',detail.hash);
if(process.argv.includes('--kas')){
 const finance=read('-kas');same(finance);
 for(const [id,pupil,team,club,bid,offer,day]of cases){
  const events=finance.events.filter(e=>e.p===id&&e.t===team&&e.day===day);
  const index=events.findLastIndex(e=>e.gate==='vergelijking');
  assert(index>0);const check=events[index-1];
  assert.equal(events[index].value,false);
  assert.equal(check.ok,false);assert(check.reason?.length);
  assert.equal(Math.round(check.terms.weekly*1000),offer);
  console.log(pupil,check.reason);
 }
}
