// Optionele herbeoordeling van bewaarde situaties. De standen horen niet in de distributie.
// node tests/aanvoer257.mjs ../scratch/controle257/dist/sim-23901-20 [--markt]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';

const [, ,root,extra]=process.argv;
assert.ok(root&&(!extra||extra==='--markt'),'Geef de map met bewaarde standen van proef 257.');
const worker=join(process.env.SSL_SITE||'dist/site','world/game-worker.js');
console.log('Worker',createHash('sha256').update(file(worker)).digest('hex'));
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
function read(y,d){
 const pack=deserialize(gunzipSync(file(join(root,'before-'+y+'-'+d+'.v8.gz'))));
 const {w}=pack;
 assert.deepEqual([pack.build,pack.seed,pack.half,w.seed,w.year,w.day],[build,23901,20,23901,y,d]);
 return w;
}
const {world_market:M,world_abroad:B,world_deals:D,world_loans:L,world_recruitment:R,
 core_random:random,core_players:Q,talent29:Y}=await engine(undefined,undefined,code=>{
 // Alleen in de tijdelijke testkopie. Verander geen afweging of uitkomst.
 const insert=(s,t)=>{assert.equal(code.split(s).length,2,s);code=code.replace(s,t)};
 insert('return {counterPayment49,','return {preRetention42,counterPayment49,');
 insert('return {information49,','return {term44,information49,');
 if(extra){
  insert('const loan=rental44(w,t,seller,p,desk','const loan=globalThis.buitenhuur257(w,t,seller,p,desk');
  insert('if(loan.reason||loan.ask>cash)continue;',
   "if(loan.reason||loan.ask>cash){globalThis.uitkomst257(loan.reason?'werkgever':'vraagprijs');continue}");
  insert('if(q.reason||loan.ask+weeks*q.deal.weekly>cash)continue;',
   "if(q.reason||loan.ask+weeks*q.deal.weekly>cash){globalThis.uitkomst257(q.reason?.includes(p.name)?'speler':'overig');continue}");
  const score='const fit=L.tenant42(w,t,p,{priority:0},bid,review).score;';
  insert(score,score+"globalThis.uitkomst257(fit>0?'positief':'huurder');");
 }
 return code;
});
const money=n=>Math.round(n*1000);
const ermir='p1wkrv0x-3',bradley='piyu157-3',jamal='p1tnblfp-1',bryan='p704376-0';
function checkRetention(t,w,extraEuro=0){
 const p=t.roster.find(a=>a.id===ermir);
 assert.deepEqual([p.age,Q.overall(p),p.contract,p.week17],[30,90,1,39]);
 const original=t.cash;
 t.cash+=extraEuro/1000;
 try{
  const room=B.preRoom42(w,t),a={};
  const d=M.preRetention42(w,t,p,a);
  const due=d&&money(d.fee+(d.weekly-p.week17)*52*(1-D.portion11(w)));
  if(d)assert.ok(d.fee<=t.cash&&due<=money(room.closing)&&due+52*money(d.weekly)<=money(room.annual));
  const result=[money(room.closing),a.home,money(d?.weekly??0),money(d?.fee??0),due??0];
  console.log('Ruimte, oordeel, weekloon, tekengeld, meerkosten',result);
  return result;
 }finally{t.cash=original}
}
function verifyBudget(){
 const w=read(1,22),t=B.employer42(w,'extGER'),owner=w.teams.c170;
 const p=owner.roster.find(x=>x.id===bradley);
 const plan=B.marketPlan42(w,t),exposure=plan.need.places.find(x=>x.p.id===ermir);
 assert.ok(exposure.risk>0&&exposure.risk<1);
 assert.ok(!plan.need.next.some(x=>x.id===ermir));
 assert.equal(money(plan.budget),1743148);
 const rental=B.rental44(w,t,owner,p,plan,null,[0]);
 assert.ok(rental.score>0);
 console.log('Vertrekrisico',exposure.risk,'huurindicatie op dag 22',money(rental.fee));
 w.day=86;
 assert.equal(checkRetention(t,w)[1],'offer');

 const state=read(1,27),club=B.employer42(state,'extGER');
 const loan=club.roster.find(x=>x.id===bradley),signed=club.roster.find(x=>x.id===jamal);
 const {start,share,fee,owner:from}=loan.loan;
 assert.deepEqual([start,share,fee,from,loan.age,Q.overall(loan)],[25,0,884,'c170',19,83]);
 assert.deepEqual([signed.role42.day,signed.week17,signed.contract,club.fees42,club.payAdjustment],[26,17,3,77,-136]);
 const youthCost=money(52*signed.week17+club.payAdjustment+club.fees42);
 assert.equal(youthCost,825000);
 assert.equal(money(B.preRoom42(state,club).closing),money(plan.budget)-money(fee)-youthCost);
 // Zelfde verplichtingen en beide spelers in de selectie. Alleen de kas varieert.
 state.day=86;
 assert.deepEqual(checkRetention(club,state),[34148,'funds',0,0,0]);
 assert.equal(checkRetention(club,state,662851)[1],'funds');
 assert.deepEqual(checkRetention(club,state,662852),[697000,'offer',60000,151000,697000]);
 for(const amount of [money(fee),youthCost])assert.equal(checkRetention(club,state,amount)[1],'offer');

 // Houd de sportieve wijziging apart van de kas in de vorige vergelijking.
 club.roster.splice(club.roster.indexOf(loan),1);
 loan.mood17=loan.loan.paused17;
 delete loan.loan;
 state.teams[from].roster.push(loan);
 R.invalidate14(club);R.invalidate14(state.teams[from]);L.loanChange22(state);
 assert.equal(checkRetention(club,state)[1],'funds');
 assert.equal(checkRetention(club,state,money(fee))[1],'offer');
}
function verifyYouth(){
 const w=read(8,0),t=B.employer42(w,'extCOD'),p=t.roster.find(x=>x.id===bryan);
 assert.deepEqual([p.age,Q.overall(p),p.contract,!!p.young42,w.free.includes(p)],[19,86,0,true,false]);
 const q=Y.term44(w,t,t,p,B.marketPlan42(w,t),1).q;
 assert.deepEqual([q.weekly,q.indication,q.accept],[40.5,42,false]);
 const ask=Y.ask(w,t,t,p,q.indication,1);
 assert.ok(ask.accept);
 assert.match(Y.blocked(w,t,t,p,ask),/onvoldoende contractruimte/);
}
function choice(salary){
 const w=read(9,172),t=B.employer42(w,'extCOD'),p=t.roster.find(x=>x.id===bryan);
 assert.deepEqual([p.age,Q.overall(p),p.contract,!!p.young42,w.free.includes(p)],[20,87,0,true,false]);
 assert.deepEqual(p.race29.offers.map(o=>[o.club,o.weekly,o.years,o.fee]),[['c137',46.5,2,181],['extCOD',51,1,129]]);
 const bid=p.race29.offers[1],before=t.cash;
 bid.weekly=salary;
 const q=Y.ask(w,t,t,p,salary,bid.years);
 assert.equal(Y.blocked(w,t,t,p,q),'');
 const result=Y.conclude(w,t,p);
 assert.equal(q.accept,result);
 assert.equal(money(before-t.cash),result?129000:0);
 if(result)assert.deepEqual([p.week17,p.school29[4],!!p.young42],[salary,t.id,false]);
 console.log('Bryan',money(salary),q.score,q.minimum,result);
 return result;
}
verifyBudget();
verifyYouth();
assert.deepEqual([51,51.5,52,55].map(choice),[false,false,true,true]);

