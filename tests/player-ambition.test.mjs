// Isoleer het niveauverlies door ook expliciet de eerder afgesproken rol te bieden.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_deals:D,world_career:C,world_finance:F,world_prices:P,world_market:M,world_loans:L,world_player_dialogue:A,core_players:Q}=await engine();
const room=D.relations21;
const play=(id='c0',seed=123)=>C.createWorld(id,seed);

// These fixtures vary one contract or the final licence outcome. They do
// not play a league season and cannot estimate the incidence of relegation.
test('Een divisie lager kan tot een vertrekwens leiden. Zonder akkoord blijven loon, spelers en kwaliteit intact',()=>{
 for(const seed of [123,555]){
  const w=play('c0',seed),t=w.teams.c0;
  const squad=t.roster.map(p=>[p.id,p.week17,p.contract,Q.overall(p)]);
  const opening=t.cash;
  t.division=1;
  D.movement11(w,t,{division:0});
  assert.deepEqual(t.roster.map(p=>[p.id,p.week17,p.contract,Q.overall(p)]),squad);
  assert.equal(t.cash,opening);
  const leaving=t.roster.filter(p=>p.mood17.request==='Transfer');
  assert.ok(leaving.length&&leaving.length<t.roster.length);
  for(const p of leaving){
   assert.equal(D.retention20(w,t,p).exit,true);
   const deal=D.proposal(w,t,p,t,4);
   assert.equal(deal.willing,false);
   const sameRole=D.proposal(w,t,p,t,4,p.mood17.role);
   assert.equal(sameRole.willing,false);
   assert.match(sameRole.reason,/hoger niveau/);
   assert.equal(D.renewPlan20(w,t,p,D.retention20(w,t,p)),undefined);
  }
  const p=leaving[0];
  p.contract=2;
  const quote=M.renewalTerms(w,p.id,4,undefined,999);
  assert.equal(quote.accept,false);
  assert.equal(M.renew(w,p.id,4,undefined,999),false);
  assert.equal(p.contract,2);
  assert.equal(t.cash,opening);
  assert.equal(w.moves,0);
  assert.ok(t.roster.some(x=>D.proposal(w,t,x,t,3).willing));
 }
});

test('Geen monetaire compensatie of niveauverlies bij promotie, wel meer sportieve interesse bij hetzelfde aanbod',()=>{
 const w=play(),t=w.teams.c0;
 const candidates=w.free;
 const skill=Q.quality(t),cash=t.cash;
 const interested=()=>candidates.filter(p=>D.proposal(w,t,p,null,3)?.willing);
 t.division=3;
 const lower=interested();
 t.division=0;
 const higher=interested();
 assert.ok(lower.length>0&&higher.length>lower.length);
 assert.ok(higher.some(p=>!lower.includes(p)&&D.proposal(w,t,p,null,3).willing));
 assert.equal(Q.quality(t),skill);
 assert.equal(t.cash,cash);
});

test('Clublozen wegen het competitieniveau zelf. Een harde eis blijft gelden bij een hoog loon',()=>{
 const w=play(),t=w.teams.c0;
 t.division=3;t.cash=1000000;
 const open=new Set(),strict=[];
 for(const p of w.free){
  const wish=D.league41(w,t,p,null),q=D.proposal(w,t,p,null);
  if(q.willing)open.add(wish.label);
  if(!wish.hard)continue;
  assert.equal(q.willing,false);
  assert.match(q.reason,/competitieniveau/);
  assert.match(D.agent28(w,t,p).priority,/competitieniveau/);
  assert.equal(M.offer(w,'free',p.id,0,3,0,q.role,999),false);
  strict.push(p);
 }
 assert.ok([...open].some(x=>x.startsWith('Voorkeur')));
 assert.ok([...open].some(x=>x.startsWith('Sterke voorkeur')));
 assert.equal(w.offers.length,0);
 const p=strict[0],q=D.negotiate20(w,t,p,D.proposal(w,t,p,null),{});
 const answer=A.respond(w,t,p,'free','offer',A.snapshot(q,999),'final');
 assert.equal(answer.phase,'closed');
 assert.match(answer.reply,/competitieniveau/);
 assert.ok(!answer.counter);
 t.division=0;
 assert.ok(strict.some(p=>D.proposal(w,t,p,null).willing));
});

