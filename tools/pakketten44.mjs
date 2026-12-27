// Fourteen standalone budget quotes, every possible single withdrawal and
// two orders. The affordability copies are distinct from a signed renewal.
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_licence:V,world_market:M,world_competitions:K}=await engine();
const out=process.argv[2]||'../Onderzoek-2.44/data';
mkdirSync(out,{recursive:true});
const w=C.createWorld('c0',23901),ids=['c233','c235'];
for(const id of ids)w.teams[id].cash=-1e7;
w.day=21;V.distress22(w);w.day=35;V.distress22(w);
w.day=172;w.finished=true;w.fixtures=[];
for(const country of Object.keys(K.initialCo)){
 w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
 w.winners[country]=w.pyramid[country][0][0];
}
assert.ok(C.newSeason(w));
const euro=x=>Math.round(x*1000),rows=[];
for(const id of ids){
 const team=w.teams[id],names=team.roster.map(p=>p.id);
 assert.equal(names.length,7);
 for(const p of team.roster){
  const q=F.commitment42(w,team,p,{renew:true,weekly:p.week17,years:2});
  assert.ok(q.ok&&!q.hard&&q.rows[0].delta===0);
  const review={variants44:[]},decision=D.retention20(w,team,p);
  const offer=(decision.retain||decision.bridge)&&D.renewPlan20(w,team,p,decision,undefined,review);
  rows.push([team.name,'los','',p.id,p.name,euro(p.week17),+q.ok,q.reason,
   euro(q.rows[0].cash),euro(q.rows[1].cash),1,offer?offer.years:'',offer?euro(offer.weekly):'',
   offer?euro(offer.fee):'',offer?'voorwaarden mogelijk':review.variants44.at(-1)?.decision||'geen voorstel']);
 }
 for(const reverse of [false,true])for(const absent of [null,...names]){
  const t=structuredClone(team),v={...w,teams:{...w.teams,[id]:t}};
  let accepted=0;
  for(const p of reverse?t.roster.toReversed():t.roster){
   const q=F.commitment42(v,t,p,{renew:true,weekly:p.week17,years:2});
   const ok=q.ok&&p.id!==absent;
   // Reserve one further year at exact existing pay in this budget only.
   if(ok){p.contract=2;accepted++}
   const result=F.commitment42(v,t);
   assert.equal(t.cash,team.cash);
   rows.push([t.name,reverse?'omgekeerd':'vooruit',absent||'',p.id,p.name,euro(p.week17),+ok,p.id===absent?'weigering in variant':q.reason,
    euro(result.rows[0].cash),euro(result.rows[1].cash),accepted,'','','','alleen begroting']);
  }
  assert.equal(accepted,t.roster.filter(p=>p.contract>1).length);
  assert.ok(!absent||t.roster.find(p=>p.id===absent).contract===1);
 }
 // Test the independent legal path as well, without intervening market
 // contacts. The final round uses the real agent and board, no overridden
 // salary, valuation, decision, competitor or signature.
 const trial=structuredClone(w),t=trial.teams[id];
 trial.day=172;
 M.finalReview42(trial,t);
 for(const p of t.roster)rows.push([t.name,'slotronde','',p.id,p.name,euro(p.week17),+(p.contract>1),'',
  euro(t.cash),'',t.roster.filter(z=>z.contract>1).length,p.contract,'','',p.contract>1?'getekend':'geen akkoord']);
 console.log(team.name,'slotronde',t.roster.filter(p=>p.contract>1).length);
}
const header='club;volgorde;weigeraar;id;naam;weekloon;toegelaten;reden;huidige_kas_of_raming;volgende_raming;aantal;werkelijke_termijn;werkelijk_voorstel;tekengeld;status';
assert.equal(rows.length,2*(7+2*8*7+7));
writeFileSync(out+'/pakketten44.csv','\uFEFF'+header+'\n'+rows.map(line=>line.map(v=>String(v).replaceAll(';',',')).join(';')).join('\n')+'\n');
