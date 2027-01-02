import {test} from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
import {voorKasduur49} from './startkas49.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_news:N,ui_desk:B}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_deals:D,world_incoming:I,world_market:M,world_recruitment:R,core_players:Q,world_finance:F,talent29:Y}=await engine();
const sample = C.createWorld('c23',23901);
const earlier=voorKasduur49(C,F,'c23');
function buy(id='c219',source=sample){
 const w=structuredClone(source),t=w.teams[id];
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 w.day=1;
 const d=D.office42(w,t);
 return {w,t,d};
}
function receipt(id,source=sample){
 const start=buy(id,source),{w,t,d}=start;
 const p=t.roster.filter(x=>!x.loan&&D.canRelease11(d,t,x)).sort((x,y)=>Q.overall(y)-Q.overall(x))[0];
 // Pick the first club willing and able to back this offer. The buyer's
 // scout may decline even before Beerschot has a decision to make.
 const bids=Object.values(w.teams).filter(x=>x!==t&&x.id!==w.club);
 let deal,b;
 for(const buyer of bids){
  const q=D.aiDeal(w,buyer,p,t,100,0,{},100,R.report9(w,buyer,p));
  if(!q||!D.response42(w,buyer,p,q,q.weekly).agreed||!M.permitBid11(w,buyer,100,q.fee,q.weekly).ok)continue;
  deal=q;b=buyer;break;
 }
 assert.ok(b&&deal);
 console.log('Bieder',b.name,p.name,deal.weekly,deal.years);
 I.submit28(w,b,{seller:t,p,deal,fee:100});
 const quote=M.saleQuote(d,p.id);
 assert.ok(quote);
 return {...start,b,p,quote};
}

test('Beerschot. Advies is vrijblijvend, een afgeronde verkoop blijft bij het juiste kantoor. Risico volgt de gespeelde wedstrijden',async()=>{
 const {w,t,d,b,p,quote}=receipt(),plan=t.policy21;
 const before=Q.quality(t),relation=plan.relation,employer=w.teams[w.club],initial=structuredClone(employer);
 assert.equal(p.name,'Wilfried Mayele');
 assert.match(D.talkOwner21(w,t,'sale',p.id),/eerst een vervanger/);
 assert.equal(plan.relation,relation,'Een vraag om advies is geen verkoop.');
 assert.ok(D.saleAdvice31(d,t,p.id));
 assert.ok(!D.saleAdvice31(w,t,t.roster.find(a=>a!==p).id));
 assert.ok(!D.saleAdvice31(w,employer,p.id));
 assert.equal(I.acceptInterest(d,0,{...quote,price:quote.price+1}),false);
 assert.equal(plan.relation,relation);
 assert.ok(!plan.loss31);
 assert.ok(S.validWorld(w));
 if(process.env.SSL_OWNER31)writeFileSync(process.env.SSL_OWNER31,JSON.stringify({format:'ssl-backup-1',w}));
 const money=t.cash;
 assert.ok(I.acceptInterest(d,0,quote));
 assert.equal(t.cash,money+quote.price);
 assert.ok(!t.roster.includes(p)&&b.roster.includes(p));
 assert.equal(I.acceptInterest(d,0,quote),false);
 assert.equal(plan.loss31.before,before);
 assert.equal(plan.loss31.after,Q.quality(t));
 assert.equal(plan.loss31.affected,0);
 assert.ok(plan.relation<relation);
 assert.ok(plan.wanted);
 assert.match(plan.request,/vervanger/);
 assert.equal(D.saleAdvice31(d,t,p.id),null);
 assert.deepEqual(employer,initial);
 assert.ok(S.validWorld(w));
 const changed=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 const active=changed.teams[t.id],office=active.policy21;
 assert.deepEqual(office.loss31,plan.loss31);
 const game=changed.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 changed.day=game.day;
 assert.ok(C.simulateFixture(changed,game,true));
 assert.equal(office.loss31.affected,1);
 assert.equal(office.loss31.player,p.name);
 const noSale=structuredClone(changed),other=noSale.teams[t.id];
 delete other.policy21.loss31;
 for(const [world,team] of [[changed,active],[noSale,other]]){
   team.policy21.goal='Tophelft';
   D.ownerYear21(world,team,{place:8,next:1,division:1});
   assert.equal(team.policy21.review.ok,false);
   assert.ok(!team.policy21.loss31);
 }
 console.log('Advies',t.name,p.name,before,Q.quality(t),relation,plan.relation,'afsluiting',office.review,other.policy21.review);
 assert.equal(office.review.affected,1);
 assert.ok(office.review.change>other.policy21.review.change);
});

