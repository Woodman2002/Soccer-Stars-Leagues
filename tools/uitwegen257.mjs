// Alleen advies op de bewaarde momenten. Geen dagverwerking of registratie.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,dag,...sites]=process.argv.slice(2);
const clubs=['c19','c32','c236','c268'];
const hash=x=>createHash('sha256').update(x).digest('hex');
const original='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const euros=n=>Math.round((n||0)*1000);
const write=x=>console.log(JSON.stringify(x));
async function worker(site){
 process.env.SSL_SITE=resolve(site);
 const data=await engine();
 return {build:hash(file(join(site,'world/game-worker.js'))),...data};
}
const mods=[];
for(const site of sites)mods.push(await worker(site));
assert.equal(mods[0].build,original);
const play=file(dag,'utf8').trim().split('\n').map(JSON.parse);
function facts(w,mod){
 const {world_market:M,world_deals:D,world_loans:L,world_recruitment:R,world_abroad:B,world_licence:V}=mod;
 const buyer=w.teams.c19;
 const dossier=clubs.map(id=>{
  const t=w.teams[id];
  const sign=p=>{
   const d=p.mood17?.departure42;
   const weekly=p.week17;
   const save=D.renewPermit11(w,t,p,0,weekly,{years:p.contract+1});
   return {id:p.id,naam:p.name,jaar:p.contract,week:euros(weekly),
    vertrek:d&&[d.from,d.day,d.cause,d.status,d.noRenew],verkoop:D.canRelease11(w,t,p),
    zelfde:save.ok,bezwaar:save.reason,
    meer:D.renewPermit11(w,t,p,0,weekly+.001,{years:p.contract+1}).ok,
    tekenen:D.renewPermit11(w,t,p,1,weekly,{years:p.contract+1}).ok};
  };
  return {id,financieel:t.watch11?.level,plaatsen:L.availablePlaces(w,t),eerste:M.canPromoteYouth11(w,t,t.roster[0]),
   aankoop:M.permitBid11(w,t,0,0,.001).ok,uitlenen:L.onLoan22(w,t).length,contracten:t.roster.map(sign)};
 });
 if(w.year===4)return {dossier};
 const a=play.find(x=>x.build===mod.build);
 const parent=w.teams.c255,p=parent.roster.find(x=>x.id==='pusmcls-0');
 const earlier=p.usage14?.rows?.filter(r=>r[0]===4&&r[1]===buyer.id&&r[2]==='*')||[];
 const route={naam:p.name,band:L.memory27(w,parent,buyer),bekend:R.known42(w,buyer,p,parent),
   eerder:earlier.map(x=>[x[0],x[1],x[7],x[8]]),terugbelverzoek:!!buyer.search28?.[p.id],contacten:D.staff20(buyer).market};
 return R.withViews14(w,()=>{
  const foreign=[];
  for(const t of B.schools42(w))for(const p of t.roster){
   if(p.young42||p.contract<=1||p.loan)continue;
   const term=B.quote42(w,t,p,buyer,true,0);
   if(!term.reason)foreign.push(term.ask);
  }
  const offered=D.loanSearch42(w).offers;
  const ids=new Set(a.na.filter(x=>x[2]===17).map(x=>x[0]));
  const fillers=a.voor.slice(0,2).map(([id])=>offered.find(x=>x.p.id===id));
  const local={...w,teams:{...w.teams}},t={...buyer,roster:[...buyer.roster]};
  local.teams.c19=t;
  for(const {p,t:parent} of fillers){
   const q=structuredClone(p);
   q.loan={owner:parent.id,year:w.year,start:w.day,share:0,fee:0,option:null,paused17:q.mood17};
   D.reset17(q,R.minutes42(local,t,q,undefined,'now').role,t.id,w.year);
   t.roster.push(q);
   local.teams[parent.id]={...parent,roster:parent.roster.filter(x=>x.id!==p.id)};
  }
  const laatste=offered.filter(x=>ids.has(x.p.id)).map(({p,t:owner})=>{
   assert.equal(owner,local.teams[owner.id]);
   const vrij=L.loanFee12(local,p,0,false,owner,t);
   const pact=L.offer27(local,owner,t,p,0,false,null,0);
   return {id:p.id,naam:p.name,fee:euros(L.loanFee12(w,p,0,false,owner,buyer)),
    vijf:euros(vrij),minuten:Math.round(pact.minutesAway),speler:D.proposal(local,t,p,owner,2,undefined,'loan')?.willing,pact:pact.ok};
  });
  return {dossier,route,laatste,buitenland:{aantal:foreign.length,nul:foreign.filter(x=>x===0).length,min:euros(Math.min(...foreign))}};
 });
}
for(const [year,day] of [[5,17],[4,0]]){
 const body=file(join(base,'before-'+year+'-'+day+'.v8.gz'));
 const {w,build}=deserialize(unpack(body));
 assert.deepEqual([build,w.year,w.day,w.seed],[original,year,day,23901]);
 for(const mod of mods){
  const before=hash(JSON.stringify(w));
  const result=facts(w,mod);
  assert.equal(hash(JSON.stringify(w)),before);
  write({year,day,bron:hash(body),build:mod.build,...result,gelijk:true});
 }
}
