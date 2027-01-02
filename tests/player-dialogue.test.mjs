import {oudeBeginstand} from './beginstand.mjs';
// Behoud de huuraanvraag van Spezia voor Richard Muñoz.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M,world_prices:P,world_loans:L,world_incoming:incoming,world_coach_talk:Coach}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:storage}=await engine('ui/game.js','ui/month.js');
const world=(w=C.createWorld('c0',123))=>{
 // Renewal fixtures need a contract shorter than the proposed term.
 for(const i of [0,5])w.teams.c0.roster[i].contract=1;
 return w;
};
const market=(w,t,p,owner,flags={},role=D.fitRole(t,p),years=3)=>D.negotiate20(w,t,p,D.proposal(w,t,p,w.teams[owner],years,role),flags);
const submit=(w,t,p,x,argument='package',owner=t.id)=>A.respond(w,t,p,owner,'offer',x,argument);
const renew=(w,p,x)=>M.renew(w,p.id,x.years,x.role,x.weekly,x.flags);
const reload=w=>JSON.parse(JSON.stringify(w));

test('Tegenbod en persoonlijk akkoord blijven na opslaan intact. Alleen dezelfde overeenkomst kan worden getekend.',()=>{
 let w=world(),t=w.teams.c0,p=t.roster[0];
 t.cash=8766.396; // Kas in opening V, 123, dekt de verlenging inclusief bonussen.
 const flags={goal28:12,appearance:4,title28:89,europe28:31,adjust:true,sign28:7,buyout:true,releasePrice28:9000};
 const q=market(w,t,p,t.id,flags);
 assert.ok(q.willing);
 const before=[t.cash,p.contract,p.week17,p.mood17.role];
 let a=submit(w,t,p,A.snapshot(q,D.euros17(q.minimum*.93)),'bonus');
 assert.equal(a.phase,'counter');
 assert.equal(a.round,1);
 assert.ok(a.counter);
 assert.equal(renew(w,p,a.counter),false);
 assert.deepEqual([t.cash,p.contract,p.week17,p.mood17.role],before);
 assert.ok(storage.validWorld(w));assert.ok(A.validate(w));
 w=reload(w);t=w.teams.c0;p=t.roster[0];a=A.find(w,t,p,t.id);
 const x=a.counter;
 a=submit(w,t,p,x);
 assert.equal(a.phase,'agreed');
 assert.ok(A.ready(w,t,p,t.id,x));
 assert.equal(a.round,2);
 assert.equal(renew(w,p,{...x,flags:{...x.flags,goal28:1}}),false);
 w=reload(w);t=w.teams.c0;p=t.roster[0];
 assert.ok(A.ready(w,t,p,t.id,x));
 assert.ok(renew(w,p,x));
 assert.equal(renew(w,p,x),false);
 assert.deepEqual([t.cash,p.contract,p.week17,p.mood17.role],[before[0]-flags.sign28,x.years,x.weekly,x.role]);
 for(const key of ['goal28','appearance','europe28','title28','adjust','sign28','releasePrice28'])assert.equal(p.terms20[key],flags[key],key);
 assert.ok(!t.playerTalk34);assert.ok(storage.validWorld(w));
});

test('Onderbreken, hervatten, bedenktijd, geldigheid en harde afwijzing voor een onrealistisch bod',()=>{
 const w=world(),t=w.teams.c0,p=t.roster[0],q=market(w,t,p,t.id),x=A.snapshot(q,q.weekly);
 const go=move=>A.respond(w,t,p,t.id,move);
 const a=submit(w,t,p,x);
 assert.equal(a.phase,'agreed');
 assert.equal(go('pause').phase,'pause');
 assert.equal(renew(w,p,x),false);
 assert.equal(submit(w,t,p,x),undefined);
 assert.ok(go('resume'));
 assert.equal(submit(w,t,p,x).phase,'agreed');
 const until=a.until;
 assert.ok(go('time').until>until);
 assert.equal(go('time'),undefined);
 w.day=a.until;
 assert.ok(A.ready(w,t,p,t.id,x));
 w.day++;
 assert.equal(A.stage(w,a),'expired');
 assert.equal(renew(w,p,x),false);
 assert.ok(go('resume'));
 assert.equal(submit(w,t,p,{...x,weekly:.001}).phase,'closed');
 assert.equal(go('resume'),undefined);
 w.day=a.retry;
 assert.ok(go('resume'));
 assert.equal(submit(w,t,p,x).phase,'agreed');
 assert.ok(A.validate(w));
 a.offer.flags.goal28=-1;assert.equal(A.validate(w),false);
 assert.equal(market(w,t,p,t.id,{goal28:.5}).options20.goal28,.5);
 assert.equal(market(w,t,p,t.id,{goal28:.5001}),null);
 assert.equal(market(w,t,p,t.id,{appearance:-5}),null);
});

