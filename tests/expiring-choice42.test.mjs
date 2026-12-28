import {oudeBeginstand} from './beginstand.mjs';
// De twee spelers met tegengestelde divisiewissels houden hun startloon en leeftijd.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_market:M,world_competitions:K,
 world_licence:V,world_loans:L,world_abroad:B,world_international:I,world_recruitment:R}=await engine();
const sample=C.createWorld('c1',23901);
const world=()=>structuredClone(sample);
const reload=w=>JSON.parse(JSON.stringify(w));

test('Promotie en degradatie veranderen de toekomstige beloning. De afgelopen beloning en de verdiende promotiepremie blijven intact',()=>{
 for(const rising of [true,false]){
  const w=world(),t=w.teams.c8,[last,continuing]=t.roster;
  const before=t.cash,old=last.week17,future=continuing.week17;
  last.contract=1;continuing.contract=2;
  for(const p of [last,continuing])p.terms20=D.options20(w,t,p,{adjust:true,release:true,promotion:7});
  w.day=90;
  for(const p of [last,continuing]){
   const quote=D.proposal(w,t,p,t,2);
   assert.ok(quote.weekly>0&&quote.minimum>0);
   assert.equal(quote.renew,true);
  }
  assert.equal(last.week17,old);assert.equal(continuing.week17,future);
  assert.equal(last.contract,1);assert.equal(D.previous42(w,t,last).wage,old);
  w.day=172;w.finished=true;
  t.division=rising?0:2;
  D.movement11(w,t,{division:1});
  assert.equal(last.week17,old);assert.equal(last.exit20,undefined);
  assert.equal(D.previous42(w,t,last,1).wage,old);
  assert.equal(continuing.week17,D.euros17(future*(rising?1.12:.88)));
  assert.equal(!!continuing.exit20,!rising);
  assert.equal(t.cash,before-(rising?14:0));
 }
});

