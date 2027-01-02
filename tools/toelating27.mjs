// Read-only, trusted V8 checkpoints. The two gaps after the registration
// check are checked against the actual rule and the observed later status.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src]=process.argv.slice(2);
const digest=data=>createHash('sha256').update(data).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const euro=x=>x==null?null:Math.round(x*1000);
const {world_competitions:K,world_recruitment:R,world_licence:V,world_finance:F,world_deals:D,world_loans:L,talent29:Y}=await engine();
for(const [year,days] of [[5,[0,17,19,22]],[6,[0,19]]])for(const day of days){
 const path=src+'/before-'+year+'-'+day+'.v8.gz',raw=file(path),data=deserialize(unpack(raw));
 const {w}=data;
 assert.ok(w.day===day&&w.year===year&&w.seed===23901&&w.unemployed20);
 for(const id of ['c26','c232','c230']){
  const t=w.teams[id],saved=JSON.stringify(t);
  const loans=V.permit11(w,t,'loan',0,0),free=V.permit11(w,t,'transfer',0,.052);
  // A loan paid in full by the parent can still be lawful. Test the
  // actual pool of domestic offers separately from a free transfer.
  const pool=year===5&&day===0&&id==='c26'?R.withViews14(w,()=>{
   const market=D.loanSearch42(w),depth=R.view14(w,t);
   const zero=[],known=[],allowed=[],check=[];
   let min=Infinity;
   for(const {p,t:parent} of market.offers){
    if(parent===t||D.linked21(w,t.id,parent.id))continue;
    const cost=L.loanFee12(w,p,0,false,parent,t);
    min=Math.min(min,cost);
    if(cost)continue;
    zero.push(p.id);
    const terms={fee:0,share:0,...(p.contract===1?{end42:L.halfLoanEnd42(w)}:{})};
    const permit=L.loanPermit11(w,t,p,terms),visible=R.known42(w,t,p,parent);
    const review=L.review42(w,parent,t,p,R.report9(w,t,p));
    const reply=D.proposal(w,t,p,parent,2,undefined,'loan');
    const offer=L.offer27(w,parent,t,p,0,false,null,0,review);
    check.push({id:p.id,name:p.name,from:parent.name,visible,approval:permit.ok,permit:permit.reason,player:reply?.willing,owner:offer.ok,reason:offer.reason});
    if(!visible)continue;
    known.push(p.id);
    if(permit.ok)allowed.push(p.id);
   }
   const presented=market.shortlist(t,depth,R.recruitmentNeed(t,depth));
   return {all:market.offers.length,check,min:euro(min),zero:zero.length,known:known.length,allowed:allowed.length,shortlist:presented.length};
  }):undefined;
  const forecast=day<=17?K.registrationBudget43(w,t):null;
  const bank=F.agree11(w,t);
  const gap=K.registrationGap42(w,t),ready=K.eligible22(w,t);
  assert.equal(ready,gap===0);
  const youth=Y.list(w,t).map(p=>Y.blocked(w,t,t,p,Y.ask(w,t,t,p)));
  if(year===5&&id!=='c230'){
   assert.equal(gap,id==='c232'?4:day>21?2:1);
   assert.ok(!ready&&t.roster.length===5-gap);
   if(day>=17)assert.ok(!loans.ok&&!free.ok&&V.banned(t,w.year));
   if(day===19)assert.ok(t.pending22&&w.registered42===year);
  }
  if(year===6&&day===0&&id!=='c230')assert.ok(t.roster.length===7&&ready);
  if(year===6&&day===19&&id!=='c230')assert.ok(!t.pending22&&w.registered42===year);
  assert.equal(saved,JSON.stringify(t),'Raming veranderde de club.');
  console.log(JSON.stringify({source:data.build,build,year,day,id,club:t.name,cash:euro(t.cash),salary:euro(t.salaryDue22)+euro(t.playerDue11),
   registered:w.registered42===year,pending:!!t.pending22,pool,gap,roster:t.roster.map(p=>[p.id,p.name]),ban:V.banned(t,w.year),
   bank:bank.ok?'mogelijk':bank.reason,rent:loans.reason,transfer:free.reason,youth,difference:euro(forecast?.difference)}));
 }
 assert.ok(raw.equals(file(path)));
}
