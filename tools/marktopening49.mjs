import {engine} from '../tests/bundle.mjs';
import {resolve,join} from 'node:path';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const [basis,actueel,uit,first='23901',last='2',mode='alle',saved]=process.argv.slice(2);
const seed=Number(first),until=Number(last);
assert.ok(seed>0&&until>=0&&until<=26&&['oud','nieuw','zonder','alle','stil'].includes(mode));
const hash=x=>createHash('sha256').update(x).digest('hex');
const logs=resolve(uit);
mkdirSync(logs,{recursive:true});
for(const variant of mode==='alle'?['oud','nieuw','zonder']:[mode]){
 const site=resolve(variant==='oud'?basis:actueel);
 process.env.SSL_SITE=site;
 const raw=readFileSync(join(site,'world/game-worker.js'),'utf8');
 const digest=hash(raw);
 let log;
 function capture(code){
  const one=(a,b)=>{assert.equal(code.split(a).length,2,a);code=code.replace(a,b)};
  const domestic=/if\((module\d+\.rejectOpening49\(seller,first,answer\))\)return null;/.exec(code);
  const external=/if\((module\d+\.rejectOpening49\(seller,fee,current\))\)return no/.exec(code);
  assert.equal(!!domestic&&!!external,variant!=='oud');
  if(variant==='zonder'){
   // Oude afwijzingen in andere gesprekken en het herbeoordelen van een
   // concurrerend bod blijven actief. Alleen de twee nieuwe aanroepen vallen weg.
   one(domestic[1],'false');one(external[1],'false');
  }
  if(variant==='stil')return code;
  const quote='const answer=quote(0);';
  one(quote,quote+'globalThis.prijs73(buyer,seller,p,first,answer,plan,terms);');
  const end='shortlist(choice);';
  one(end,'globalThis.kans73(buyer,seller,p,choice);'+end);
  const selection='const score=preference9(buyer,best);';
  one(selection,'globalThis.keuze73(buyer,best);'+selection);
  const crossing=/const current=(?:M\.feeRace42\(w,seller,p,buyer,)?(module\d+)\.acceptance28\(w,seller,p,buyer,\{\}\)(?:,fee\))?;/.exec(code);
  const visit='if(fee<'+crossing[1]+'.clause28(p)){';
  const base=crossing[0]+'\n   '+visit;
  one(base,base+'globalThis.grens73(buyer,seller,p,fee,current);');
  return code;
 }
 const {world_career:C,world_abroad:B,world_prices:P,world_competitions:T}=await engine(undefined,undefined,capture);
 // Voor een oudere loopbaan gebruiken we een eigen, vertrouwde opname
 // van vóór het dagwerk. Dit is een afzonderlijke doorsnede op de
 // nieuwe regels. De historische uitkomst wordt niet gereconstrueerd.
 const bytes=saved&&readFileSync(saved);
 const previous=saved&&deserialize(gunzipSync(bytes));
 const w=previous?.w??C.createWorld(null,seed);
 assert.equal(w.seed,seed);
 assert.ok(until>=w.day);

 w.exact=true;
 assert.ok(w.unemployed20&&!w.coach&&!w.owner21?.active);
 const clubs=()=>Object.fromEntries(Object.values(w.teams).map(t=>[t.id,[t.name,t.division,t.roster.length,Math.round(t.cash*1000),T.registrationGap42(w,t)]]));
 const report={variant,seed,until,digest,year:w.year,previous:bytes&&hash(bytes),start:hash(JSON.stringify(w)),clubs:clubs(),days:[]};
 const rejected=(s,a,x)=>P.rejectOpening49?P.rejectOpening49(s,a,x):!x.competition&&a<x.min&&(x.min-a)*s.board20.negotiation>Math.max(1,a)*(s.board20.patience+.2);
 const record=(b,s,p)=>({buyer:b.id,seller:s?.id||'free',player:p.id,name:p.name});
 const amount=(x,d=x.deal)=>({fee:x.fee,pct:x.sellOn||0,extra:d?.options20?.extra||0,later:d?.options20?.split?Math.floor(x.fee/2):0,sign:d?.fee,weekly:d?.weekly});
 globalThis.prijs73=(b,s,p,a,x,plan,o)=>{
  log.open++;
  if(x.competition)log.competition++;
  if(a===o.ask)log.atAsk++;
  if(!a)log.zero++;
  if(rejected(s,a,x))log.low.push({...record(b,s,p),first:a,ask:o.ask,min:x.min,reply:x.ask,split:plan,limit:o.limit,pct:o.sellOn,listed:x.listed});
 };
 globalThis.kans73=(b,s,p,x)=>{if(x&&s)log.viable.push({...record(b,s,p),...amount(x)})};
 globalThis.keuze73=(b,x)=>{log.chosen.push({...record(b,x.seller,x.p),...amount(x)})};
 globalThis.grens73=(b,s,p,a,x)=>{if(rejected(s,a,x))log.foreignLow.push({...record(b,s,p),first:a,min:x.min,ask:x.ask})};
 const original=B.submit42;
 if(variant!=='stil')B.submit42=function(w,b,s,p,x){
  const result=original.apply(this,arguments);
  if(!x.loan&&!x.expiry)log.foreign.push({...record(b,s,p),fee:x.fee,counter:result.counter,reason:result.reason});
  return result;
 };
 for(let day=w.day;day<=until;day++){
  assert.equal(w.day,day);
  log={day,open:0,zero:0,atAsk:0,competition:0,low:[],foreignLow:[],viable:[],chosen:[],foreign:[]};
  C.advance(w,{until:day,stop:false});
  assert.equal(w.day,day+1);
  log.signed=w.globe20.transfers.filter(x=>x[0]===w.year&&x[1]===day);
  log.tenders=(w.tenders28||[]).map(x=>({buyer:x.buyer,seller:x.owner,player:x.id,due:x.due,...amount(x)}));
  log.cross=(w.crossBids42||[]).map(x=>({buyer:x.to,seller:x.from,player:x.id,due:x.due,loan:x.loan,fee:x.fee}));
  log.clubs=clubs();
  log.activity=structuredClone(w.globe20.activity);
  log.sections=Object.fromEntries(['teams','globe20','tenders28','crossBids42','deals','follow28','free','history'].map(k=>[k,hash(JSON.stringify(w[k]??null))]));
  log.clubChanges=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,hash(JSON.stringify(t))]));
  log.end=hash(JSON.stringify(w));
  report.days.push(log);
  writeFileSync(join(logs,seed+'-'+variant+'.json.gz'),gzipSync(JSON.stringify(report),{level:3}));
  const index=new Set(log.low.map(x=>x.buyer+'/'+x.player));
  const affected=xs=>xs.filter(x=>index.has(x.buyer+'/'+x.player)).length;
  console.log(variant,seed,day,log.open,index.size,log.viable.length,affected(log.viable),log.chosen.length,affected(log.chosen),log.foreignLow.length,log.signed.length,log.end.slice(0,12));
 }
}
