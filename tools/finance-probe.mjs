// Fixed decision points, independent of the long-run simulations.
// SSL_SITE selects the tested worker. SSL_REFERENCE optionally supplies
// the original starting world. The output is separate from all saves.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const site=process.env.SSL_SITE||'dist/site',start=process.env.SSL_REFERENCE||site;
const digest=root=>createHash('sha256').update(readFileSync(root+'/world/game-worker.js')).digest('hex');
const game=await engine();
process.env.SSL_SITE=start;
const {world_career:C}=start===site?game:await engine();
const {core_players:P,world_deals:D,world_loans:L,world_finance:F,world_recruitment:R}=game;
const output={worker:digest(site),generator:digest(start),units:'1000 EUR',cases:[]};
const annual=(w,t,p,terms)=>F.commitment42?.(w,t,p,terms)??null;
function step(w,t,event,extra={}){
 const row=p=>({id:p.id,owner:p.loan?.owner||t.id,plays:t.id,rating:P.overall(p),
  weekly:P.wage(p),share:p.loan?.share??1,remaining:p.contract});
 const {weekly,capacity}=F.wagePlan10(w,t);
 const current=F.budgetForecast(w,t);
 output.cases.push({seed:w.seed,year:w.year,day:w.day,club:t.id,name:t.name,event,cash:t.cash,
  payroll:current.payroll,closing:current.closing,weekly,capacity,roster:t.roster.map(row),...extra});
}
const seed=23901,w=C.createWorld('c0',seed);
{
 const t=w.teams.c0,p=w.free[0];
 w.day=5;
 const report=R.report9(w,t,p);
 const terms={weekly:28,fee:0,years:4};
 for(const n of [1,4]){
  for(const q of t.roster)q.contract=n;
  const accepted=F.sustainableSigning(w,t,{...p,week17:terms.weekly},0,0,w.day,null,terms);
  step(w,t,'affordability',{candidate:{id:p.id,owner:null,plays:null,rating:P.overall(p),
   estimate:P.overall(report),...terms},currentContracts:n,affordable:accepted,forecast:annual(w,t,p,terms)});
 }
}
{
 const t=w.teams.c3;
 w.day=0;
 for(const p of t.roster)p.contract=3;
 step(w,t,'owned',{forecast:annual(w,t)});
 // Keep the four loan IDs identical across the two engines on the same roster.
 const five=[...t.roster].sort((a,b)=>P.overall(b)-P.overall(a)).slice(0,5);
 for(const p of five.slice(0,4))p.loan={owner:'c1',year:w.year,start:0,fee:0,share:1,option:null};
 L.loanChange22(w);
 step(w,t,'four-temporary-starters',{forecast:annual(w,t)});
}
for(const [id,count] of [['c124',6],['c33',0]]){
 const t=w.teams[id];
 for(const p of t.roster)p.contract=3;
 t.roster=t.roster.slice(0,count);
 for(const p of t.roster.slice(0,2))p.contract=1;
 step(w,t,count?'two-expiries-one-reserve':'empty',{forecast:annual(w,t)});
}
{
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1);
 w.day=5;
 t.roster.splice(4);
 s.board20.youth=t.board20.youth=1;
 p.contract=4;p.potential=95;p.mood17.role=0;
 const alternative=[0,.5,1].map(share=>{
  const proposal=L.loanTerms(w,s.id,p.id,share,false);
  const a=L.offer27(w,s,t,p,share,false,null,2);
  return {share,fee:proposal?.fee??null,available:!!proposal,proposed:a.proposed,
   home:a.home,chance:a.chance,acceptable:a.ok,reason:a.reason};
 });
 const candidate={id:p.id,owner:s.id,plays:s.id,rating:P.overall(p),
  estimate:P.overall(R.report9(w,t,p)),parentPotential:D.potential12(w,s,p).estimate,
  weekly:P.wage(p),years:p.contract};
 step(w,t,'loan-choices',{candidate,alternative});
 const accepted=L.borrow(w,s.id,p.id,.5,false,{rights:1,goal:80});
 step(w,t,'loan-outcome',{accepted,fee:p.loan?.fee??null,forecast:annual(w,t)});
 if(accepted){
  w.day=54;p.suspended20=60;
  const refund=L.refund27(w,p.loan),message=L.end27(w,t,p,1);
  step(w,t,'recall',{refund,message,id:p.id,plays:s.roster.includes(p)?s.id:null,
   suspendedUntil:p.suspended20,forecast:annual(w,t)});
 }
}
console.log(JSON.stringify(output,null,2));