test('Instemming, geen overleg of een andere trainer veroorzaken geen verzonnen conflict',()=>{
 for(const id of ['c19','c219']){
  const {w,t,d,p,quote}=receipt(id),before=t.policy21.relation;
  if(id==='c19')assert.match(D.talkOwner21(w,t,'sale',p.id),/kan volgens mij weg/);
  assert.ok(I.acceptInterest(d,0,quote));
  assert.equal(t.policy21.relation,before);
  assert.ok(!t.policy21.loss31);
 }
 // The opening ledgers changed in opposite directions. Test both
 // affordability outcomes for each club without changing the ledger.
 for(const source of [earlier,sample])for(const id of ['c219','c9']){
  const {w,t,p}=receipt(id,source);
  assert.match(D.talkOwner21(w,t,'sale',p.id),/eerst een vervanger/);
  const coach=t.boss20.id,opening=t.cash;
  if((source===earlier)===(id==='c9')){
   assert.match(D.ownerDismiss21(w,t),/afkoopsom past niet/);
   assert.equal(t.cash,opening);assert.equal(t.boss20.id,coach);assert.ok(D.saleAdvice31(w,t,p.id));
   assert.match(D.ownerFund21(w,t,'inject',2000),/eigen vermogen/);
   assert.equal(t.cash,opening+2000);
  }
  assert.match(D.ownerDismiss21(w,t),/beëindigd/);
  assert.notEqual(t.boss20.id,coach);
  assert.ok(!D.saleAdvice31(w,t,p.id));
  assert.ok(!t.policy21.loss31);
 }
});

for(const source of [earlier,sample])test('Mandaat, beleidsgrens en aflossing. Een getekende afspraak blijft geldig en de hoofdsponsor heeft een eigen opdracht · '+(source===earlier?'vorige kas':'huidige kas'),()=>{
 const {w,t,d}=buy('c95',source);
 C.academy14.open(w);
 const youth=Y.list(w,t)[0],coach=t.boss20.id;
 assert.ok(t.boss20&&!t.boss20.caretaker21);
 assert.ok(!Y.delegated42(w,t));
 assert.ok(Y.delegate42(w,t,true));
 F.sponsorAction42(w,t,'delegate',t.id);
 assert.ok(t.policy21.sponsorMandate);
 const request={transfer:0,cap:0,style:.5,focus:'aim',goal:'Opbouwen'};
 const contracts=t.roster.map(x=>[x.id,x.week17,x.contract]);
 assert.match(D.ownerStrategy21(w,t,request),/Kaders/);
 assert.ok(!D.withinOwner21(t,1,1,d,true));
 assert.ok(D.withinOwner21(t,1,1,d));
 assert.deepEqual(t.roster.map(x=>[x.id,x.week17,x.contract]),contracts);
 assert.match(D.ownerDismiss21(w,t),/beëindigd/);
 assert.notEqual(t.boss20.id,coach);assert.ok(!Y.delegated42(w,t));
 assert.ok(!Y.delegate42(w,t,true));
 assert.ok(t.policy21.sponsorMandate);
 assert.ok(!Y.authorized42(w,t,t));
 assert.ok(!youth?.race29?.offers?.some(o=>o.club===t.id));
 F.sponsorAction42(w,t,'revoke',t.id);
 assert.ok(!t.policy21.sponsorMandate);
 const funds=t.cash,wealth=w.private21.cash;
 assert.ok(D.ownerFund21(w,t,'inject',50));
 assert.equal(t.cash,funds+50);
 assert.equal(w.private21.cash,wealth-50);
 // Apply the real bank ceiling to the current payroll. A rejected
 // application cannot create a liability or block a valid new loan.
 const limit=F.credit9(w,t);
 if(source===sample){
  assert.equal(limit,0);
  const oldDebt=t.debt20;
  assert.match(F.borrow9(w,t,20),/Krediet niet/);
  assert.equal(t.cash,funds+50);
  assert.equal(t.debt20,oldDebt);
  assert.equal(w.private21.cash,wealth-50);
  assert.ok(S.validWorld(w));
  return;
 }
 assert.ok(limit>=20);
 assert.match(F.borrow9(w,t,limit+1),/Krediet niet/);
 assert.equal(t.cash,funds+50);
 const reserve=structuredClone(w),company=reserve.teams[t.id];
 assert.match(F.borrow9(reserve,company,20),/Lening ontvangen/);
 assert.equal(company.cash,funds+70);
 assert.equal(company.debt20,20);
 assert.match(D.ownerFund21(reserve,company,'debt',10),/aflossing/);
 assert.equal(company.cash,funds+60);
 assert.equal(company.debt20,10);
 assert.equal(reserve.private21.cash,wealth-50);
 assert.ok(S.validWorld(reserve));
 assert.ok(S.validWorld(w));
});

