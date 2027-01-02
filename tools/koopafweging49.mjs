// Herhaal een afgesloten biedronde met zijn eigen worker. Projecteer de
// twee contracten daarnaast met een tweede worker op precies de oude
// observatie. De tweede clubweging krijgt geen schrijftoegang tot de
// beslissingen. De oorspronkelijke eindtoestand moet ongewijzigd zijn.
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [src,ref,next,out,y,start,finish,id,club]=process.argv.slice(2);
const year=Number(y),first=Number(start),last=Number(finish);
assert.ok(src&&ref&&next&&out&&year>0&&first<last&&id&&club,
 'METING OUDE_SITE NIEUWE_SITE UIT SEIZOEN BEGIN TOT SPELER CLUB');
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=(dir,name)=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const reference=digest(ref,'worker'),trial=digest(next,'worker'),round=digest(ref,'round');
assert.equal(digest(next,'round'),round);
function original(day){
 const state=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-'+day+'.v8.gz')));
 assert.deepEqual([state.build,state.roundBuild,state.seed,state.w.year,state.w.day,state.w.exact],[reference,round,23901,year,day,true]);
 return state.w;
}
const w=original(first);
const stages=[],balances=[];
process.env.SSL_SITE=next;
const test=await engine(undefined,undefined,s=>{
 const start='return {saleGroup49,optionStarter49,roster42,';
 assert.equal(s.split(start).length,2);
 return s.replace(start,'return {nextJob49,sameOpening49,saleGroup49,optionStarter49,roster42,');
});
const newR=test.world_recruitment;
process.env.SSL_SITE=ref;
const api=await engine(),R=api.world_recruitment;
const pool=roundPool(1,ref);
const oldPre=R.preCandidate42,oldGrade=R.strategy42;
const money=x=>Math.round(x*1000);
let summer;
R.preCandidate42=function(w,t,s,p,report,need){
 if(p.id===id&&t.id===club){
  const same=newR.sameOpening49(w,t,report);
  const ownNeed={...need};
  const job=newR.nextJob49(w,t,report,ownNeed,same);
  summer={day:w.day,job,same,report};
 }
 return oldPre.apply(this,arguments);
};
function record(result){
 const {score,sport,penalty,upfront,weeks,cost,marketable,placement,development}=result;
 return {score,sport,penalty,upfront:money(upfront),weeks,cost:money(cost),marketable,placement,development};
}
R.strategy42=function(w,t,p,need,sport,offer){
 const before=oldGrade.apply(this,arguments);
 if(p.id!==id||t.id!==club)return before;
 const s=Object.values(w.teams).find(s=>s.roster.some(x=>x.id===p.id));
 const player=s.roster.find(x=>x.id===p.id);
 const asked=player.mood17?.state===3||player.mood17?.request==='Transfer';
 const d=offer.deal;
 const same=summer?.day===w.day&&summer.same;
 const after=same?
  newR.strategy42(w,t,summer.report,summer.job.next,summer.job.sport,{...offer,absence:0}):
  newR.strategy42(w,t,p,need,sport-(asked&&!offer.summer42?1.8:0),offer);
 const detail={day:w.day,name:player.name,seller:s.name,buyer:t.name,route:offer.summer42?'voorcontract':'koop',
  asked,same,role:d.role,share:d.share42,years:d.years,weekly:money(d.weekly),sign:money(d.fee),
  fee:money(offer.fee),start:offer.start,age:player.age,value:api.core_players.overall(player),
  current:R.minutes42(w,t,p,d.role).minutes,next:R.minutes42(w,t,p,d.role,'next').minutes,
  before:record(before),after:record(after)};
 stages.push(detail);
 console.log(JSON.stringify(detail));
 return before;
};
try{
 while(w.day<last){
  const day=w.day;
  await api.world_career.advanceInBatches(w,{until:day,stop:false},async matches=>{
   assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(matches);
  });
  assert.equal(w.day,day+1);
  const wallet={day:w.day,cash:money(w.teams[club].cash),sha:hash(JSON.stringify(w))};
  balances.push(wallet);
 }
 assert.deepEqual(w,original(last));
 assert.ok(stages.length);
}finally{await pool.close()}
const summary={reference,trial,round,year,first,last,id,club,stages,balances};
mkdirSync(out,{recursive:true});
writeFileSync(out+'/koopafweging-'+year+'-'+id+'.json',JSON.stringify(summary,null,2)+'\n');
console.log('Ongewijzigde eindstand',balances.at(-1).sha);
