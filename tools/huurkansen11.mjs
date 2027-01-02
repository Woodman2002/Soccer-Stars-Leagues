// Compare the borrower's own information with the route the player
// assesses. Match the exact loan terms rather than only the player.
import {engine} from '../tests/bundle.mjs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const [folder,trial,expected,output,comparison]=process.argv.slice(2);
const src=resolve(folder),site=resolve(trial),observed=expected==='-'?null:JSON.parse(gunzipSync(readFileSync(expected)));
const {year=Number(process.env.SSL_JAAR11||1),first=0,last=27}=observed||{};
const hash=dir=>createHash('sha256').update(readFileSync(join(dir,'world/game-worker.js'))).digest('hex');
const original=hash(resolve(src,'../site')),current=hash(site);
const saved=deserialize(gunzipSync(readFileSync(join(src,'before-'+year+'-'+first+'.v8.gz'))));
assert.deepEqual([saved.build,saved.w.year,saved.w.day,saved.w.exact],[original,year,first,true]);
if(observed)assert.equal(current,observed.mode==='proef'?observed.adjusted:original);
const w=saved.w;
assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
process.env.SSL_SITE=site;
const compared=comparison&&hash(comparison);
function secondOpinion(s){
 // The two programs are built from the same manifest. Only the valuation
 // functions are added. All appointments, bids, injuries, prices and
 // settlement rules still come from the original application.
 const mapping=dir=>readFileSync(resolve(dir,'../../src/bundles.json'),'utf8');
 assert.equal(mapping(site),mapping(comparison));
 const update=readFileSync(resolve(comparison,'world/game-worker.js'),'utf8');
 const block=name=>{
  const begin=update.indexOf('function '+name+'(');
  assert.ok(begin>=0,name);
  const end=update.indexOf('\n}\n',begin);
  assert.ok(end>begin);
  return update.slice(begin,end+3);
 };
 const insert=(where,extra)=>{
  assert.equal(s.split(where).length,2,where);
  s=s.replace(where,()=>extra+where);
 };
 insert('function strategy42(',block('overlap49').replace('function overlap49(','function auditCover11('));
 insert('strategy42,building42,','auditCover11,');
 const methods=(block('interest42')+block('borrower49')+block('service49')+block('tenant42'))
  .replaceAll('interest42(','auditInterest11(').replaceAll('borrower49(','auditBuyer11(').replaceAll('service49(','auditWork11(')
  .replaceAll('tenant42(','auditLoan11(').replaceAll('.overlap49(','.auditCover11(');
 insert('function tenant42(',methods);
 insert('tenant42,matches42,','auditBuyer11,auditLoan11,');
 return s;
}

