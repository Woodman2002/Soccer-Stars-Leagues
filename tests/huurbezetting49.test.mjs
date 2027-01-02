import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_recruitment:R,world_loans:L,
 world_player_dialogue:A,core_players:Q}=await engine();

const sample=C.createWorld(null,23901);
function setting(){
 const w=structuredClone(sample),{c1:t,c2:u}=w.teams,p=u.roster[0];
 w.day=8;
 t.cash=10000;
 w.fixtures=[28,35,42,49,102,109,116,123].map(day=>({h:t.id,a:u.id,day,type:'league'}));
 t.roster=t.roster.slice(0,8);
 assert.equal(t.roster.length,8);
 for(const q of [...t.roster,p]){
  Object.assign(q,{fit:100,age:25,contract:3,injuredUntil:0,suspended20:0});
  q.mood17.role=3;
 }
 return {w,t,u,p};
}
test('Alleen opvolging nodig, direct een reserve nodig of een echt gat bij de winterse terugkeer',()=>{
 const {w,t,u}=setting();
 const loan=t.roster.slice(0,3);
 for(const q of loan)q.loan={owner:u.id,year:w.year};
 L.loanChange22(w);
 assert.equal(R.watchCover42(w,t),true);
 assert.equal(R.watchCover42(w,t,true),false);
 const end=L.halfLoanEnd42(w);
 for(const q of loan.slice(0,2))q.loan.end42=end;
 assert.equal(R.watchCover42(w,t,true),true);
 const back=u.roster[1];
 back.loan={owner:t.id,year:w.year,end42:end};
 L.loanChange22(w);
 assert.equal(R.watchCover42(w,t,true),false);
 back.suspended20=end+1;
 assert.equal(R.watchCover42(w,t,true),true);
 delete back.suspended20;
 for(const q of t.roster.slice(-2))q.suspended20=40;
 assert.equal(R.watchCover42(w,t,true),true);
});

test('Een bestaande afspraak kost alleen extra ruimte voor speelminuten die nog haalbaar waren',()=>{
 const {w,t,u,p}=setting();
 const x=t.roster[4];
 for(const [i,q] of t.roster.entries()){
  const r=[84,83,82,81,75,74,73,71][i];
  Object.assign(q,{power:r,aim:r,mass:r,stamina:r});
 }
 x.loan={owner:u.id,year:w.year,pact27:{goal:0,start:75}};
 L.loanChange22(w);
 const candidate={...R.report9(w,t,p),power:86,aim:86,mass:86,stamina:86,week17:Q.scale11(86)};
 const grade=()=>{
  const review=L.borrower49(w,t,p,candidate);
  const x=L.tenant42(w,t,p,{}, {fee:0,share:0},{...review,options:[]});
  return {score:x.score,opportunity:x.opportunity,chance:review.chance,loss:review.competition.conflict49};
 };
 const zero=grade();
 x.loan.pact27.goal=95;
 const high=grade();
 assert.ok(Number.isFinite(high.score)&&high.loss>zero.loss);
 assert.equal(zero.chance,high.chance);
 assert.ok(high.score<zero.score&&high.opportunity>zero.opportunity);
 x.loan.pact27.goal=100;
 const maximum=grade();
 assert.ok(maximum.loss<1&&maximum.loss>=high.loss);
 const whole=R.minutes42(w,t,candidate,2,'now');
 assert.equal(whole.conflict49,maximum.loss);
 x.loan.end42=L.halfLoanEnd42(w);
 const half=R.minutes42(w,t,candidate,2,'now');
 assert.ok(Math.abs(half.conflict49-whole.conflict49/2)<1e-8);
 x.suspended20=x.loan.end42;
 assert.equal(R.minutes42(w,t,candidate,2,'now').conflict49,0);
 assert.equal(R.minutes42(w,t,candidate,2,'next').conflict49,0);
});

test('Een korte persoonlijke belofte raakt alleen de resterende officiële duels en telt eenmaal',()=>{
 const {w,t,p}=setting(),x=t.roster[2];
 w.fixtures[0].type='friendly';
 const q={role:3,share42:.25,credibility42:.7,years:2,weekly:3};
 const judge=()=>A.judge49(t,p,q,'minutes');
 const before=judge(),without=R.minutes42(w,t,p,3,'now');
 x.mood17.promise20={kind:'minutes',goal:180,total:0,left:2};
 const withPlan=R.minutes42(w,t,p,3,'now');
 assert.equal(withPlan.official49.available,7);
 assert.ok(Math.abs(withPlan.otherClaims-without.otherClaims-(1-.32)*2/7)<1e-8);
 assert.deepEqual(judge(),before);
 x.mood17.promise20={kind:'start',goal:1,total:0,left:2};
 assert.ok(judge().credibility<before.credibility);
 x.mood17.promise20.total=1;
 assert.deepEqual(judge(),before);
});

test('Op een volle bank telt het risico van overschatting, een actueel tekort blijft afzonderlijk beoordeeld',()=>{
 const {w,t,p}=setting();
 const quality=Q.overall(t.roster[0]);
 const probe={...R.report9(w,t,p),power:quality+5,aim:quality+5,mass:quality+5,stamina:quality+5};
 const score=margin49=>R.recruitScore(t,{...probe,margin49},0,R.recruitmentNeed(t,R.view14(w,t)),true);
 assert.equal(probe.margin49,M.margin49(p,probe.confidence));
 assert.equal(M.margin49(p,100),0);
 assert.equal(probe.margin49,M.margin49({...p,power:1,aim:1,mass:1,stamina:1},probe.confidence));
 assert.ok(probe.margin49>0);
 assert.ok(score(probe.margin49)<score(0));
 probe.confidence=100;
 assert.equal(score(probe.margin49),score(0));
 probe.confidence=51;
 t.roster.length=5;
 R.invalidate14(t);
 assert.equal(score(probe.margin49),score(0));
});
