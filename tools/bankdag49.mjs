// Herhaal de eerste markt dag voor dag. Alleen de tijdelijke testmodule
// krijgt observatiepunten, buiten het opgeslagen spel en zonder trekking.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [file,...names]=process.argv.slice(2);
const reference=readFileSync(file,'utf8').trim().split('\n').map(s=>JSON.parse(s));
const {build,seed}=reference[0];
assert.equal(createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex'),build);
const site=await engine('world/game-worker.js',null,code=>{
 const before=(anchor,extra)=>{
  assert.equal(code.split(anchor).length,2,anchor);
  code=code.replace(anchor,'globalThis.logBench49(buyer,'+extra+');\n'+anchor);
 };
 before('const watch=mid&&watchCover42(w,buyer);','{desk:true}');
 before('// A small positive balance can also require finance.','{active,watch,target:original.target,pressure:current.pressure,pledges:pledges.length}');
 before('if(bids.length&&bids[0].score>(choices[0]?.fit??0))','{rental:bids.map(x=>x.p.name),prefersRental:bids.length>0&&bids[0].score>(choices[0]?.fit??0)}');
 before('if(!choices.length&&study)','{seen:seen.size,quotes:expensive.size,choices:choices.map(x=>x.p.name)}');
 return code;
});
const {world_career:C,world_deals:D,world_market:M,world_emergency:E,core_players:P}=site;
const w=C.createWorld(null,seed);
w.exact=true;w.perHalf=20;
const selected=Object.values(w.teams).filter(t=>names.includes(t.name));
assert.equal(selected.length,names.length);
let log;
globalThis.logBench49=(t,fields)=>{if(log.has(t))Object.assign(log.get(t),fields)};
function track(o,k,make){
 const old=o[k];assert.equal(typeof old,'function');
 o[k]=function(...a){
  const res=old.apply(this,a);
  const t=a[1];
  if(log.has(t))make(log.get(t),a,res);
  return res;
 };
}
track(D,'aiDeal',(r,a,res)=>{
 const why=res?'accepted':a[9]?.rejection||'unknown';
 r.responses[why]=(r.responses[why]||0)+1;
});
track(M,'hold28',(r,a,res)=>{if(res)r.offers.push(a[2].p.name)});
function check(){
 const ref=reference.find(r=>r.day===w.day);
 if(!ref)return;
 for(const [id,name,division,n,fit,cash,pay,due,pending,players] of ref.clubs){
  const t=w.teams[id],ps=t.roster.filter(p=>E.registered(t,p));
  assert.deepEqual([name,division,n,fit,cash,pay,due,pending,players],
   [t.name,t.division,ps.length,ps.filter(p=>E.playable(w,t,p)).length,Math.round(t.cash*1000),
   Math.round(1000*ps.reduce((s,p)=>s+P.wage(p)*(p.loan?.share??1),0)),
   Math.round(1000*((t.playerDue11||0)+(t.salaryDue22||0))),Number(!!t.pending22),ps.map(p=>p.id)]);
 }
}
check();
for(let day=0;day<27;day++){
 const before=new Map(selected.map(t=>[t,new Map(t.roster.map(p=>[p.id,p.name]))]));
 log=new Map(selected.map(t=>[t,{seed,day,club:t.name,cash:Math.round(t.cash*1000),due:Math.round((t.playerDue11||0)*1000),size:t.roster.length,responses:{},offers:[]}]));
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 check();
 for(const [t,r] of log){
  r.out=[...before.get(t)].filter(([id])=>!t.roster.some(p=>p.id===id)).map(([,name])=>name);
  r.in=t.roster.filter(p=>!before.get(t).has(p.id)).map(p=>p.name);
  r.end=t.roster.length;
  console.log(JSON.stringify(r));
 }
}
