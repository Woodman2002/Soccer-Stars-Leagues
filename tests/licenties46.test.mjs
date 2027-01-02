import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F,world_deals:D,world_licence:V,world_competitions:K,
 world_market:M,ui_licensing:L}=await engine('ui/game.js','ui/month.js');
const trainer=C.createWorld('c0',23901);
// Alleen de oorspronkelijke N.E.C.-lasten bieden hier ruimte voor de getoonde regeling.
const neutral=oudeBeginstand(23901,null);
const plain=html=>html.replace(/<[^>]+>/g,' ').replace(/&nbsp;|\s+/g,' ').trim();
const audit=(w,t)=>JSON.stringify([t,w.private21,w.owner21,w.decisions11,w.globe20.bills,w.news]);
function report(w,t){
 const before=audit(w,t),q=V.report11(w,t),html=L.clubReport11(w,t);
 assert.equal(audit(w,t),before,'Het openen van het rapport mag de club niets laten tekenen, betalen of verliezen.');
 assert.doesNotMatch(html,/undefined|NaN|Infinity|Invalid Date/);
 const lead=html.match(/<([a-z0-9]+)\b[^>]*class="[^"]*\bbesluit46\b[^"]*"[^>]*>/i);
 assert.ok(lead,'Ontbrekende samenvatting bovenaan het licentiescherm');
 // Only read the actual summary, including nested divs. The explanatory
 // text lower down mentions other measures that are not active today.
 let depth=0;
 const tail=html.slice(lead.index);
 for(const tag of tail.matchAll(new RegExp('</?'+lead[1]+'\\b[^>]*>','gi'))){
  depth+=tag[0].startsWith('</')?-1:1;
  if(depth===0){
   const summary=tail.slice(0,tag.index+tag[0].length);
   return {html,summary,text:plain(summary),all:plain(html),q};
  }
 }
 assert.fail('De samenvatting is niet afgesloten.');
}
function restrictions(t,level=6){
 t.watch11={level,action:['ok','watch','warning','plan','oversight','limit','ban'][level],
  ban:level>=6,started:84,sinceYear:1,initial:20,lateYear:1,lateDay:84,
  deadline:level>=3?112:0,deficit:0,shortfall:20,reserve:6};
}
function troubled(id='c0'){
 const w=structuredClone(trainer),t=w.teams[id];
 w.day=84;t.cash=-17;t.playerDue11=3;
 restrictions(t);
 return {w,t};
}
test('L46.1 Een min van €200.000 met tijdige gedekte ontvangst geeft geen direct betalingsprobleem',()=>{
 const w=structuredClone(trainer),t=w.teams.c0;
 for(const p of t.roster){p.week17=.1;p.contract=2}
 t.roster[0].contract=1;t.debt20=0;
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);w.day=21;
 t.cash=-200;w.teams.c1.cash=10000;
 w.globe20.bills=[{year:w.year,day:22,to:'c1',from:t.id,amount:1000}];
 const {q,text,all}=report(w,t);
 assert(q.liquidity44.backed);assert.equal(q.arrears,0);assert.equal(q.uncovered,0);
 assert.match(text,/Roodstand gedekt/i);assert.doesNotMatch(all,/Direct tekort/i);
 assert.match(all,/Eerste minstand in de raming.*26 jul 2026.*200\.000/i);
 assert.match(all,/Een minstand is geen betalingsachterstand/i);
 assert.match(all,/Zonder nog te innen transfertermijnen en extra kredietruimte/i);
 assert.doesNotMatch(all,/Eerste verwachte tekort/i);
 // A positive balance does not prove that the same bill in reverse can be paid.
 t.cash=500;Object.assign(w.globe20.bills[0],{to:t.id,from:'c1',amount:10000});
 const red=report(w,t);
 assert(!red.q.liquidity44.backed);assert(red.q.liquidity44.shortage>9000);
 assert.doesNotMatch(red.text,/Roodstand gedekt/i);
});
test('L46.2 Sportieve straf en actueel verbod blijven apart, de echte zitting krijgt voorrang boven de richtdatum',()=>{
 const {w,t}=troubled();
 t.licence={year:1,action:'points',points:2,ban:true,years:1};
 t.deadline22={year:1,day:105};
 const {q,text}=report(w,t);
 assert.equal(q.action,'points');assert(q.ban);
 assert.match(text,/aftrek.*2 competitiepunt/i);
 const notice=plain(L.notice(w,t));
 assert.match(notice,/Loonachterstand.*3\.000.*Nieuwe beoordeling.*dag 105/);
 assert.match(text,/Transferverbod/i);assert.match(text,/Nieuwe beoordeling/i);
 assert.match(text,/dag 105\b/i);assert.doesNotMatch(text,/Streefdatum|dag 112\b/i);
 // A settled restriction cannot erase two points already deducted.
 t.cash=10000;F.settlePlayers11(w,t);assert(V.recheck44(w,t));
 const restored=report(w,t);
 assert.equal(restored.q.points,2);assert(!restored.q.ban);
 assert(!t.deadline22);assert.doesNotMatch(restored.text,/dag 105\b/i);
});
test('L46.3 Herstelplan met alleen een richtdatum belooft geen automatische afloop',()=>{
 const {w,t}=troubled();
 restrictions(t,3);
 const {q,text}=report(w,t);
 assert.equal(q.deadline,112);assert(!t.deadline22);
 assert.match(text,/Streefdatum/i);assert.match(text,/dag 112\b/i);
 assert.match(text,/niet vanzelf|niet automatisch/i);
 assert.doesNotMatch(text,/(?:je (?:gaat|bent)|de club gaat|wordt) (?:dan )?automatisch (?:failliet|opgeheven)|(?:verbod|herstelplan) vervalt (?:dan|op)|failliet op dag 112/i);
});
test('L46.4 Een waarschuwing zonder achterstand laat de gewone financieringstoets intact',()=>{
 const {w,t}=troubled();
 restrictions(t,2);t.cash=10000;t.playerDue11=0;
 const {q,text,all}=report(w,t);
 assert.equal(q.level,2);assert(!q.restricted);assert(!q.ban);
 assert.equal(q.maxFee,null);assert.equal(q.maxWage,null);
 assert(V.permit11(w,t,'transfer',1,1).ok);
 assert.match(text,/waarschuwing/i);
 assert.match(text,/geen extra uitgavenlimiet/i);
 assert.doesNotMatch(text,/Streefdatum|Transferverbod|Nieuwe beoordeling.+dag 105/i);
 assert.doesNotMatch(all,/Extra jaarloon toegestaan|Ruimte voor transfers/);
});
test('L46.5 Het openbare rapport van een andere club zonder open emissie geeft geen knoppen voor ingrepen',()=>{
 const {w,t}=troubled('c5');t.issue11={year:w.year};
 assert(!D.controls42(w,t));assert(!D.issue11(w,t));
 const {html,text,summary}=report(w,t);
 assert.match(text,/Transferverbod/i);
 assert.doesNotMatch(summary,/<button\b|data-act=/i);
 const actions=Array.from(html.matchAll(/data-act="([^"]+)"/g),x=>x[1]);
 assert.deepEqual(actions.filter(x=>x!=='toezicht11:history:c5'),[]);
});
test('L46.6 Alleen de actieve eigenaar met een meerderheid kan het bankvoorstel voorleggen aan de club',()=>{
 for(const stake of [0,50,51]){
  const w=structuredClone(neutral),t=w.teams.c5;
  if(stake){
   const price=D.shareQuote22(w,t,stake).ask;
   assert(D.payPrivate21(w,price+60,'Eerdere arbeid','c1'));
   assert.match(D.tradeOwner21(w,t,stake,price),/Je bezit nu/);
  }
  const owner=stake>50;
  assert.equal(!!F.human9(w,t),owner);
  w.day=3;t.cash=-3;
  F.sponsorAction42(w,t,'search',null,0,!owner);
  assert.match(F.sponsorAction42(w,t,'sign',0,0,!owner),/tekent/);
  assert(F.agree11(w,t).ok);
  assert.equal(V.agree11(w,t).ok,owner);
  const {html}=report(w,t);
  assert.equal(html.includes('toezicht11:quote:c5'),owner);
  assert.equal(html.includes('go15:Eigendom:Organisatie'),owner);
  if(owner){
   const accepted=V.agree11(w,t,true);assert(accepted.ok);
   assert.equal(t.cash,0);assert.equal(t.debt20,3);
   assert.doesNotMatch(report(w,t).html,/toezicht11:quote:c5/);
  }
 }
});
test('L46.7 Bedragen bij plan, verscherpt toezicht en uitgavenbeperking gelden ook voor termijnen en verlenging',()=>{
 const {w,t}=troubled();
 t.cash=100;t.playerDue11=0;
 const p=t.roster[0];p.contract=1;p.week17=.75;
 for(const level of [3,4,5]){
  restrictions(t,level);
  const {q,text}=report(w,t);
  assert(!q.ban&&q.restricted);
  assert.match(text,/eerste profcontract voor een eigen jeugdspeler/);
  assert.equal(q.maxFee,level===5?0:94);
  assert.equal(q.maxWage,level===3?94:0);
  assert.equal(V.permit11(w,t,'transfer',1,0).ok,level<5);
  assert.equal(V.permit11(w,t,'transfer',0,.001).ok,level===3);
  assert.equal(V.permit11(w,t,'loan',0,0).ok,true);
  assert.equal(V.permit11(w,t,'renew',0,-1).ok,true);
  assert.equal(V.permit11(w,t,'renew',.001,0).ok,level<5);
  assert.equal(V.permit11(w,t,'project',0,0).ok,level===3);
  if(level===3){
   assert.match(text,/samen/i);
   assert(V.permit11(w,t,'transfer',93,1).ok);
   assert(!V.permit11(w,t,'transfer',93,1.001).ok);
  }else if(level===4){
   assert.match(text,/geen extra loon/i);
   assert.doesNotMatch(text,/geen (?:nieuwe )?koopsom/i);
  }else{
   assert.match(text,/koopsom/i);assert.match(text,/tekengeld/i);assert.match(text,/extra loon/i);
   assert(!D.renewPermit11(w,t,p,1,.75).ok);
   assert(!D.renewPermit11(w,t,p,0,.751).ok);
   // Delaying the whole invoice cannot bypass the actual fee cap.
   assert(!M.permitBid11(w,t,2,0,0,false,false,2).ok);
   assert(!M.permitBid11(w,t,0,1,0).ok);
  }
 }
});
test('L46.8 Gedekte roodstand sluit een beschikbare regeling voor de eigenaar niet af',()=>{
 const w=structuredClone(neutral),t=w.teams.c5;
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);w.day=21;
 w.teams.c1.cash=10000;
 w.globe20.bills=[{year:w.year,day:22,to:'c1',from:t.id,amount:1000}];
 const price=D.shareQuote22(w,t,51).ask;
 assert(D.payPrivate21(w,price+60,'Eerdere arbeid','c1'));
 assert.match(D.tradeOwner21(w,t,51,price),/Je bezit nu/);
 t.cash=-50;
 const offer=V.agree11(w,t);
 assert(offer.ok);assert.equal(offer.amount,50);
 const {q,text,html}=report(w,t);
 assert(q.liquidity44.backed);assert.equal(q.level,0);
 assert.equal(q.liquidity44.shortage+q.arrears+q.deficit,0);
 assert.match(text,/Roodstand gedekt/i);assert.doesNotMatch(text,/Direct tekort/i);
 assert.match(html,/data-act="toezicht11:quote:c5"/);
 assert.equal(t.cash,-50);assert(!t.arrangement11);
});
test('L46.9 Ochtendcontrole, werkelijke beoordeling en jaarzitting zijn afzonderlijke momenten',()=>{
 const {w,t}=troubled();
 assert.match(report(w,t).text,/weekcontrole.*dag 84\b/i);
 w.prepared=w.day;
 assert.match(report(w,t).text,/weekcontrole.*dag 91\b/i);
 t.deadline22={year:1,day:105};
 assert.match(plain(L.notice(w,t)),/Nieuwe beoordeling.*dag 105\b/i);
 t.deadline22={year:1,day:172};
 const {text}=report(w,t);
 assert.match(text,/dag 172\b/i);assert.match(text,/jaarafsluiting/i);
 t.deadline22={year:0,day:105};
 assert.doesNotMatch(report(w,t).text,/Nieuwe beoordeling.*dag 105\b/i);
 assert.doesNotMatch(plain(L.notice(w,t)),/Nieuwe beoordeling.*dag 105\b/i);
});
test('L46.10 Historische zitting vermeldt de erkende dekking inclusief het uitvoerbare deel van de biedingen',()=>{
 const {w,t}=troubled();
 // The ruling in herstel-biedingen44 B1 accepted 940 of property and
 // 100 of a total 1572 of player assets. No transfer was completed.
 const review43={annual:true,shortfall:1000,near:0,credit:0,property:940,players:1572,
  receipts:0,total:2512,finalShortfall:1000,stalled44:true,supported44:100,eligible44:1040};
 t.licence={year:w.year,action:'drop',years:3,shortfall:1000,ban:true,review43};
 const amount=()=>report(w,t).all.match(/Mogelijke dekking\s+€\s*([\d.]+)/i)?.[1];
 assert.equal(amount(),'1.040.000');
 assert.match(report(w,t).all,/Daarvan meegeteld door een haalbaar bod.*100\.000/);
 // Older histories did not yet record evidence of a sale at the hearing.
 delete review43.eligible44;delete review43.supported44;
 assert.equal(amount(),'940.000');
 assert.doesNotMatch(report(w,t).all,/Daarvan meegeteld door een haalbaar bod/);
 review43.stalled44=false;
 assert.equal(amount(),'2.512.000');
});
test('L46.11 Een jeugdspeler zonder tekengeld mag vanaf het herstelplan geen eerste profcontract krijgen',async()=>{
 const {world_career:career,talent29:Y}=await engine();
 for(const club of ['c4',null]){
  const sample=career.createWorld(club,23901);
  sample.day=1;career.academy14.open(sample);sample.day=2;
  for(const level of [0,2,3,4,5,6]){
   const w=structuredClone(sample),t=w.teams.c4,p=Y.list(w,t).find(x=>x.id==='p1nwhy4n-1');
   if(level){
    restrictions(t,level);
    Object.assign(t.watch11,{started:1,lateDay:1,deadline:level>=3?29:0});
   }
   const q=Y.ask(w,t,t,p,.208,1),cash=t.cash;
   assert(q.accept);assert.equal(q.fee,0);assert.equal(q.weekly,.208);
   assert.match(Y.offer(w,t,t,p,0,1,!club),/weekloon/i);
   const reason=Y.blocked(w,t,t,p,q);
   assert.equal(Y.offer(w,t,t,p,q.weekly,q.years,!club),reason);
   if(level>=3){
    assert.match(reason,/financiële problemen/i);
    assert(!p.race29);
   }else{
    assert.equal(reason,'');
    assert.equal(p.race29.offers[0].fee,0);
    assert.equal(p.race29.offers[0].weekly,.208);
   }
   assert.equal(t.cash,cash);
  }
 }
});
test('Oudere doorstart behoudt de oorspronkelijke kalender in het openbare en het eigen rapport',()=>{
 const w=structuredClone(trainer);
 w.year=2;w.lastAug16=1;
 w.history=[{year:1,aug16:true}];
 w.estates22=['c0','c1'].map(id=>({id,name:'Kalenderproef',day:17,year:1,closed:false,loan:3,
  unpaid:3,unpaidCoach:0,unpaidPlayers11:0,debt:0,received:0,liquidation:0}));
 for(const x of w.estates22){
  assert.match(L.estate11(x,w),/Doorstart · S1 · 22 aug/);
  const html=L.clubReport11(w,w.teams[x.id]);
  assert.match(html,/Kalenderproef · Doorstart · S1 · 22 aug/);
  assert.doesNotMatch(html,/Kalenderproef · Doorstart · S1 · 22 jul/);
 }
});