test('Onrealistische rol wordt apart besproken. Een royaal loon heft sportieve bezwaren niet op.',()=>{
 const w=world(),t=w.teams.c0,p=t.roster[0];
 const q=market(w,t,p,t.id,{},1);
 assert.ok(!q.willing);
 const a=submit(w,t,p,A.snapshot(q,q.weekly*2),'role');
 assert.equal(a.phase,'counter');
 assert.ok(a.counter&&a.counter.role>1);
 assert.match(a.reply,/loon is bespreekbaar/);
 assert.equal(submit(w,t,p,a.counter).phase,'agreed');
});

test('Onbevestigde alternatieven en eindbod geven geen vaste winst. Herhaling stapelt geen concessies.',()=>{
 const outcomes={};
 for(const seed of [123,773,72593]){
  const w=C.createWorld('c0',seed),t=w.teams.c0;
  for(const p of t.roster.filter(p=>p.contract<4)){
   const q=market(w,t,p,t.id,{},D.fitRole(t,p),4),x=A.snapshot(q,D.euros17(.9*q.minimum));
   const a=submit(w,t,p,x,'alternative');
   outcomes[a.phase]=(outcomes[a.phase]||0)+1;
   if(a.phase==='counter'){
    const copy=JSON.stringify(a);
    submit(w,t,p,x,'alternative');
    assert.equal(JSON.stringify(a),copy);
   }
  }
 }
 assert.ok(outcomes.closed>0&&outcomes.counter>0,JSON.stringify(outcomes));
 const w=world(),t=w.teams.c0,p=t.roster[0],q=market(w,t,p,t.id);
 D.relations21.ensure(w,t,p);
 const old=p.life20.trust,x=A.snapshot(q,q.weekly);
 assert.equal(submit(w,t,p,x,'final').phase,'agreed');
 const a=submit(w,t,p,{...x,weekly:x.weekly+1});
 assert.equal(a.disputes,1);
 assert.ok(p.life20.trust<old);
 console.log('Alternatieven bij 90% van de ondergrens',outcomes);
});

test('Persoonlijk akkoord legt geen transfer vast. Bij latere registratie blijven alle premies behouden.',()=>{
 let w=world(),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1);
 // Keep the original funded desks and exact whole-thousand settlement.
 t.cash=15771;s.cash=10490;
 w.day=51;
 const price=P.askingPrice(w,s,p,0,t);
 const q=market(w,t,p,s.id,{sign28:5,appearance:8,goal28:5,title28:3,europe28:4});
 const before=[t.cash,s.cash,p.week17],x=A.snapshot(q,q.weekly);
 const a=submit(w,t,p,x,'bonus',s.id);
 assert.equal(a.phase,'agreed');
 assert.equal(w.offers.length,0);assert.equal(M.agreement14(w,p),null);
 assert.deepEqual([t.cash,s.cash,p.week17],before);
 assert.equal(M.offer(w,s.id,p.id,price,x.years,10,x.role,x.weekly,{...x.flags,appearance:2}),false);
 assert.ok(M.offer(w,s.id,p.id,price,x.years,10,x.role,x.weekly,{...x.flags,today14:true}));
 M.settleOffers(w);
 assert.equal(M.agreement14(w,p)?.start,164);
 assert.ok(s.roster.includes(p));assert.ok(!t.roster.includes(p));
 assert.equal(t.cash,before[0]-price-5);assert.equal(p.week17,before[2]);
 w=reload(w);w.day=164;t=w.teams.c0;s=w.teams.c1;
 M.processForward14(w);M.processForward14(w);
 p=t.roster.find(a=>a.id===p.id);assert.ok(p);
 assert.ok(!s.roster.some(x=>x.id===p.id));
 assert.equal(t.cash,before[0]-price-5);
 assert.equal(s.cash,before[1]+price);
 for(const key of ['appearance','goal28','title28','europe28','sign28'])assert.equal(p.terms20[key],x.flags[key]);
});