// Only the standings are supplied. The actual licence, release, salary and
// retirement passes decide the result. Nobody is signed on behalf of c1.
test('Een sportieve vertrekwens overleeft het dossier en herladen. Een andere club op laag niveau krijgt dezelfde afweging',()=>{
 const w=oudeBeginstand(23901,'c1'),club=w.teams.c1,up=w.teams.c8,positions={};
 const leaving=club.roster.find(p=>p.id==='p1ad8vj-7'),rising=up.roster.find(p=>p.id==='pqcasn9-0');
 const pay=leaving.week17,old=rising.week17;
 for(const t of [club,up])for(const p of t.roster){
  p.contract=p===leaving||p===rising?1:2;
  p.terms20=D.options20(w,t,p,{adjust:true,promotion:true});
 }
 w.day=172;w.finished=true;
 for(const country in K.initialCo){
  const tiers=Array.from({length:5},(_,i)=>K.division(w,country,i).sort());
  if(country===club.country){
   const [a,b]=tiers;
   a.push(a.splice(a.indexOf(club.id),1)[0]);
   b.unshift(b.splice(b.indexOf(up.id),1)[0]);
  }
  w.pyramid[country]=tiers;
  tiers.forEach((g,d)=>g.forEach((id,i)=>positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
 }
 M.annual(w,positions);
 assert.equal(club.division,1);assert.equal(up.division,0);
 assert.ok(w.free.includes(leaving)&&w.free.includes(rising));
 assert.equal(leaving.prior20.wage,pay);assert.equal(rising.prior20.wage,old);
 assert.ok(!rising.prior20.higher41);
 assert.equal(leaving.mood17,undefined);assert.equal(leaving.prior20.higher41,true);
 assert.equal(leaving.prior20.level42,w.strength[club.country][0]);
 assert.ok(leaving.life20.events.some(e=>e[2]==='Vertrekwens'&&e[5]==='Degradatie'));
 const next=reload(w);next.year++;next.day=0;next.finished=false;
 const p=next.free.find(x=>x.id===leaving.id),plain=structuredClone(p);
 delete plain.prior20.higher41;delete plain.prior20.level42;
 const ask=(buyer,player)=>D.proposal(next,next.teams[buyer],player,null);
 // The only change within each pair is the unfulfilled request.
 for(const buyer of ['c1','c92']){
  assert.ok(ask(buyer,plain).willing);
  assert.match(ask(buyer,p).reason,/sportieve ambities/);
 }
 assert.ok(ask('c0',p).willing);
 assert.deepEqual(ask('c0',p),ask('c0',plain));
 assert.match(ask('c9',p).reason,/competitieniveau/);
 assert.deepEqual(ask('c9',p),ask('c9',plain));
 next.year++;
 assert.ok(ask('c1',p).willing);
});

test('Geen fictieve hogeropwens door achterstallig loon, een ingetrokken verzoek of een verbroken contract bij faillissement',()=>{
 const w=world(),t=w.teams.c0,[p,arrears,closed]=t.roster;
 const pay=p.week17;
 for(const x of [p,arrears,closed]){
  x.mood17.sport41=x!==arrears;
  x.mood17.departure42={cause:x===arrears?'Achterstallig spelersloon':'Competitieniveau',status:x===closed?'closed':'open',sporting:x!==arrears};
 }
 w.day=28;t.cash=-1e9;t.playerDue11=1e8;t.deadline22={year:w.year,day:w.day};
 V.distress22(w);
 assert.ok([p,arrears,closed].every(x=>w.free.includes(x)&&x.contract===0));
 assert.ok(p.prior20.higher41);assert.equal(p.prior20.wage,pay);
 assert.ok(!arrears.prior20.higher41&&!closed.prior20.higher41);
});

test('Een buitenlandse werkgever bewaart bij afloop de verdiende beloning en het actieve sportieve doel',()=>{
 const w=world(),s=B.employer42(w,'extBRA'),p=s.roster.find(x=>!x.young42&&x.contract===1);
 const pay=p.week17;
 p.mood17.sport41=true;p.mood17.departure42={cause:'Doorbraak',status:'open',sporting:true,noRenew:true};
 w.finished=true;w.day=172;I.finishDepth12(w);s.cash=-1000000;B.close42(w);
 assert.ok(w.free.includes(p));assert.equal(p.mood17,undefined);
 assert.deepEqual(p.prior20,{club:s.id,wage:pay,year:1,higher41:true,level42:s.market42,exit42:'perspective'});
});

test('Bij gelijke externe huurvoorwaarden kan de speler zelf weigeren of voor de minuten kiezen, onder beide beheervormen',()=>{
 const base=C.createWorld('c0',23901);
 let reference;
 for(const ai of [false,true]){
  const w=structuredClone(base),t=w.teams.c0,s=B.employer42(w,'extBRA'),p=s.roster.find(p=>p.id==='p5lj14k-7');
  if(ai)w.unemployed20={year:w.year};
  t.cash=500000;
  const q=B.quote42(w,s,p,t,true,1);
  assert.equal(q.reason,'');
  const bid={loan:true,share:1,fee:q.ask},balance=t.cash,seller=s.cash;
  const minutes=club=>R.minutes42(w,club,p,undefined,'now').minutes;
  const home=minutes(s),full=minutes(t);
  const refuses=()=>{
   assert.ok(minutes(t)<home);
   assert.equal(L.pathway42(w,s,t,p).willing,false);
   assert.match(B.submit42(w,t,s,p,bid).reason,/blijft liever/);
   assert.ok(!w.crossBids42?.length&&!p.loan&&s.roster.includes(p));
   assert.equal(t.cash,balance);assert.equal(s.cash,seller);
  };
  refuses();
  // Vier blessures verbeteren het perspectief, maar de vijf eigen
  // beschikbare spelers blijven samen voorrang houden op deze huurling.
  for(const x of t.roster.slice(0,4))x.injuredUntil=172;
  const improved=minutes(t);
  assert.ok(improved>full);
  refuses();
  // Eén vrije plek in de basis. Huursom, loon en thuisperspectief blijven gelijk.
  t.roster[4].injuredUntil=172;
  const vacancy=minutes(t);
  assert.equal(minutes(s),home);assert.ok(vacancy>home);
  assert.ok(L.pathway42(w,s,t,p).willing);
  const accepted=B.submit42(w,t,s,p,bid);
  assert.equal(accepted.reason,'');assert.ok(accepted.due>w.day);
  assert.equal(t.cash,balance);assert.equal(s.cash,seller);
  assert.equal(w.crossBids42.length,1);
  // Als de plaats op de beslisdag weer bezet is vervalt hetzelfde bod.
  const changed=reload(w),buyer=changed.teams[t.id],parent=B.employer42(changed,s.id);
  delete buyer.roster[4].injuredUntil;
  changed.day=accepted.due;B.settle42(changed);
  assert.equal(changed.crossBids42.length,0);
  assert.ok(parent.roster.some(x=>x.id===p.id&&!x.loan));
  assert.equal(buyer.cash,balance);assert.equal(parent.cash,seller);
  w.day=accepted.due;B.settle42(w);B.settle42(w);
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(p.loan.owner,s.id);assert.equal(p.loan.share,1);
  assert.equal(p.loan.fee,q.ask);assert.equal(t.cash,balance-q.ask);
  assert.equal(s.cash,Math.round((seller+q.ask)*1000)/1000);
  assert.equal(w.foreignFlows42.filter(x=>x.id===p.id&&x.loan).length,1);
  const outcome={full,improved,vacancy,home,fee:p.loan.fee,due:accepted.due};
  if(ai)assert.deepEqual(outcome,reference);else reference=outcome;
 }
});

test('De Europese veldverdeling blijft ook voor buitenlandse aflopende contracten bekend tot de laatste beoordeling',()=>{
 const w=world();
 w.day=172;w.finished=true;w.fixtures=[];
 // Only exercise the real season boundary with an explicit finishing
 // order. No match or season statistics are derived from this fixture.
 for(const c of Object.keys(K.initialCo)){
  w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
  w.winners[c]=w.pyramid[c][0][0];
 }
 const close=B.close42;
 let forecast;
 try{
  B.close42=world=>{forecast=structuredClone(world.nextEntries41);return close(world)};
  assert.ok(C.newSeason(w));
 }finally{B.close42=close}
 assert.equal(w.nextEntries41,undefined);
 assert.ok(forecast?.[0]?.length);
 assert.deepEqual(forecast,w.entries);
});
