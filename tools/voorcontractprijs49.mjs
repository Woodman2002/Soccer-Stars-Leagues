// Meet beide routes tijdens de echte afweging. De onderzochte speler en
// koper worden als gegevens van de eerdere meting meegegeven.
import {engine} from '../tests/bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [src,site,output,yearText,id,club]=process.argv.slice(2);
const year=Number(yearText);
assert.ok(src&&site&&output&&year&&id&&club,'BRON SITE UIT JAAR SPELER KOPER');
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=name=>hash(readFileSync(site+'/world/game-'+name+'.js'));
const source=JSON.parse(gunzipSync(readFileSync(output+'/koopsom-referentie-'+year+'.json.gz')));
const job=source.deals.find(x=>x.pid===id&&x.buyer===club&&!x.earlier);
assert.ok(job);
const {build,roundBuild,w}=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-164.v8.gz')));
assert.deepEqual([build,roundBuild,w.year,w.day,w.seed],[digest('worker'),digest('round'),year,164,23901]);
assert.deepEqual([build,roundBuild],[source.reference,source.round]);
const stages=[];
globalThis.inspectRoutes49=(p,t,route,result)=>{
 if(p?.id!==id||t?.id!==club)return;
 const x={day:w.day,route,...result};
 stages.push(x);
 console.log(JSON.stringify(x));
};
process.env.SSL_SITE=site;
const api=await engine(undefined,undefined,code=>{
 function insert(anchor,extra){
  assert.equal(code.split(anchor).length,2,anchor);
  code=code.replace(anchor,extra+'\n'+anchor);
 }
 insert(' const policy=need.depth.plan,secured=need.next;',
  " globalThis.inspectRoutes49(p,t,'voorcontract',{druk:need.depth.pressure});");
 insert(' if(!(sport>0))return;\n const years=D.horizons42(w,t,report,true)[0];',
  " globalThis.inspectRoutes49(p,t,'sport',{today,later,weight,wait,sport});");
 insert(' const urgency=weight*policy.insight*sport/(1+sport);',
  " globalThis.inspectRoutes49(p,t,'voorwaarden',{years,weekly:q.weekly,fee:q.fee,role:q.role});");
 insert(' const {deal,indication44}=M.preCheck42(w,t,seller,p,bid);',
  " globalThis.inspectRoutes49(p,t,'voorstel',bid);");
 insert(' if(fit>0)return {seller,p,fee:0,deal,reserve:held,bid,pre42:true,fit};',
  " globalThis.inspectRoutes49(p,t,'geschat',{fit});");
 insert('   const i=choices.findIndex(o=>o.p.id===x.p.id);',
  "   globalThis.inspectRoutes49(x.p,buyer,x.pre42?'overwogen voorcontract':'overwogen koop',{score:x.fit,weekly:x.deal.weekly,sign:x.deal.fee,role:x.deal.role,years:x.deal.years,fee:x.fee});");
 insert('    if(fit>=0&&(choices.length<reach20||fit>choices.at(-1).fit)){',
  "    globalThis.inspectRoutes49(p,buyer,'koopafweging',{fit,bijdrage:contribution,inschattingsfout:mistake*6,band:relationship*.047,beschikbaar:availability,druk:Math.min(3,priority)*.85,profiel:observed.profile&&!group.some(x=>x.profile===observed.profile)?1.2:0,wens:(p.mood17?.state===3||p.mood17?.request==='Transfer')?1.8:0});");
 return code;
});
const strategy=api.world_recruitment.strategy42;
let future;
api.world_recruitment.strategy42=function(w,t,p,need,sport,offer){
 const score=strategy.apply(this,arguments);
 if(p.id!==id||t.id!==club)return score;
 const route=offer.summer42?'weging vooraf':'weging koop';
 globalThis.inspectRoutes49(p,t,route,{sport,score:score.score,penalty:score.penalty,cost:score.cost,upfront:score.upfront,exposed:score.exposed});
 if(offer.summer42)future={day:w.day,p,need,sport,offer,original:score.score};
 else if(future?.day===w.day){
  const before=rate=>strategy(w,t,future.p,future.need,rate,future.offer).score;
  const repeat=before(future.sport);
  const same=before(sport);
  const atPre=strategy(w,t,p,need,future.sport,offer).score;
  globalThis.inspectRoutes49(p,t,'zelfde sportieve oordeel',{repeat,original:future.original,
   beide_koopoordeel:{koop:score.score,voorcontract:same},beide_voorcontractoordeel:{koop:atPre,voorcontract:repeat}});
 }
 return score;
};
const pre=api.world_recruitment.preCandidate42;
api.world_recruitment.preCandidate42=function(w,t,seller,p){
 const result=pre.apply(this,arguments);
 globalThis.inspectRoutes49(p,t,'kandidaat',{ok:!!result});
 return result;
};
for(const d of source.days){
 assert.equal(w.day,d.day);
 await api.world_career.advanceInBatches(w,{until:d.day,stop:false},async matches=>{
  assert.equal(matches.length,0);
  return [];
 });
 assert.equal(hash(JSON.stringify(w)),d.sha);
 console.log(d.day,d.sha);
 if(d.day>=job.day)break;
}
assert.ok(stages.length);
mkdirSync(output,{recursive:true});
writeFileSync(output+'/weging-'+year+'-'+id+'.json',JSON.stringify({build,roundBuild,job,stages},null,2)+'\n');