test('Concept speeltijd, tegenvoorstel, gedwongen uitval en vervolg na een gemiste toezegging',()=>{
 let w=world(),t=w.teams.c0,p=t.roster[5];
 const room=D.relations21,talk=key=>room.answer(w,t,p,key);
 p.mood17.state=2;
 assert.match(talk('minutes34'),/minuten/);
 assert.equal(p.mood17.promise20,undefined);
 const plan=room.minutesPlan(w,t,p),initial=plan.goal;
 assert.ok(talk('counter34'));
 assert.ok(plan.goal<=initial);
 assert.equal(talk('counter34'),null);
 assert.match(talk('confirm34'),/Afgesproken/);
 assert.equal(p.mood17.promise20.goal,plan.goal);
 assert.equal(p.mood17.promise20.coach,t.boss20.id);
 assert.equal(p.mood17.promise20.club,t.id);
 D.track17(w,t,p,.1,90,false,true);assert.equal(p.mood17.promise20.left,3);
 w=reload(w);t=w.teams.c0;p=t.roster[5];
 for(let i=0;i<3;i++)D.track17(w,t,p,0,90,false,false);
 assert.equal(p.rel21.review.kept,false);assert.equal(p.rel21.ask,'review');
 assert.equal(p.life20.pacts34[0].goal,plan.goal);
 assert.match(talk('minutes34'),/vorige afspraak/);
 assert.ok(talk('review'));assert.equal(p.rel21.review,undefined);
 assert.ok(talk('reviewLater34'));
 w.day=p.rel21.later34.day;
 room.day(w);const n=w.news.length;room.day(w);
 assert.equal(w.news.length,n);assert.equal(w.news[0].player17,p.id);
 assert.equal(p.life20.pacts34[0].kept,false);
 assert.ok(talk('minutes34'));assert.ok(talk('confirm34'));
 for(let i=0;i<3;i++)D.track17(w,t,p,1,90,true,false);
 assert.equal(p.rel21.review.kept,true);assert.equal(p.life20.pacts34.length,2);
 assert.ok(storage.validWorld(w));
 D.retire20(w,p,t);
 const history=JSON.parse(w.globe20.retired.find(x=>x[0]===p.id)[9]).pacts34;
 assert.equal(history[0].kept,true);assert.equal(history[1].kept,false);
 assert.equal(history[0].startDay34,w.day);assert.equal(history[1].goal,plan.goal);
});

test('Na een persoonlijk tegenbod blijven transfersom, termijn en doorverkoop vast bij het wijzigen van het pakket',()=>{
 const w=world(),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1);
 t.cash=8766.396;
 w.day=51;
 const price=P.askingPrice(w,s,p,0,t);
 const q=market(w,t,p,s.id);
 assert.ok(M.offer(w,s.id,p.id,price,3,10,q.role,D.euros17(q.minimum*.93),{today14:true}));
 M.settleOffers(w);
 const o=w.offers.find(x=>x.id===p.id);
 assert.ok(o?.personal17);assert.equal(o.state,'counter');
 const q2=market(w,t,p,s.id,{sign28:7,appearance:4,goal28:3},q.role,2);
 const a=submit(w,t,p,A.snapshot(q2,q2.weekly),'security',s.id);
 if(a.phase==='counter')submit(w,t,p,a.counter,'package',s.id);
 assert.equal(a.phase,'agreed');assert.ok(a.until<=o.expires);
 assert.equal(M.acceptCounter(w,p.id),false);
 const x=a.offer,pay=Math.round(x.weekly*1000);
 assert.equal(M.improve29(w,p.id,pay,{...x,flags:{...x.flags,sign28:2}}),false);
 assert.ok(M.improve29(w,p.id,pay,x));
 const future=M.agreement14(w,p);
 assert.equal(future.start,164);
 assert.equal(future.years,x.years); // The winter registration adds the remainder of this season.
 assert.equal(future.sellOn,10);
 assert.equal(future.fee,price);
 assert.equal(t.playerTalk34,undefined);
 w.day=164;M.processForward14(w);M.processForward14(w);
 assert.ok(t.roster.includes(p));
 assert.equal(p.terms20.goal28,3);assert.equal(p.terms20.sign28,7);
 assert.equal(p.week17,x.weekly);assert.equal(p.contract,x.years+1);
});

