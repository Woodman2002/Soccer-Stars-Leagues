// Ask the market on copies of real opening days. Never remove an existing
// contract or force a bid. Quotes at different desks are alternatives.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [dir,last='1',dates='0,17']=process.argv.slice(2);
const worker='world/game-worker.js';
const digest=buf=>createHash('sha256').update(buf).digest('hex');
const build=digest(read((process.env.SSL_SITE||'dist/site')+'/'+worker));
const {world_recruitment:R,world_market:M,world_abroad:B,core_players:U,talent29:Y}=await engine(worker,undefined,code=>{
 const token='return {marketDesk49,registeredPlayer,';
 assert.equal(code.split(token).length,2);
 // End an academy enquiry just before a bid would be filed.
 const point='const race=p.race29??={due:decision,offers:[]};';
 assert.equal(code.split(point).length,2);
 return code.replace(token,'return {decisionPlan42,marketDesk49,registeredPlayer,')
  .replace(point,'return {date:Math.min(decision,p.race29?.due??Infinity),accept:q.accept};');
});
const euro=v=>Math.round(v*1000);
const amount=v=>v.sign+52*v.week;
const cheapest=(a,b)=>amount(a)-amount(b)||a.id.localeCompare(b.id,'en');
function quote(p,kind,q){
 return {id:p.id,name:p.name,age:p.age,kind,week:euro(q.weekly),sign:euro(q.fee),years:q.years,
  role:q.role,level:U.overall(p)};
}
for(let year=1;year<=+last;year++)for(const day of dates.split(',').map(Number)){
 const data=read(dir+'/before-'+year+'-'+day+'.v8.gz');
 const {w,build:source}=deserialize(gunzipSync(data));
 assert.equal(w.year,year);assert.equal(w.day,day);
 const before=digest(JSON.stringify(w));
 for(const t of Object.values(w.teams).filter(t=>t.division===4)){
  const group=R.registration43(w,t,0);
  const own=group.five.concat(group.bench).map(p=>({
   id:p.id,name:p.name,level:U.overall(p),kind:p.loan?'huur':'contract',age:p.age,
   week:euro(U.wage(p)*(p.loan?.share??1)),rawWeek:1000*U.wage(p)*(p.loan?.share??1),sign:0,years:p.contract
  }));
  // This is an extra roster quote. A shortfall of two or more requires
  // a bundle. Do not silently interpret a rejected single as an entire market.
  const reasons={},options=[],free=[];
  const fail=reason=>reasons[reason]=(reasons[reason]||0)+1;
  for(const p of w.free){
   if(p.suspended20>17||p.injuredUntil>17||M.agreement14(w,p)){fail('niet tijdig beschikbaar');continue}
   const deals=[1,2,3,4].map(years=>B.contract42(w,t,null,p,years)).filter(q=>q?.willing);
   if(!deals.length){fail('geen belangstelling');continue}
   const x=deals.map(q=>({q,...quote(p,'vrij',q)})).sort(cheapest);
   let why='geen tijdige reactie';
   for(const {q,...view} of x){
    const {due}=M.decisionPlan42(w,t,p,'free',0,[],q);
    if(due>17)continue;
    const offer={p,deal:q,seller:null,fee:0,due};
    const plan=R.package44(w,t,[offer]);
    if(!plan.ok){why=plan.reason;continue}
    free.push(offer);
    options.push({...view,due});
    why=null;
    break;
   }
   if(why)fail(why);
  }
  for(const p of Y.list(w,t)){
   const q=Y.ask(w,t,t,p),why=Y.blocked(w,t,t,p,q);
   if(why||!q.accept||p.suspended20>17||p.injuredUntil>17){fail('opleiding · '+(why||q.reason||'geen direct akkoord'));continue}
   const check=Y.offer(w,t,t,p,q.weekly,q.years,true);
   const due=check.date??(p.race29?.offers?.find(o=>o.club===t.id&&o.weekly===q.weekly&&o.years===q.years)&&p.race29.due);
   if(!Number.isInteger(due)||due>17||check.accept===false){fail('opleiding · geen tijdige aanbieding');continue}
   options.push({...quote(p,'jeugd',q),due});
  }
  const tail=free.sort((a,b)=>cheapest(quote(a.p,'vrij',a.deal),quote(b.p,'vrij',b.deal))).slice(0,5);
  const combined=tail.length?R.package44(w,t,tail):null;
  console.log(JSON.stringify({source,build,year,day,id:t.id,club:t.name,cash:euro(t.cash),group:group.available,missing:group.missing,
   watch:t.watch11?.level||0,venue:group.venue,rent:euro(t.site37?.rent42||0),service:euro(t.site37?.service42||0),seats:t.site37?.seats,
   own,free:w.free.length,school:Y.list(w,t).length,options:options.sort(cheapest),reasons,
   combined:combined&&{ids:tail.map(x=>x.p.id),ok:combined.ok,reason:combined.reason,warning:combined.warning}}));
 }
 assert.equal(digest(JSON.stringify(w)),before,'Offertes mogen geen wijziging in de oorspronkelijke wereld veroorzaken');
}
