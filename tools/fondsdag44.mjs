// Reconcile the snapshot decision and the same decision on two ordinary
// partial market dates. Never inject a decision into a scored season.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const {world_career:C,world_finance:F,world_deals:D,world_coach_finance:I}=await engine();
const w=C.createWorld(null,23901);
const t=w.teams.c4,qty=10,price=D.shareQuote22(w,t,qty).ask;
assert(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
D.tradeOwner21(w,t,qty,price);
assert(I.allot42(w,t,price));
const audit=[],stages=[];
const digest=()=>createHash('sha256').update(JSON.stringify(w)).digest('hex');
function inspect(stage){
 const before=digest();
 const clubs=Object.values(w.teams).filter(t=>t.media44).map(t=>{
  const a=t.media44,j=a.judge||F.mediaJudgment44(w,t);
  return {id:t.id,name:t.name,status:a.status,day:a.day,amount:a.advance,price:j.price,gain:j.gain,imminent:j.imminent,
   debt:t.debt20,cash:t.cash,risk:j.riskChoice,why:j.why,forecast:j.projected,renewals:j.renewals,bank:j.bankPrice,
   candidates:t.roster.map(p=>[p.id,p.name,p.week17,p.contract])};
 });
 assert.equal(digest(),before);
 audit.push({stage,day:w.day,clubs});
}
const old=F.saleDay9;
F.saleDay9=function(...args){
 if(w.day>=3)inspect('vóór verkoop');
 const r=old(...args);
 if(w.day>=3)inspect('na verkoop');
 return r;
};
for(const day of [0,1,2,3,10,11]){
 if(day===10)w.day=day;
 if(day>=3)inspect('vóór dag');
 C.advance(w,{until:day,stop:false});
 stages.push({day,hash:digest()});
}
const lines=readFileSync('../Onderzoek-2.44/controles/definitief/fondsen.log','utf8').trim().split('\n');
for(const stage of stages){
 const item=lines.filter(x=>x.startsWith('{"stage"')).map(x=>JSON.parse(x)).find(r=>r.stage==='markt '+stage.day);
 assert.equal(stage.hash,item.hash,'controle dag '+stage.day);
}
inspect('na beslistermijn');
console.log(JSON.stringify({stages,audit}));
