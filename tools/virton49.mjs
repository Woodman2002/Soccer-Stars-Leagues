// Bekijk elke werkelijk beoordeelde kandidaat bij dezelfde krappe club.
// Herhaal het afgesproken aanbod in de nieuwe begroting zonder het
// historische antwoord te wijzigen. Speel daarna drie dagen volledig af.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [archive,ref,trial,out,id='c230',year='2',start='19',stop='22']=process.argv.slice(2);
assert.ok(archive&&ref&&trial&&out&&+start>=0&&+stop>+start,'ARCHIEF SITE PROEF UIT [CLUB JAAR EERSTE LAATSTE]');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=dir=>hash(read(dir+'/world/game-worker.js'));
const round=hash(read(ref+'/world/game-round.js'));
assert.equal(round,hash(read(trial+'/world/game-round.js')));
const historical=build(ref),candidate=build(trial),checks=[];
function load(d){
 const raw=read(archive+'/before-'+year+'-'+d+'.v8.gz');
 const s=deserialize(unpack(raw));
 assert.deepEqual([s.build,s.roundBuild,s.w.seed,s.w.year,s.w.day,s.w.exact,s.w.perHalf],[historical,round,23901,+year,d,true,20]);
 checks.push([d,hash(raw)]);
 return s.w;
}
function amount(x){return Number.isFinite(x)?Math.round(1000*x):null}
async function run(same){
 process.env.SSL_SITE=same?ref:trial;
 const {world_career:C,world_finance:F,world_recruitment:R,world_market:M}=await engine();
 process.env.SSL_SITE=trial;
 const second=same?await engine():null;
 const w=load(+start),club=w.teams[id];
 const quotes=[],intents=[],moves=[],views=[],revealed=[];
 function consider(api,args){
  const [w,t,p,need,sport,offer]=args,{F,R}=api;
  const quote=F.commitment42;
  let plan;
  F.commitment42=function(){return plan=quote.apply(this,arguments)};
  try{
   const result=R.apply(null,args);
   return {result,record:{score:result.score,exposed:amount(result.exposed),penalty:result.penalty,plan}};
  }finally{F.commitment42=quote}
 }
 const grade=R.strategy42,hold=M.hold28;
 R.strategy42=function(w,t,p,need,sport,offer){
  if(t.id!==id)return grade.apply(this,arguments);
  const a=consider({F,R:grade},arguments);
  const b=same?consider({F:second.world_finance,R:second.world_recruitment.strategy42},arguments):null;
  quotes.push({day:w.day,p:p.id,name:p.name,sport,price:amount(offer.fee),wage:amount(offer.deal.weekly),
   sign:amount(offer.deal.fee),years:offer.deal.years,role:offer.deal.role,before:a.record,after:b?.record});
  return a.result;
 };
 M.hold28=function(w,t,b){
  const proposed=amount(b.deal?.weekly);
  const retained=hold.apply(this,arguments);
  if(retained)revealed.push({day:w.day,p:b.p.id,club:t.id,price:amount(b.fee),wage:proposed,years:b.deal?.years});
  if(t.id===id)intents.push({day:w.day,id:b.p.id,name:b.p.name,price:amount(b.fee),retained});
  return retained;
 };
 function state(){
  const quote=F.wagePlan10(w,club);
  views.push({day:w.day,capacity:amount(quote.capacity),pay:52*amount(quote.weekly),cash:amount(club.cash),
   count:club.roster.length,ending:club.roster.filter(p=>p.contract===1).length});
 }
 state();
 while(w.day<+stop){
  const d=w.day;
  C.advance(w,{until:d,stop:false});
  assert.equal(w.day,d+1);
  state();
  console.log(same,w.day,quotes.length,intents.length);
 }
 for(const [stamp,day,p,name,from,to,fee,kind]of w.globe20.transfers){
  if(stamp!==w.year||day<+start||day>=+stop||to!==id&&from!==id)continue;
  const target=w.teams[to]?.roster.find(a=>a.id===p);
  moves.push({day,p,name,from,to,price:amount(fee),kind,weekly:amount(target?.week17),
   offers:revealed.filter(q=>q.p===p)});
 }
 if(same)assert.deepEqual(w,load(+stop));
 return {quotes,intents,moves,views};
}
const original=await run(true);
const update=await run(false);
assert.equal(candidate,build(trial));
save(out,JSON.stringify({seed:23901,historical,candidate,round,checks,id,year:+year,first:+start,last:+stop,original,update})+'\n');