test('Vertrek tijdens het seizoen stopt persoonlijke gesprekken. Getekende verlenging en latere transfer blijven van kracht.',()=>{
 let w=world(),t=w.teams.c0,s=w.teams.c1,f=s.roster.at(-1),p=t.roster[5],r=t.roster[0];
 t.cash=8766.396;
 w.day=51;
 const price=P.askingPrice(w,s,f,0,t),q=market(w,t,f,s.id,{sign28:5,goal28:5}),x=A.snapshot(q,q.weekly);
 assert.equal(submit(w,t,f,x,'bonus',s.id).phase,'agreed');
 assert.ok(M.offer(w,s.id,f.id,price,x.years,10,x.role,x.weekly,{...x.flags,today14:true}));
 M.settleOffers(w);
 assert.equal(M.agreement14(w,f)?.start,164);
 const extension=market(w,t,r,t.id,{sign28:7,title28:89}),offer=A.snapshot(extension,extension.weekly);
 assert.equal(submit(w,t,r,offer).phase,'agreed');
 assert.ok(renew(w,r,offer));
 const quote=market(w,t,p,t.id,{},D.fitRole(t,p),4),concept=A.snapshot(quote,quote.weekly);
 assert.ok(submit(w,t,p,concept));assert.ok(D.relations21.pact(w,t,p,'minutes'));
 assert.ok(Coach.leave(w));
 assert.ok(w.unemployed20);assert.notEqual(t.boss20.id,'me');
 assert.equal(t.playerTalk34,undefined);assert.equal(p.mood17.promise20,undefined);
 assert.ok(p.life20.pacts34[0].cancelled);
 assert.equal(r.contract,offer.years);assert.equal(r.terms20.title28,89);
 assert.equal(M.agreement14(w,f)?.start,164);
 assert.ok(storage.validWorld(w));
 w=reload(w);t=w.teams.c0;w.day=164;
 M.processForward14(w);
 assert.equal(t.roster.find(a=>a.id===f.id).terms20.goal28,5);
});

test('Afgewezen eerste aanstelling creëert geen spelersbeloften',()=>{
 const w=world(),t=w.teams.c0;
 assert.ok(Coach.first(w));
 assert.ok(Coach.leave(w,true));
 assert.ok(w.unemployed20);
 assert.ok(t.roster.every(p=>!p.life20?.pacts34?.length&&!p.mood17.promise20));
 assert.ok(t.roster.every(p=>!p.life20?.coach21?.some(a=>a[0]==='me')));
 assert.ok(storage.validWorld(w));
});

test('Gesprek over verhuur en terugkeer sluit aan op de echte leenperiode',()=>{
 const w=world(),t=w.teams.c0,room=D.relations21;
 // This test is specific to the summer return. Short contracts have a
 // different end date and get their own negotiation test below.
 const p=t.roster.find(p=>p.contract>1&&room.can(w,t,p,'loan')&&L.loanDestinations(w,p.id).length);
 assert.ok(p);
 const borrower=L.loanDestinations(w,p.id)[0].t;
 assert.equal(room.answer(w,t,p,'return34'),null);
 assert.ok(room.pact(w,t,p,'loan'));
 assert.ok(L.lend(w,p.id,borrower.id));
 assert.ok(p.life20.pacts34[0].kept);
 assert.ok(borrower.roster.includes(p));
 L.returnLoans(w);
 assert.ok(t.roster.includes(p));
 assert.match(room.answer(w,t,p,'return34'),/speelritme|beschikbare minuten/);
 assert.equal(room.answer(w,t,p,'interest34'),null);
});

