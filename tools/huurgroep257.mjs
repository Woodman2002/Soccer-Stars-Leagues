// Alleen advies op de bewaarde momenten. Geen dagverwerking of registratie.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,...sites]=process.argv.slice(2);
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
const body=file(join(base,'before-5-17.v8.gz'));
const {w,build}=deserialize(unpack(body)),src=w.teams.c19;
assert.deepEqual([build,w.year,w.day,w.seed,src.roster.length],[original,5,17,23901,2]);
const before=hash(JSON.stringify(w));
for(const mod of mods){
 const {world_recruitment:R,world_deals:D,world_loans:L,world_emergency:E}=mod;
 const originals=R.withViews14(w,()=>D.loanSearch42(w).offers.filter(({t})=>t!==src&&!D.linked21(w,t.id,src.id)));
 const calls=src.loanCalls49.entries.map(([id,owner,day])=>{
  const x=originals.find(({p,t})=>p.id===id&&t.id===owner);
  assert(x);assert(x.p.contract>1);
  return {...x,day};
 });
 const available=calls.filter(({p,t})=>E.playable(w,t,p));
 const byPair=new Map();
 function scenario(pair){
  assert(new Set(pair.map(x=>x.t.id)).size===pair.length);
  const local={...w,teams:{...w.teams}},buyer={...src,roster:[...src.roster]};
  local.teams.c19=buyer;
  for(const {p,t} of pair){
   local.teams[t.id]={...t,roster:t.roster.filter(q=>q.id!==p.id)};
   const q=structuredClone(p);
   q.loan={owner:t.id,year:w.year,start:w.day,share:0,fee:0,option:null,paused17:q.mood17};
   D.reset17(q,R.minutes42(local,buyer,q,undefined,'now').role,buyer.id,w.year);
   buyer.roster.push(q);
  }
  assert.equal(new Set(buyer.roster.map(x=>x.id)).size,buyer.roster.length);
  return {local,buyer};
 }
 function offices(local,buyer,p,t){
  // Losse rollen zonder nieuw bestaand bod of eigen verdeelsleutel. Geen handtekening.
  const manager={...local,club:buyer.id,unemployed20:null,offers:[...(buyer.offers22||[])],watchlist:[]};
  const owned={...buyer,desk42:{watchlist:[],incoming:null},offers22:[...(buyer.offers22||[])],bidLog22:[]};
  const control={...local,teams:{...local.teams,c19:owned},owner21:{...local.owner21,active:buyer.id}};
  const owner=D.office42(control,owned);
  return [manager,owner].map(desk=>{
   assert(mod.world_market.marketDesk49(desk));
   const a=desk.teams.c19,flags=L.loanTerms(desk,t.id,p.id,0,false);
   const full=L.loanTerms(desk,t.id,p.id,1,true)||L.loanTerms(desk,t.id,p.id,1,false);
   const pact=L.offer27(desk,t,a,p,0,false,null,2);
   return {bekend:R.known42(desk,a,p,t),gewoneOfferte:!!full,gewoneToets:!!full&&L.loanPermit11(desk,a,p,full).ok,
    onbelast:!!flags&&flags.fee===0&&L.loanPermit11(desk,a,p,flags).ok,akkoord:pact.ok};
  });
 }
 function test(pair,actors,all=false){
  const {local,buyer}=scenario(pair);
  return R.withViews14(local,()=>{
   let desk;
   const rows=[],fees=[],games=new Map();
   const depth=R.view14(local,buyer),need=R.recruitmentNeed(buyer,depth);
   for(const {p,t} of actors){
    assert.equal(local.teams[t.id],t);
    const fee=L.loanFee12(local,p,0,false,t,buyer);
    fees.push(fee);
    const forecast=R.minutes42(local,buyer,p,undefined,'now',undefined,p.contract===1?L.halfLoanEnd42(local):undefined);
    const min=Math.round(forecast.minutes),key=(p.contract===1?'kort':'lang')+' '+min;
    games.set(key,(games.get(key)||0)+1);
    if(fee!==0&&all&&!calls.some(x=>x.p.id===p.id))continue;
    const answer=D.proposal(local,buyer,p,t,2,undefined,'loan');
    const review=L.review42(local,t,buyer,p);
    const pact=L.offer27(local,t,buyer,p,0,false,null,0,review);
    const terms={fee,share:0,...(p.contract===1?{end42:L.halfLoanEnd42(local)}:{})};
    const permit=L.loanPermit11(local,buyer,p,terms);
    // Een losse uitnodiging als bovengrens. De shortlist blijft zelf beslissen.
    const options={seen:new Set([p.id]),pledged:new Set(),held:0,heldBids:0,heldPay:0,weeks:0,choices:[]};
    desk??=D.loanSearch42(local);
    const bid=desk.shortlist(buyer,depth,need,options).find(x=>x.p.id===p.id);
    if(bid)assert.deepEqual([bid.fee,bid.share,bid.option??null,bid.must28??false],[0,0,null,false]);
    rows.push({naam:p.name,id:p.id,club:t.id,werkgever:t.name,duur:p.contract,gezien:calls.find(x=>x.p.id===p.id)?.day,
      fee:euros(fee),minutes:min,thuis:Math.round(pact.minutesHome),speler:!!answer?.willing,reden:answer?.reason,
      pact:pact.ok,bezwaar:pact.reason,toets:permit.ok,beletsel:permit.reason,huur:!!bid,score:bid?.score,
      fit:E.playable(local,t,p),rol:forecast.role,bekend:R.known42(local,buyer,p,t),
      rechten:pact.rights,doel:pact.goal,vertrouwen:pact.trust,spelervoorkeur:pact.preference,beoordelingEigenaar:pact.ownerValue,
      beoordelingHuurder:pact.tenantValue,kantoren:offices(local,buyer,p,t)});
   }
   return {groep:pair.map(x=>x.p.id),aantal:actors.length,plaatsen:L.availablePlaces(local,buyer),nul:fees.filter(x=>x===0).length,
    minste:euros(Math.min(...fees)),minuten:Object.fromEntries(games),rows};
  });
 }
 for(const x of originals){
  const pair=available.filter(c=>c.t.id!==x.t.id).slice(0,2);
  assert.equal(pair.length,2);
  const key=pair.map(c=>c.p.id).join('-');
  if(!byPair.has(key))byPair.set(key,{pair,actors:[]});
  byPair.get(key).actors.push(x);
 }
 const first=[...byPair.values()].map(({pair,actors})=>test(pair,actors,true));
 const accepted=first.flatMap(x=>x.rows.filter(r=>r.huur&&r.fit));
 const candidates=accepted.map(x=>originals.find(y=>y.p.id===x.id)).sort((a,b)=>Number(calls.some(x=>x.p.id===b.p.id))-Number(calls.some(x=>x.p.id===a.p.id)));
 // Gebruik voor de gemeenschappelijke controlegroep dezelfde kandidaten van beide versies.
 const common=['p171de7o-6','pusmcls-0','poih543-0'];
 const shared=common.map(id=>originals.find(x=>x.p.id===id));
 const comparison=shared.map(c=>test(shared.filter(x=>x!==c),[c]));
 const complete=[];
 for(const a of candidates){
  if(complete.some(x=>x.t.id===a.t.id))continue;
  complete.push(a);if(complete.length===3)break;
 }
 const mutual=complete.length===3?complete.map(c=>test(complete.filter(x=>x!==c),[c])):[];
 const progression=complete.length?Array.from({length:Math.min(3,complete.length)},(_,i)=>test(complete.slice(1,1+i),complete.slice(0,1))):[];
 assert.equal(hash(JSON.stringify(w)),before);
 write({bron:hash(body),build:mod.build,feitelijk:src.roster.map(x=>x.name),contacten:calls.length,inzetbaar:available.length,
  first,mutual,comparison,progression,gelijk:true});
}
