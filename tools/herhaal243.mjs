// Re-run the archived 2.43 game workers. Measurements live outside the
// playable state. Each checkpoint commits a new block before moving on.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs';
import {serialize,deserialize} from 'node:v8';
import {gzipSync,gunzipSync} from 'node:zlib';
const site=process.env.SSL_SITE,dir=process.argv[2],end=Number(process.argv[3]||10);
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(readFileSync(site+'/world/game-worker.js'));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
const {world_career:C,world_deals:D,world_prices:P,world_recruitment:R,world_market:M,core_players:U,world_abroad:B}=await engine();
const pool=roundPool(1,site);
assert.equal(pool.hash,'af5b5f4ee6e31ad510e5d3a2c6279e07e681c97584c675d6f26f1f1295adca6b');
mkdirSync(dir,{recursive:true});
const file=dir+'/hervat.v8.gz';
const save=existsSync(file)&&deserialize(gunzipSync(readFileSync(file)));
if(save){assert.equal(save.build,build);assert.equal(save.node,process.versions.node)}
const w=save?.w??C.createWorld('c0',23901);
if(!save)w.perHalf=20;
assert.equal(w.perHalf,20);
assert.equal(w.seed,23901);
function store(file,bytes){
 const tmp=file+'.partial';
 writeFileSync(tmp,gzipSync(bytes,{level:1}));renameSync(tmp,file);
}
const q=U.overall;
const rating=p=>p&&[p.id,p.name,p.age,q(p),p.week17,p.contract,p.loan?.owner,p.life20?.min,p.mood17?.role];
const current=()=>w.unemployed20?null:w.club;
let out=[],active=new Set(),last=[];
const put=(key,...data)=>out.push(JSON.stringify([w.year,w.day,key,...data]));
function census(key){
 const byClub=Object.values(w.teams).map(t=>[t.id,t.name,t.country,t.division,t.cash,t.boss20?.id,t.roster.map(rating)]);
 put(key,current(),w.owner21?.active,byClub,w.free.map(p=>[...rating(p),p.prior20,p.free20,p.origin42]));
}
function market(){
 const now=w.free.map(p=>p.id),next=new Set(now);
 const enter=w.free.filter(p=>!active.has(p.id)).map(p=>[...rating(p),p.prior20,p.free20,p.origin42]);
 const gone=last.filter(id=>!next.has(id));
 put('available',current(),w.owner21?.active,enter,gone,now.length);
 active=next;last=now;
}
function wrap(module,key,observer){
 const inner=module[key];assert.equal(typeof inner,'function',key);
 module[key]=function(...args){return observer(args,()=>inner.apply(this,args))};
}
wrap(R,'recruitBetweenSeasons',(args,run)=>{market();return run()});
wrap(P,'follow28',([,t,p,,fit],run)=>{
 const r=run();if(fit>=0&&Number.isFinite(fit))put('follow',t.id,p.id,p.mood17?.club,Math.round(100*fit));return r;
});
wrap(P,'openingFee42',([,t,p,s,report,,ask,limit],run)=>{
 const r=run();put('price',t.id,p.id,s.id,ask,limit,r.fee,q(report),report.confidence);return r;
});
wrap(D,'aiDeal',(args,run)=>{
 const [,t,p,s,fee,,,guaranteed=fee,report]=args,review=args[9]??{};
 args[9]=review; // identical optional observation as in decision-audit.mjs in cf67acc
 const d=run();
 put('ai',t.id,p.id,s?.id,!!d,review.rejection,report&&q(report),report?.confidence,t.cash,fee,guaranteed,
  d?.weekly,d?.fee,d?.role,d?.years,t.division,current(),t.boss20?.id,d?.willing,review.reason);
 return d;
});
wrap(D,'record20',([,t,p,f],run)=>{
 const payer=w.teams[p.loan?.owner||t.id],terms=p.terms20;
 if(!payer||!(terms?.appearance||terms?.goal28)||f.type==='intl'||f.type==='friendly')return run();
 const before=payer.cash;
 const r=run();if(payer.cash!==before)put('premium',payer.id,p.id,before-payer.cash,f.id);return r;
});
wrap(B,'submit42',([,t,s,p,b],run)=>{
 const r=run();put('international',t.id,p.id,s.id,b.fee,b.weekly,b.sign,!!b.loan,!!b.expiry,r.reason,r.counter,r.due);return r;
});
wrap(D,'sign17',([p,t,,d],run)=>{
 const before=[p.mood17?.club||p.prior20?.club,p.terms20,p.sellOn,p.week17,p.contract,q(p),p.age,U.value(p),p.life20?.min,p.life20?.goals];
 const r=run();
 put('sign',t.id,p.id,before,d.willing,d.role,d.years,d.weekly,d.fee??d.signing,p.terms20,t.cash,D.portion11(w)*52,p.name,p.contract,d.minimum,d.opening42);
 return r;
});
wrap(M,'hold28',([,t,b],run)=>{
 const r=run(),d=b.deal;
 put('bid',t.id,b.p.id,b.seller?.id,b.fee,d.weekly,d.fee,d.years,d.role,d.willing,d.options20,b.sellOn,r,w.tenders28?.find(x=>x.id===b.p.id&&x.buyer===t.id)?.due);
 return r;
});
wrap(M,'preBid42',([,t,s,p,b],run)=>{
 const r=run();put('pre',t.id,p.id,s.id,b.weekly,b.sign,!!r.deal,r.reason);return r;
});
wrap(M,'arrivePre42',(_,run)=>{
 if(w.summer42?.length)put('arrive-pre',w.summer42.map(x=>[x.id,x.to,x.from,x.day,x.year]));return run();
});
wrap(M,'resolve28',(_,run)=>{
 const offers=(w.tenders28||[]).filter(o=>o.due<=w.day).map(o=>[o.id,o.buyer,o.owner,o.fee,o.deal.weekly,o.deal.fee,o.deal.years,o.deal.role]);
 if(offers.length)put('choose',offers);
 return run();
});
wrap(B,'signFree42',([,t,p,d],run)=>{
 const r=run();put('outside',t.id,p.id,d?.weekly,d?.fee,!!r);return r;
});
console.log(JSON.stringify({build,start:w.year,day:w.day,seed:w.seed,perHalf:w.perHalf,club:w.club,user:current(),node:process.versions.node}));
try{
 while(w.year<=end){
  const day=w.day,year=w.year,start=Date.now(),cursor=w.globe20.transfers?.length||0;
  out=[];active=new Set();last=[];
  if(!day)census('opening');
  const advance=until=>C.advanceInBatches(w,{until,stop:false},x=>pool.batch(x));
  if(day<=26&&day+13>=26){await advance(26);assert.equal(w.day,27);census('deadline')}
  if(w.day<=day+13)await advance(day+13);
  assert.ok(w.finished||w.day>day);
  const played=w.fixtures.filter(f=>f.sc),finished=!!w.finished;
  const scores=hash(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
  const moves=w.moves,youth=w.youth,retired=w.retired,through=w.day;
  if(finished){census('closing');assert.equal(played.length,w.fixtures.length);assert.ok(C.newSeason(w))}
  const total=w.globe20.transfers?.length||0;
  assert.ok(total>=cursor);
  put('transactions',(w.globe20.transfers||[]).slice(0,total-cursor).reverse());
  const name=dir+'/periode-'+year+'-'+day+'.jsonl.gz';
  store(name,out.join('\n')+'\n');
  store(file,serialize({node:process.versions.node,build,w}));
  console.log(JSON.stringify({year,day,through,finished,scores,games:played.length,moves,youth,retired,events:out.length,ms:Date.now()-start}));
  if(process.argv[4]&&w.year===year&&w.day>=+process.argv[4])break;
 }
}finally{await pool.close()}
