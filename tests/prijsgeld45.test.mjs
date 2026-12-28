import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
// No fixture generation or game advancement. Post a known result through
// the same prize and post-match accounting used by both match routes.
const worker=await engine(),ui=await engine('ui/game.js','ui/career.js');
const sample=worker.world_career.createWorld(null,23901);
const euro=x=>Math.round((x||0)*1000);
function debt(role,cash=0,player=40.697,coach=1.442){
 const w=structuredClone(sample),t=w.teams.c26;
 w.day=51;w.unemployed20=role!=='trainer';
 if(role==='trainer')w.club=t.id;
 if(role==='eigenaar')w.owner21={active:t.id};
 t.cash=cash;t.playerDue11=player;t.salaryDue22=coach;
 t.unpaid22=coach?[{amount:coach,id:t.boss20.id,text:'Salaris'}]:[];
 t.licence={year:w.year,action:'points',points:2,ban:true,years:1};
 t.watch11={level:6,ban:true,action:'ban',shortfall:player+coach,deficit:0,reserve:0,
  initial:player+coach,started:1,sinceYear:1,lateDay:3,lateYear:1,deadline:41};
 t.flows={};t.bank10={year:w.year,day:50,negative:15000,borrowed:90000};
 return {w,t};
}
function prize(api,w,t,kind='cup'){
 const {world_finance:F,world_deals:D}=api;
 const host=w.teams.c23,teams=[host,t];
 const f={id:'known',day:51,h:host.id,a:t.id,type:kind==='euro'?'euro':'cup',
   code:kind==='euro'?0:t.country,ko:true,stage:1,winner:t.id,sc:[0,3]};
 if(kind==='forfeit')f.forfeit14={absent:[true,false],double:false};
 F.accrue10(w,t);
 F.creditPrize(t,f,1);F.creditPrize(t,f,1);
 D.match20(w,f,teams,{teams,forfeit14:f.forfeit14});
 return f.prizes[1];
}
for(const [title,api] of [['worker',worker],['scherm',ui]]){
 const {world_finance:F,world_deals:D,world_licence:V}=api;
 for(const role of ['bestuur','trainer','eigenaar']){
  test(title+' · '+role+' rekent een werkelijke bekerprijs af vóór de volgende markt, ook bij reglementaire winst',()=>{
   for(const kind of ['cup','forfeit','euro']){
    const {w,t}=debt(role,-6);
    assert.equal(D.controls42(w,t),role!=='bestuur');
    assert(V.banned(t,w.year));
    const received=prize(api,w,t,kind);
    if(kind!=='euro')assert.equal(received,120);
    assert.equal(euro(t.cash),euro(received)-48139);
    assert.equal(euro(t.playerDue11)+euro(t.salaryDue22),0);
    assert.equal(euro(t.flows.playerPaid11),40697);
    assert.equal(euro(t.flows.coachPaid11),1442);
    assert(!V.banned(t,w.year));
    assert.equal(V.report11(w,t).points,2);
    assert.equal(t.bank10.negative,21000);
    const news=w.news.filter(a=>a.msg.startsWith(t.name+' · Toezicht beëindigd'));
    assert.equal(news.length,role==='bestuur'?0:1);
    assert.equal(w.decisions11.filter(a=>a.id===t.id&&a.action==='clear').length,1);
    const copy=JSON.parse(JSON.stringify(w)),team=copy.teams[t.id];
    const balance=JSON.stringify([team.cash,team.flows,team.bank10,copy.decisions11]);
    assert(!D.openingRecovery45(copy,team));
    assert.equal(JSON.stringify([team.cash,team.flows,team.bank10,copy.decisions11]),balance);
   }
  });
  test(title+' · '+role+' herneemt beschikbare kas van een oude stand en houdt dagrente en loonvolgorde bij',()=>{
   const {w,t}=debt(role,114);
   t.debt20=5;
   assert.equal(V.recheck44(w,t),false);
   assert(V.banned(t,w.year));
   const message=D.openingRecovery45(w,t);
   assert.ok(message.includes('Toezicht beëindigd'));
   assert(!w.news.some(a=>a.msg.startsWith(t.name+' · Toezicht beëindigd')));
   assert(!V.banned(t,w.year));assert.equal(euro(t.cash),71861);
   assert.equal(t.bank10.negative,15000);assert.equal(t.bank10.borrowed,95000);
   const bank=t.bank10;
   D.openingRecovery45(w,t);assert.equal(t.bank10,bank);
   assert.equal(euro(t.flows.playerPaid11)+euro(t.flows.coachPaid11),42139);
   assert.equal(V.report11(w,t).points,2);
  });
 }
 test(title+' · aandeelhouder ontvangt de opheffing eenmaal, niet namens de trainer',()=>{
  const {w,t}=debt('bestuur',0);
  w.owner21={portfolio:{[t.id]:10}};
  const n=()=>w.news.filter(a=>a.msg.startsWith(t.name+' · Toezicht beëindigd')).length;
  assert(!D.controls42(w,t));
  prize(api,w,t);assert.equal(n(),1);
  D.openingRecovery45(w,t);assert.equal(n(),1);
 });
 test(title+' · gedeeltelijke betaling, open schikking en een latere factuur blijven gescheiden',()=>{
  const {w,t}=debt('bestuur',40.698);
  const added={id:'me',text:'Ontslagvergoeding',amount:3,user:true,settlement34:{offer:2,dueDay:w.day,dueYear:w.year}};
  t.salaryDue22+=3;t.unpaid22.push(added);const wallet=w.private21.cash;
  D.openingRecovery45(w,t);
  assert.equal(euro(t.cash),0);assert.equal(euro(t.playerDue11),0);
  assert.equal(euro(t.flows.playerPaid11),40697);assert.equal(euro(t.flows.coachPaid11),1);
  assert.equal(euro(t.salaryDue22),4441);assert(V.banned(t,w.year));
  const bank=t.bank10;
  t.cash=10;w.globe20.bills=[{to:t.id,from:'c1',year:w.year,day:w.day,amount:9}];
  D.openingRecovery45(w,t);
  assert.equal(t.bank10,bank);
  assert.equal(euro(t.cash),8559);assert.equal(euro(t.salaryDue22),3000);
  assert.equal(t.unpaid22.length,1);assert.equal(t.unpaid22[0],added);
  assert.equal(w.private21.cash,wallet);assert(V.banned(t,w.year));
  // The payable now has a future date. A protected settlement
  // is neither a paid invoice nor a discount to the original employer.
  w.globe20.bills[0].day=w.day+1;
  D.openingRecovery45(w,t);
  assert.equal(euro(t.cash),8559);assert(!V.banned(t,w.year));
  added.settlement34.dueDay=w.day-1;
  D.openingRecovery45(w,t);
  assert.equal(euro(t.cash),5559);assert.equal(euro(t.salaryDue22),0);
  assert.equal(euro(w.private21.cash-wallet),3000);
  assert.equal(t.bank10,bank);
 });
}