test('Meermaals geruststellen heft een sportieve ondergrens niet op',()=>{
 const w=play(),t=w.teams.c0;
 t.division=3;
 D.movement11(w,t,{division:0});
 const p=t.roster.find(p=>D.league41(w,t,p,t).hard);
 assert.ok(p);
 const trust=p.life20.trust;
 for(const action of ['ambition','stay','ambition','stay']){
  assert.match(room.answer(w,t,p,action),/competitieniveau/);
  assert.equal(p.mood17.request,'Transfer');
  assert.equal(D.proposal(w,t,p,t).willing,false);
 }
 assert.ok(p.life20.trust<=trust);
});

test('Huur gaat over dit seizoen. Een bindende koopoptie en een uitgestelde transfer gaan over het volgende',()=>{
 const w=play(),t=w.teams.c0;
 w.entries=[[t.id],[],[]];
 const players=Object.values(w.teams).filter(s=>s!==t).flatMap(s=>s.roster.map(p=>({p,s})));
 const {p,s}=players.find(({p,s})=>{
  if(!D.europe41(w,t,p,s).label.includes('Harde eis'))return false;
  p.contract=3;p.available20=w.year;
  return L.loanTerms(w,s.id,p.id,1,false);
 });
 assert.ok(D.proposal(w,t,p,s).willing);
 assert.equal(L.optionDeal14(w,t,p,s),null);
 w.entries=[[],[t.id],[]];
 assert.equal(L.loanTerms(w,s.id,p.id,1,false),null);
 w.entries=[[t.id],[],[]];
 w.day=40;
 assert.ok(M.deferred14(w,s.id));
 assert.match(D.proposal(w,t,p,s).reason,/Champions League/);
 w.day=164;
 assert.equal(M.deferred14(w,s.id),false);
 assert.match(D.proposal(w,t,p,s).reason,/Champions League/);
 assert.equal(D.europe41(w,t,p,s).hard,false);
 w.nextEntries41=[[t.id],[],[]];
 assert.ok(D.proposal(w,t,p,s).willing);
 w.nextEntries41=[[],[],[t.id]];
 assert.equal(D.europe41(w,t,p,s).hard,true);
});

test('Promotiebelofte blijft na herladen open tot de definitieve divisie bekend is',()=>{
 const base=play('c8'),t=base.teams.c8,p=t.roster[0];
 assert.equal(t.division,1);
 assert.ok(room.answer(base,t,p,'yes-promotion'));
 assert.ok(!room.can(base,t,p,'promotion'));
 assert.equal(room.commitment(base,t,p).deadline,'Na de licentiebeslissing');
 const trust=p.life20.trust;
 for(const promoted of [true,false]){
  const w=JSON.parse(JSON.stringify(base)),club=w.teams.c8,player=club.roster[0];
  w.day=172;w.finished=true;
  room.check(w,club,player,'review');
  assert.equal(player.mood17.promise20.kind,'promotion');
  if(promoted)club.division=0;
  D.movement11(w,club,{division:1});
  assert.equal(player.mood17.promise20,undefined);
  assert.equal(player.rel21.review.kept,promoted);
  assert.equal(player.life20.pacts34[0].kind,'promotion');
  assert.equal(Math.sign(player.life20.trust-trust),promoted?1:-1);
  assert.equal(player.life20.pacts34.length,1);
 }
 const w=play(),a=w.teams.c0;
 assert.equal(room.can(w,a,a.roster[0],'promotion'),false);
});

test('Een geloofwaardig plan kan een speler doen bijdraaien, een vaste baan elders sluit de afspraak uit',()=>{
 const w=play('c0',555),t=w.teams.c0;
 t.division=1;
 D.movement11(w,t,{division:0});
 const requests=t.roster.filter(p=>p.mood17.sport41);
 for(const p of requests)assert.ok(room.answer(w,t,p,'yes-promotion'));
 assert.ok(requests.some(p=>p.mood17.request==='Transfer'));
 assert.ok(requests.some(p=>!p.mood17.request));
 const other=t.roster.find(p=>!p.mood17.promise20);
 assert.ok(room.can(w,t,other,'promotion'));
 w.forward14=[{id:other.id,from:t.id,to:'c1',fee:1,weekly:1,signing:0}];
 assert.equal(room.can(w,t,other,'promotion'),false);
});

