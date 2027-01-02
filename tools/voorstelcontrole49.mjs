import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import {writeFileSync as save,readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gzipSync as zip,gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

// Read one start or one archived morning. Keep a quoted uncertain payment
// out of all accounting and eligibility tests. Only the comparison varies.
const [site,folder,seed,kind='weging',historical]=process.argv.slice(2);
const follow=process.env.SSL_FOLLOW==='1';
assert.ok(site&&folder&&seed&&['weging','tegenbod'].includes(kind),'SITE UIT START|JAAR-DAG weging|tegenbod [ARCHIEF]');
const pairs49=kind==='tegenbod';
const output=folder+'/'+(follow?'gevolg':pairs49?'twee':historical?'historisch':'prijs');
process.env.SSL_SITE=site;
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
assert.equal(build,'84f1c392cbf2015fd6ff8c2e571e085bb5165a0bd741967681150da7b2141e80','Gebruik de oorspronkelijke onderzoeksversie');
const marker='return {score:sport-penalty,sport,penalty,upfront,instalment:';
const fit49='const proposalFit=grade.score;';
const budget49='start:deferred?164:w.day,sellOn,absence:job?0:absence';
const choices49='const first=choices[0];';
const api=await engine(undefined,undefined,s=>{
 assert.equal(s.split(marker).length,2);
 assert.equal(s.split(choices49).length,2);
 assert.equal(s.split(budget49).length,2);
 assert.equal(s.split(fit49).length,2);
 return s.replace(fit49,'if(grade.variant49)deal=grade.variant49;'+fit49).replace(budget49,budget49+',budget49:budget,weeks49:weeks').replace(choices49,'globalThis.options49(w,buyer,choices);'+choices49).replace(marker,`const diff49=globalThis.bonusLens49({w,t,p,expected,offer,terms,fee,cost,investment,resource,backing,tied,retention,policy,risk,places,sport,penalty,need,free,annual,weeks,plan});
 return {score:sport-penalty-diff49,sport,penalty:penalty+diff49,upfront,instalment:`)
});
const {world_career:C,world_market:M,world_deals:D}=api;

const src=historical&&deserialize(unpack(read(historical+'/before-'+seed+'.v8.gz')));
if(src)assert.equal(src.build,hash(read(historical+'/../site/world/game-worker.js')));
const first=src?src.w:C.createWorld('c0',+seed),initial=hash(JSON.stringify(first));
if(src)assert.equal(seed,first.year+'-'+first.day);
const euro=x=>Math.round(x*1000);
for(const trial of [false,true]){
 const w=structuredClone(first),waiting=[],results=[],list=[],bids=[],signed=[],records=[],who=new WeakMap();
 const choices=[],pairs=[];
 const bidsFor=new WeakMap();
 const {world_recruitment:R}=api;
 const base=D.aiDeal,decide=R.strategy42;
 if(pairs49)D.aiDeal=function(...args){
  const q=base.apply(this,args);
  if(q?.options20?.appearance||q?.options20?.goal28)bidsFor.set(q,args);
  return q;
 };
 if(pairs49)R.strategy42=function(w,t,p,need,sport,offer){
  // A new appraisal can reject the same object. Forget its earlier
  // row before looking for a positive appraisal of this particular bid.
  who.delete(offer.deal);
  const old=decide.apply(this,arguments),index=who.get(offer.deal);
  if(index==null||!bidsFor.has(offer.deal))return old;
  const args=bidsFor.get(offer.deal).slice();
  args[6]={...args[6],appearance:false,goal28:false};
  const trace={};
  args[9]=trace;
  // Ask the very same player for a fixed-only alternative. No message
  // is committed and a different role or length is not a matched pair.
  const alt=base.apply(D,args),before=list[index],row={index,refusal:trace.rejection||null};
  const other=x=>({...x.options20,appearance:false,goal28:false});
  if(alt&&offer.budget49<alt.fee+offer.weeks49*alt.weekly)row.refusal='cash';
  else if(alt&&(alt.fee!==offer.deal.fee||alt.years!==offer.deal.years||alt.role!==offer.deal.role||
       !same(other(alt),other(offer.deal))||alt.options20?.appearance||alt.options20?.goal28)){
   row.refusal='incomparable';row.counter={years:alt.years,role:alt.role,fee:euro(alt.fee)};
  }else if(alt){
   assert.deepEqual(other(alt),other(offer.deal));
   const grade=decide.call(this,w,t,p,need,sport,{...offer,deal:alt});
   Object.assign(row,{ask:euro(offer.deal.opening42),opening:euro(alt.opening42),wage:euro(alt.weekly),fixed:euro(grade.cost),score:grade.score,
     different:grade.score>before.after&&grade.score<before.score,
     gain:euro(grade.cost)-before.commit});
   if(trial&&before.extra>0&&grade.score>0&&grade.score>before.after){
    pairs.push({...row,switched:true});
    who.set(alt,index);
    return {...grade,variant49:alt};
   }
  }
  pairs.push(row);
  return old;
 };
 globalThis.options49=function(w,t,options){
  choices.push({club:t.id,name:t.name,day:w.day,selected:options.map(b=>({
   id:b.p.id,player:b.p.name,fee:euro(b.fee),week:euro(b.deal.weekly),sign:euro(b.deal.fee),
   appearance:euro(b.deal.options20?.appearance||0),goal:euro(b.deal.options20?.goal28||0),
   fit:b.fit,limit:euro(b.limit||0),idx:who.get(b.deal)
  }))});
 };
 let archive=new Map(),unpaid=new Set(),without=0,all=0;
 const actualHold=M.hold28,sign=D.sign17;
 globalThis.bonusLens49=function({w,t,p,expected,offer,terms,fee,cost,investment,resource,backing,tied,retention,policy,risk,places,sport,penalty,need,free,annual,weeks,plan}){
  all++;
  const x=terms.options20||{};
  if(!x.appearance&&!x.goal28)return 0;assert.equal(!!t.outside42,false);
  if(!expected.next&&unpaid.has(t.id)){without++;return 0}
  // Starting statistics are public. An unknown record gives no goals.
  // Never count a friendly as an official appearance. A mixed calendar
  // is excluded from this particular comparison and counted separately.
  const prior=archive.get(p.id)||{};
  const games=expected.games,share=expected.share;
  const rate=(prior.goals||0)/((prior.min||0)/90+5);
  const a=Math.min(expected.available,games*share*1.25)*(x.appearance||0);
  const b=games*share*rate*(x.goal28||0);
  // Only for the comparison. A contingent payment is no hard commitment.
  const feeRisk=a+b;
  const impact=(Math.log1p(places*((cost-investment+feeRisk)/resource+investment/backing))-tied)*retention*(policy.finance+risk);
  assert.ok(impact>=-1e-10);
  if(sport-penalty>=0){
   who.set(offer.deal,list.length);
   list.push({day:w.day,club:t.id,name:t.name,level:t.division+1,id:p.id,player:p.name,role:terms.role,
    games,available:expected.available,minutes:expected.minutes,oldGoals:prior.goals||0,oldMinutes:prior.min||0,
    appearance:euro(x.appearance||0),goal:euro(x.goal28||0),budget:euro(t.cash),annual:euro(annual),free:euro(free),
    fee:euro(fee),wage:euro(terms.weekly),upfront:euro(terms.fee),sign:euro(offer.deal.fee),years:terms.years,commit:euro(cost),
    firstYear:euro(plan.rows[0].cash),initialCost:euro(cost-investment),tied,retention,finance:policy.finance,risk,places,resource:euro(resource),backing:euro(backing),weeks,early:euro(a),scoring:euro(b),extra:euro(feeRisk),impact,score:sport-penalty,after:sport-penalty-impact});
  }
  return trial&&!pairs49?impact:0;
 };
 M.hold28=function(w,t,b){
  const held=actualHold.apply(this,arguments);
  bids.push({day:w.day,club:t.id,level:t.division+1,id:b.p.id,name:b.p.name,fee:euro(b.fee),week:euro(b.deal.weekly),goal:euro(b.deal.options20?.goal28||0),appearance:euro(b.deal.options20?.appearance||0),held,fit:b.fit,idx:who.get(b.deal)});
  return held;
 };
 D.sign17=function(p,t,w,deal){
  const x=sign.apply(this,arguments);
  signed.push({day:w.day,club:t.id,id:p.id,name:p.name,week:euro(p.week17),appearance:euro(p.terms20?.appearance||0),goal:euro(p.terms20?.goal28||0)});
  return x;
 };
 for(let i=first.day;i<first.day+1;i++){
  assert.equal(w.day,i);
  archive.clear();unpaid.clear();
  for(const p of [...Object.values(w.teams).flatMap(t=>t.roster),...w.free])archive.set(p.id,{goals:p.life20?.goals,min:p.life20?.min});
  for(const f of w.fixtures)if(f.day>=w.day&&!f.sc&&!f.withdrawn22&&f.type==='friendly'){unpaid.add(f.h);unpaid.add(f.a)}
  C.advance(w,{until:i,stop:false});
  assert.equal(w.day,i+1);
  records.push(hash(JSON.stringify(w)));
  console.log(seed,kind,trial,i,all,list.length,bids.length,signed.length,pairs.length,without,records.at(-1));


  if(follow){
   assert.ok(pairs49&&historical);
   // Apply the alternative only on the first day. Reassess all subsequent
   // replies with the original code. Keep only activities concerning
   // one of the players studied on that first market morning.
   const involved=new Set(list.map(x=>x.id));
   const snapshot=(deals=[])=>{
    waiting.push({day:w.day,pending:(w.tenders28||[]).filter(x=>involved.has(x.id)).map(x=>({
      club:x.buyer,owner:x.owner,id:x.id,due:x.due,fee:euro(x.fee),wage:euro(x.deal.weekly),
      appearance:euro(x.deal.options20?.appearance||0),goal:euro(x.deal.options20?.goal28||0)
     })),signed:deals.filter(x=>involved.has(x.id))});
   };
   snapshot(signed);
   R.strategy42=decide;D.aiDeal=base;M.hold28=actualHold;
   globalThis.bonusLens49=()=>0;
   globalThis.options49=()=>{};
   D.sign17=function(p,t,w,deal){
    const value=sign.apply(this,arguments);
    if(involved.has(p.id))results.push({day:w.day,club:t.id,id:p.id,name:p.name,week:euro(p.week17),
     appearance:euro(p.terms20?.appearance||0),goal:euro(p.terms20?.goal28||0)});
    return value;
   };
   for(let j=1;j<=2;j++){
    C.advance(w,{until:i+j,stop:false});
    assert.equal(w.day,i+j+1);
    records.push(hash(JSON.stringify(w)));
    snapshot(results.splice(0));
   }
   assert.ok(S.validWorld(w)&&S.validWorld(JSON.parse(JSON.stringify(w))));
   console.log('eindstand',seed,trial,w.day,records.at(-1));
  }
  save(output+'-'+seed+'-all-'+Number(trial)+'.json.gz',zip(JSON.stringify({build,seed,initial,source:src?.build,only:'all',trial,all,without,list,bids,signed,records,choices,pairs,waiting})));
 }
 M.hold28=actualHold;D.sign17=sign;delete globalThis.bonusLens49;delete globalThis.options49;
 D.aiDeal=base;R.strategy42=decide;
 if(!trial&&process.env.SSL_REAL){
  const copy=structuredClone(first),other=(await engine()).world_career;
  for(let i=first.day;i<first.day+records.length;i++){
   other.advance(copy,{until:i,stop:false});
   assert.equal(records[i-first.day],hash(JSON.stringify(copy)));
  }
  console.log('basisgelijk',seed,records.at(-1));
 }
}
