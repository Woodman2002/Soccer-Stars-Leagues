import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_finance:F,world_recruitment:R,world_prices:P,core_players:Q}=await engine();

const start=C.createWorld('c0',23901);
function sample(){
 const w=structuredClone(start),{c1:parent,c32:club}=w.teams,p=parent.roster[0];
 for(const q of club.roster)Object.assign(q,{power:59,aim:59,mass:59,stamina:59,fit:100,contract:3,injuredUntil:0,suspended20:0});
 p.contract=3;
 const report=Object.assign(R.report9(w,club,p),{power:75,aim:75,mass:75,stamina:75,fit:100,contract:3,injuredUntil:0,suspended20:0});
 club.cash=1400;
 const review=L.review42(w,parent,club,p,report);
 const pact=L.offer27(w,parent,club,p,0,true,null,0,review);
 const offer={fee:4,share:0,agreed17:{weekly:Q.wage(p),years:2,willing:true},option:1500};
 const proposal=(changes={})=>({...offer,purchase42:{trigger:'promotion',later:0,deposit:0,advance:0,...changes}});
 const score=x=>L.tenant42(w,club,p,pact,x,{...review,options:[],limit:1550});
 return {w,club,p,review,score,proposal,offer};
}
test('De kans op verplichte koop bij promotie volgt hetzelfde openbare veld als een promotiepremie',()=>{
 const {w,club,score,proposal}=sample(),terms=proposal();
 const estimate=P.promotionView42(w,club),before=JSON.stringify(w);
 assert.ok(estimate>0&&estimate<1);
 assert.equal(score(terms).purchase49.chance,estimate);
 assert.equal(JSON.stringify(w),before);
 // The sporting table has been published. A different licence ruling
 // can still overturn it. This observation is never a payment.
 const [self,other]=[club.id,'c33'];
 const table=w.pyramid={[club.country]:[]};
 table[club.country][4]=[self,other];
 assert.equal(score(terms).purchase49.chance,1);
 table[club.country][4]=[other,self];
 assert.equal(score(terms).purchase49.chance,0);
 assert.equal(club.cash,1400);
 assert.ok(!w.globe20.bills.some(b=>b.to===club.id));
});
test('Dezelfde huur zonder koopplicht draagt geen voorwaardelijke termijn',()=>{
 const {w,club,p,score,proposal,offer}=sample(),terms=proposal();
 const plan=F.commitment42(w,club,p,L.budget42(terms)),[end,opening]=plan.rows;
 const before=JSON.stringify(w),out=score(terms);
 assert.ok(!score(offer).purchase49&&!score({...offer,option:null}).purchase49);
 const evidence=out.purchase49;
 assert.equal(evidence.close,end.cash);
 assert.equal(evidence.open,opening.dayOne44);
 assert.equal(evidence.due,1500);
 assert.ok(evidence.gap>0&&evidence.gap<=1500);
 assert.equal(evidence.gap,F.round9(1500-Math.max(0,Math.min(end.cash,opening.dayOne44))));
 assert.ok(evidence.gap>0&&evidence.penalty>0);
 assert.equal(JSON.stringify(w),before);
});
test('Voorschot en depot zijn al weg. Alleen het restant concurreert met de andere rekeningen',()=>{
 const {score,proposal}=sample();
 const parts=score(proposal({later:350,deposit:550,advance:250})).purchase49;
 assert.equal(parts.due,700);
 assert.equal(parts.later,350);
 assert.equal(parts.gap,F.round9(Math.max(0,350-Math.max(0,parts.close),700-Math.max(0,parts.open))));
 for(const field of ['deposit','advance']){
  const paid=score(proposal({[field]:1500})).purchase49;
  assert.equal(paid.due,0);
  assert.equal(paid.penalty,0);
 }
 assert.ok(!score({...proposal({trigger:'date',deposit:1500}),must28:true}).purchase49);
});
test('Ruimte op beide betaaldagen en een al bestaand tekort blijven afzonderlijk herkenbaar',()=>{
 const {w,club,score,proposal}=sample();
 const terms=proposal({later:400});
 club.cash=1e5;
 const solvent=score(terms).purchase49;
 assert.equal(solvent.gap,0);
 assert.equal(solvent.penalty,0);
 const existing={year:w.year+1,day:1,to:club.id,from:'c0',amount:2e5};
 w.globe20.bills.push(existing);
 const tight=score(terms).purchase49;
 assert.equal(tight.gap,1500);
 assert.ok(Number.isFinite(tight.penalty)&&tight.penalty>0);
 assert.ok(tight.close>1500&&tight.open<0);
 assert.deepEqual(w.globe20.bills.filter(b=>b.to===club.id),[existing]);
});

