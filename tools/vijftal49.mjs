// Herlees dezelfde bewaarde ochtend met twee spelmotoren. Geen kalenderdagen of bod indienen.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [source,site,...dates]=process.argv.slice(2);
const old=source+'/../site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const eur=x=>x==null?null:Math.round(x*1000);
const build='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
const motors=[];
for(const m of [old,site]){
 process.env.SSL_SITE=m;
 motors.push([hash(file(m+'/world/game-worker.js')),await engine()]);
}
assert.equal(motors[0][0],build);
for(const date of dates){
 const name='before-'+date+'.v8.gz',data=file(source+'/'+name);
 const [year,day]=date.split('-').map(Number);
 for(const [worker,modules] of motors){
  const {world_market:M,world_deals:D,world_finance:F,world_licence:V,talent29:Y,world_recruitment:R}=modules;
  const {build:actual,w}=deserialize(unpack(data));
  assert.deepEqual([actual,w.seed,w.year,w.day,w.perHalf],[build,23901,year,day,20]);
  const t=w.teams.c28;
  assert.equal(t.name,'VVV-Venlo');
  const bank=F.agree11(w,t);
  const a={name,hash:hash(data),worker,year,day,club:t.name,cash:eur(t.cash),arrears:eur(t.playerDue11||0)+eur(t.salaryDue22||0),
   watch:t.watch11?.level||0,banned:V.banned(t,w.year),signed:t.roster.length,bank:bank.ok?eur(bank.amount):bank.reason,
   summer:w.summer42.filter(x=>x.to===t.id).map(x=>x.name),first:t.roster.map(x=>[x.name,x.contract,eur(x.week17)]),renewals:[],youth:[]};
  const guard=()=>[t.cash,t.playerDue11,t.salaryDue22,t.roster.map(p=>[p.id,p.contract,p.week17])];
  const before=guard();
  for(const p of t.roster.filter(x=>x.contract===1)){
   const d=D.retention20(w,t,p);
   const options=[];
   for(let years=2;years<=4;years++){
    const q=D.negotiate20(w,t,p,D.proposal(w,t,p,t,years),{});
    if(!q)continue;
    const r=D.renewPermit11(w,t,p,q.fee,q.weekly,q);
    options.push({years,weekly:eur(q.weekly),fee:eur(q.fee),willing:!!q.willing,allowed:r.ok,reason:q.reason||r.reason||''});
   }
   const q=D.renewPlan20(w,t,p,d);
   a.renewals.push({name:p.name,retain:d.retain,exit:d.exit,existing:M.agreement14(w,p)?.to||'',ai:q?[eur(q.weekly),eur(q.fee),q.years]:null,options});
  }
  for(const p of Y.list(w,t)){
   const terms=[];
   for(let years=1;years<=4;years++){
    const q=Y.ask(w,t,t,p,undefined,years);
    terms.push({years,weekly:eur(q.weekly),fee:eur(q.fee),accept:!!q.accept,blocked:Y.blocked(w,t,t,p,q)||''});
   }
   a.youth.push({name:p.name,terms});
  }
  assert.deepEqual(guard(),before);
  console.log(JSON.stringify(a));
 }
}