test('Eigenaarsbesluit en sportieve verantwoordelijkheid zijn gescheiden. Het nieuws meldt uitsluitend de voltooide overname',()=>{
 const {w,t}=buy(),p=t.policy21;
 const articles=N.events(w).filter(x=>x.teams.includes(t.id)&&x.title.includes('meerderheidsaandeelhouder'));
 assert.equal(articles.length,1);
 assert.equal(articles[0].date,0);
 assert.equal(articles[0].link,'clubview:'+t.id);
 p.goal='Opbouwen';
 t.cash=-1;
 const before=p.relation;
 D.ownerYear21(w,t,{place:4,next:t.division,division:t.division});
 assert.equal(p.review.ok,false);
 assert.equal(p.review.change,0);
 assert.equal(p.relation,before);
});

test('Op de beslisdag van de jeugdspeler blijft een ingetrokken opdracht uitsluitend bij de eigenaar, ook na een trainerswissel en herladen',async()=>{
 const {w,t}=buy('c95');
 C.academy14.open(w);
 const p=Y.list(w,t).find(x=>x.id==='p1gmrbub-1');
 assert.ok(p);
 t.cash=2479;
 assert.ok(Y.delegate42(w,t,true));
 assert.equal(Y.offer(w,t,t,p,5.75,2,true),'');
 w.day=p.race29.due;
 for(const revoke of [true,false]){
  const trial=structuredClone(w),club=trial.teams[t.id];
  if(revoke)assert.ok(Y.delegate42(trial,club,false));
  assert.match(D.ownerDismiss21(trial,club),/beëindigd/);
  assert.ok(!Y.delegated42(trial,club));
  const saved=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:trial}))).w;
  const team=saved.teams[t.id],player=Y.list(saved,team).find(x=>x.id===p.id);
  assert.ok(Y.pending42(saved,team,player));
  const n=saved.news[0];
  assert.equal(n.office32,t.id);
  assert.ok(B.letter(saved,n).includes('office42:Jeugd:'+p.id));
  const initial=team.cash;
  const manager=team.boss20.id;
  assert.ok(S.validWorld(saved));
  Y.finishReplies42(saved);
  assert.equal(team.cash,initial);
  assert.ok(!team.roster.includes(player));
  assert.equal(team.boss20.id,manager);
  assert.ok(S.validWorld(saved));
 }
 const bound=structuredClone(w),own=bound.teams[t.id],pupil=Y.list(bound,own).find(x=>x.id===p.id);
 assert.ok(Y.conclude(bound,own,pupil));
 assert.ok(own.roster.includes(pupil));
 const terms=[pupil.contract,pupil.week17];
 assert.ok(Y.delegate42(bound,own,false));
 assert.match(D.ownerDismiss21(bound,own),/beëindigd/);
 assert.ok(own.roster.includes(pupil));
 assert.deepEqual([pupil.contract,pupil.week17],terms);
 assert.ok(S.validWorld(bound));
});
