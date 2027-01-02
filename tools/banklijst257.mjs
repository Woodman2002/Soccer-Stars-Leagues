// Toets alleen overgeslagen huurkandidaten op dezelfde voorwaarden als de eerste gesprekken.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [base,market,...seasons]=process.argv.slice(2);
const history=gunzipSync(file(market)).toString().trim().split('\n').map(JSON.parse);
const hash=src=>createHash('sha256').update(src).digest('hex');
const build=hash(file(process.env.SSL_SITE+'/world/game-worker.js'));
assert.equal(build.slice(0,8),'cf25d2c7');
const {world_career:C,world_recruitment:R}=await engine(undefined,undefined,s=>{
 for(const [a,b] of [
  ['const reach=2+Math.floor(scout.market/34),choices=[];','globalThis.capture(buyer,dossiers,reach,options);'],
  ['const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);','globalThis.investigate(w,buyer,current,nowNeed,day,loans,bids,choices,promotion);'],
  ["if(!seller&&build){",'globalThis.freeStatus(buyer,seller,p,review,deal);']
 ]){
  assert.equal(s.split(a).length,2,a);s=s.replace(a,a+b);
 }
 return s;
});
for(const year of seasons.map(Number)){
 const input=file(base+'/before-'+year+'-0.v8.gz');
 const {w}=deserialize(gunzipSync(input));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,0]);
 const study={},dossiers={};
 globalThis.capture=(buyer,list,reach,options)=>{
  if(!study[buyer.id]||dossiers[buyer.id])return;
  dossiers[buyer.id]=list;
  Object.assign(study[buyer.id],{count:list.length,reach,first:list.slice(0,reach).map(x=>[x.p.name,x.p.week17,x.prospect.week17])});
 };
 globalThis.freeStatus=(buyer,seller,p,review,deal)=>{
  if(!study[buyer.id]||seller)return;
  const bank=study[buyer.id].free;
  const cause=deal?'deal':review.rejection||'unknown';bank[cause]=(bank[cause]||0)+1;
 };
 globalThis.investigate=(w,buyer,depth,need,day,desk,bids,choices,promotion)=>{
  const x=study[buyer.id];
  if(!x||bids.length||choices.length||!dossiers[buyer.id])return;
  const listing=dossiers[buyer.id],extra=[];
  const base=hash(JSON.stringify([buyer,day.choices]));
  for(let offset=x.reach;offset<listing.length;offset+=x.reach){
   const fragment=listing.slice(offset,offset+x.reach);
   const options={...day,seen:new Set(fragment.map(x=>x.p.id)),calls49:undefined};
   const result=desk.shortlist(buyer,depth,need,options,promotion);
   for(const bid of result){
    extra.push({id:bid.p.id,name:bid.p.name,from:bid.t.name,rank:listing.findIndex(q=>q.p===bid.p)+1,
     grade:bid.score,price:bid.fee,share:bid.share,wage:bid.p.week17,goal:bid.pact.goal,option:bid.option,must:bid.must28});
   }
   if(extra.length)break;
  }
  assert.equal(hash(JSON.stringify([buyer,day.choices])),base);
  x.extra=extra;
 };
 for(const t of Object.values(w.teams)){
  if(t.roster.length<=6)study[t.id]={id:t.id,name:t.name,cash:t.cash,wages:R.view14(w,t).wageRoom,roster:t.roster.length,free:{}};
 }
 C.advance(w,{until:0,stop:false});
 assert.equal(w.day,1);
 const baseline=history.find(row=>row.year===year&&row.build===build);
 assert.equal(hash(JSON.stringify(w)),baseline.output,'Extra beoordeling mag de dag niet wijzigen.');
 console.log(JSON.stringify({build,year,input:hash(input),output:hash(JSON.stringify(w)),study:Object.values(study),
  deals:w.globe20.transfers.filter(o=>o[0]===w.year&&o[1]===0&&[o[4],o[5]].some(k=>study[k]))}));
}
