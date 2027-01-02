// Gebruik twee zelf gebouwde workers die uitsluitend het beoogde verschil
// bevatten, plus de vertrouwde lokale --compact opnamen van de referentie.
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [src,ref,next,output,expected,season='1',kind='aanpassing']=process.argv.slice(2);
const year=Number(season),first=164,last=172;
assert.ok(src&&ref&&next&&output&&/^[a-f0-9]{64}$/.test(expected));
assert.ok(['referentie','aanpassing'].includes(kind));
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=(dir,name)=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const reference=digest(ref,'worker'),trial=digest(next,'worker'),round=digest(ref,'round');
assert.equal(digest(next,'round'),round);
function original(day){
 const state=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-'+day+'.v8.gz')));
 assert.deepEqual([state.build,state.roundBuild,state.seed,state.w.year,state.w.day,state.w.exact],[reference,round,23901,year,day,true]);
 return state.w;
}
// Het tweede pad is eerder zonder deze meetpunten uitgevoerd. Controleer
// de hele wereld opnieuw vóór sluiting van de laatste dag.
const dir=kind==='referentie'?ref:next;
process.env.SSL_SITE=dir;
const w=original(first),deals=[],pending=new Map(),sales=[],days=[];
const instrument=code=>{
 function insert(anchor,extra){
  assert.equal(code.split(anchor).length,2,anchor);
  code=code.replace(anchor,extra+anchor);
 }
 insert('return {registeredPlayer,separation,entries14,',
  'globalThis.inspectWait49=preferenceOpen42;\n');
 const anchor=code.match(/^  module[0-9]+\.cashDay44\(w,buyer,upfront\+best\.deal\.fee,seller\);/m)?.[0];
 assert.ok(anchor);
 insert(anchor,'  globalThis.inspectJob49(w,seller,buyer,p,best.deal,fee,globalThis.inspectWait49);\n');
 const cash=code.match(/^  module[0-9]+\.handoff12\(w,s,t,p\);splitPastWages\(w,s,wage\(p\),t,deal\.weekly\);/m)?.[0];
 assert.ok(cash);
 insert(cash,
  '  globalThis.inspectJob49(w,s,t,p,deal,fee,preferenceOpen42);\n');
 insert('  splitPastWages(w,seller,wage(p),buyer,x.weekly);',
  '  globalThis.inspectJob49(w,seller,buyer,p,{...x,fee:x.signing},x.fee,null);\n');
 insert(' move20(w,p,from,to,fee,type,loan);const c=p.sellOn,beneficiary=c&&w.teams[c.club];',
  ' globalThis.inspectMove49(w,p,from,to,fee,type);\n');
 return code;
};
const api=await engine(undefined,undefined,instrument),D=api.world_deals,M=api.world_market,C=api.core_players;
const euro=x=>Math.round(x*1000);
globalThis.inspectJob49=(w,s,t,p,deal,fee,preference)=>{
 if(!s||!w.teams[s.id]||!w.teams[t.id])return;
 const share=p.sellOn&&w.teams[p.sellOn.club]?D.resaleShare(p,s.id,fee):0;
 const split=deal.options20?.split?Math.floor(fee/2):0;
 const portion=D.portion11(w),wages=deal.weekly*52*(1-portion+deal.years);
 const job={year:w.year,day:w.day,pid:p.id,name:p.name,seller:s.id,oldClub:s.name,buyer:t.id,newClub:t.name,
  oldYears:p.contract,oldPay:euro(C.wage(p)),option:!!p.terms20?.extend,value:euro(C.value(p)),
  rating:C.overall(p),fee:euro(fee),late:euro(split),conditional:euro(deal.options20?.extra||0),
  share:euro(share),net:euro(fee-share),today:euro(fee-share-split),saved:euro(C.wage(p)*52*(1-portion)),
  pay:euro(deal.weekly),sign:euro(deal.fee||0),years:deal.years,role:deal.role,portion,
  wages:euro(wages),buyerNow:euro(fee-split+(deal.fee||0)),committed:euro(fee+wages+(deal.fee||0)),
  earlier:!preference};
 if(preference&&M.preOpen42(w,p)&&!p.terms20?.extend){
  // De speler ziet exact hetzelfde loon, tekengeld, aantal volle jaren
  // en dezelfde rol, maar kan pas volgend seizoen aansluiten.
  const proposal={weekly:deal.weekly,sign:deal.fee||0,years:deal.years,role:deal.role,fee:0};
  const check=M.preCheck42(w,t,s,p,proposal);
  job.pre={reason:check.reason||'',counter:check.salary,valid:!!check.deal,cost:euro(proposal.sign+proposal.years*52*proposal.weekly)};
  if(check.deal){
   const view=preference(w,p,s,t,check.deal);
   job.pre.wait=view.wait;job.pre.reason=view.reason;
  }
 }
 pending.set(p,job);
};
globalThis.inspectMove49=(w,p,from,to,fee,type)=>{
 if(!w.teams[from]||!w.teams[to]||['Huur','Verhuur'].includes(type))return;
 const job=pending.get(p);
 sales.push({year:w.year,day:w.day,pid:p.id,name:p.name,from,to,fee:euro(fee),type,matched:!!job});
 if(!job){assert.notEqual(type,"Transfer",p.name);return;}
 pending.delete(p);
 assert.deepEqual([p.id,from,to,euro(fee),p.contract,euro(C.wage(p))],
  [job.pid,job.seller,job.buyer,job.fee,job.years+1,job.pay]);
 deals.push(job);
};
const pool=roundPool(1,dir);
mkdirSync(output,{recursive:true});
try{
 while(!w.finished&&w.day<=last){
  const day=w.day;
  await api.world_career.advanceInBatches(w,{until:day,stop:false},async matches=>{
   assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(matches);
  });
  const sha=hash(JSON.stringify(w));
  days.push({day,sha,sales:sales.length,deals:deals.length});
  console.log(kind,w.year,day,w.day,sha,sales.length,deals.length,deals.filter(x=>x.oldYears===1).length);
  if(day<last)assert.equal(w.day,day+1);
  if(day===last-1){
   assert.equal(sha,expected);
   if(kind==='referentie')assert.deepEqual(w,original(last));
  }
  writeFileSync(output+'/koopsom-'+kind+'-'+year+'.json.gz',gzipSync(JSON.stringify({reference,trial,round,kind,deals,sales,days})));
  if(day===last)break;
 }
 assert.equal(pending.size,0);
}finally{await pool.close()}
