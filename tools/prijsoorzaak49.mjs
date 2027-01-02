// Meet de prijswijzigingen op dezelfde werkelijke peildatum. Deze uitsplitsing
// evalueert de regels in vaste volgorde en houdt aanvankelijk alle contracten.
// Er worden geen spelers getekend, versleept of verlengd.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
const [src,ref,next,output,...years]=process.argv.slice(2);
assert.ok(src&&ref&&next&&output&&years.length,'BRON ORIGINELE_SITE PROEFSITE UIT JAAR ...');
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=(dir,name)=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const reference=digest(ref,'worker'),trial=digest(next,'worker'),round=digest(ref,'round');
assert.equal(digest(next,'round'),round);
process.env.SSL_SITE=ref;
const old=await engine();
process.env.SSL_SITE=next;
const current=await engine(),lab=await engine(undefined,undefined,code=>{
 const anchor='return {saleGroup49,optionStarter49,roster42,';
 assert.equal(code.split(anchor).length,2);
 return code.replace(anchor,'return {rankAvailable49,likelyFit46,saleGroup49,optionStarter49,roster42,');
});
const steps=['oud','herstel','huurafloop','einderecht','overdracht','aanwinsten','geenrisico','optie'];
const R=lab.world_recruitment,P=lab.world_prices,D=lab.world_deals,M=lab.world_market,C=lab.core_players;
const idle=D.noFieldRisk45;
R.optionStarter49=()=>false;
const rows=[],totals=[];
function quote(w,t,p,api,group){
 const q=api.world_prices,pos=q.position(w,t,p,group),x=q.terms28(w,t,p,0,null,pos);
 return {ask:1000*x.ask,floor:1000*x.floor,starter:pos.starter,option:!!pos.optionStarter,listed:pos.listed,veto:x.replace};
}
for(const year of years.map(Number)){
 const state=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-164.v8.gz')));
 const w=state.w,before=hash(JSON.stringify(w));
 assert.deepEqual([state.build,state.roundBuild,w.year,w.day,w.seed],[reference,round,year,164,23901]);
 const a={year,players:0,changed:0,up:0,expiring:0,expired:0,option:0};
 for(const t of Object.values(w.teams)){
  const currentGroup=R.squad42(w,t),future=R.saleGroup49(w,t),day=future.day;
  const ids=new Set(future.players.map(x=>x.id));
  const recovered=players=>R.rankAvailable49(t,{day,players,unavailable:players.filter(x=>!R.likelyFit46(w,t,x,day))});
  const ready=recovered(currentGroup.players);
  const own=recovered(ready.players.filter(x=>!x.loan||ids.has(x.id)));
  const rights=recovered(own.players.filter(x=>ids.has(x.id)||x.contract>1));
  const stay=recovered(rights.players.filter(x=>ids.has(x.id)));
  for(const p of t.roster){
   if(!D.canRelease11(w,t,p))continue;
   const prior=quote(w,t,p,old),actual=quote(w,t,p,current);
   const expires=p.contract===1,extension=!!p.terms20?.extend&&expires;
   a.players++;
   if(expires)a.expiring++;
   if(extension)a.option++;
   if(prior.ask!==actual.ask){
    a.changed++;
    if(expires)a.expired++;
    if(prior.ask<actual.ask)a.up++;
   }
   D.noFieldRisk45=old.world_deals.noFieldRisk45;
   const stages=[currentGroup,ready,own,rights,stay,future].map(group=>quote(w,t,p,lab,group));
   assert.deepEqual(stages[0],prior,p.id+' herhaalbaarheid uitgangsoordeel');
   D.noFieldRisk45=idle;
   stages.push(quote(w,t,p,lab,future),actual);
   assert.equal(stages.length,steps.length);
   const changed=steps.filter((s,i)=>i&&stages[i].ask!==stages[i-1].ask);
   const exits=ready.players.filter(x=>!ids.has(x.id));
   rows.push({year,id:p.id,name:p.name,club:t.id,team:t.name,years:p.contract,age:p.age,division:t.division,
    extension,expiry:idle(w,t,p),available:ids.has(p.id),summer:future.nextEntry49,
    loanOut:exits.filter(x=>x.loan).length,ending:exits.filter(x=>!x.loan&&x.contract===1).length,
    optionOut:exits.filter(x=>!x.loan&&x.contract===1&&x.terms20?.extend).length,
    arrivals:future.players.length-stay.players.length,value:C.value(p)*1000,rating:C.overall(p),
    pay:C.wage(p)*52000,portion:D.portion11(w),clause:P.clause28(p)*1000,
    international:lab.world_international_duty.awayOnDuty(w,p),prior,actual,
    asks:stages.map(x=>x.ask),changed});
  }
 }
 assert.equal(hash(JSON.stringify(w)),before);
 totals.push(a);
 console.log(JSON.stringify(a));
 mkdirSync(output,{recursive:true});
 writeFileSync(output+'/prijsstappen.json.gz',gzipSync(JSON.stringify({reference,trial,round,steps,rows,totals})));
}
