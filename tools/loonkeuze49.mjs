// Dezelfde speler en werkgever op de ochtend van een werkelijke
// verlenging. Vergelijk alleen de gevraagde voorwaarden. De club doet
// in deze doorsnede geen bieding en krijgt geen extra betaalruimte.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [src,site,files,jaar,dag='164']=process.argv.slice(2);
const year=Number(jaar),day=Number(dag);
assert.ok(src&&site&&files&&year>=1&&day>=0&&day<172,'SIMULATIE SITE CONTRACTGEGEVENS JAAR [DAG]');
const hash=b=>createHash('sha256').update(b).digest('hex');
const digest=k=>hash(readFileSync(site+'/world/game-'+k+'.js'));
const read=file=>gunzipSync(readFileSync(file));
const {w,build,roundBuild,seed}=deserialize(read(src+'/before-'+year+'-'+day+'.v8.gz'));
const data=JSON.parse(read(files+'/contractenbron-'+year+'.json.gz'));
assert.deepEqual([build,roundBuild,seed,w.year,w.day,w.exact,w.perHalf,data.build,data.year],
 [digest('worker'),digest('round'),23901,year,day,true,20,build,year]);
process.env.SSL_SITE=site;
const {world_deals:D,core_players:A}=await engine();
const euro=x=>Math.round(x*1000),snapshot=hash(JSON.stringify(w));
const results=[],missing=[];
for(const e of data.deals){
 if(!e.match||e.day!==day)continue;
 const t=w.teams[e.club],p=t.roster.find(a=>a.id===e.player);
 if(!p||p.loan||p.contract!==e.contract||p.mood17?.role!==e.match.oldRole||euro(A.wage(p))!==euro(e.previous)){
  missing.push({id:e.player,club:e.club,reason:'gewijzigde uitgangspositie'});
  continue;
 }
 const current=p.mood17.role,weekly=euro(A.wage(p));
 const fresh=euro(D.initialWage12(t,p,current));
 const memo=new Map();
 function request(years,role){
  const k=years+'/'+role;
  if(!memo.has(k))memo.set(k,D.proposal(w,t,p,t,years,role));
  return memo.get(k);
 }
 function quote(years,role,flags={}){
  const offer=request(years,role);
  if(!offer?.willing)return {reason:offer?.reason||'Afgewezen'};
  const d=D.negotiate20(w,t,p,offer,{sign28:0,...flags});
  assert.ok(d?.willing&&d.weekly>=d.minimum);
  return {ask:euro(d.weekly),minimum:euro(d.minimum),sign:euro(d.fee)};
 }
 const durations={};
 for(let years=p.contract+1;years<=4;years++)durations[years]=quote(years,current);
 const same=quote(e.years,current),role=quote(e.years,e.role);
 const signed=quote(e.years,e.role,{sign28:e.signing||0});
 const incentive=quote(e.years,e.role,{sign28:e.signing||0,appearance:true});
 const option=quote(e.years,e.role,{sign28:e.signing||0,extend:true});
 const rating=A.overall(p),market=w.labour11?.[rating];
 results.push({name:p.name,club:t.name,id:p.id,team:t.id,level:t.division+1,rating,age:p.age,market:market==null?null:euro(market),
  security:D.persona20(p).security,oldYears:p.contract,years:e.years,current,offered:e.role,weekly,fresh,
  accepted:euro(e.weekly),sign:euro(e.signing||0),same,role,signed,incentive,option,durations});
}
assert.equal(hash(JSON.stringify(w)),snapshot,'De loonproef wijzigde de opgeslagen toestand.');
const sums={};
for(const [key,a,b] of [['oud_versus_voorstel','weekly','same'],['rol','same','role'],
 ['tekengeld','role','signed'],['inzetpremie','signed','incentive'],['optie','signed','option'],['twee_of_drie_jaar','2','3'],['drie_of_vier_jaar','3','4']]){
 const take=(x,key)=>key==='weekly'?x.weekly:(x[key]||x.durations[key])?.ask;
 const pairs=results.map(x=>[take(x,a),take(x,b)]).filter(z=>z.every(Number.isFinite));
 const delta=pairs.map(([a,b])=>b-a);
 sums[key]={both:pairs.length,lower:delta.filter(x=>x<0).length,higher:delta.filter(x=>x>0).length,
  equal:delta.filter(x=>x===0).length,annual:52*delta.reduce((x,y)=>x+y,0)};
}
const summary={year,day,build,roundBuild,snapshot,n:results.length,missing,sums};
console.log(JSON.stringify(summary));
mkdirSync(files,{recursive:true});
writeFileSync(files+'/loonkeuze-'+year+'-'+day+'.json.gz',gzipSync(JSON.stringify({summary,results})));
