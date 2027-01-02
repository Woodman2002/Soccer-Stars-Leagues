import {oudeBeginstand} from './beginstand.mjs';
// De grens van €41.000 bij terugkeer volgt uit de selectie van de oorspronkelijke verhuurder.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_finance:F}=await engine();
const sample=C.createWorld('c0',123);
const round=F.round9;
function hire(trigger42,security42='none',w=structuredClone(sample)){
 const {c0:t,c1:s}=w.teams,p=s.roster[7];
 p.contract=3;p.available20=w.year;
 // Dezelfde gedekte optie en echte vacature als in finance-freedom.
 t.cash=8766.396;t.roster.splice(4);
 if(trigger42==='promotion')t.division=1;
 const terms={rights:0,goal:0,must28:!!trigger42,trigger42,games42:2,security42};
 assert.ok(L.borrow(w,s.id,p.id,.75,!!trigger42,terms));
 return {w,s,t,p,l:p.loan};
}
function places({w,t,s},winner=s){
 w.day=168;w.registered42=w.year;
 w.pyramid[t.country]=t.division?[[s.id],['c9',t.id]]:[[winner.id,winner===s?t.id:s.id]];
}
function view(w,t){
 const b=F.budgetForecast(w,t),q=F.commitment42(w,t),r=q.rows[0];
 return {closing:b.closing,prudent:b.prudent29,size:b.closingSize45,bonus:b.bonuses45,
  cash:r.cash,low:r.downside,high:r.upside,risk:r.conditional,optional:F.balance9(w,t).optional};
}
function cost(f,club){
 const {w,p}=f,old=p.terms20;
 p.terms20={};const base=view(w,club);
 p.terms20={title28:26,europe28:15};const q=view(w,club);
 p.terms20=old;
 return [round(base.closing-q.closing),round(base.cash-q.cash),q.risk-base.risk];
}

test('Uitgeleende kampioen, koop bij promotie hangt nog van de licentie af. De premie verdwijnt niet en telt nooit dubbel',()=>{
 for(const promoted of [false,true]){
  const f=hire('promotion'),{w,s,t,p}=f;
  places(f);
  assert.deepEqual(cost(f,s),[0,0,41]);
  assert.deepEqual(cost(f,t),[0,0,0]);
  const size=view(w,s).size;
  // De eindrang van de huurder op zichzelf beslist deze koop niet.
  L.returnLoans(w);
  assert.ok(p.loan);
  if(promoted)t.division=0;
  const signed=L.resolve42(w,{[t.id]:{division:1,place:2}});
  assert.equal(signed.has(p.id),promoted);
  assert.equal(s.roster.includes(p),!promoted);
  assert.equal(view(w,s).size,size+Number(!promoted));
  assert.deepEqual(cost(f,s),promoted?[0,0,0]:[26,26,15]);
 }
});

test('Geen titel bij de verhuurder, dan blijft alleen de andere voorwaardelijke beloning over. Bij een vaststaande koop ook die niet',()=>{
 const f=hire('europe'),{w,s,t}=f;
 assert.deepEqual(cost(f,s),[0,0,41]);
 places(f,t);
 assert.deepEqual(cost(f,s),[0,0,15]);
 assert.deepEqual(cost(f,t),[0,0,0]);
 const fixed=hire('date');
 assert.deepEqual(cost(fixed,fixed.s),[0,0,0]);
 assert.deepEqual(cost(fixed,fixed.t),[0,0,0]);
 fixed.w.day=L.optionDay14(fixed.w);L.reviewLoanOptions(fixed.w);
 assert.equal(fixed.p.loan,undefined);
 assert.ok(fixed.t.roster.includes(fixed.p));
 assert.deepEqual(cost(fixed,fixed.s),[0,0,0]);
});

test('Gewone huur is terug voor de exploitatie, voorwaardelijke huur pas daarna. Alleen een officieel gemiste titel maakt terugkeer zeker',()=>{
 const plain=hire(),f=hire('title');
 for(const a of [plain,f])places(a);
 const {w,t,s,p}=f;
 const a=view(plain.w,plain.s),b=view(w,s);
 assert.equal(b.size,a.size-1);
 assert.deepEqual(cost(plain,plain.s),[26,26,15]);
 assert.deepEqual(cost(f,s),[26,26,15]);
 assert.equal(view(w,t).optional,0);
 assert.equal(view(w,t).risk,0);
 const old=w.pyramid[t.country];delete w.pyramid[t.country];
 assert.deepEqual(cost(f,s),[0,0,41]);
 assert.equal(view(w,t).optional,p.loan.option);
 w.pyramid[t.country]=old;
 L.returnLoans(w);assert.ok(p.loan);
 assert.equal(L.resolve42(w,{[t.id]:{division:0,place:2}}).size,0);
 assert.ok(s.roster.includes(p));
});

test('Voorschot kan terug moeten, depot is nooit al geld van de verhuurder. Teruggaaf geeft geen extra krediet',()=>{
 for(const security of ['part','half']){
  const f=hire('title',security),{w,t,s,p,l}=f;
  const {advance,deposit}=l.purchase42,refund=advance+deposit;
  assert.ok(refund>0);
  assert.equal(view(w,s).risk,advance);
  assert.equal(view(w,s).optional,advance);
  assert.equal(view(w,t).risk,l.option-refund);
  const control=hire('title');places(control);places(f);
  const a=view(control.w,control.s),b=view(w,s),c=view(control.w,control.t),d=view(w,t);
  assert.equal(b.risk,a.risk);assert.equal(d.risk,0);
  for(const key of ['closing','prudent','cash','low','high'])assert.equal(b[key],a[key],key);
  assert.equal(c.closing,d.closing);
  assert.equal(round(c.prudent-d.prudent),refund);
  assert.equal(round(c.cash-d.cash),refund);
  const old=[s.cash,t.cash];
  L.resolve42(w,{[t.id]:{division:0,place:2}});
  assert.ok(s.roster.includes(p));
  assert.equal(round(old[0]-s.cash),advance);assert.equal(round(t.cash-old[1]),refund);
 }
});

