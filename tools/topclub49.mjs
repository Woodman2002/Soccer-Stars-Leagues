// Hoe ver komt een standaardbod bij de grootste reputatie per land?
// Alleen bekende spelers en echte bestuursoordelen. De controlegroep
// met een andere rol dient uitsluitend om afwijzingsgronden te scheiden.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_market:M,world_deals:D,world_recruitment:R,world_prices:P,core_players:Q}=await engine();
const site=process.env.SSL_SITE||'dist/site';
const seed=Number(process.argv[2]||23901);
const build=createHash('sha256').update(readFileSync(site+'/world/game-worker.js')).digest('hex');
const all=Object.values(C.createWorld(null,seed).teams);
const leaders=Object.values(Object.groupBy(all,x=>x.country)).map(group=>
 group.filter(t=>t.division===0).sort((a,b)=>b.prestige-a.prestige||a.id.localeCompare(b.id))[0]);
assert.equal(leaders.length,8);
for(const {id} of leaders){
 const w=C.createWorld(id,seed),t=w.teams[id];
 assert.ok(D.controls42(w,t));
 const data=[];
 R.withViews14(w,()=>{
  for(const s of Object.values(w.teams)){
   if(s===t||D.linked21(w,t.id,s.id))continue;
   for(const p of s.roster){
    if(p.loan||p.age>21||!R.known42(w,t,p,s))continue;
    const scout=R.report9(w,t,p);
    if(!(scout.potential>=80))continue;
    const role=R.minutes42(w,t,scout).role;
    const open=D.sellerOpen11(w,s,p,t);
    const q=D.proposal(w,t,p,s,3,role);
    const higher=role<7?D.proposal(w,t,p,s,3,role+1):null;
    const r={verkoper:s.id,van:s.name,id:p.id,naam:p.name,leeftijd:p.age,
     beoordeling:Q.overall(scout),piek:scout.potential,rol:role,open,wil:q.willing,bezwaar:q.reason,
     hoger:higher?.willing,bezwaarHoger:higher?.reason};
    data.push(r);
    if(!open||!q.willing)continue;
    const ask=P.askingPrice(w,s,p,0,t);
    const deal=D.negotiate20(w,t,p,q,{},ask);
    if(!deal?.willing)continue;
    const check=M.permitBid11(w,t,ask,deal.fee,deal.weekly);
    Object.assign(r,{vraag:ask*1000,teken:deal.fee*1000,week:Math.round(deal.weekly*1000),
      dekking:check.ok,reden:check.reason});
    if(!check.ok)continue;
    const amount=ask+deal.fee;
    const valid=F.sustainableSigning(w,t,{...p,week17:deal.weekly},amount+D.due20(w,t),0,w.day,undefined,
     {...deal,weekly:deal.weekly,instalment:0});
    const forecast=F.commitment42(w,t,p,{...deal,weekly:deal.weekly,fee:amount,instalment:0,start:w.day});
    r.houdbaar=valid;
    if(!valid){
     r.status=forecast.reason||'Geen dekking over de contractduur';
     continue;
    }
    // Use each club's own price and ask in separate copies, never
    // substituting for rival bids or bypassing the agent's deadline.
    const v=structuredClone(w),u=v.teams[id],o=v.teams[s.id],x=o.roster.find(a=>a.id===p.id);
    const before=u.cash;
    r.ingediend=M.offer(v,o.id,x.id,ask,3,0,role,deal.weekly,{sign28:deal.fee});
    assert.equal(before,u.cash);
    if(!r.ingediend)continue;
    const [bid]=v.offers;
    r.besluit=bid.due;
    assert.ok(o.roster.includes(x)&&!u.roster.includes(x));
    v.day=bid.due;M.settleOffers(v,true);
    r.getekend=u.roster.includes(x);
    r.status=bid.reason17||bid.wait20||bid.state;
    assert.notEqual(u.roster.includes(x),o.roster.includes(x));
    if(r.getekend){
     assert.equal(x.contract,3);
     assert.equal(Math.round((before-u.cash)*1000),r.vraag+r.teken);
     assert.equal(Math.round(Q.wage(x)*1000),r.week);
    }else assert.equal(before,u.cash);
   }
  }
 });
 assert.equal(w.offers.length,0);
 console.log(JSON.stringify({seed,build,id,club:t.name,land:t.country,reputatie:t.prestige,kas:Math.round(t.cash*1000),data}));
}
