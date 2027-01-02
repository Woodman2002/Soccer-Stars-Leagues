// Alleen advies op de bewaarde momenten. Geen dagverwerking of registratie.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,...sites]=process.argv.slice(2);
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
function census(w,mod,t){
 const {world_licence:V,world_loans:L,world_finance:F,world_recruitment:R,world_deals:D}=mod;
 const bank=F.debt10(w,t);
 return {club:t.id,level:t.watch11?.level,ban:V.banned(t,w.year),kas:euros(t.cash),loon:euros(t.playerDue11),trainer:euros(t.salaryDue22),
  selectie:t.roster.map(p=>[p.id,p.name,p.contract,euros(p.week17),p.loan?.owner,p.mood17?.request]),
  eigenaar:L.onLoan22(w,t).map(p=>p.id),gap:R.entryGap44(w,t),bank:[bank.limit,bank.reason],zoek:R.watchCover42(w,t),
  wedstrijden:L.hasLoanFixtures14(w,t),toets:[['transfer',0,1],['loan',0,0],['loan',0,.001],['loan',1,0],['renew',0,0]]
   .map(([k,fee,annual])=>V.permit11(w,t,k,fee,annual).ok),contact:t.loanCalls49?.entries||[],hulp:L.supportedOnly49(w,t),
  eerste:t.licence?.action,onttrekking:t.withdrawn22===w.year,wacht:!!t.pending22};
}
function market(w,mod,club){
 const {world_recruitment:R,world_deals:D,world_loans:L}=mod;
 return R.withViews14(w,()=>{
  const desk=D.loanSearch42(w);
  const fees=[],possible=[];
  const calls=new Set((club.loanCalls49?.entries||[]).map(x=>x[0]));
  for(const {p,t} of desk.offers){
   if(t===club||D.linked21(w,t.id,club.id))continue;
   const fee=L.loanFee12(w,p,0,false,t,club);
   fees.push(fee);
   if(fee!==0&&!calls.has(p.id))continue;
   const answer=D.proposal(w,club,p,t,2,undefined,'loan');
   const review=L.review42(w,t,club,p);
   const pact=L.offer27(w,t,club,p,0,false,null,0,review);
   const terms={fee,share:0,...(p.contract===1?{end42:L.halfLoanEnd42(w)}:{})};
   const permitted=L.loanPermit11(w,club,p,terms);
   possible.push({id:p.id,naam:p.name,eigenaar:t.id,gezien:calls.has(p.id),contract:p.contract,fee:euros(fee),
    speler:!!answer?.willing,reden:answer?.reason,pact:pact.ok,bezwaar:pact.reason,toets:permitted.ok,beletsel:permitted.reason});
  }
  return {aantal:fees.length,minste:euros(Math.min(...fees)),nul:fees.filter(x=>!x).length,possible};
 });
}
for(const day of [17,19,0]){
 const body=file(join(base,'before-5-'+day+'.v8.gz'));
 const {w,build}=deserialize(unpack(body));
 assert.deepEqual([build,w.year,w.day,w.seed],[original,5,day,23901]);
 for(const mod of mods){
  const before=hash(JSON.stringify(w));
  const rows=clubs.map(id=>census(w,mod,w.teams[id]));
  const offers=day===17?market(w,mod,w.teams.c19):undefined;
  const after=hash(JSON.stringify(w));
  write({day,bron:hash(body),build:mod.build,rows,offers,gelijk:before===after});
 }
}
