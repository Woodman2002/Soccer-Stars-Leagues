// Gebruik twee zelf gebouwde workers die uitsluitend het beoogde verschil
// bevatten, plus de vertrouwde lokale --compact opnamen van de referentie.
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
const [src,ref,next,output,season='1',a='164',b='172']=process.argv.slice(2);
const year=Number(season),first=Number(a),last=Number(b);
assert.ok(src&&ref&&next&&output&&first<last);
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=(dir,name)=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const reference=digest(ref,'worker'),trial=digest(next,'worker'),round=digest(ref,'round');
assert.equal(digest(next,'round'),round);
function original(day){
 const state=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-'+day+'.v8.gz')));
 assert.deepEqual([state.build,state.roundBuild,state.seed,state.w.year,state.w.day,state.w.exact],[reference,round,23901,year,day,true]);
 return state.w;
}
const file=output+'/verandering-'+year+'-'+first+'-'+last;
mkdirSync(output,{recursive:true});
const amount=v=>Math.round((v||0)*1000);
function position(w,api){
 const {world_prices:P,world_deals:D,core_players:A}=api;
 const hits=[];
 for(const t of Object.values(w.teams))for(const p of t.roster){
  if(!D.canRelease11(w,t,p))continue;
  const pos=P.position(w,t,p),q=P.terms28(w,t,p,0,null,pos);
  hits.push({key:p.id,name:p.name,club:t.id,level:t.division+1,score:A.overall(p),start:pos.starter,
    listed:q.listed,veto:q.replace,ask:amount(q.ask),floor:amount(q.floor),years:p.contract,
    international:!!api.world_international_duty.awayOnDuty(w,p),injured:p.injuredUntil>w.day,suspended:p.suspended20>w.day});
 }
 return hits;
}
function status(w){
 const clubs={},contracts={},payments={};
 for(const t of Object.values(w.teams)){
  const players={};
  for(const p of t.roster){
   const key=p.id;
   const deal=contracts[key]={name:p.name,club:t.id,role:p.mood17?.role,years:p.contract,weekly:amount(p.week17),loan:p.loan,terms:p.terms20};
   players[key]=deal;
  }
  clubs[t.id]={name:t.name,cash:amount(t.cash),players};payments[t.id]=amount(t.cash);
 }
 return {year:w.year,day:w.day,payments,contracts,clubs,market:w.globe20.transfers.filter(x=>x[0]===w.year&&x[1]>=first),bids:w.tenders28||[],world:hash(JSON.stringify(w))};
}
function differences(old,now){
 const rows=[];
 for(const k of new Set([...Object.keys(old),...Object.keys(now)])){
  if(!isDeepStrictEqual(old[k],now[k]))rows.push({key:k,was:old[k],becomes:now[k]});
 }
 return rows;
}
async function run(kind,dir){
 process.env.SSL_SITE=dir;
 const api=await engine();
 const w=original(first);
 const pool=roundPool(1,dir);
 const rows=[];
 let offers=[];
 const before=api.world_prices.openingFee42;
 api.world_prices.openingFee42=function(w,buyer,p,s,report,forecast,ask,limit){
  const q=before.apply(this,arguments);
  offers.push([w.day,buyer.id,p.id,s.id,ask,limit,q.fee]);
  return q;
 };
 const initial=hash(JSON.stringify(w));
 const values=position(w,api);
 assert.equal(hash(JSON.stringify(w)),initial);
 console.log(kind,w.year,w.day,values.length,values.filter(x=>x.international).length,'internationals');
 try{
  while(w.day<last){
   const day=w.day;
   await api.world_career.advanceInBatches(w,{until:day,stop:false},async matches=>{
    assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
    return pool.batch(matches);
   });
   assert.equal(w.day,day+1);
   const item={...structuredClone(status(w)),offers};
   rows.push(item);offers=[];
   console.log(kind,w.year,w.day,item.world,item.offers.length,item.market.length);
  }
  if(kind==='referentie')assert.deepEqual(w,original(last));
 }finally{await pool.close()}
 return {values,rows};
}
const old=await run('referentie',ref);
const now=await run('aanpassing',next);
const diff=(a,b)=>differences(Object.fromEntries(a.map(x=>[x.key,x])),Object.fromEntries(b.map(x=>[x.key,x])));
const changes=diff(old.values,now.values);
// List offsets can differ just because a record was inserted. Keep the
// underlying rows for the order-independent comparison in terugkeercontrole49.
const checks=old.rows.map((r,i)=>{
 const s=now.rows[i];
 const contracts=differences(r.contracts,s.contracts),payments=differences(r.payments,s.payments);
 const market=differences(r.market,s.market),bids=differences(r.bids,s.bids),fees=differences(r.offers,s.offers);
 const summary={day:r.day,equal:r.world===s.world,contracts:contracts.length,payments:payments.length,order:{market:market.length,bids:bids.length,fees:fees.length}};
 console.log(summary);
 return {summary,contracts,payments,market,bids,fees};
});
const meta={reference,trial,round,year,first,last};
const summary={...meta,reviewed:old.values.length,changes:changes.length,
 starter:changes.filter(x=>x.was.start!==x.becomes.start).length,
 veto:changes.filter(x=>x.was.veto!==x.becomes.veto).length,listing:changes.filter(x=>x.was.listed!==x.becomes.listed).length,
 days:checks.map(x=>x.summary)};
writeFileSync(file+'.json.gz',gzipSync(JSON.stringify({meta,changes,checks})));
writeFileSync(file+'.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
