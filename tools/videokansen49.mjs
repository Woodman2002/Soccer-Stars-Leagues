// Meet de bestaande keuzemogelijkheden, zonder een alternatief door te spelen.
// De oorspronkelijke beslissing, uitvoering en partij blijven bepalend.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const archive='docs/meting-3.0/veld/video/duels-23901.jsonl.gz';
const [head,...games]=gunzipSync(readFileSync(archive)).toString().trim().split('\n').map(s=>JSON.parse(s));
const game='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
assert.equal(createHash('sha256').update(readFileSync(site+'/'+game)).digest('hex'),head.engines[1]);
const {data_clubs:B,core_players:Q}=await engine();
const {core_clock:K,core_ai:A,core_match:M,core_chance:V,core_execution:E}=await engine(game);
const records=new Map();
for(const g of games){
 if(g.seed>=23909||!['Helmond–Roeselare','Oostende–Boavista'].includes(g.name))continue;
 const [,home,away]=head.list.find(([label])=>label===g.name);
 const pair=[home,away].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),g.seed+7*i));
 for(const saved of g.results){
  const {side,first}=saved;
  const m=M.createMatch(pair[side],pair[1-side],{seed:g.seed,perHalf:20,first:side^first});
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  while(m.phase!=='done'){
   if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
   const {turn:s,count,kick}=m;
   M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||s!==m.turn||count!==m.count)continue;
   M.autoSub(m,s);
   const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
   // 'Ervaren' is de bestaande instelling uit Los duel. Alleen voor vergelijking.
   const other=kick?null:A.chooseShot(m,65);
   const values=new Map();
   function estimate(cmd){
    if(!cmd||cmd.skip21)return 0;
    const key=[cmd.slot,cmd.angle,cmd.power].join(',');
    if(!values.has(key)){
     const p=M.active(m,cmd.slot),spread=E.spread(p,E.pressure(m));
     values.set(key,V.estimateChance(m.board,s,cmd,p,spread).xg);
    }
    return values.get(key);
   }
   const expected=kick?[]:trace.trials.filter(c=>c.goal===s);
   const actual=kick?0:estimate(a.intent),higher=estimate(other);
   const best=Math.max(0,...expected.map(estimate));
   assert.ok(M.shoot(m,a));
   if(a.skip21)continue;
   while(m.phase==='rolling')M.tick(m);
   if(kick)continue;
   const row=m.actions20.at(-1);
   assert.equal(row.xg,actual);
   const key=[g.name,g.name.split('–')[side^s]].join(',');
   const r=records.get(key)||{};
   const stats={zetten:1,zonder_bal:row.miss,dekking_zonder_bal:row.miss&&a.type==='dekking',
    verwacht_doelpunt_in_zoekactie:expected.length>0,gekozen_xG:actual,ervaren_xG:higher,
    grote_kans:actual>=400,grote_kans_ervaren:higher>=400,
    grote_kans_bij_voorziene_treffer:best>=400,gekozen_klein_ondanks_groot:actual<100&&best>=400,
    alleen_ervaren_groot:actual<400&&higher>=400,alleen_gewoon_groot:actual>=400&&higher<400,
    ervaren_groot_buiten_voorziene_treffers:actual<400&&higher>=400&&best<400};
   for(const [k,v] of Object.entries(stats))r[k]=(r[k]||0)+Number(v);
   records.set(key,r);
  }
  assert.deepEqual(saved.score,[m.score[side],m.score[1-side]]);
  assert.deepEqual(saved.rows.map(q=>q.xg),[side,1-side].map(n=>m.expected[n][1]));
 }
}
assert.equal(records.size,4);
console.log('duel,ploeg,'+Object.keys(records.values().next().value).join(','));
for(const [k,v] of records)console.log(k+','+Object.values(v).join(','));
