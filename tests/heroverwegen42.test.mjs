import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_recruitment:R,world_career:C,world_deals:D,world_market:M,world_player_dialogue:talk}=await engine();
const sample=C.createWorld('c0',23901);
function case42(i=0,share=.97){
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[i],m=p.mood17;
 t.cash=500000;p.contract=1;
 Object.assign(m,{state:3,run:0,eligible:12,recent:Array(10).fill(share),sport41:true,request:'Transfer'});
 const d=m.departure42={status:'open',cause:'Doorbraak',sporting:true,noRenew:true,from:1,day:0,club:t.id,
  division:t.division,trust:D.relations21.bond(t,p),review:1,reviewDay:20,eligible:12,share,role:m.role,request:'Transfer'};
 const ask=()=>D.proposal(w,t,p,t,2,m.role);
 const agree=flags=>D.negotiate20(w,t,p,ask(),flags);
 return {w,t,p,m,d,ask,agree};
}
test('Na een doorbraak kan ook een vaste basisspeler zijn verzoek herzien, tot en met alle minuten',()=>{
 for(const share of [.79,.8,.80001,.967,1]){
  const {w,t,p,m,d,ask}=case42(0,share);
  d.reviewDay=0;
  assert.equal(ask().willing,false);
  D.planWindow20(w);
  assert.equal(d.status,'closed',String(share));
  assert.equal(m.request,undefined);assert.equal(d.noRenew,false);
  assert.equal(ask().willing,true);
  assert.equal(D.retention20(w,t,p).exit,false);
  assert.equal(p.contract,1);
 }
});
test('Een nog niet vervulde afspraak, te weinig minuten of een komende beoordeling blijven open',()=>{
 for(const mode of ['bid','leave','minutes','later']){
  const {w,m,d,ask}=case42();
  if(mode!=='later')d.reviewDay=0;
  if(mode==='minutes')m.recent.fill(.15);
  if(['bid','leave'].includes(mode))m.promise20={kind:mode};
  D.planWindow20(w);
  assert.equal(d.status,'open');assert.equal(ask().willing,false);
 }
});
test('Een geloofwaardige afspraak kan een weigering keren. Dezelfde voorwaarden worden opnieuw beoordeeld bij de handtekening',()=>{
 const {w,t,p,m,d,ask,agree}=case42();
 const step42=true;
 assert.equal(ask().willing,false);
 const q=agree({step42});
 assert.ok(q.willing);
 assert.equal(agree({step42:99999999}),null);
 const snap=talk.snapshot(q,q.weekly);
 assert.equal(snap.flags.step42,step42);
 const plan=D.renewPlan20(w,t,p,D.retention20(w,t,p));
 assert.equal(plan?.options20?.step42,true);
 const human=M.renewalTerms(w,p.id,plan.years,plan.role,plan.weekly,plan.options20);
 assert.ok(human?.accept&&human.affordable);
 const cash=t.cash;
 assert.ok(!M.renew(w,p.id,2,m.role,q.weekly,{}));assert.equal(t.cash,cash);
 assert.ok(M.renew(w,p.id,2,m.role,q.weekly,snap.flags));
 assert.equal(p.contract,2);assert.equal(p.terms20.step42,step42);
 assert.equal(t.cash,cash-q.fee);
 assert.equal(d.status,'closed');assert.equal(m.request,undefined);
 assert.equal(m.state,0);
 assert.equal(D.retention20(w,t,p).exit,false);
 assert.ok(D.proposal(w,t,p,t,3,m.role).willing);
 assert.ok(p.life20.events.some(a=>a[2]==='Stap hoger afgesproken'&&a[4]===0));
});
test('Hogerop is geen vrijbrief bij loonachterstand, concurrerende verplichting, andere bezwaren of ongeldige bedragen',()=>{
 const {w,t,p,m,agree}=case42();
 for(const step42 of [0,1,-1,.0001,'true',NaN,Infinity,Number.MAX_SAFE_INTEGER])assert.equal(agree({step42}),null);
 const separate=agree({step42:true,buyout:true,releasePrice28:5000,release:true});
 assert.equal(separate.options20.buyout,5000);
 assert.equal(separate.options20.release,true);
 assert.equal(separate.options20.step42,true);
 assert.ok(talk.snapshot(separate,separate.weekly));
 for(const kind of ['leave','sale','bid']){
  m.promise20={kind};assert.equal(agree({step42:true}).willing,false);
 }
 delete m.promise20;t.playerDue11=100;
 assert.equal(agree({step42:true}).willing,false);delete t.playerDue11;
 const buyer=w.teams.c1;
 const order=D.proposal(w,buyer,p,t,2,7);
 assert.equal(D.negotiate20(w,buyer,p,order,{step42:true}),null);
 const other=case42(3);assert.equal(other.agree({step42:true}).willing,false);
});
test('Aparte onvrede over de minuten blijft na de handtekening zichtbaar',()=>{
 const {w,t,p,m,d,agree}=case42();
 m.run=4;m.recent[9]=.10;
 const deal=agree({step42:true});
 assert.ok(deal.willing,deal.reason);
 D.sign17(p,t,w,deal);
 assert.equal(d.status,'closed');
 assert.equal(m.state,3);
 assert.ok(m.run>0);
});
test('Een voltallige selectie kan behoefte hebben aan een nieuwe vierde of vijfde man',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 assert.ok(t.roster.length>=8);
 const looks=(five,money)=>{
  t.cash=money;
  t.roster.forEach((p,i)=>{
   const q=five[i]??60;
   Object.assign(p,{power:q,aim:q,mass:q,stamina:q,fit:100,age:26,contract:3});
  });
  const result=[];
  for(let i=0;i<256;i++){
   w.seed=23901+i;
   if(R.attention14(w,t,'markt'))result.push(w.seed);
  }
  return result;
 };
 const even=looks([76,76,76,76,76],50000);
 const uneven=looks([84,82,80,68,66],50000);
 const tight=looks([84,82,80,68,66],0);
 assert.ok(uneven.length>even.length&&uneven.length>tight.length);
 assert.ok(even.every(i=>uneven.includes(i)));
 assert.ok(uneven.length<256);
});
test('Bij de eindbeoordeling kijkt een bestuur ook een contractjaar vooruit',()=>{
 const w=structuredClone(sample);
 w.day=164;
 const second=[],third=[];
 for(const t of Object.values(w.teams)){
  t.cash=500000;
  t.roster.forEach((p,i)=>{
   p.contract=i%2?3:2;
   (i%2?third:second).push(p);
  });
 }
 D.planWindow20(w);
 assert.ok(second.some(p=>p.contract>2));
 assert.ok(second.some(p=>p.contract===2));
 assert.ok(third.every(p=>p.contract===3));
 assert.ok(w.teams.c0.roster.every((p,i)=>p.contract===(i%2?3:2)));
});
test('Een gebroken toezegging kan niet schuilgaan achter een eerdere doorbraak',()=>{
 for(const [kind,until] of [['sale',16],['leave',101]]){
  const {w,t,p,d,ask,agree}=case42();
  assert.ok(D.relations21.pact(w,t,p,kind,true));
  w.day=until;
  D.relations21.check(w,t,p,'review');
  assert.equal(p.rel21.review.kept,false);
  assert.match(d.cause,/^Gemiste afspraak/);
  assert.equal(d.status,'open');
  assert.equal(ask().stepReview42,undefined);
  assert.equal(agree({step42:true}).willing,false);
 }
});
test('Dezelfde toezegging kan een speler overtuigen of ongeloofwaardig zijn zonder dat de afkoopsom verandert',()=>{
 const {w,t,p,agree}=case42();
 const flags={step42:true,buyout:true,releasePrice28:6000,release:true};
 D.relations21.ensure(w,t,p);
 p.life20.trust=90;
 const good=agree(flags);
 assert.ok(good.willing);
 p.life20.trust=5;
 const bad=agree(flags);
 assert.equal(bad.willing,false);
 assert.equal(good.options20.buyout,bad.options20.buyout);
 assert.equal(good.options20.release,bad.options20.release);
 assert.equal(agree({step42:true}).options20.buyout,0);
 p.life20.trust=90;
 p.terms20={step42:true,stepBroken42:true};
 assert.equal(agree(flags).willing,false);
});
