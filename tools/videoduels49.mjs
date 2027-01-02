// Los duel, dezelfde invoer voor beide veldkanten en aftrappen.
// node tools/videoduels49.mjs [eerste_start] [aantal_starts]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {engine} from '../tests/bundle.mjs';

const root=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const engines=['worker','round'].map(n=>hash(readFileSync(root+'/world/game-'+n+'.js')));
const {data_clubs:B,core_players:Q}=await engine();
const {core_ai:A,core_match:M,core_players:P,core_physics:F}=await engine('world/game-round.js');
const first=Number(process.argv[2]??23901),amount=Number(process.argv[3]??32);
assert.ok(Number.isInteger(first)&&Number.isInteger(amount)&&amount>0);
const list=[
 ['Oostende–Boavista','c236','c271'],
 ['Helmond–Roeselare','c33','c237'],
 ['MVV–Eindhoven','c32','c31'],
 ['Roda–TOP','c23','c30'],
 ['Charleroi–Sint-Truiden','c209','c210'],
 ['Bayern–Barcelona','c68','c102'],
 ['Arsenal–PSG','c34','c170'],
 ['Barcelona–Roeselare','c102','c237'],
 ['Kracht +20','c33','c237',['power']],
 ['Precisie +20','c33','c237',['aim']],
 ['Beide +20','c33','c237',['power','aim']]
];
const club=id=>B.clubs.find(t=>t.id===id);
const ratings=Object.fromEntries(list.flatMap(([,a,b])=>[a,b]).map(id=>[id,club(id).rating]));
const average=values=>Math.round(1000*values.reduce((a,b)=>a+b)/values.length)/1000;
console.log(JSON.stringify({first,amount,list,ratings,engines,node:process.versions.node}));
for(let seed=first;seed<first+amount;seed++){
 let reference;
 for(const [name,left,right,raise=[]] of list){
  // De losse wedstrijd gebruikt seed en seed + 7. Houd de selectie bij
  // het omdraaien van de kanten en bij de extra proeven intact.
  const pair=[left,right].map((id,i)=>Q.teamFrom(club(id),seed+7*i));
  if(!raise.length&&right==='c237'&&left==='c33')reference=structuredClone(pair);
  if(raise.length){
   assert.deepEqual(pair,reference);
   for(const t of pair)for(const p of t.roster)for(const k of raise)p[k]=Math.min(100,p[k]+20);
  }
  const teams=hash(JSON.stringify(pair));
  const starting=pair.map(t=>{
   const five=t.roster.slice(0,5);
   return {level:average(five.map(p=>P.overall(p))),coach:t.manager,
    range:average(five.map(p=>100*F.rollDistance(P.powerLimit(p))/F.W)),
    step:average(five.map(p=>P.angleIncrement(p)*180/Math.PI))};
  });
  const results=[];
  for(const side of [0,1])for(const kickoff of [0,1]){
   const m=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:kickoff});
   M.setupCoaches(m,[]);
   assert.equal(m.clock.regular,240*F.HZ);
   assert.ok(!m.quick13&&!m.ko&&!m.decider);
   const opening=hash(JSON.stringify(m.board));
   A.simulate(m);
   assert.equal(m.phase,'done');
   assert.equal(m.half,2);
   assert.ok(m.clock.elapsed>=m.clock.regular);
   const rows=[side,1-side].map(s=>{
    const moves=m.actions20.filter(a=>a.s===s);
    const [shots,contact,attack,on]=m.stats[s];
    const xg=m.expected[s][1];
    assert.equal(shots,moves.length);
    assert.equal(contact,moves.filter(a=>!a.miss).length);
    assert.equal(attack,moves.filter(a=>a.attack).length);
    assert.equal(on,moves.filter(a=>a.on).length);
    assert.equal(xg,moves.reduce((a,b)=>a+b.xg,0));
    assert.equal(m.score[s],m.actions20.filter(a=>a.goal===s).length);
    return {shots,contact,attack,on,xg,big:moves.filter(a=>a.xg>=400).length,
     full:moves.filter(a=>a.full).length,own:moves.filter(a=>a.ownGoal22).length};
   });
   results.push({side,first:side^kickoff,opening,score:[m.score[side],m.score[1-side]],rows});
  }
  assert.equal(teams,hash(JSON.stringify(pair)));
  console.log(JSON.stringify({seed,name,teams,starting,results}));
 }
}