test('Belangstelling voor korte huur is geen akkoord. Het gesprek volgt pas na een haalbaar bod',()=>{
 const w=world(oudeBeginstand(123)),t=w.teams.c0,r=D.relations21,p=t.roster.find(q=>q.name==='Richard Muñoz');
 assert.equal(p.contract,1);
 assert.ok(r.pact(w,t,p,'loan'));
 // Spezia kan de vraagprijs voorschieten, maar houdt dan te weinig
 // ruimte over voor het loon. Een lagere huursom past wel.
 const spezia=Object.values(w.teams).find(q=>q.name==='Spezia');
 spezia.cash=700;
 const high=L.loanDestinations(w,p.id).find(q=>q.t===spezia);
 assert.ok(high);
 assert.equal(high.fee,434);
 const quote={rights:0,goal:0,fee28:high.fee};
 const initial=L.offer27(w,t,spezia,p,1,false,quote,1);
 assert.ok(initial.ok&&L.loanPermit11(w,spezia,p,high).ok);
 // Worker dc394cfc covered the wage gap at €700k. Replay its report
 // without the published margin, retaining the original confidence.
 const review=L.review42(w,t,spezia,p),prior={...review.report};
 assert.deepEqual([prior.confidence,prior.margin49],[59,2.75]);
 delete prior.margin49;
 const previous=L.tenant42(w,spezia,p,initial,high,L.review42(w,t,spezia,p,prior));
 const current=L.tenant42(w,spezia,p,initial,high,review);
 assert.ok(!previous.unfunded&&previous.score>0);
 assert.equal(current.burden,previous.burden);
 assert.equal(current.extra,previous.extra);
 assert.equal(Math.round(current.extra*1000),153038);
 assert.ok(current.interest<previous.interest&&current.unfunded);
 const opening=[t.cash,spezia.cash];
 assert.equal(L.lend(w,p.id,spezia.id,1,false,quote),false);
 assert.deepEqual([t.cash,spezia.cash],opening);
 assert.ok(t.roster.includes(p)&&!p.loan&&!spezia.roster.includes(p));
 assert.equal(p.mood17.promise20.kind,'loan');
 assert.equal(r.answer(w,t,p,'return34'),null);
 // With €3k more in the same dossier the full rent is paid once.
 const funded=structuredClone(w),buyer=funded.teams[spezia.id],owner=funded.teams[t.id];
 buyer.cash=703;
 assert.ok(L.lend(funded,p.id,buyer.id,1,false,quote));
 assert.deepEqual([owner.cash,buyer.cash],[t.cash+high.fee,703-high.fee]);
 assert.equal(buyer.roster.find(a=>a.id===p.id).loan.end42,86);
 spezia.cash=684;
 const x=L.loanDestinations(w,p.id).find(q=>q.t===spezia);
 assert.ok(x);
 assert.equal(x.fee,high.fee);
 assert.ok(L.loanPermit11(w,spezia,p,x).ok);
 const b=x.t,cash=[t.cash,b.cash],terms={rights:0,goal:0,fee28:x.fee};
 const pact=L.offer27(w,t,b,p,1,false,terms,1);
 assert.ok(pact.ok);
 assert.ok(L.tenant42(w,b,p,pact,x,L.review42(w,t,b,p)).unfunded);
 assert.equal(L.lend(w,p.id,b.id,1,false,terms),false);
 assert.deepEqual([t.cash,b.cash],cash);
 assert.ok(t.roster.includes(p)&&!p.loan&&!b.roster.includes(p));
 assert.equal(r.answer(w,t,p,'return34'),null);
 const fee=350;
 assert.ok(fee<x.fee);
 assert.ok(L.lend(w,p.id,b.id,1,false,{...terms,fee28:fee}));
 assert.deepEqual([t.cash,b.cash],[cash[0]+fee,cash[1]-fee]);
 assert.equal(p.loan.end42,86);
 assert.equal(p.loan.fee,fee);
 assert.ok(p.life20.pacts34[0].kept);
 assert.ok(b.roster.includes(p));
 w.day=86;L.finishShort42(w);
 assert.ok(t.roster.includes(p)&&!p.loan);
 assert.match(r.answer(w,t,p,'return34'),/speelritme|beschikbare minuten/);
 assert.equal(M.agreement14(w,p),null);
});

