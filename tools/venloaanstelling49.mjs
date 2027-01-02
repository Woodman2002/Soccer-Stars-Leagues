// Controleer het vrije bod tot en met de echte inschrijving of afwijzing.
// Geen kandidaat of prijs wordt in het spel toegevoegd.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [saved,original,site,observations]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const state=w=>digest(JSON.stringify(w));
const euro=n=>Math.round(n*1000);
const trials=file(observations,'utf8').trim().split('\n').map(line=>JSON.parse(line))
 .filter(q=>q.motor==='correctie');
assert.deepEqual(trials.map(q=>q.vanaf),[153,154]);
process.env.SSL_SITE=resolve(site);
for(const trial of trials){
 const from=trial.vanaf;
 const {build,roundBuild,w}=deserialize(unpack(file(from===153?saved:original)));
 if(from===153){
  assert.equal(build,trial.build);
  assert.equal(roundBuild,trial.wedstrijd);
 }else assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
 assert.equal(trial.build,digest(file(join(site,'world/game-worker.js'))));
 assert.deepEqual([w.seed,w.year,w.day],[23901,4,from===153?155:154]);
 const source=state(w);
 assert.equal(source,trial.herkomst[w.day-from]);
 const t=w.teams.c28,id='p1qmecga-3',checks=[];
 const registered=()=>t.roster.find(p=>p.id===id);
 const tenders=()=>(w.tenders28||[]).filter(x=>x.buyer===t.id);
 const {world_career:C,world_market:M,world_deals:D,world_finance:F}=await engine();
 // Controle achteraf bij dezelfde speler en op dezelfde beslisdag. De
 // begroting wordt met dezelfde gegevens gelezen als in de geldigheidstoets.
 const originalCheck=M.liveCandidate44;
 M.liveCandidate44=function(current,p,x){
  const result=originalCheck(current,p,x);
  if(current.day===156&&p.id===id&&x.buyer===t.id){
   assert.equal(current,w);
   assert.equal(x.fee,0);
   assert.equal(x.owner,'free');
   assert.equal(M.deferred14(w,x.owner),false);
   const deal=x.deal;
   const q=F.signingAssessment49(w,t,{...p,week17:deal.weekly},deal.fee+D.due20(w,t),0,w.day,undefined,
                                   {...deal,instalment:0});
   checks.push({geldig:!!result,begroting:q.ok,reden:q.reason||'',week:euro(deal.weekly),
                teken:euro(deal.fee),jaren:deal.years});
  }
  return result;
 };
 let paid,proposal;
 assert.ok(!registered());
 while(w.day<=156){
  const day=w.day;
  if(day===155){
   const [bid]=tenders();
   assert.equal(tenders().length,1);
   assert.deepEqual([bid.id,bid.owner,bid.due],[id,'free',156]);
   proposal={week:euro(bid.deal.weekly),teken:euro(bid.deal.fee),jaren:bid.deal.years};
  }
  await C.advanceInBatches(w,{until:day,stop:false},batch=>{
   assert.equal(batch.length,0);
   return [];
  });
  assert.equal(w.day,day+1);
  assert.equal(state(w),trial.herkomst[day+1-from]);
  if(day===155){
   assert.ok(!registered());
   assert.equal(tenders().length,1);
   paid={kas:euro(t.cash),vergoedingen:euro(t.flows.fees)};
  }
 }
 const p=registered();
 assert.equal(tenders().length,0);
 assert.deepEqual(t.roster.map(x=>x.id),[...trial.ochtenden[0].selectie,...(p?[id]:[])]);
 console.log(JSON.stringify({vanaf:from,build:trial.build,bron:source,slot:state(w),id,voorstel:proposal,
  geboekt:euro(t.flows.fees)-paid.vergoedingen,kasverschil:paid.kas-euro(t.cash),
  beoordelingen:checks,ingeschreven:p?{naam:p.name,week:euro(p.week17),jaren:p.contract,
   teken:euro(p.terms20.sign28),promotie:euro(p.terms20.promotion),titel:euro(p.terms20.title28)}:null}));
}
