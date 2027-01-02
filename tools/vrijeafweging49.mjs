// X-10. Alle varianten draaien op losse kopieën. Het aanbod zelf is de
// proefinvoer. Bereidheid, termijn, tegenbod en inschrijving komen uit het spel.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unzip} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_abroad:B,world_market:M,world_finance:F,world_prices:V,world_recruitment:R,core_players:P}=await engine();
const id='p102v9jj-0',seed=23901,small='c131',large='c170';
const person=w=>w.free.find(p=>p.id===id);
const euro=x=>Math.round(x*1000);
const w0=C.createWorld(null,seed);
const original=person(w0),u=D.persona20(original);
assert.equal(P.overall(original),91);
const compact=q=>({wants:q.willing,why:q.reason,role:q.role,share:q.access42,years:q.years,
 request:euro(q.weekly),bonus:euro(q.fee),reference:euro(q.reference42)});
console.log(JSON.stringify({type:'speler',seed,id,name:original.name,rating:P.overall(original),age:original.age,
 preferences:{minutes:u.minutes,money:u.money,ambition:u.ambition,patience:u.patience}}));
// Houd het tekengeld gelijk aan de eerste offerte in de basiswereld.
// De speler mag zijn waardering van datzelfde bedrag wél herzien.
const initial=structuredClone(w0);
initial.day=2;initial.teams[small].cash=22000;
const fees=Object.fromEntries([small,large].map(cid=>[cid,B.contract42(initial,initial.teams[cid],null,person(initial)).fee]));
const variants={
 basis:{},laagLoon:{pay:50},tegenbod:{pay:65},meerLoon:{pay:90},
 minderKas:{cash:w0.teams[small].cash},royaleKas:{cash:40000},hogereBelofte:{otherRole:7},
 minderBijPSG:{otherPay:44},meerBijPSG:{otherPay:70},korter:{years:1},anderTekengeld:{sign:0},belangstelling:{contacts:true}
};
function play(key,parameters,manager=false,reverse=false,answer=false){
 const {pay=75,otherPay=55,cash=22000,otherRole,years=3,sign}=parameters;
 const w=structuredClone(w0),p=person(w);
 if(manager){w.club=small;delete w.unemployed20}

 w.day=2;
 w.teams[small].cash=cash;
 if(parameters.contacts){
  for(const cid of ['c34','c103']){
   const t=w.teams[cid];
   assert.ok(B.contract42(w,t,null,p).willing);
   V.follow28(w,t,p,R.plans14(w,t),3);
   assert.ok(w.follow28[p.id][cid]>=w.day);
  }
 }
 const start=w.moves;
 const plans=[small,large].map(cid=>{
  const own=cid===small,t=w.teams[cid],weekly=own?pay:otherPay;
  const q=B.contract42(w,t,null,p,own?years:3,own?undefined:otherRole,own?sign??fees[cid]:fees[cid]);
  assert.equal(q.fee,own?sign??fees[cid]:fees[cid]);
  const deal={...q,weekly},entry={seller:null,p,fee:0,deal};
  const permit=M.permitBid11(w,t,0,q.fee,weekly);
  const ok=F.sustainableSigning(w,t,{...p,week17:weekly},q.fee+D.due20(w,t),0,w.day,undefined,deal);
  const info={id:cid,club:t.name,cash:euro(t.cash),quality:P.quality(t),offer:euro(weekly),...compact(q),
   permitted:permit.ok,limit:permit.reason,owner:D.withinOwner21(t,0,weekly,w),sustainable:ok,
   preference:R.preference9(t,entry)};
  return {t,entry,info};
 });
 const bidders=plans.filter(({info:a})=>a.wants&&a.permitted&&a.owner&&a.sustainable);
 const both=bidders.map(a=>a.t.id);
 for(const {t,entry}of reverse?[...bidders].reverse():bidders){
  const q=entry.deal;
  if(t.id===small&&manager){
   assert.ok(M.offer(w,'free',id,0,q.years,0,q.role,q.weekly,{...q.options20,sign28:q.fee},both));
  }else assert.ok(M.hold28(w,t,entry,true,both));
 }
 const due=M.decision42(w,'free',id);
 assert.ok(due>=2&&due<=172);
 const bestAiBefore=M.live28(w,p)?.buyer?.id;
 w.day=due;
 M.settleOffers(w);M.resolve28(w);
 const counter=w.offers?.find(x=>x.id===id&&x.state==='counter');
 const reply=counter?{ask:euro(counter.personal17||counter.week17),expires:counter.expires}:null;
 // In de trainersproef bestaat ook een kopie zonder antwoord.
 if(answer){
  assert.ok(reply);
  assert.ok(M.improve29(w,id,reply.ask));
 }
 M.resolve28(w,true);
 for(const {t,info}of plans)info.debit=euro(info.cash/1000-t.cash);
 const signed=plans.find(({t})=>t.roster.some(x=>x.id===id));
 if(signed){
  const joined=signed.t.roster.find(x=>x.id===id);
  assert.equal(w.moves,start+1);assert.equal(person(w),undefined);
  assert.equal(signed.info.debit,signed.info.bonus);
  assert.equal(signed.info.role,joined.mood17.role);
  assert.equal(signed.info.years,joined.contract);
  assert.equal(joined.week17,p.week17);
 }else assert.equal(w.moves,start);
 for(const x of plans)if(x!==signed)assert.equal(x.info.debit,0);
 return {type:'bieding',key,manager,answer,day:2,due,plans:plans.map(x=>x.info),bestAiBefore,reply,
   winner:signed?.t.id??null,salary:signed?euro(p.week17):null};
}
for(const [key,changes]of Object.entries(variants)){
 const result=play(key,changes);
 assert.deepEqual(result,play(key,changes,false,true));
 console.log(JSON.stringify(result));
}
for(const key of ['basis','laagLoon','tegenbod','meerBijPSG','belangstelling']){
 const result=play(key,variants[key],true);
 assert.deepEqual(result,play(key,variants[key],true,true));
 console.log(JSON.stringify(result));
 if(result.reply)console.log(JSON.stringify(play(key,variants[key],true,false,true)));
}
if(process.argv[2]){
 const folder=process.argv[2];
 const begin=deserialize(unzip(file(join(folder,'before-1-0.v8.gz'))));
 const end=deserialize(file(join(folder,'after-3.v8')));
 assert.equal(begin.build,end.build);
 assert.ok(begin.w.year===1&&end.w.year===4&&begin.w.seed===seed&&end.w.seed===seed);
 // Vraag naar een eenjarig contract om geen verschillende intentie voor een
 // later pensioen mee te tellen. Hetzelfde profiel is alleen een offerte,
 // geen toegevoegde speler. In seizoen vier heeft de echte speler een baan.
 const profile=person(begin.w);
 assert.equal(profile.name,original.name);
 for(const cid of ['c55','c218','c21','c63','c131','c170']){
  for(const {w,build}of [begin,end]){
   const t=w.teams[cid],p=structuredClone(profile);
   assert.ok(!t.roster.some(own=>own.id===p.id));
   p.prior20.year+=w.year-1;
   if(p.free20!=null)p.free20+=w.year-1;
   const q=B.contract42(w,t,null,p,1);
   console.log(JSON.stringify({type:'groei',build,year:w.year,id:cid,club:t.name,quality:P.quality(t),division:t.division+1,
    cash:euro(t.cash),quote:compact(q),permit:M.permitBid11(w,t,0,q.fee,q.weekly).ok}));
  }
 }
}
