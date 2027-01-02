// Feed the same opening to the original 121 worker and to a later build.
// In the latter case the results are a comparison and never a continuation.
import {engine} from '../tests/bundle.mjs';
import {deserialize,serialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_recruitment:R,world_prices:P,core_players:U}=await engine();
const [input,output,y,before,through]=process.argv.slice(2);
const source=deserialize(gunzipSync(readFileSync(input+'/before-'+y+'-'+before+'.v8.gz')));
assert.equal(source.build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const original=build===source.build;
const w=source.w;
assert.equal(w.seed,23901);assert.equal(w.day,+before);assert.equal(w.year,+y);
const cases=[['p1a81q3f-0',1,'c90','c92'],['ptjf886-0',1,'c29','c32'],['p1o6rlyi-0',2,'c164','c111'],
 ['p12pwft0-0',2,'c60','c119'],['ploiagm-4',3,'c173','c112']].filter(a=>a[1]===w.year);
const ids=new Set(cases.map(a=>a[0])),buyers=new Set(cases.map(a=>a[3]));
const bids=[],reviews=[],signs=[],costs=[],prices=[],plans=[],closing=[],responses=[],options=[];
mkdirSync(output,{recursive:true});
const save=(kind,data)=>writeFileSync(output+'/'+y+'-'+before+'-'+kind+'.json',JSON.stringify(data,null,2));
const who=p=>Object.values(w.teams).find(t=>t.roster.some(x=>x.id===p))?.id|| (w.free.some(x=>x.id===p)?'free':null);
const why=w=>cases.map(([id,,s,t])=>[id,who(id),w.teams[s].cash,w.teams[t].cash]);
// A dated clone keeps the actual market, current rivals, wages, available
// places and contracts. Never touch the state used for the observed route.
const state=()=>serialize(w);
const forks=[];
function wrap(module,key,observer){
 const inner=module[key];assert.equal(typeof inner,'function',key);
 module[key]=function(...args){return observer(args,()=>inner.apply(this,args))};
}
wrap(D,'loanSearch42',([x],run)=>{
 const market=run();
 if(x===w)wrap(market,'shortlist',([t,,,order],evaluate)=>{
  const offers=evaluate();
  if(buyers.has(t.id))options.push({day:w.day,club:t.id,
   permanent:(order?.choices||[]).map(b=>[b.p.id,b.p.name,b.fit]),loans:offers.map(b=>[b.p.id,b.p.name,b.score])});
  return offers;
 });
 return market;
});
wrap(D,'aiDeal',(args,run)=>{
 const [x,t,p,s,fee,,,guaranteed,report,review]=args;
 const d=run();
 if(x===w&&ids.has(p.id)){
  reviews.push({day:w.day,player:p.id,club:t.id,owner:s?.id,estimated:report&&U.overall(report),confidence:report?.confidence,fee,guaranteed,
   prior:!!t.eyes29?.[p.id],willing:d?.willing,rejection:review?.rejection,wage:d?.weekly,role:d?.role,years:d?.years,signing:d?.fee});
  if(d&&!s&&buyers.has(t.id))forks.push({when:'earlier',day:w.day,player:p.id,club:t.id,fee:0,deal:d,owner:'free',world:state()});
 }
 return d;
});
wrap(R,'strategy42',([x,t,p,need,sport,offer],run)=>{
 const g=run();
 if(x===w&&(buyers.has(t.id)||ids.has(p.id)))
  plans.push({day:w.day,club:t.id,player:p.id,name:p.name,fee:offer.fee,signing:offer.deal.fee,wage:offer.deal.weekly,forecast:U.overall(p),
   sport:g.sport,penalty:g.penalty,placement:g.placement,upfront:g.upfront,cost:g.cost,score:g.score,uncovered:g.uncovered,
   timing:g.timing?.penalty,role:offer.deal.role});
 return g;
});
wrap(P,'openingFee42',([x,t,p,s,report,depth,ask,limit],run)=>{
 const g=run();
 if(x===w&&ids.has(p.id)&&buyers.has(t.id))prices.push({day:w.day,club:t.id,player:p.id,owner:s.id,ask,limit,estimate:U.overall(report),actual:U.overall(p),fee:g.fee});
 return g;
});
wrap(M,'hold28',([x,t,b],run)=>{
 if(x===w&&ids.has(b.p.id)&&(b.seller||cases.some(([id,,s])=>id===b.p.id&&s===t.id)))
  forks.push({when:'proposal',day:w.day,player:b.p.id,club:t.id,fee:b.fee,deal:b.deal,owner:b.seller?.id||'free',sellOn:b.sellOn,world:state()});
 const r=run();
 if(x===w&&(ids.has(b.p.id)||buyers.has(t.id)))bids.push({day:w.day,club:t.id,player:b.p.id,name:b.p.name,owner:b.seller?.id,fee:b.fee,
  wage:b.deal.weekly,signing:b.deal.fee,years:b.deal.years,role:b.deal.role,agreed:b.deal.willing,held:r,sellOn:b.sellOn||0});
 return r;
});
wrap(D,'sign17',([p,t,x,d],run)=>{
 if(x!==w||!ids.has(p.id))return run();
 const before={seller:p.mood17?.club||p.prior20?.club,terms:p.terms20,from:p.week17,share:p.sellOn,roster:t.roster.length,minutes:p.life20?.min||0};
 const r=run();
 signs.push({day:w.day,club:t.id,player:p.id,name:p.name,accepted:d.willing,paidDemand:d.minimum==null?null:d.weekly>=d.minimum,
  signing:d.fee??d.signing,weekly:d.weekly,contract:p.contract,role:d.role,before,terms:p.terms20,weeks:D.portion11(w)*52});
 return r;
});
wrap(D,'record20',([x,t,p],run)=>{
 if(x!==w||!ids.has(p.id))return run();
 const prior=t.cash;
 const r=run();if(t.cash!==prior)costs.push([w.day,p.id,t.id,prior-t.cash]);return r;
});
while(w.day<=+through){
 const day=w.day,prior=why(w);
 const cursor=w.globe20.transfers?.length||0;
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 const tx=(w.globe20.transfers||[]).slice(0,(w.globe20.transfers?.length||0)-cursor).reverse();
 closing.push({day,prior,after:why(w),tx:tx.filter(a=>ids.has(a[2])||buyers.has(a[5]))});
 console.log('S'+y,day,JSON.stringify(why(w)),bids.length,signs.length,forks.length);
}
for(const {world,...o} of forks){
 const v=deserialize(world),t=v.teams[o.club],p=M.registeredPlayer(v,o.owner,o.player),seller=v.teams[o.owner];
 if(!p)throw Error('Missing registration '+o.player);
 const row={...o,id:o.player,buyer:t.id,year:v.year,due:v.day,until:v.day};
 const alt=weekly=>({...row,deal:{...row.deal,weekly}});
 const live=!!M.tender28(v,row),low=!!M.tender28(v,alt(.001));
 const consent=D.negotiate20(v,t,p,D.proposal(v,t,p,seller,o.deal.years,o.deal.role,'standalone'),{...o.deal.options20,sign28:o.deal.fee});
 const offered={when:o.when,day:o.day,club:t.id,player:p.id,owner:o.owner,live,low,
  willing:!!consent?.willing,underpaid:.001<consent?.minimum,accepted:o.deal.weekly>=consent?.minimum};
 assert.equal(low,false);assert.equal(offered.underpaid,true);
 if(o.when==='earlier'&&live){
  const cash=t.cash;
  M.hold28(v,t,{p,seller,fee:0,deal:o.deal},true);
  const due=M.decision42(v,'free',p.id);
  if(due===v.day)M.resolve28(v);
  Object.assign(offered,{due,signed:t.roster.includes(p),other:Object.values(v.teams).find(x=>x.roster.includes(p))?.id,
   change:cash-t.cash});
 }
 responses.push(offered);
}
save('controle',{build,original,year:w.year,before:+before,through:+through,reviews,plans,prices,bids,signs,costs,closing,responses,options});
console.log('Vergelijkingen',JSON.stringify(responses));
