import {oudeBeginstand} from './beginstand.mjs';
// Behoud de drie vaste kas- en aanvraaggevallen met de toenmalige vrije markt.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_recruitment:R,world_finance:F,world_loans:L,world_player_dialogue:A,world_abroad:B}=await engine();
const sample=C.createWorld('c0',23901);
function case44(){
 const w=structuredClone(sample),t=w.teams.c237;
 w.day=0;t.pending22=true;t.cash=500;t.roster.splice(2);
 for(const p of t.roster){p.week17=.1;p.contract=2}
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 const offers=w.free.slice(0,3).map((p,i)=>({p,seller:null,fee:0,deal:{weekly:.3,years:2,fee:2,willing:true},fit:4,due:i}));
 const pack=()=>R.package44(w,t,offers);
 return {w,t,offers,pack};
}
test('Groepsraming rekent vanaf elke beslisdag. Latere premie en loon vallen pas na de eerste betaaldag',()=>{
 const {w,t,offers,pack}=case44();
 const later=pack();
 offers.forEach(x=>x.due=0);
 const now=pack();
 assert.ok(later.ok&&now.ok);
 assert.equal(F.round9(later.room-now.room),.3);
 assert.equal(F.round9(now.years[0][1]-later.years[0][1]),.3);
 assert.equal(F.round9(later.years[1][1]-now.years[1][1]),0);
 assert.equal(later.firstPay,.6);
 offers[2].due=5;
 const after=pack();
 assert.ok(after.ok);
 assert.equal(F.round9(after.room-now.room),2.3);
 assert.deepEqual(after.payments.map(x=>[x.day,x.fee]),[[0,4],[5,2]]);
 const before=JSON.stringify(w);offers.reverse();assert.deepEqual(pack().years,after.years);
 assert.equal(JSON.stringify(w),before);
 // The separate legal employers have incurred no costs in the actual game.
 assert.ok(offers.every(x=>w.free.includes(x.p)));
 assert.equal(t.cash,500);
});
test('Een schorsing tot de inschrijving en tijdige huurterugkeer tellen niet als vacatures. Eén dag later wel',()=>{
 const {w,t,offers,pack}=case44();
 offers[1].p.suspended20=17;
 assert.ok(pack().ok);
 offers[1].p.suspended20=18;
 assert.match(pack().reason,/tijdig/);
 delete offers[1].p.suspended20;
 const p=w.teams.c0.roster.at(-1);p.contract=3;
 p.loan={owner:t.id,year:w.year,start:0,end42:17,share:.5};
 L.loanChange22(w);
 assert.equal(R.registration43(w,t).missing,2);
 const high=R.package44(w,t,offers.slice(0,2));
 assert.equal(high.missing,0);assert.match(high.reason,/seizoen 2/);
 p.week17=.1;
 const early=R.package44(w,t,offers.slice(0,2));assert.ok(early.ok,JSON.stringify(early));
 p.loan.end42=18;L.loanChange22(w);
 assert.equal(R.registration43(w,t).missing,3);
 const late=R.package44(w,t,offers.slice(0,2));
 assert.equal(late.missing,1);assert.ok(!late.ok);
});
test('Mandaat, herstelruimte en salaris tellen voor het hele pakket, inclusief alle gespreide aankopen',()=>{
 const {w,t,offers,pack}=case44();
 const wages=F.wagePlan10(w,t).weekly;
 t.policy21={cap:52*(wages+.4)};
 assert.ok(offers.every(x=>D.withinOwner21(t,0,x.deal.weekly,w)));
 assert.equal(pack().ok,false);assert.match(pack().reason,/mandaat/);
 assert.equal(R.combinations44(w,t,offers).selected,undefined);
 w.owner21={active:t.id};assert.ok(pack().ok);
 delete w.owner21;
 t.policy21={transfer:39};
 for(const [i,x] of offers.slice(0,2).entries()){
  x.seller=w.teams.c0;x.p=x.seller.roster[i];x.fee=20;
  x.deal.options20={split:true,extra:i+2};
 }
 assert.ok(offers.every(x=>D.withinOwner21(t,x.fee,x.deal.weekly,w)));
 assert.equal(pack().ok,false);
 t.policy21.transfer=40;
 const result=pack();assert.ok(result.ok,result.reason);
 assert.equal(result.fee,26);assert.equal(result.instalment,20);
 assert.equal(result.promotion,5);
 assert.equal(result.years[1][2],20);
 t.watch11={level:3,reserve:450};
 assert.ok(offers.every(x=>M.permitBid11(w,t,x.fee,x.deal.fee,x.deal.weekly).ok));
 assert.ok(!pack().ok);
});
test('Een verloren verkooprecht voorkomt een aangepast bod, nieuw groepsplan en concurrerend loon',()=>{
 const {w,t,offers,pack}=case44();
 const seller=w.teams.c0,p=seller.roster.at(-1);
 offers[0].seller=seller;offers[0].p=p;
 const before=p.contract;p.contract=0;
 assert.ok(!D.canRelease11(w,seller,p));assert.ok(!pack().ok);
 p.contract=before;
 w.incoming={owner:seller.id,id:p.id,buyer:t.id,price:10,until:3,deal17:{weekly:4,fee:1}};
 assert.equal(D.agent28(w,w.teams.c1,p).alternative,4);
 w.forward14=[{id:p.id,from:seller.id,to:'c1',fee:4,weekly:3,years:2,signing:0,start:164}];
 assert.ok(!pack().ok);
 assert.equal(D.agent28(w,w.teams.c1,p).alternative,0);
 w.club=t.id;w.offers=[{id:p.id,owner:seller.id,bid:10,week17:.3,years:2,ask:30,expires:3,state:'counter'}];
 const old=JSON.stringify(w.offers);
 assert.equal(M.revisedBid(w,p.id,20),false);
 assert.equal(JSON.stringify(w.offers),old);
});
test('Een echt tegenbod dat intussen vervalt kan niet met een nieuwe termijn worden hervat',()=>{
 const {w,t}=case44();
 const seller=w.teams.c0,p=seller.roster.at(-1);
 w.club=t.id;w.offers=[{id:p.id,owner:seller.id,bid:10,week17:.3,years:2,ask:30,expires:3,state:'counter'}];
 w.day=4;
 assert.equal(M.revisedBid(w,p.id,20),false);
 assert.equal(M.acceptCounter(w,p.id),false);
 assert.equal(t.cash,500);
});
test('Nieuw gemelde belangstelling of juist het wegvallen ervan maakt een eerdere afwijzing bespreekbaar',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c32;
 t.cash=3;t.roster.splice(2);
 w.teams={c0:{...w.teams.c0,roster:[]},c32:t};w.globe20.nations={};
 for(const p of t.roster)p.contract=2;
 R.recruitBetweenSeasons(w,()=>.999,true);
 const previous=new Set(t.quoted43.ids),original=D.aiDeal;
 for(const reason of ['zelfde','interesse','verlopen']){
  const next=JSON.parse(JSON.stringify(w)),copy=next.teams.c32;
  next.day=1;
  if(reason==='interesse')for(const id of previous)((next.follow28??={})[id]??={}).c0=3;
  if(reason==='verlopen')copy.quoted43.contacts44=copy.quoted43.ids.map(()=>'c0');
  const heard=new Set();
  D.aiDeal=(...args)=>{if(!args[3]&&previous.has(args[2].id))heard.add(args[2].id);return original(...args)};
  try{R.recruitBetweenSeasons(next,()=>.999,true)}finally{D.aiDeal=original}
  if(reason==='zelfde')assert.equal(heard.size,0);
  else assert.ok(heard.size>0,reason);
 }
});
test('Een vertrouwelijke rol bij de andere werkgever geeft geen eerdere toegang tot de scout',()=>{
 const {w,t}=case44(),seller=w.teams.c0,p=seller.roster.at(-1);
 p.mood17.recent=[];
 p.mood17.role=0;
 const low=R.signal42(w,p,seller),known=R.known42(w,t,p,seller);
 p.mood17.role=7;
 assert.equal(R.signal42(w,p,seller),low);
 assert.equal(R.known42(w,t,p,seller),known);
 p.mood17.recent=[1,1,1];assert.ok(R.signal42(w,p,seller)>low);
});
test('Hetzelfde aanvaarde tegenbod kan na intrekken van het mandaat niet worden uitgevoerd',()=>{
 const {w,t}=case44(),seller=w.teams.c0,p=seller.roster.at(-1);
 w.club=t.id;p.exit20=true;
 w.offers=[{id:p.id,owner:seller.id,bid:10,week17:.3,years:2,ask:30,expires:3,state:'counter'}];
 t.policy21={transfer:19};
 const old=JSON.stringify(w.offers);
 assert.equal(M.revisedBid(w,p.id,20),false);
 assert.equal(M.acceptCounter(w,p.id),false);
 assert.equal(JSON.stringify(w.offers),old);
 t.policy21.transfer=20;
 assert.equal(M.revisedBid(w,p.id,20),true);
 assert.equal(M.revisedBid(w,p.id,22),false);
 assert.equal(w.offers[0].bid,20);
});
test('Geen dubbele open aanvraag of tweede uitbetaling via aanvaarding na opslaan',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,p=w.free.find(x=>x.id==='pvjfsde-0');
 w.day=24;
 const initial=t.cash;
 assert.ok(M.offer(w,'free',p.id,0,3,0,undefined,undefined,{today14:true}));
 const copy=JSON.parse(JSON.stringify(w));
 assert.equal(M.offer(copy,'free',p.id,0,3,0,undefined,undefined,{today14:true}),false);
 assert.equal(copy.offers.length,1);assert.equal(copy.teams.c0.cash,initial);
 M.settleOffers(copy);M.settleOffers(copy);
 assert.equal(copy.teams.c0.roster.filter(x=>x.id===p.id).length,1);
 assert.equal(copy.teams.c0.cash,initial-6);assert.equal(copy.moves,1);
});
test('Na twee gewijzigde eindbiedingen is de opgegeven terugbeldatum bruikbaar zonder oud akkoord of andere biedbedragen',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,p=t.roster[0];
 p.contract=1;
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,D.fitRole(t,p)),{});
 const initial=A.snapshot(q,q.weekly);
 const offer=(extra,kind)=>A.respond(w,t,p,t.id,'offer',{...initial,weekly:initial.weekly+extra},kind);
 const a=offer(0,'final');
 assert.equal(a.phase,'agreed');
 assert.equal(offer(1,'final').disputes,1);
 assert.equal(offer(2,'package').phase,'closed');
 assert.equal(a.disputes,2);
 const other=JSON.parse(JSON.stringify(w)),copy=other.teams.c0,people=copy.roster[0];
 const resume=()=>A.respond(other,copy,people,t.id,'resume');
 other.day=a.retry-1;assert.equal(resume(),undefined);
 other.day++;
 const back=resume();
 assert.equal(back.phase,'counter');
 assert.equal(A.ready(other,copy,people,t.id,initial),false);
 assert.ok(!back.reply.match(/€|per week/));
 const result=A.respond(other,copy,people,t.id,'offer',{...initial,weekly:initial.weekly+3});
 assert.equal(result.phase,'agreed');
 assert.equal(result.round,4);
 assert.equal(result.log.length,5);
 assert.equal(A.validate(other),true);
 assert.equal(copy.cash,t.cash);
 assert.equal(people.contract,1);
});
test('Pauzeren vlak vóór de vervaldag levert geen stille verlenging op, na afloop volgt nieuw overleg',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0,p=t.roster[0];p.contract=1;
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,D.fitRole(t,p)),{});
 const x=A.snapshot(q,q.weekly);
 const a=A.respond(w,t,p,t.id,'offer',x);
 const until=a.until;
 w.day=until-1;
 A.respond(w,t,p,t.id,'pause');
 assert.equal(A.respond(w,t,p,t.id,'resume').until,until);
 w.day=until+1;
 assert.equal(A.stage(w,a),'expired');
 assert.ok(A.respond(w,t,p,t.id,'resume').until>w.day);
 assert.equal(A.ready(w,t,p,t.id,x),false);
});
test('Eén zomer met twee getekende voorcontracten, een pensioen, huurterugkeer en een onbenutte koopoptie',()=>{
 const w=structuredClone(sample),t=w.teams.c1,s=w.teams.c3;
 w.day=131;t.roster.splice(3);
 const [rent,stay,other]=t.roster,[back,arrive,retire]=s.roster;
 for(const p of [stay,other,rent,back])p.contract=3;
 rent.loan={owner:s.id,year:w.year,start:1,option:20,share:.5,paused17:{...rent.mood17}};
 back.loan={owner:t.id,year:w.year,start:1,option:25,share:.75,paused17:{...back.mood17}};
 L.loanChange22(w);
 const agreed=[arrive,retire];
 w.summer42=agreed.map(p=>{
  p.contract=1;
  return {id:p.id,name:p.name,from:s.id,to:t.id,weekly:3,years:3,signing:7,fee:0,role:4,year:w.year,summer42:true};
 });
 const ids=rows=>rows.map(x=>x.id).sort();
 const plan=R.registration43(w,t);
 assert.equal(plan.available,5);
 assert.deepEqual(ids(plan.players),ids([stay,other,back,arrive,retire]));
 assert.deepEqual(ids(plan.options),ids([rent,back]));
 const before=t.cash;
 w.day=172;L.returnLoans(w,null,true);L.returnLoans(w,null,true);
 for(const p of agreed)s.roster.splice(s.roster.indexOf(p),1);
 D.retire20(w,retire,s);
 arrive.prior20={club:s.id,year:w.year};w.free.push(arrive);
 w.year++;w.day=0;
 M.arrivePre42(w);M.arrivePre42(w);
 const actual=R.registration43(w,t);
 assert.equal(actual.missing,1);
 assert.deepEqual(ids(actual.players),ids([stay,other,back,arrive]));
 assert.equal(t.cash,before);
 assert.equal(w.globe20.retired.filter(x=>x[0]===retire.id).length,1);
 assert.equal(s.roster.filter(x=>x.id===rent.id).length,1);
 assert.equal(w.moves,1);assert.equal(M.summers42(w,t).weekly,0);
 assert.equal(M.agreement14(w,retire),null);
 assert.equal(M.agreement14(w,arrive),null);
});
test('Een bevoegde externe werkgever telt alleen mee zolang de huidige club nog kan verkopen',()=>{
 const w=structuredClone(sample),seller=w.teams.c0,buyer=w.teams.c1,p=seller.roster.at(-1);
 const bid={id:p.id,from:seller.id,to:'extBRA',fee:4,weekly:3,years:2,sign:0,authorized:true,year:w.year,due:2,day:0};
 w.crossBids42=[bid];
 assert.equal(D.agent28(w,buyer,p).alternative,3);
 bid.authorized=false;assert.equal(D.agent28(w,buyer,p).alternative,0);
 bid.authorized=true;
 w.forward14=[{id:p.id,from:seller.id,to:'c2',fee:4,weekly:3,years:2,signing:0,start:164}];
 assert.equal(D.canRelease11(w,seller,p),false);
 assert.equal(D.agent28(w,buyer,p).alternative,0);
});
test('Een oude buitenlandse bieding via een eerdere werkgever bepaalt geen nieuwe beslisdag en blokkeert geen verkoop',()=>{
 for(const stale of ['indienen','laden','omgekeerd']){
  const w=structuredClone(sample),buyer=w.teams.c0,seller=B.employer42(w,'extBRA'),p=seller.roster[0];
  const before=buyer.cash=500000;
  const q=B.contract42(w,buyer,seller,p),fee=B.quote42(w,seller,p,buyer).ask;
  const bid={fee,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years};
  const old={id:p.id,from:'c1',to:'extBEL',year:w.year,day:0,due:1,authorized:true,...bid};
  w.day=1;
  if(stale==='indienen')w.crossBids42=[old];
  const result=B.submit42(w,buyer,seller,p,bid);
  assert.equal(result.reason,'');
  assert.ok(result.due>w.day);
  if(stale!=='indienen'){
   old.due=result.due;
   if(stale==='laden')w.crossBids42.unshift(old);
   else w.crossBids42.push(old);
  }
  w.day=result.due;
  const copy=JSON.parse(JSON.stringify(w));
  B.settle42(copy);B.settle42(copy);
  assert.equal(copy.moves,1,stale);
  assert.equal(copy.teams.c0.roster.filter(x=>x.id===p.id).length,1);
  assert.equal(copy.teams.c0.cash,F.round9(before-fee-bid.sign));
  assert.equal(copy.foreignFlows42.length,1);
 }
});
test('Een vervallen verkooprecht is ook bij een buitenlands verzoek geen toestemming van de manager',()=>{
 const w=structuredClone(sample),s=w.teams.c0,p=s.roster.at(-1);
 const bid={id:p.id,from:s.id,to:'extBRA',fee:4,weekly:3,years:2,sign:0,authorized:false,year:w.year,due:2,day:0};
 w.crossBids42=[bid];
 w.forward14=[{id:p.id,from:s.id,to:'c2',fee:4,weekly:3,years:2,signing:0,start:164}];
 assert.equal(B.decide42(w,p.id,bid.to,true),false);
 assert.equal(bid.authorized,false);
 assert.equal(B.decide42(w,p.id,bid.to,false),true);
 assert.equal(w.crossBids42.length,0);
});
test('De risicoafweging bij een jaartekort gebruikt dezelfde eerste loonronde als de zichtbare groepsraming',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c32;
 t.roster.splice(2);for(const p of t.roster)p.contract=1;
 t.roster[0].week17+=.499;
 const offers=w.free.slice(0,3).map((p,i)=>({p,seller:null,fee:0,deal:{weekly:.3,years:1,fee:2,willing:true},fit:4,due:i}));
 const pay=F.shortTerm42(w,t);
 assert.equal(pay.total,3.42);assert.equal(F.payCoverage42(w,t,pay),1.42);
 t.cash=8.599;
 const short=R.package44(w,t,offers);
 assert.equal(short.room,-.001);assert.ok(!short.ok);
 t.cash=8.6;
 const enough=R.package44(w,t,offers);
 assert.equal(enough.firstPay,.6);
 assert.equal(enough.room,0);
 assert.equal(enough.cash,-1.015);
 assert.ok(enough.ok,enough.reason);
 assert.match(enough.warning,/Risico op een tekort/);
 assert.ok(!R.package44(w,t,offers.map(o=>({...o,due:0}))).ok);
 assert.equal(t.cash,8.6);assert.equal(t.roster.length,2);
});
