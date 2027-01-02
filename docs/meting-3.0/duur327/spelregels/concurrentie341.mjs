import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const {engine}=await import(pathToFileURL(resolve(process.env.SSL_ROOT??'.','tests/bundle.mjs')));
const {world_career:C,world_abroad:B,world_finance:F,world_recruitment:R,core_players:Q}=await engine();
const hash=createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE??'dist/site','world/game-worker.js'))).digest('hex');
const start=C.createWorld('c0',23901);
const employers=B.schools42(start);
const sizes=employers.map(t=>{
 const active=t.roster.filter(p=>!p.young42);
 const plan=B.marketPlan42(start,t);
 const shares=R.allocation42(t,active,0,t.board20.youth);
 const sum=shares.reduce((a,x)=>a+x.share,0);
 assert.ok(Math.abs(sum-(active.length<5?0:5))<1e-8);
 assert.equal(Q.quality({roster:active})!=null,active.length>0);
 return {id:t.id,pro:active.length,quality:Q.quality({roster:active}),budget:plan.budget,search:plan.search};
});
const opening={employers:sizes.length,players:sizes.reduce((a,x)=>a+x.pro,0),min:Math.min(...sizes.map(x=>x.pro)),max:Math.max(...sizes.map(x=>x.pro)),
 zero:sizes.filter(x=>!x.pro).length,short:sizes.filter(x=>x.pro>0&&x.pro<5).length,positive:sizes.filter(x=>x.budget>0).length,
 exact:sizes.filter(x=>x.search===1).length};
// Keep the initial teams, accounts and players. Vary only the order of the
// applications, who operates PSV, the offered salary and the final funding.
function trial(factor,reverse,canPay=true,ai=false){
 const w=structuredClone(start),t=w.teams.c0,s=B.employer42(w,'extESP'),b=B.employer42(w,'extENG');
 if(ai)w.club='c1';
 const p=s.roster.find(x=>x.id==='p1s636f3-0');
 assert.equal(p?.name,'Carlos Gil');
 const q=B.contract42(w,t,s,p,3);
 const offer={fee:B.quote42(w,s,p,t).ask,role:q.role,weekly:Q.weeklyOffer49(q.weekly*factor),years:q.years,sign:q.fee};
 const loan={fee:B.quote42(w,s,p,b,true,1).ask,loan:true,share:1};
 const order=[[t,offer],[b,loan]];
 if(reverse)order.reverse();
 const answers=order.map(([u,x])=>B.submit42(w,u,s,p,x));
 assert.deepEqual(answers.map(x=>x.reason),['','']);
 assert.equal(answers[0].due,answers[1].due);
 const due=answers[0].due;
 w.day=due;
 if(!canPay)t.cash=0;
 const before=[s,t,b].map(x=>x.cash);
 assert.equal(B.quote42(w,s,p,t).ask,offer.fee);
 const sale=B.check42(w,t,s,p,offer),rent=B.check42(w,b,s,p,loan);
 assert.ok(rent.deal);
 assert.equal(!!sale.deal,canPay);
 B.settle42(w);B.settle42(w);
 const cash=[s,t,b].map((x,i)=>F.round9(x.cash-before[i]));
 const log=w.foreignFlows42.filter(x=>x.id===p.id);
 assert.equal(log.length,1);
 const owners=[...Object.values(w.teams),...B.schools42(w)].filter(x=>x.roster.some(y=>y.id===p.id));
 assert.equal(owners.length,1);
 const winner=owners[0].id;
 assert.equal(log[0].to,winner);
 assert.equal(winner===b.id,!!p.loan);
 if(!canPay)assert.equal(winner,b.id);
 else{
  assert.notEqual(sale.score,rent.score);
  assert.equal(winner,sale.score>rent.score?t.id:b.id);
 }
 if(winner===b.id)assert.deepEqual(cash,[loan.fee,0,loan.fee?-loan.fee:0]);
 else assert.deepEqual(cash,[offer.fee,-offer.fee-offer.sign,0]);
 return {offer,loan,canPay,due,sale:sale.score??sale.reason,rent:rent.score,winner,cash};
}
const cases=[];
for(const [factor,canPay] of [[1,true],[1.1,true],[1.25,true],[1.25,false]]){
 const row=trial(factor,false,canPay);
 assert.deepEqual(trial(factor,true,canPay),row);
 for(const reverse of [false,true])assert.deepEqual(trial(factor,reverse,canPay,true),row);
 cases.push(row);
}
assert.deepEqual(new Set(cases.filter(x=>x.canPay).map(x=>x.winner)),new Set(['c0','extENG']));
console.log(JSON.stringify({hash,trials:4*cases.length,seed:23901,opening,player:'Carlos Gil',id:'p1s636f3-0',seller:'extESP',purchase:'c0',lease:'extENG',cases},null,2));
