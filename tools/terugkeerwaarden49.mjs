// Vergelijk de verkooppositie van dezelfde speler op de werkelijke dag.
// Gebruik uitsluitend de vertrouwde lokale opnamen van de referentiewereld.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
const [src,ref,next,output,...moments]=process.argv.slice(2);
assert.ok(src&&ref&&next&&output&&moments.length,'BRON ORIGINELE_SITE PROEFSITE UIT JAAR.DAG ...');
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=(dir,name)=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const reference=digest(ref,'worker'),trial=digest(next,'worker'),round=digest(ref,'round');
assert.equal(digest(next,'round'),round);
async function instance(dir){
 process.env.SSL_SITE=dir;
 return engine();
}
const old=await instance(ref),current=await instance(next);
const comparisons=[],totals=[];
function quote(w,t,p,api){
 const P=api.world_prices,pos=P.position(w,t,p),terms=P.terms28(w,t,p,0,null,pos);
 assert.ok(Number.isFinite(terms.floor)&&terms.floor>=0&&terms.ask>=terms.floor);
 return {start:pos.starter,option:!!pos.optionStarter,veto:terms.replace,listed:terms.listed,
  floor:1000*terms.floor,ask:1000*terms.ask,day:pos.group.day,cover:pos.group.available};
}
for(const moment of moments){
 const [year,day]=moment.split('.').map(Number);
 const state=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-'+day+'.v8.gz')));
 const w=state.w,before=hash(JSON.stringify(w));
 assert.deepEqual([state.build,state.roundBuild,w.year,w.day,w.seed],[reference,round,year,day,23901]);
 const a={year,day,players:0,clubs:0,returning:0,subs:0,veto:0,listed:0,prices:0,options:0};
 for(const t of Object.values(w.teams)){
  const R=current.world_recruitment,start=current.world_market.deferred14(w,t.id)?164:w.day;
  const next=R.nextFixtureDay(w,t,start);
  let affected=false;
  for(const p of t.roster){
   if(!current.world_deals.canRelease11(w,t,p))continue;
   a.players++;
   const prior=quote(w,t,p,old),after=quote(w,t,p,current);
   if(prior.start===after.start&&prior.veto===after.veto&&prior.listed===after.listed&&
     prior.floor===after.floor&&prior.ask===after.ask&&!after.option)continue;
   affected=true;
   a.returning+=Number(!prior.start&&after.start);
   a.subs+=Number(prior.start&&!after.start);
   a.veto+=Number(prior.veto!==after.veto);
   a.listed+=Number(prior.listed!==after.listed);
   a.prices+=Number(prior.ask!==after.ask);
   a.options+=Number(after.option);
   const fit=current.world_training.health21.interval14(t,p,w.day);
   comparisons.push({year,day,id:p.id,name:p.name,club:t.id,team:t.name,years:p.contract,
    value:current.core_players.value(p)*1000,international:current.world_international_duty.awayOnDuty(w,p),
    next:Number.isFinite(next)?next:null,ends:w.nationalCamp?.end,injured:p.injuredUntil,estimate:fit.estimate,
    suspended:p.suspended20,prior,after});
  }
  a.clubs+=Number(affected);
 }
 assert.equal(hash(JSON.stringify(w)),before);
 totals.push(a);
 console.log(JSON.stringify(a));
}
mkdirSync(output,{recursive:true});
writeFileSync(output+'/rollen.json.gz',gzipSync(JSON.stringify({reference,trial,round,comparisons,totals})));