function previous(w,club,changes={}){
 const previous=club.roster.at(-1);
 const deal={owner:'c0',year:w.year,start:0,share:1,fee:0,option:1400,
  agreed17:{weekly:Q.wage(previous),years:2,willing:true},
  purchase42:{trigger:'promotion',later:370,deposit:180,advance:120,...changes}};
 previous.loan=deal;
 return deal;
}
test('Dezelfde promotie activeert twee aankopen. Betaalde borg en voorschot zijn geen latere factuur',()=>{
 const {w,club,score,proposal}=sample();
 previous(w,club);
 const terms=proposal({later:300});
 const before=JSON.stringify(w);
 const output=score(terms);
 const x=output.purchase49;
 assert.ok(x.open>0&&x.open<1100+x.due);
 assert.equal(x.gap,F.round9(Math.max(0,1200-Math.max(0,x.close-730),1500-Math.max(0,x.open-1100))));
 assert.equal(x.other,1100);
 assert.equal(x.otherLater,370);
 assert.ok(x.gap>Math.max(0,x.due-x.open)&&x.gap<=x.due);
 assert.ok(Number.isFinite(output.score));
 assert.equal(JSON.stringify(w),before);
});
test('Een individuele wedstrijdclausule geldt uitsluitend voor de betrokken speler',()=>{
 const {w,club,score,proposal}=sample();
 const deal=previous(w,club);
 for(const trigger of ['games','title','europe']){
  deal.purchase42.trigger=trigger;
  const promotion=score(proposal()).purchase49;
  assert.equal(promotion.other,0);
  const own=score(proposal({trigger})).purchase49;
  assert.equal(own.other,trigger==='games'?0:1100);
 }
});
test('Een onvoorwaardelijke factuur blijft in het contractplan en telt bij de tweede huurder slechts eenmaal',()=>{
 const {w,club,score,proposal}=sample();
 const deal=previous(w,club,{met:true});
 deal.must28=true;
 const terms=proposal();
 const x=score(terms).purchase49;
 assert.equal(x.other,0);
 assert.equal(x.gap,F.round9(Math.max(0,x.due-Math.max(0,Math.min(x.close,x.open)))));
});
test('Een oude promotiefactuur valt op de openingsdag. Een normale termijn en andere jaargangen tellen daar niet opnieuw mee',()=>{
 const {w,club,score,proposal}=sample();
 const next={to:club.id,from:'c0',year:w.year+1,day:1,conditional:true,base:club.division,amount:600};
 w.globe20.bills.push(next,{...next,conditional:false,amount:25},{...next,year:w.year+2},{...next,day:5},
  {...next,to:'c0',from:club.id},{...next,base:club.division-1});
 const terms=proposal();
 const x=score(terms).purchase49;
 assert.equal(x.other,600);
 assert.equal(x.otherLater,600);
 assert.equal(x.gap,F.round9(Math.max(0,x.due-Math.max(0,Math.min(x.close,x.open-600)))));
 club.cash=1e5;
 const solvent=score(terms).purchase49;
 assert.equal(solvent.gap,0);
 assert.equal(solvent.penalty,0);
});
