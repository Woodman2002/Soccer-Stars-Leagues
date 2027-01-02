// Herhaal het echte aanbod na een verhuizing. Eén club behoudt op de
// proefkopie haar servicecontract. De overige diensten en beide markten
// volgen volledig de reguliere besluitvorming. Gebruik alleen eigen kopieën.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';

const [src,...ids]=process.argv.slice(2);
assert.ok(src&&ids.length,'node tools/dienstkeuze49.mjs SIMULATIE CLUB [CLUB ...]');
const site=process.env.SSL_SITE||'dist/site';
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync(site+'/world/game-worker.js'));
const {world_career:C,world_facilities:G,world_finance:F,core_players:P}=await engine();
const pool=roundPool(1,site);
const eur=x=>x==null?null:Math.round(1000*x);
const line=x=>console.log(JSON.stringify(x));
function open(day){
 const s=deserialize(gunzipSync(readFileSync(src+'/before-1-'+day+'.v8.gz')));
 assert.equal(s.build,build);assert.equal(s.roundBuild,pool.hash);
 const {w}=s;
 assert.deepEqual([w.seed,w.year,w.day,w.exact,w.perHalf],[23901,1,day,true,20]);
 assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
 return w;
}
function figures(w,t){
 const player=p=>[p.id,p.name,P.overall(p),eur(P.wage(p)),p.contract];
 const budget=F.commitment42(w,t,null,{},undefined,2);
 const dates=F.paymentCalendar43(w,t,null,{},budget);
 return {club:t.id,naam:t.name,klasse:t.division+1,kas:eur(t.cash),ingeschreven:!t.pending22,
  achterstallig:eur((t.playerDue11||0)+(t.salaryDue22||0)),duur:eur(t.flows?.serviceExit44||0),
  verkoop:eur(t.flows?.liquidation||0),huur:eur(t.site37?.rent42),uitkoop:eur(t.site37?.exit44),
  aankopen:eur(t.flows?.signings||0),verkocht:eur(t.flows?.sales||0),
  spelers:t.roster.map(player),inkomsten:budget.rows.map(r=>eur(r.income)),vast:budget.rows.map(r=>eur(r.fixed)),
  slot:budget.rows.map(r=>eur(r.cash)),eerste_tekort:dates.map(r=>r.first?.day??null)};
}
async function trial(id){
 const w=open(19),quotes=[],end=G.endService44;
 G.endService44=function(a,t){
  if(w!==a||a.day!==20||!ids.includes(t.id))return end.apply(this,arguments);
  const x=G.serviceTerms44(w,t);
  assert.ok(x&&!x.reason);
  const before=eur(t.cash),take=t.id!==id;
  const changed=take&&end.apply(this,arguments);
  assert.equal(!!changed,take);
  assert.equal(before-eur(t.cash),changed?eur(x.fee):0);
  quotes.push({id:t.id,naam:t.name,jaar:a.year,dag:a.day,voor:before,na:eur(t.cash),afgekocht:changed,
   vrij:eur(x.free),afkoop:eur(x.fee),per_jaar:eur(x.saving),dit_jaar:eur(x.remaining),nieuwe_huur:eur(x.rent)});
  return changed;
 };
 let base;
 try{
  for(const day of [22,27]){
   while(w.day<day)await C.advanceInBatches(w,{until:w.day,stop:false},async games=>{
    assert.ok(games.every(m=>!m.quick13&&m.clock.regular===120*240));
    return pool.batch(games);
   });
   assert.equal(w.day,day);
   if(!id){
    const target=open(day);
    base=hash(JSON.stringify(target));
    assert.equal(hash(JSON.stringify(w)),base);
    assert.deepEqual(w,target);
   }
   const focus=id?[id]:ids;
   const before=hash(JSON.stringify(w));
   const records=focus.map(k=>figures(w,w.teams[k]));
   assert.equal(hash(JSON.stringify(w)),before);
   line({build,seed:w.seed,dag:day,afwijking:id,zelfde_wereld:base,quotes,records});
  }
 }finally{G.endService44=end}
 assert.equal(quotes.filter(q=>!q.afgekocht).length,id?1:0);
 assert.equal(quotes.length,ids.length);
 return quotes;
}
try{
 const original=await trial(null);
 for(const id of ids){
  const copy=await trial(id),quote=original.find(q=>q.id===id);
  assert.deepEqual(copy.find(q=>q.id===id),{...quote,afgekocht:false,na:quote.voor});
 }
}finally{await pool.close()}