const {world_career:C,world_abroad:A,world_loans:L,world_recruitment:R,world_competitions:T,world_finance:F,core_players:Q,world_deals:D}=await engine(undefined,undefined,s=>{
 if(comparison)s=secondOpinion(s);
 const start=s.indexOf('function rental44(w,t,seller,p,desk,report,shares=');
 const end=s.indexOf(' return best;',start);
 assert.ok(start>0&&end>start&&end<s.indexOf('function contacts44(',start));
 return s.slice(0,end)+' if(best) globalThis.verhuur11(t,p,desk,report,best,path);\n'+s.slice(end);
});
const offers=new Map(),initial={},closing={},daily=[],submissions=[];
const key=(t,id,fee,loan)=>JSON.stringify([t.id,id,fee,loan.share,loan.end42,loan.option,!!loan.must28]);
function observe(t,p,fee,terms,report,need,info){
 const seen=R.minutes42(w,t,report,undefined,'now',undefined,terms.end42);
 const later=terms.option?R.minutes42(w,t,report,undefined,'next'):null;
 const direct=R.marginal42(t,report,need),d=need.depth;
 offers.set(key(t,p.id,fee,terms),{when:w.day,estimate:Q.overall(report),confidence:report.confidence,
  next:later?.share,known:seen.minutes,games:seen.games,role:seen.role,share:seen.share,gain:direct.gain,bench:direct.bench,rank:direct.rank,
  pressure:d.pressure,ready:d.ready42,vacant:need.coverPlan?.immediate,first:direct.shifts?.now,
  previous:(w.crossBids42||[]).filter(o=>o.to===t.id).map(x=>[x.day,x.due,x.id,x.fee,x.weekly]),
  depth:need.players.map(q=>[q.id,Q.overall(q)]),...info});
}
const remote=new Map(),prices=new WeakMap();
globalThis.verhuur11=(t,p,desk,report,best,path)=>{
 const forecast=R.minutes42(w,t,report,undefined,'now');
 remote.set(key(t,p.id,best.fee,best.bid),{day:w.day,estimate:Q.overall(report),known:forecast.minutes,
  games:forecast.games,personal:path.minutesAway,home:path.minutesHome,score:best.score});
};
let registration=null;
const register=T.registration22;
T.registration22=function(g){
 const news=register.apply(this,arguments);
 if(g.day===17){
  assert.equal(registration,null);
  registration=Object.fromEntries(Object.values(g.teams).map(t=>[t.id,
   {pending:!!t.pending22,closed:!!t.insolvent22,gap:T.registrationGap42(g,t),count:t.roster.length}]));
 }
 return news;
};
function assess(t,p,pact,terms,review){
 if(!comparison)return;
 // Prior versions kept the confidence but did not cache the player's
 // future share. Recreate that part on the isolated desk as well.
 const q=L.auditLoan11(w,t,p,pact,terms,{...review,future:undefined});
 return {work:q.work,score:Number.isFinite(q.score)?q.score:null,interest:q.interest,burden:q.burden,idle:q.idle,overlap:q.overlap,
  loss:q.loss,opportunity:q.opportunity,continuity:q.continuity,timing:q.timing?.penalty,unfunded:q.unfunded};
}
const local=L.tenant42;
const arrivals=[];
let bidder=null;
L.tenant42=function(g,t,p,pact,terms,review){
 const result=local.apply(this,arguments);
 if(bidder&&bidder.id===p.id&&bidder.to===t.id){
  bidder.options.push({fee:terms.fee,part:terms.share,known:review.chance,
   score:Number.isFinite(result.score)?result.score:null});
 }
 prices.set(terms,{work:result?.work,idle:result?.idle,overlap:result?.overlap,interest:result?.interest,burden:result?.burden});
 if(result?.score>0&&pact.minutesAway!=null)observe(t,p,terms.fee,terms,review.report,review.need,{
  score:result.score,interest:result.interest,burden:result.burden,priority:pact.priority,
  possible:pact.possible,personal:pact.minutesAway,home:pact.minutesHome,forecast:review.chance,
  alternative:assess(t,p,pact,terms,review),...prices.get(terms)});
 return result;
};
const foreign=A.candidate42;
A.candidate42=function(g,t,parent,p,report,need,fit,policy,reserve,pledges){
 assert.equal(bidder,null);
 bidder={when:g.day,to:t.id,seller:parent.id,id:p.id,options:[]};
 const result=foreign.apply(this,arguments);
 bidder.choice=!result?'geen':result.bid.loan?'huur':'koop';
 bidder.score=result?.fit;
 if(bidder.options.length)arrivals.push(bidder);
 bidder=null;
 if(result?.bid?.loan&&result.fit>0){
  const path=L.pathway42(w,parent,t,p);
  const view=comparison&&{...L.auditBuyer11(w,t,p,report),depth:need.depth,need,held:reserve,
   heldBids:pledges?.held,heldPay:pledges?.heldPay,delayedPay:pledges?.delayedPay,school:pledges?.school};
  const alternative=assess(t,p,{priority:0},result.bid,view);
  observe(t,p,result.fee,result.bid,report,need,{alternative,score:result.fit,...prices.get(result.bid),personal:path.minutesAway,possible:path.possible,home:path.minutesHome});
 }
 return result;
};
const request=A.submit42;
A.submit42=function(g,t,parent,p,bid){
 const answer=request.apply(this,arguments);
 if(!t.outside42&&bid.loan)submissions.push({club:t.id,id:p.id,day:w.day,due:answer.due,reason:answer.reason});
 return answer;
};
const money=x=>Math.round(x*1000);
function snapshot(map){
 for(const t of Object.values(w.teams)){
  const q=F.budgetForecast(w,t);
  map[t.id]={cash:money(t.cash),expected:money(q.closing),name:t.name,
   roster:t.roster.map(p=>[p.id,Q.overall(p)]),pending:!!t.pending22};
 }
}
// Independent, optional control for minutes already played during
// the market. Observe only registered appearances, not predicted slots.
const usage=process.env.SSL_INZET11,played=[];
if(usage){
 const record=D.record20;
 D.record20=function(g,t,p,f,m,s,i,minutes){
  if(g===w&&p.loan&&minutes>0)played.push([p.id,t.id,f.id,f.day,f.type,minutes]);
  return record.apply(this,arguments);
 };
}
snapshot(initial);
while(w.day<last){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.equal(w.day,d+1);
 daily.push([d,w.moves,w.youth,w.retired]);
 console.log(w.year,w.day,w.moves,w.youth,offers.size);
}
snapshot(closing);
delete globalThis.verhuur11;
if(first<=17&&last>17)assert.ok(registration);
const signed=w.globe20.transfers.filter(m=>m[0]===year&&m[1]>=first&&m[1]<last);
if(observed){
 assert.deepEqual(signed,observed.signed);
 assert.deepEqual(registration,observed.registration);
 assert.deepEqual(daily,observed.daily);
 for(const [id,t] of Object.entries(closing)){
  const r=observed.closing[id];
  assert.deepEqual([t.cash,t.expected,t.roster],[r.cash,r.expected,r.players.map(p=>[p[0],p[3]])]);
 }
}
const rentals=[],external=[],remaining=[];
for(const [year,day,id,name,from,to,fee,type] of signed){
 if(type!=='Huur')continue;
 if(!closing[to]){
  const t=A.employer42(w,to),p=t.roster.find(a=>a.id===id);
  assert.equal(p?.loan?.owner,from);
  external.push({year,day,id,name,from,to,fee,share:p.loan.share,weekly:Q.wage(p),
   bid:remote.get(key(t,id,fee,p.loan))});
  continue;
 }
 const t=w.teams[to],p=t.roster.find(a=>a.id===id);
 assert.equal(p?.loan?.owner,from);
 const e=p.loan,bid=offers.get(key(t,id,fee,e)),after=R.minutes42(w,t,p,undefined,'now');
 if(usage)remaining.push({id,to,games:after.games,after:after.minutes,fixtures:w.fixtures
  .filter(f=>[f.h,f.a].includes(to)&&f.day>=day&&f.day<(e.end42??172))
  .map(f=>[f.id,f.h,f.a,f.type,f.day,f.sc])});
 rentals.push({year,day,id,name,from,to,club:t.name,fee,part:e.share,wage:Q.wage(p),
  end:e.end42,option:e.option,must:e.must28,ability:Q.overall(p),bid,after:after.minutes});
}
console.log('Aantal',rentals.length,'zonder koppeling',rentals.filter(r=>!r.bid).map(r=>r.name));
console.log('Buitenlandse werkgevers',external.length,'zonder koppeling',external.filter(r=>!r.bid).map(r=>r.name));
writeFileSync(output,gzipSync(JSON.stringify({registration,external,compared,year,first,last,original,current,initial,closing,daily,signed,rentals,submissions,arrivals})),{flag:'wx'});

if(usage){
 for(const [id,team,duel,day,type,minutes] of played){
  const found=remaining.find(r=>r.id===id&&r.to===team);
  if(!found)continue;
  assert.ok(minutes<=120&&found.fixtures.some(([f,,,,d,result])=>duel===f&&d===day&&result));
 }
 writeFileSync(usage,gzipSync(JSON.stringify({current,year,first,last,remaining,played})),{flag:'wx'});
 for(const q of remaining.filter(r=>r.after<1)){
  const contract=rentals.find(r=>r.id===q.id);
  console.log('Geen minuut meer verwacht',contract.name,contract.club,q.games,JSON.stringify(q.fixtures),
   JSON.stringify(played.filter(row=>row[0]===q.id&&row[1]===q.to)));
 }
}