test('De huurder is kampioen. Het voorschot blijft bij koop in de prijs en de oude premies gaan niet naar de nieuwe werkgever',()=>{
 const f=hire('title','part'),{s,t,w,p,l}=f;
 places(f,t);
 assert.equal(view(w,t).risk,L.due42(l));
 assert.deepEqual(cost(f,s),[0,0,15]);
 assert.deepEqual(cost(f,t),[0,0,0]);
 const before=t.cash;
 const ids=L.resolve42(w,{[t.id]:{division:0,place:1}});
 assert.ok(ids.has(p.id));
 assert.ok(!p.loan&&t.roster.includes(p));
 assert.equal(round(before-t.cash),L.due42(l));
 assert.equal(view(w,s).optional,0);
 assert.equal(view(w,t).risk,0);
});

test('Geen stiekeme teruggaaf, de actuele openbare eindrang beslist, ook na herladen en zonder bruikbare clubhint',()=>{
 const f=hire('title','part');places(f);
 const w=JSON.parse(JSON.stringify(f.w)),s=w.teams[f.s.id],t=w.teams[f.t.id],p=t.roster.find(q=>q.id===f.p.id);
 p.mood17.club=s.id;
 const before=JSON.stringify([t,s]);
 const a=view(w,s),b=view(w,t);
 assert.equal(a.risk,0);assert.equal(b.risk,0);
 assert.equal(JSON.stringify([t,s]),before);
 // Een oude clubhint mag een nieuwe titelhouder niet maskeren.
 w.pyramid[t.country][0].reverse();
 assert.equal(view(w,s).risk,p.loan.purchase42.advance);
 assert.equal(view(w,t).risk,L.due42(p.loan));
 w.pyramid[t.country][0].reverse();
 assert.deepEqual(view(w,s),a);assert.deepEqual(view(w,t),b);
});

test('Balans bij beide clubs na bewaren. Alleen een onvoorwaardelijk terug te storten voorschot is schuld en vordering',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 const {world_storage:S,world_finance:ui}=await engine('ui/game.js','ui/month.js');
 for(const security of Object.keys(L.security42)){
  const f=hire('title',security);
  const {advance,deposit}=f.l.purchase42;
  assert.equal(F.balance9(f.w,f.s).due,0);
  assert.equal(F.balance9(f.w,f.t).claim,0);
  places(f);
  const w=JSON.parse(JSON.stringify(f.w)),s=w.teams[f.s.id],t=w.teams[f.t.id];
  assert.ok(S.validWorld(w));
  const owner=F.balance9(w,s),tenant=F.balance9(w,t);
  assert.equal(owner.due,advance);assert.equal(owner.optional,0);
  assert.equal(tenant.claim,advance);assert.equal(tenant.optional,0);assert.equal(tenant.depot14,deposit);
  assert.deepEqual(ui.balance9(w,t),tenant);assert.deepEqual(ui.balance9(w,s),owner);
  L.resolve42(w,{[t.id]:{division:0,place:2}});
  const a=F.balance9(w,s),b=F.balance9(w,t);
  assert.equal(a.due,0);assert.equal(b.claim,0);assert.equal(b.depot14,0);
  assert.equal(a.equity,owner.equity);assert.equal(b.equity,tenant.equity);
  assert.ok(S.validWorld(w));
 }
 // Een oudere vaste koop zonder purchase42 gebruikte het volle depot.
 const f=hire('date','full');delete f.l.purchase42;
 const old=JSON.parse(JSON.stringify(f.w));
 assert.ok(S.validWorld(old));
 const buyer=old.teams[f.t.id],seller=old.teams[f.s.id];
 assert.equal(F.balance9(old,buyer).depot14,f.l.option);
 assert.equal(F.balance9(old,buyer).due,0);
 assert.equal(F.balance9(old,seller).claim,f.l.option);
 assert.equal(view(old,seller).risk,0);
});

test('Een euro te weinig voor de mogelijke terugkeer waarschuwt de club, maar verbiedt de afweging niet',()=>{
 const f=hire('promotion','none',oudeBeginstand(123)),{w,s,p}=f;places(f);
 p.terms20={title28:26,europe28:15};
 const plan=()=>F.commitment42(w,s);
 s.cash=round(s.cash+41-plan().rows[0].downside);
 const covered=plan();
 assert.equal(covered.rows[0].downside,41);
 assert.equal(covered.rows[0].conditional,41);
 assert.ok(covered.ok&&!covered.warning);
 s.cash=round(s.cash-.001);
 const tight=plan();
 assert.equal(tight.rows[0].downside,40.999);
 assert.match(tight.warning,/clausules/);
 assert.ok(tight.warning.includes(F.cash(.001)+' ontstaan'));
 assert.ok(tight.warning.includes('seizoen '+w.year+' '));
 assert.equal(tight.ok,true);
});