test('Zonder kasreserve kan een basisspeler te koop komen, een advertentie betaalt geen salaris',()=>{
 const w=play(),t=w.teams.c1;
 const starters=t.roster.slice(0,5);
 for(const p of t.roster.slice(5))p.joined17=w.year;
 t.division=3;
 const salary=t.roster.map(p=>[p.id,p.week17,p.contract]);
 const plan=F.wagePlan10(w,t);
 assert.ok(plan.weekly*52>plan.capacity);
 t.cash=1000000;
 const before=starters.map(p=>P.askingPrice(w,t,p));
 D.listForRecovery11(w,t);
 assert.ok(!t.roster.some(p=>p.available20===w.year));
 t.cash=90;
 D.listForRecovery11(w,t);
 const i=starters.findIndex(p=>p.available20===w.year);
 assert.ok(i>=0);
 assert.ok(P.askingPrice(w,t,starters[i])<before[i]);
 assert.equal(t.cash,90);
 assert.deepEqual(t.roster.map(p=>[p.id,p.week17,p.contract]),salary);
 assert.equal(w.moves,0);
});

// Keep the signed salaries of the actual PSV case (seed 123) fixed.
// The tests isolate future liabilities and contract years, not the
// generation of the original wages.
function summer(){
 const w=play('c1'),t=w.teams.c0;
 const payroll={
  'pnmpfx6-0':18.083,'pnwp1m5-1':14.652,'pn2q8j8-2':11.811,
  'pncpu87-3':11.208,'pmir15a-4':9.632,'pm8rfgb-7':10.306,
  'plesmde-8':8.113,'pmsqmu9-5':7.991,'plyrtrc-6':5.553
 };
 assert.equal(t.roster.length,Object.keys(payroll).length);
 for(const p of t.roster){
  assert.ok(payroll[p.id]>0);
  p.week17=payroll[p.id];
 }
 return {w,t,p:t.roster.find(p=>p.id==='pnmpfx6-0')};
}
test('Een eenmalige reserve kan een kortere verlenging dragen. Een al beloofde termijn beperkt die ruimte',()=>{
 const {w,t,p}=summer();
 w.day=172;w.finished=true;
 for(const x of t.roster)x.contract=4;
 p.contract=1;
 t.division=1;
 D.movement11(w,t,{division:0});
 const weekly=p.week17;
 t.cash=50000;
 const plan=()=>D.renewPlan20(w,t,p,D.retention20(w,t,p));
 const long=plan();
 assert.ok(long.years>1);
 // € 18 mln vrij na de termijn dekt twee jaar, maar geen drie.
 const bill={year:w.year+1,day:1,to:t.id,from:'c1',amount:32000};
 w.globe20.bills.push(bill);
 const short=plan();
 assert.ok(short.years>=1&&short.years<long.years);
 bill.amount=45000;
 assert.equal(plan(),undefined);
 assert.equal(p.week17,weekly);
 assert.equal(p.contract,1);
 assert.equal(t.cash,50000);
});

test('De resterende contractduur voor de begroting hangt niet af van de volgorde van de zomerbesprekingen',()=>{
 const {w,t,p}=summer();
 w.day=172;w.finished=true;
 p.contract=1;
 t.division=1;
 D.movement11(w,t,{division:0});
 // € 11 mln dekt drie jaar als de andere contracten nog één jaar lopen.
 t.cash=11000;
 const pending=new Set(t.roster.slice(1));
 const plan=todo=>D.renewPlan20(w,t,p,D.retention20(w,t,p),todo);
 for(const x of pending)x.contract=2;
 const first=plan(pending),longer=plan();
 for(const x of pending)x.contract--;
 const last=plan();
 assert.ok(first.years>longer.years);
 assert.deepEqual(first,last);
});
