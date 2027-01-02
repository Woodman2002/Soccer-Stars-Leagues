// Proef met de ongewijzigde beslissingen van de eerste zomermarkt.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=process.argv[2];
const {source,w}=deserialize(unpack(file(dir+'/opening-1.v8.gz')));
const sha=x=>createHash('sha256').update(x).digest('hex');
assert.equal(source.build,sha(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')));
assert(!source.ingreep&&w.year===1&&w.day===0&&w.seed===23901&&w.unemployed20);
const {world_career:C,world_loans:L,world_deals:D,core_players:Q}=await engine(undefined,undefined,src=>{
 const mark="const loan=type==='Huur'||type==='Verhuur';";
 assert.equal(src.split(mark).length,2);
 return src.replace(mark,mark+'globalThis.proef333(w,p,from,to,fee,type);');
});
const sample=new Set(['c102','c144','c178','c38','c111','c247','c245','c110','c183','c92','c249']);
const keep=(r,k)=>Object.fromEntries(k.split(' ').map(key=>[key,r?.[key]]));
const clubs=k=>w.teams[k]?.name||k;
const view=t=>t.roster.map(Q.overall).sort((a,b)=>b-a);
const pick=r=>keep(r,'home away minutesHome minutesAway possible stage training prospect gain player willing request recent limited49 playableShare49 homeTrack track needNow benchRisk benchQuality49');
const entries=[],contracts=[],seen=[],offered=[],reviewed=[];
const route=L.pathway42,grade=L.tenant42,review=L.review42,owner=L.offer27;
L.pathway42=function(state,t,b,p,...args){
 const r=route(state,t,b,p,...args);
 if(sample.has(b.id)||sample.has(t.id))entries.push({d:w.day,id:p.id,from:t.id,to:b.id,...pick(r)});
 return r;
};
L.review42=function(state,t,b,p,...args){
 const r=review(state,t,b,p,...args);
 if(sample.has(b.id)||sample.has(t.id))reviewed.push({d:w.day,id:p.id,from:t.id,to:b.id,...pick(r.pathway)});
 return r;
};
L.offer27=function(state,t,b,p,share,option,terms,...args){
 const result=owner(state,t,b,p,share,option,terms,...args);
 if((sample.has(t.id)||sample.has(b.id))&&result.ok)
  offered.push({d:w.day,id:p.id,from:t.id,to:b.id,share,option,fee:terms?.fee28,...keep(result,'goal preference ownerValue tenantValue chance rights')});
 return result;
};
L.tenant42=function(state,t,p,pact,terms,r,...args){
 const v=grade(state,t,p,pact,terms,r,...args);
 if(sample.has(t.id)||t.id==='c105')seen.push({d:w.day,id:p.id,buyer:t.id,level:Q.overall(p),
  report:Q.overall(r.report),...keep(terms,'share fee'),...keep(v,'interest idle burden loss continuity overlap work opportunity score resources'),
  bank:view(t),...keep(r.depth,'workload ready42 near42 needSubs pressure wageRoom'),chance:r.chance?.share??r.chance,cover:r.need?.coverPlan?.immediate});
 return v;
};
globalThis.proef333=function(state,p,a,b,fee,type,...rest){
 if(sample.has(a)||sample.has(b)){
  const match=q=>q.id===p.id&&q.d===w.day&&q.from===a&&q.to===b;
  const item={id:p.id,d:w.day,name:p.name,from:a,seller:clubs(a),to:b,buyer:clubs(b),fee,type,level:Q.overall(p),
   sellerGroup:w.teams[a]&&view(w.teams[a]),buyerGroup:w.teams[b]&&view(w.teams[b])};
  if(type==='Huur'){
   const share=p.loan?.share;
   Object.assign(item,{share,goal:p.loan?.pact27?.goal,
    intent:entries.findLast(match)??reviewed.findLast(match),
    owner:offered.findLast(q=>match(q)&&q.share===share&&q.fee===fee),
    buyerView:seen.findLast(q=>q.id===p.id&&q.d<=w.day&&q.buyer===b&&q.share===share&&q.fee===fee)});
  }
  contracts.push(item);
 }

};
for(const until of [16,18,26])C.advance(w,{until,stop:false});
const games=w.fixtures.filter(f=>f.sc).map(f=>[f.id,f.h,f.a,f.sc,f.winner]);
const before=JSON.parse(file(dir+'/1-27-opslag.json'));
assert.equal(sha(JSON.stringify(games)),before.gameHash);
const market=JSON.parse(unpack(file(dir+'/season-1-after-window.json.gz')));
for(const [id,t] of Object.entries(w.teams)){
 const list=t.roster.map(p=>[p.id,Q.overall(p),p.loan?.owner??null]);
 const snapshot=market.clubs[id];
 assert.deepEqual(list,snapshot.roster.map(p=>[p.id,p.rating,p.owner??null]));
 assert.equal(t.cash,snapshot.cash);
}
assert.equal(contracts.filter(x=>x.id==='p1sq2dt1-2').length,1);
console.log(JSON.stringify({source,gameHash:before.gameHash,contracts,aitor:seen.filter(q=>q.id==="p1sq2dt1-2"),candidates:seen.filter(q=>q.buyer==="c102"&&q.d>=22)}));
