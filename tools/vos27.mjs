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
const {world_jobs:J,world_competitions:K,world_market:M,world_recruitment:R,world_finance:F,world_deals:D,world_loans:L}=await engine();
const path=src+'/before-5-0.v8.gz',raw=file(path),data=deserialize(unpack(raw));
const {w}=data;
assert.ok(w.day===0&&w.year===5&&w.seed===23901&&w.unemployed20);
const t=w.teams.c26,id='pxz3vy2-2',parent=Object.values(w.teams).find(x=>x.roster.some(p=>p.id===id)),p=parent.roster.find(p=>p.id===id);

// Neither the real club nor the replay have identified this lead via
// scouting at opening. Only the direct desk comparison names the player.
const forecast=F.budgetForecast(w,t),known=R.known42(w,t,p,parent);
assert.equal(known,false);
assert.ok(L.canLend29(w,parent,p));
assert.equal(K.registrationGap42(w,t),1);
const ordinary=L.loanPermit11(w,t,p,{fee:0,share:0});
const probe=R.withViews14(w,()=>{
 const depth=R.view14(w,t),need=R.recruitmentNeed(t,depth),f=F.liveOffers44(w,t);
 const plan=R.building42(w,t,need,f.held,f.heldPay,f.delayedPay,f.school);
 const config={seen:new Set([p.id]),pledged:new Set(),heldBids:f.held,heldPay:f.heldPay,held:plan?.committed??f.held,
  weeks:plan?.weeks??0,school:f.school,delayedPay:f.delayedPay,choices:[]};
 const q=D.loanSearch42(w);
 const original=q.shortlist(t,depth,need);
 assert.equal(original.length,0);
 const cases=q.shortlist(t,depth,need,config);
 const report=R.report9(w,t,p);
 const review=L.review42(w,parent,t,p,report);
 const terms={fee:0,share:0};
 assert.ok(!R.known42(w,t,p,parent));
 for(const x of cases)assert.ok(x.p===p&&x.share===0&&x.fee===0&&!x.option);
 const quote=L.tenant42(w,t,p,L.offer27(w,parent,t,p,0,false,null,0,review),terms,review);
 return {unprompted:original.length,held:euro(config.held),score:Number.isFinite(quote.score)?quote.score:null,
  candidates:cases.map(x=>[x.p.name,x.share,x.fee,x.score])};
});
const employer=t.boss20.name;
J.changeEmployer(w,t.id,false,true);
const terms=L.loanTerms(w,parent.id,id,0,false),before=F.budgetForecast(w,t);
assert.ok(terms&&M.marketDesk49(w));
assert.equal(t.roster.length,4);
const pact=L.offer27(w,parent,t,p,0,false,null,2);
assert.ok(pact.ok&&!pact.penalty42);
assert.equal(terms.fee,0);
assert.equal(terms.share,0);
assert.equal(terms.option,null);
assert.ok(!terms.must28&&!terms.agreed17&&!terms.purchase42);
const grant=L.loanPermit11(w,t,p,terms),base=F.commitment42(w,t),effect=F.commitment42(w,t,p,L.budget42(terms));
assert.equal(ordinary.ok,grant.ok);
assert.equal(grant.ok,effect.ok);
assert.match(grant.warning,/tekort/);
const statement=trial=>trial.rows.map(({cash,downside,upside,income,payroll,fixed,instalments,conditional,option})=>
 [cash,downside,upside,income,payroll,fixed,instalments,conditional,option].map(euro));
assert.deepEqual(statement(base),statement(effect));
const wage=(x,day)=>euro(F.playerCost11(w,x,D.portion11(w,day)).payroll);
const bill=()=>Array.from({length:173},(_,day)=>[wage(t,day),wage(parent,day)]);
const calendar=bill(),balances=()=>[euro(t.cash),euro(parent.cash)];
const prior=balances();
const borrowed=L.borrow(w,parent.id,id,0,false);
assert.equal(borrowed,grant.ok);
assert.equal(borrowed,t.roster.includes(p));
assert.notEqual(borrowed,parent.roster.includes(p));
assert.deepEqual(calendar,bill());
assert.deepEqual(balances(),prior);
const after=F.budgetForecast(w,t);
for(const [k,v] of Object.entries(before))if(typeof v==='number')assert.equal(v,after[k],k);
assert.equal(K.eligible22(w,t),borrowed);
const direct={build,probe,source:data.build,checkpoint:digest(raw),club:t.name,owner:parent.name,player:p.name,id,employer,known,
 base:euro(forecast.closing),manager:euro(before.closing),result:euro(after.closing),borrowed,
 warning:grant.warning,reason:grant.reason,upfront:euro(L.upfront42(terms)),share:terms.share,penalty:euro(pact.penalty42),
 seats:t.roster.length,missing:K.registrationGap42(w,t),cash:euro(t.cash),wages:calendar.at(-1),cut:statement(effect),
 vacanciesAfter:[euro(base.rows[1].annual),euro(effect.rows[1].annual)]};
assert.ok(raw.equals(file(path)));
console.log(JSON.stringify(direct));
