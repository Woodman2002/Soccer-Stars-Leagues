// De normale loonberekening wordt op dezelfde persoon en dezelfde datum
// herhaald. De vergelijkingslonen worden nergens in het spel teruggeschreven.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const [src,dir,out,...years]=process.argv.slice(2);
assert.ok(src&&dir&&out&&years.length,'SIMULATIEMAP SITE UIT JAAR [...]');
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=name=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const build=digest('worker'),round=digest('round');
process.env.SSL_SITE=dir;
const {world_deals:D,world_loans:L,core_players:C}=await engine();
const euro=x=>Math.round(x*1000);
mkdirSync(out,{recursive:true});
function group(w,stage){
 const before=hash(JSON.stringify(w));
 const clubs=[],positions=[],loaned=new Set();
 const unique=new Set();
 for(const t of Object.values(w.teams)){
  const own=t.roster.filter(p=>!p.loan),outgoing=L.onLoan22(w,t);
  const local=[...own,...outgoing];
  for(const p of outgoing){
   assert.equal(p.loan.owner,t.id);loaned.add(p.id);
  }
  clubs.push({id:t.id,name:t.name,country:t.country,level:t.division+1,registered:t.roster.length,
   owned:local.length,arrears:euro(t.playerDue11||0),cash:euro(t.cash),watch:t.watch11?.level,
   paid:euro(t.flows?.playerPaid11||0),booked:euro(t.flows?.playerCost11||0),adjustment:euro(t.payAdjustment||0)});
  // Een huurling staat bij de huurder. Zijn bestaande contract blijft
  // bij de eigenaar. Bewaar beide werkgevers voor de kostenverdeling.
  for(const p of t.roster){
   if(p.coverSlot!=null||!(p.contract>0))continue;
   assert.ok(!unique.has(p.id));unique.add(p.id);
   const loan=p.loan,role=p.mood17?.role,rate=euro(C.wage(p)),job=p.role42;
   const facts=p.life20?.events?.filter(e=>e[0]===w.year&&[
    'Contract','Verlenging','Optie gelicht','Jeugdcontract','Contract afgelopen','Einde contract',
    'Contract ontbonden','Faillissement','Terug na huur','Koopoptie','Huur','Verhuur','Einde huur'].includes(e[2]));
   const h={id:p.id,name:p.name,age:p.age,club:t.id,level:t.division+1,rating:C.overall(p),
    rate,role,years:p.contract,
    owner:loan?.owner,share:loan?.share,start:loan?.start,stop:loan?.end42,
    signed:job&&[job.club,job.year,job.day,job.years,job.role],joined:p.joined17,terms:p.terms20,
    hold:!!(p.review29||p.mood17?.request),events:facts};
   if(stage==='0'||stage==='volgend'){
    h.rank=D.fitRole(t,p);
    h.fresh=euro(D.initialWage12(t,p));
    h.sameRole=euro(D.initialWage12(t,p,role));
    h.reference=w.labour11?.[h.rating]!=null?euro(w.labour11[h.rating]):null;
    h.base=euro(D.base17(p));
    if(!loan&&w.year===1){
     h.possible=[];
     for(let i=0;i<=Math.min(p.age-17,4-p.contract);i++){
      if(euro(D.initialWage12(t,p,role,i))===rate)h.possible.push(i);
     }
    }
   }
   positions.push(h);
  }
 }
 assert.equal(hash(JSON.stringify(w)),before);
 return {stage,year:w.year,day:w.day,clubs,positions};
}
for(const year of years.map(Number)){
 const halves=[];
 let parts;
 // Oudere archieven bewaren de eerstvolgende ochtend na de eerste speelronde.
 const early=existsSync(src+'/before-'+year+'-27.v8.gz')?'27':'28';
 for(const stage of ['0',early,'164','172-close','volgend']){
  const name=stage==='volgend'?'/after-'+year+'.v8':'/before-'+year+'-'+stage+'.v8.gz';
  const file=src+name;
  assert.ok(existsSync(file),file);
  const raw=readFileSync(file);
  const {w,build:origin,roundBuild,seed}=deserialize(stage==='volgend'?raw:gunzipSync(raw));
  assert.deepEqual([origin,roundBuild,seed,w.exact,w.perHalf,!!w.unemployed20],[build,round,23901,true,20,true]);
  assert.deepEqual([w.year,w.day],[stage==='volgend'?year+1:year,stage==='volgend'?0:parseInt(stage)]);
  if(stage==='0')parts=Array.from({length:173},(_,d)=>D.portion11(w,d));
  const result=group(w,stage);
  halves.push(result);
  console.log(build.slice(0,9),year,stage,result.positions.length);
 }
 const path=out+'/contractbasis-'+year+'.json.gz';
 writeFileSync(path,gzipSync(JSON.stringify({build,round,roles:D.roles17,target:D.target17,parts,year,halves})));
}
