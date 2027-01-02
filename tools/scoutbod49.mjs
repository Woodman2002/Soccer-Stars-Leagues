// Count decisions at the two bid desks used in the original comparison.
// Reports, commissions and contracts are separate measurements.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {oudeBeginstand} from '../tests/beginstand.mjs';
const {world_career:C,world_abroad:B,world_market:M,world_recruitment:R,core_players:U,talent29:T}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const [origin='oud',limit='2',control]=process.argv.slice(2);
const init=origin==='oud'?{w:oudeBeginstand(23901,null)}:origin==='nieuw'?{w:C.createWorld(null,23901)}:deserialize(gunzipSync(read(origin)));
const {w}=init;
assert.ok(w.unemployed20&&w.day===0);
const initial=structuredClone(w),calls=[];
const methods=[[M,'hold28'],[B,'submit42']];
const originals=methods.map(([obj,key])=>obj[key]);
const opts={until:+limit,arrive:+limit,stop:false};
const absent=t=>!!t.absent9?.includes('scouting');
const category=t=>t.outside42?'buitenland':absent(t)?'ontbreekt':!t.facilities.scouting?'basis':'netwerk';
try{
 for(const [i,[module,key]] of methods.entries())module[key]=function(world,buyer,...args){
  const [seller,p]=key==='hold28'?[args[0].seller,args[0].p]:args.slice(0,2);
  const report=R.report9(world,buyer,p);
  const row={day:world.day,via:key,buyer:buyer.id,club:buyer.name,kind:category(buyer),
   paid:Math.round(((buyer.outside42?buyer.scoutCost42:buyer.flows?.missions29)||0)*1000),from:seller?.id||'free',id:p.id,name:p.name,
   info:report.confidence,prior:T.prior(world,buyer,p),known:!!buyer.eyes29?.[p.id],
   sent:[buyer.mission29,...buyer.studies42||[]].some(o=>o?.[0]===p.id)||
    (buyer.scouts42||[]).some(o=>!o.done&&o.target20===p.id),
   estimated:U.overall(report),actual:U.overall(p)};
  const result=originals[i](world,buyer,...args);
  if(key==='hold28'?result:!result.reason)calls.push(row);
  return result;
 };
 C.advance(w,opts);
}finally{for(const [i,[obj,key]] of methods.entries())obj[key]=originals[i]}
assert.equal(w.day,+limit);
const pair=x=>x.buyer+'|'+x.id;
const distinct=rows=>[...new Map(rows.map(x=>[pair(x),x])).values()];
for(const x of calls){
 const p=T.sourceOf(w,x.id),arrived=p.t?.id===x.buyer;
 const deal=w.deals.find(a=>a.to===x.buyer&&a.id===x.id&&a.year===w.year&&a.day>=x.day);
 if(!arrived&&deal)x.trace={employer:p.t?.id,actions:w.deals.filter(a=>a.id===x.id&&a.year===w.year)};
 x.arrived=arrived;x.loan=!!(arrived&&p.p.loan);x.transfer=deal?[deal.day,deal.type,deal.fee]:null;
}
const stats=rows=>({bids:rows.length,pairs:distinct(rows).length,
 buyers:new Set(rows.map(r=>r.buyer)).size,wrong:rows.filter(x=>x.estimated!==x.actual).length,
 arrived:distinct(rows.filter(x=>x.arrived&&!x.loan)).length,loans:distinct(rows.filter(x=>x.loan)).length,
 both:distinct(rows.filter(x=>x.arrived&&!x.loan&&x.transfer)).length});
const none=calls.filter(x=>!x.prior&&!x.known&&!x.sent),wrong=none.filter(x=>x.estimated!==x.actual);
const clubs=Object.values(initial.teams).filter(absent).map(t=>t.name);
const summary={build,input:init.build||origin,seed:w.seed,year:w.year,day:w.day,clubs,all:stats(calls),noPrior:stats(calls.filter(x=>!x.prior)),
 withoutReport:stats(none),wrong:stats(wrong),withoutSpending:stats(none.filter(x=>!x.paid)),
 groups:Object.fromEntries(['ontbreekt','basis','netwerk','buitenland'].map(group=>[group,stats(none.filter(x=>x.kind===group))]))};
const signature=hash(JSON.stringify(w));
console.error(JSON.stringify(summary));
if(control){
 const base=JSON.parse(read(control,'utf8'));
 for(const key of ['build','input','seed','year','day'])assert.equal(summary[key],base.summary[key]);
 assert.equal(signature,base.signature);
}else{
 C.advance(initial,opts);
 assert.equal(signature,hash(JSON.stringify(initial)));
}
console.log(JSON.stringify({summary,signature,calls},null,1));
