// Meet de prijs van een bekend kasrisico bij één koper. De begroting,
// tegenstanders, spelers en regels zijn gelijk totdat de koper iets
// anders doet. Geen van de twee takken schrijft naar de bronwereld.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {engine} from '../tests/bundle.mjs';

const [archive,site,out,club='c208',year='4',start='19',stop='22']=process.argv.slice(2);
assert.ok(archive&&site&&out&&+start>=19&&+stop>+start,'ARCHIEF SITE UIT [CLUB JAAR EERSTE LAATSTE]');
const hash=x=>createHash('sha256').update(x).digest('hex');
const source=read(archive+'/before-'+year+'-'+start+'.v8.gz');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
process.env.SSL_SITE=site;
const money=x=>Math.round(x*1000);
async function run(weight){
 const data=deserialize(unpack(source)),w=data.w;
 assert.deepEqual([data.roundBuild,w.seed,w.day,w.year,w.perHalf,w.exact],[round,23901,+start,+year,20,true]);
 const {world_career:C,world_finance:F,world_recruitment:R,world_market:M}=await engine();
 const team=w.teams[club],costs=[],ordered=[],transfers=[];
 const assess=R.strategy42,quote=F.commitment42,hold=M.hold28;
 R.strategy42=function(w,t,p,need,sport,offer){
  if(t.id!==club)return assess.apply(this,arguments);
  let balance;
  // De volledige begroting blijft beschikbaar. Alleen het extra gewicht
  // bij de afweging van deze koper wordt tijdelijk uit- of aangezet.
  F.commitment42=function(){
   balance=quote.apply(this,arguments);
   return weight?balance:{...balance,late49:0,rows:balance.rows.map(x=>({...x,priorDue49:0}))};
  };
  try{
   const result=assess.apply(this,arguments);
   if(Number.isFinite(result.score))costs.push({day:w.day,id:p.id,name:p.name,price:money(offer.fee),
    sign:money(offer.deal.fee),wage:money(offer.deal.weekly),years:offer.deal.years,sport:result.sport,
    gap:money(Math.max(balance.late49,...balance.rows.map(x=>x.priorDue49||0))),exposed:money(result.exposed),assessment:result.score});
   return result;
  }finally{F.commitment42=quote}
 };
 M.hold28=function(w,t,b){
  const retained=hold.apply(this,arguments);
  if(t.id===club)ordered.push({day:w.day,id:b.p.id,name:b.p.name,price:money(b.fee),retained});
  return retained;
 };
 const before=money(team.cash);
 while(w.day<+stop){
  const d=w.day;
  C.advance(w,{until:d,stop:false});
  assert.equal(w.day,d+1);
  console.log(weight,w.day,costs.length,ordered.length);
 }
 for(const [stamp,day,id,name,from,to,fee,kind]of w.globe20.transfers){
  if(stamp!==w.year||day<+start||day>=+stop||to!==club&&from!==club)continue;
  transfers.push({day,id,name,from,to,price:money(fee),kind});
 }
 return {w,case:{weight,costs,ordered,transfers,before,after:money(team.cash),source:data.build,
  final:hash(JSON.stringify(w))}};
}
const left=await run(false),right=await run(true);
const same=isDeepStrictEqual(left.w,right.w),changes=[];
function differences(a,b,path){
 if(changes.length>=24||Object.is(a,b))return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'){
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
   if(changes.length>=24)break;
   differences(a[key],b[key],path+'.'+key);
  }
  return;
 }
 const tiny=value=>typeof value==='number'?value:String(value).slice(0,100);
 changes.push({path,from:tiny(a),to:tiny(b)});
}
if(!same)differences(left.w,right.w,'w');
assert.equal(left.case.before,right.case.before);
save(out,JSON.stringify({seed:23901,year:+year,first:+start,stop:+stop,club,build,round,
 snapshot:hash(source),same,firstChanges:changes,before:left.case,after:right.case},null,2)+'\n');
