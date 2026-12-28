// Exercise the real observers with a solvent and a constrained board,
// each observed alongside a second, uninstrumented engine. No calendar run.
import {engine} from '../tests/bundle.mjs';
import {observeDecisions} from './decision-audit.mjs';
import {observePlayers44} from './players44-audit.mjs';
import {mkdtempSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(readFileSync('dist/site/world/game-worker.js'));
const plain=await engine(),sample=plain.world_career.createWorld(null,23901);
sample.day=1;plain.world_career.academy14.open(sample);sample.day=2;
const id='p1gdhs1u-0',club='c93';
for(const cash of [17,100]){
 const a=structuredClone(sample);a.teams[club].cash=cash;a.teams[club].licenceYear9=a.year;
 const w=structuredClone(a),dir=mkdtempSync('dist/jeugdmeting-');
 const {world_deals:deals,world_loans:loans,world_prices:prices,core_players:players,
  world_recruitment:recruitment,world_market:market,world_abroad:abroad,world_finance:finance,
  world_international:international,talent29:youth}=await engine();
 const env={deals,loans,prices,players,recruitment,market,abroad,finance,international,youth};
 const watch=observeDecisions(env,w,dir),kids=observePlayers44(env,w,dir);
 const measure=(T,R,world)=>{
  const t=world.teams[club],p=T.list(world,t).find(x=>x.id===id);
  return T.approach42(world,t,t,p,R.view14(world,t))?.q||null;
 };
 const normal=measure(plain.talent29,plain.world_recruitment,a);
 const scored=measure(youth,recruitment,w);
 assert.deepEqual(scored,normal);assert.deepEqual(w,a);
 watch.flush();kids.flush();
 function read(file){
  try{return gunzipSync(readFileSync(dir+'/'+file+'.jsonl.gz')).toString().trim().split('\n').map(JSON.parse)}
  catch(e){if(e.code==='ENOENT')return [];throw e}
 }
 const risks=read('season-1-events').filter(x=>x.event==='payment-risk44'&&x.player===id&&x.club===club&&x.route==='academy');
 const desire=read('spelers44-1').filter(x=>x[2]==='belang'&&x[3]===id&&x[4]===club).map(x=>x[5]);
 assert.ok(desire.length&&desire.every(x=>x>0));
 if(cash===17){
  assert.equal(scored,null);
  assert.deepEqual(risks.map(x=>x.years).sort(),[1,2,3,4]);
  assert.ok(risks.every(x=>x.penalty>Math.max(...desire)));
 }else{
  assert.equal(risks.length,0);assert.equal(scored.weekly,1.383);
 }
 console.log(JSON.stringify({cash,build,world:hash(JSON.stringify(w)),desire,risks,weekly:scored?.weekly??null}));
}