test('Een concrete andere club leidt tot overleg en beraad. Een verlopen bod telt daarna niet meer mee.',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,buyer=w.teams.c1,room=D.relations21,p=t.roster.find(a=>a.id==='plyrtrc-6');
 buyer.cash=7925.013; // De andere club kan haar eigen bod dekken.
 p.contract=1;
 const deal=market(w,buyer,p,t.id),fee=P.askingPrice(w,t,p,0,buyer);
 assert.ok(deal.willing);
 assert.equal(room.answer(w,t,p,'interest34'),null);
 incoming.submit28(w,buyer,{p,seller:t,fee,deal});
 assert.equal(D.agent28(w,t,p).offers,1);
 assert.match(room.answer(w,t,p,'interest34'),/per week/);
 const own=market(w,t,p,t.id,{},D.fitRole(t,p),4);
 const a=submit(w,t,p,A.snapshot(own,D.euros17(.93*own.minimum))),n=a.log.length;
 assert.equal(a.phase,'wait');
 assert.equal(submit(w,t,p,a.offer),undefined);
 w.day=a.next;
 room.day(w);room.day(w);
 assert.equal(a.phase,'counter');
 assert.equal(a.log.length,n+1);
 w.day=room.bid29(w,t,p).until+1;
 assert.equal(room.answer(w,t,p,'interest34'),null);
 assert.equal(D.agent28(w,t,p).offers,0);
});

test('13-06 · Eén of twee jaar erbij. Geen gelijke of kortere looptijd, dubbele handtekening of tweede betaling',()=>{
 const sample=C.createWorld('c0',23901);
 for(const i of [0,1,2])for(const extra of [1,2]){
  let w=structuredClone(sample),t=w.teams.c0,p=t.roster[i];
  const before=t.cash,current=p.contract,years=current+extra;
  const q=M.renewalTerms(w,p.id,years,p.mood17.role);
  assert.ok(q?.willing&&q.affordable,p.name+' '+years+' '+q?.reason);
  const x=A.snapshot(q,q.weekly);
  assert.deepEqual(D.renewalYears49(p).filter(n=>n>current).slice(0,2),[current+1,current+2]);
  for(let n=1;n<=current;n++){
   assert.equal(M.renewalTerms(w,p.id,n),null);
   assert.equal(submit(w,t,p,{...x,years:n}),undefined);
   assert.equal(renew(w,p,{...x,years:n}),false);
  }
  assert.equal(submit(w,t,p,x).phase,'agreed');
  assert.equal(renew(w,p,{...x,weekly:q.weekly+.001}),false);
  assert.deepEqual([p.contract,t.cash],[current,before]);
  assert.ok(storage.validWorld(w));
  w=reload(w);t=w.teams.c0;p=t.roster[i];
  assert.ok(A.ready(w,t,p,t.id,x));
  assert.ok(renew(w,p,x));
  assert.ok(storage.validWorld(w));
  w=reload(w);t=w.teams.c0;p=t.roster[i];
  assert.equal(renew(w,p,x),false);
  assert.equal(renew(w,p,{...x,years:years+1}),false);
  assert.equal(M.renewalTerms(w,p.id,years+1),null);
  assert.deepEqual([p.contract,p.role42.years,t.cash,p.week17],[years,years,before-q.fee,q.weekly]);
  assert.deepEqual(w.private21,sample.private21);
 }
});

test('13-06 · in het slotjaar nog één jaar erbij met een kleinere rol en lager loon',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 w.day=163;
 const p=t.roster.find(x=>x.name==='Lars Brouwer');
 assert.equal(p.contract,1);
 const role=p.mood17.role,weekly=p.week17,before=t.cash;
 const q=M.renewalTerms(w,p.id,2,role-1);
 assert.ok(q.willing&&q.affordable&&q.accept,q.reason);
 assert.ok(q.weekly<weekly);
 const x=A.snapshot(q,q.weekly);
 assert.equal(submit(w,t,p,x).phase,'agreed');
 assert.ok(renew(w,p,x));
 const loaded=reload(w),club=loaded.teams[t.id],player=club.roster.find(a=>a.id===p.id);
 assert.ok(storage.validWorld(loaded));
 assert.deepEqual([player.contract,player.mood17.role,player.week17,club.cash],[2,role-1,q.weekly,before-q.fee]);
 assert.deepEqual([player.role42.day,player.role42.role],[163,role-1]);
 console.log('Overbrugging',p.name,D.roles17[role],weekly,D.roles17[player.role42.role],player.week17,q.fee);
});
