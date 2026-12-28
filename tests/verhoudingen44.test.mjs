import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_finance:F,world_coach_finance:I}=await engine();
const sample=C.createWorld(null,23901);
// De oude financieringsbehoefte van MVV en RWDM hoort bij de volledige toenmalige markt.
const fixed=oudeBeginstand(23901,null);
const eur=x=>Math.round(x*1000);
function open(source=fixed){
 const w=structuredClone(source);w.day=2;
 for(const country of ['België','Frankrijk'])assert(I.direct44(w,country,500));
 F.mediaDay44(w);w.day=3;
 return w;
}
test('VHB1. Voor een volledig betaalbare opvolging is er geen financieringsbehoefte',()=>{
 const w=open(sample),t=w.teams.c35;
 const a={advance:637.562,base:770.15,higher:770.15,lower:455.8};
 const q=F.mediaJudgment44(w,t,a);
 assert.equal(q.succession,0);assert.equal(q.renewals,0);
 assert.equal(q.gap,0);assert.equal(q.gain,0);
 assert.equal(q.riskChoice,'wachten');
 assert.equal(t.media44,undefined);
 const high=structuredClone(t);high.cash+=50000;
 assert.equal(F.mediaJudgment44(w,high,a).sign,false);
});
test('VHB2. Zelfde sponsorvoorstellen, advies en krediet voor eigenaar en bestuur, van zoeken tot tekenen',()=>{
 const ai=open(),human=structuredClone(ai),id='c224';
 human.owner21.active=id;
 human.owner21.portfolio[id]={pct:100,since:1,day:0,old:human.teams[id].owner20};
 human.teams[id].policy21={};
 const look=w=>F.mediaJudgment44(w,w.teams[id]);
 const initial=look(ai);
 assert.ok(initial&&initial.riskChoice);
 for(const step of ['ongeopend','search','sign']){
  for(const w of [ai,human]){
   const t=w.teams[id];
   if(step!=='ongeopend')F.sponsorAction42(w,t,step,1,0,w===ai);
   if(step!=='sign'){
    assert.equal(F.guaranteedSponsor11(w,t),0);
    assert.deepEqual(look(w),initial);
   }else{
    assert(t.sponsor42.signed);
    assert.equal(F.guaranteedSponsor11(w,t),F.round9(t.sponsor42.signed.deal*.54));
   }
  }
  assert.deepEqual(look(ai),look(human));
 }
});
test('VHB3. RWDM toetst het werkelijke tekort, geen automatische lening ter grootte van het kleine bod',()=>{
 const w=open(),t=w.teams.c224,a=t.media44,old=t.cash;
 const q=F.mediaJudgment44(w,t);
 assert.equal(q.riskChoice,'lenen');assert(!q.sign);
 assert(q.funding.amount>q.bank.amount&&q.funding.serviceable);
 assert.equal(eur(q.imminent),41867);
 assert.equal(eur(q.peak44),42785);
 assert.equal(q.funding.amount,43);
 assert.equal(eur(F.loanQuote44(w,t,42).peak44),785);
 const announced=structuredClone(w),u=announced.teams.c224;
 // A new payable amount now exceeds the lending limit. Re-read the
 // actual larger amount before releasing the competing offer.
 announced.globe20.bills.push({year:1,day:3,from:'c0',to:t.id,amount:200});
 const blocked=F.mediaJudgment44(announced,u);
 assert(!blocked.funding.ok);assert.notEqual(blocked.riskChoice,'lenen');
 F.mediaDay44(w);
 assert.equal(t.debt20,q.funding.amount);
 assert.equal(eur(t.cash-old),eur(q.funding.amount));
 assert.equal(a.status,'refused');assert.equal(a.judge.riskChoice,'lenen');
 assert.equal(t.flows.investor,undefined);assert.equal(t.flows.principal20,t.debt20);
 F.mediaDay44(w);assert.equal(t.flows.principal20,q.funding.amount);
});
test('VHB4. Zonder een bod kan een bestuur dezelfde werkkapitaallening kiezen. Een eigenaar tekent zelf.',()=>{
 const w=open(),t=w.teams.c224,another=structuredClone(fixed);
 another.day=w.day;
 const x=another.teams[t.id],q=F.mediaJudgment44(w,t);
 assert(!x.media44);F.mediaDay44(another);
 assert.equal(x.debt20,q.funding.amount);
 w.owner21.active=t.id;w.owner21.portfolio[t.id]={pct:100,since:1,day:0,old:t.owner20};
 F.mediaDay44(w);assert(!t.debt20);assert.equal(t.media44.status,'held');
 assert(F.takeLoan44(w,t,x.debt20));assert.equal(t.cash,x.cash);
 assert.equal(t.media44.status,'held');
});
test('VHB5. Dezelfde club kan wachten of rechten verkopen als beschikbare middelen veranderen',()=>{
 const w=open(),t=w.teams.c32,initial=F.mediaJudgment44(w,t);
 assert.equal(initial.credit,0);assert.equal(initial.riskChoice,'rechten');
 const k=F.mediaKey44(t.media44);
 t.cash+=1000;
 assert.equal(F.mediaKey44(t.media44),k);
 const changed=F.mediaJudgment44(w,t);
 assert.equal(changed.gain,0);assert.equal(changed.riskChoice,'wachten');
 assert.equal(F.decideMedia44(w,t,true,k,true),false);
 assert.equal(t.media44.status,'held');
});