test('De waarnemer onderscheidt de prijs van een betaling bij het openen en verandert geen euro, beslissing of selectie',async()=>{
 const {observeContinuity}=await import('../tools/continuity-audit.mjs');
 const {mkdtempSync,readFileSync,existsSync}=await import('node:fs');
 const {gunzipSync}=await import('node:zlib');
 const {createHash}=await import('node:crypto');
 const hash=w=>createHash('sha256').update(JSON.stringify(w)).digest('hex');
 for(const route of ['prijs','opening','geen achterstand','deels']){
  const api=await engine(),dir=mkdtempSync('dist/loonmeting-');
  const {w,t}=debt('bestuur',route==='opening'?114:route==='deels'?-110:-6,
   route==='geen achterstand'?0:40.697,route==='geen achterstand'?0:1.442),v=structuredClone(w);
  const state=hash(w);
  const obs=observeContinuity({licence:api.world_licence,competitions:api.world_competitions,finance:api.world_finance,
    players:api.core_players,facilities:api.world_facilities,deals:api.world_deals,loans:api.world_loans,abroad:api.world_abroad},v,dir);
  assert.equal(hash(v),state);
  const run=(a,x,c)=>route==='opening'?a.world_deals.openingRecovery45(x,c):prize(a,x,c);
  assert.equal(run(worker,w,t),run(api,v,v.teams[t.id]));
  obs.flush();
  assert.equal(hash(w),hash(v));
  const file=dir+'/herstel-1.jsonl.gz';
  const rows=!existsSync(file)?[]:gunzipSync(readFileSync(file)).toString().trim().split('\n').map(s=>JSON.parse(s))
   .filter(e=>e.event==='wagePayment46');
  assert.equal(rows.length,route==='geen achterstand'?0:1);
  if(!rows.length)continue;
  const [r]=rows;
  assert.equal(r.day,51);assert.equal(r.id,t.id);assert.equal(r.route,route==='opening'?'opening':'prize');
  assert.equal(r.fixture,route==='opening'?null:'known');assert.equal(r.prize,route==='opening'?0:120);
  assert.equal(euro(r.before.players+r.before.coach),42139);
  assert.equal(euro(r.before.cash),route==='deels'?10000:114000);
  assert.equal(euro(r.before.cash-r.cash),route==='deels'?10000:42139);
  assert.equal(euro(r.players+r.coach),route==='deels'?32139:0);
  assert.equal(r.before.watch,6);assert.equal(r.watch,t.watch11?.level||0);
  if(route==='deels')assert.equal(r.watch,6);else assert(r.watch<=1);
 }
});