function verifyMarket(){
 let stats={};
 const submit=B.submit42,candidate=B.candidate42;
 const count=key=>stats[key]=(stats[key]||0)+1;
 globalThis.uitkomst257=count;
 B.candidate42=(...a)=>{
  const [,t,s,p]=a,result=candidate(...a);
  if(!t.outside42&&s.outside42&&p.contract>1)count(result?.bid?.loan?'C-positief':result?'C-koop':'C-negatief');
  return result;
 };
 globalThis.buitenhuur257=(...a)=>{
  const [,t,s,p]=a,result=B.rental44(...a);
  if(t.outside42&&!s.outside42&&p.contract>1)count(result?'E-positief':'E-negatief');
  return result;
 };
 B.submit42=(...a)=>{
  const [,t,s,,b]=a,result=submit(...a);
  if(!!t.outside42!==!!s.outside42&&b.loan)count((t.outside42?'E':'C')+(result.reason?'-geweigerd':'-ingediend'));
  return result;
 };
 try{
  for(const year of [1,5]){
   stats={};
   const w=read(year,0);
   R.withFixtureIndex(w,()=>{B.buyers42(w);D.planWindow20(w)});
   R.recruitBetweenSeasons(w,random.random(random.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
   console.log('Markt S'+year,stats);
   assert.equal(['werkgever','speler','vraagprijs','overig','huurder','positief'].reduce((n,k)=>n+(stats[k]||0),0),
    4*['C-positief','C-negatief','C-koop'].reduce((n,k)=>n+(stats[k]||0),0));
  }
 }finally{
  B.submit42=submit;B.candidate42=candidate;
  delete globalThis.uitkomst257;delete globalThis.buitenhuur257;
 }
}
if(extra)verifyMarket();

