// Bekijk de werkelijke bieding van MVV in een kopie. Verander de
// aangeboden som, andere aankopen of onderhandelingsruimte nergens.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_finance:F,world_recruitment:R}=await engine();
const {build,w}=deserialize(gunzipSync(file(process.argv[2]+'/before-1-22.v8.gz')));
assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
const worker=createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const id='ptjf886-0',seller='c29',club='c32',frames=[];
const drafts=[];
const grade=R.strategy42;
R.strategy42=function(v,t,p,need,sport,offer){
 const result=grade(v,t,p,need,sport,offer);
 if(v===w&&t.id===club&&[id,'p12w86mc-7','p19lt99o-6'].includes(p.id)){
  const {held,heldPay,heldLater,delayedPay,futurePay,school,deal,fee,now=fee,start=v.day}=offer;
  const terms={...deal,fee:now+deal.fee,instalment:fee-now,start,summer42:offer.summer42};
  const projected=F.commitment42(v,t,p,terms);
  const pending=(v.tenders28||[]).filter(o=>o.buyer===club).map(o=>[o.id,o.owner,o.due,o.fee,o.deal.weekly,o.deal.years,!!o.deal.options20?.split]);
  drafts.push({day:v.day,player:p.id,signed:t.roster.length,score:result.score,fee,weekly:deal.weekly,years:deal.years,
   agenda:offer.schedule49,held,heldPay,heldLater,delayedPay,futurePay,school,pending,forecast:projected.rows.map(a=>[a.year,a.cash,a.dayOne44])});
 }
 return result;
};
const observe=(event)=>{
 const x=w.tenders28?.find(r=>r.id===id&&r.buyer===club);
 if(x)frames.push([event,structuredClone(w)]);
};
const hold=M.hold28;
M.hold28=function(v,t,b,...more){
 const r=hold(v,t,b,...more);
 if(w===v&&t.id===club&&b.p.id===id)observe('bod');
 return r;
};
const compare=M.live28;
M.live28=function(v,p,...more){
 if(v===w&&p.id===id)observe('keuze');
 return compare(v,p,...more);
};
const days=[];
while(w.day<=26){
 const day=w.day;
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 const pending=w.tenders28?.some(x=>x.id===id&&x.buyer===club);
 const tx=w.globe20.transfers.filter(t=>t[1]===day&&t[0]===w.year&&(t[2]===id||t[5]===club));
 days.push({day,pending,tx});
 if(!pending)break;
}
const checks=frames.map(([stage,v])=>{
 const row=v.tenders28.find(x=>x.id===id&&x.buyer===club),t=v.teams[club],s=v.teams[seller];
 const d=row.deal,p=M.registeredPlayer(v,seller,id),price=row.fee;
 const f=d.options20||{},now=f.split?Math.ceil(price/2):price;
 const ask=P.acceptance28(v,s,p,t,{sellOn:row.sellOn,flags:f});
 const terms=D.negotiate20(v,t,p,D.proposal(v,t,p,s,d.years,d.role,'standalone'),{...f,sign28:d.fee});
 const financed=F.signingAssessment49(v,t,{...p,week17:d.weekly},now+d.fee+D.due20(v,t),0,v.day,undefined,{...d,instalment:price-now});
 const permission=M.permitBid11(v,t,price,d.fee,d.weekly,false,false,price-now);
 return {stage,day:v.day,due:row.due,fee:price,weekly:d.weekly,cash:t.cash,contract:t.roster.length,
  eligible:!!M.tender28(v,row),permission:permission.ok,reason:permission.reason,
  willing:terms?.willing,wageAccepted:terms?.minimum<=d.weekly,
  seller:D.sellerOpen11(v,s,p,t)&&price>=ask.min&&!ask.replace,delivery:D.deliveryRisk46(v,s,p,t,price,f),
  funding:financed.ok,issue:financed.reason,forecast:financed.rows?.map(a=>[a.year,a.cash,a.dayOne44]),
  pending:v.tenders28.filter(o=>o.buyer===club).map(o=>[o.id,o.owner,o.due,o.fee,o.deal.weekly,o.deal.years])};
});
console.log(JSON.stringify({build,worker,id,seller,club,days,checks,drafts},null,2));
