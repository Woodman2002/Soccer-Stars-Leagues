import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_prices:P,world_recruitment:R,world_competitions:K}=await engine();

const start=C.createWorld('c0',23901);
function sample(){
 const w=structuredClone(start),{c37:s,c45:t}=w.teams,p=s.roster.find(x=>x.id==='p1oa0563-6');
 w.day=26;
 const estimate=R.report9(w,t,p);
 function proposal(trigger42,games42=0,report=estimate){
  const review=L.review42(w,s,t,p,report);
  const terms={rights:0,goal:0,must28:true,trigger42,games42,security42:'none'};
  const pact=L.offer27(w,s,t,p,0,true,terms,0,review);
  const base={share:0,owner:s.id,agreed17:L.optionDeal14(w,t,p,s),
   option:P.terms28(w,s,p,0,t).ask,fee:L.loanFee12(w,p,0,true,s,t,review)};
  const offer=L.priced28(w,t,p,base,terms,0,review);
  assert.ok(offer);
  const grade=L.tenant42(w,t,p,pact,offer,review);
  return {pact,offer,risk:grade.purchase49};
 }
 return {w,s,t,p,estimate,proposal};
}
test('Aan de overkant van de tafel wordt een onhaalbare koopplicht nooit als baanzekerheid verkocht',()=>{
 const {w,s,t,p,proposal}=sample(),before=JSON.stringify(w);
 const no=proposal('games',Number.MAX_SAFE_INTEGER);
 const likely=proposal('games',1);
 const fixed=proposal('date');
 assert.equal(no.risk.chance,0);
 assert.ok(no.pact.preference<likely.pact.preference);
 assert.ok(likely.pact.preference<=fixed.pact.preference);
 assert.equal(no.offer.fee,L.loanFee12(w,p,0,false,s,t));
 assert.ok(no.offer.fee<likely.offer.fee&&likely.offer.fee<=fixed.offer.fee);
 assert.ok(fixed.offer.must28&&!likely.offer.must28&&!no.offer.must28);
 assert.equal(JSON.stringify(w),before);
});
test('De huurder gebruikt zijn eigen rapport. De opstellingskans en het vertrouwen in de koop blijven onderscheiden',()=>{
 const {proposal,estimate}=sample();
 // An even lower report can end the talks entirely. Stay within the
 // range where there is still a bid to evaluate. Do not change style.
 const results=[-2,-1,0,1,2].map(n=>{
  const e={...estimate};
  for(const key of ['power','aim','mass','stamina'])e[key]+=n;
  const {pact,offer,risk}=proposal('games',3,e);
  const end=proposal('date',0,e).pact;
  const never=proposal('games',100,e).pact;
  // A low opinion can reduce the minutes this coach is expected to
  // give him. Divide that effect out using the same two endpoints.
  const credit=(pact.preference-never.preference)/(end.preference-never.preference);
  return {fee:offer.fee,credit,chance:risk.chance};
 });
 for(const [i,x] of results.entries()){
  assert.ok(x.credit>0&&x.credit<1);
  assert.ok(Math.abs(x.credit-results[0].credit)<1e-11);
  assert.equal(x.fee,results[0].fee);
  if(i)assert.ok(x.chance>results[i-1].chance);
 }
});
test('Deelname telt pas als een speler kan uitkomen. Geen oefenwedstrijd, verlopen datum of schorsing als kans',()=>{
 const {w,t,estimate,proposal}=sample();
 const games=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 assert.equal(games.length,14);
 const last=games.at(-1),prior=games.at(-2);
 const report={...estimate,suspended20:prior.day+1};
 const testChance=n=>proposal('games',n,report).risk.chance;
 assert.ok(testChance(1)>0);
 assert.equal(testChance(2),0);
 w.fixtures=[...w.fixtures,{...last,day:last.day+3,type:'friendly'}];
 assert.equal(testChance(2),0);
 last.withdrawn22=true;
 assert.equal(testChance(1),0);
 last.withdrawn22=false;
 last.sc=[0,0];
 assert.equal(testChance(1),0);
});
test('Een titel in de tweede divisie activeert ook een bestaande promotiebetaling, een bekerplaats doet dat niet',()=>{
 const {w,t,proposal}=sample();
 w.globe20.bills.push({year:w.year+1,day:1,base:t.division,conditional:true,to:t.id,from:'c0',amount:443});
 assert.equal(t.division,1);
 for(const trigger of ['title','promotion','europe','games']){
  const x=proposal(trigger,1).risk;
  const amount=['promotion','title'].includes(trigger)?443:0;
  assert.equal(x.other,amount);
  assert.equal(x.otherLater,amount);
 }
});
test('Bij gelijke openbare sterkte is er één titel. De beker levert alleen een extra route zolang de club meedoet',()=>{
 const {w,t,proposal}=sample();
 const peers=K.standings(w,t.country,t.division);
 for(const x of peers)w.teams[x.id].rep20.sport=80;
 assert.ok(Math.abs(proposal('title').risk.chance-1/peers.length)<Number.EPSILON);
 const winner=peers.find(x=>x.id!==t.id).id;
 assert.ok(proposal('europe').risk.chance>0);
 w.fixtures=[...w.fixtures,{type:'cup',h:t.id,a:winner,day:18,sc:[0,1],winner,code:t.country}];
 assert.equal(proposal('europe').risk.chance,0);
 w.winners={...w.winners,[t.country]:t.id};
 assert.equal(proposal('europe').risk.chance,1);
});
