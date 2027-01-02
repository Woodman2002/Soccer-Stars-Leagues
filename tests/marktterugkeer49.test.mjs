import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_deals:Deals,world_training:Medical,world_career:C,world_market:M,world_recruitment:R,world_prices:P,world_international_duty:I}=await engine();
const sample=C.createWorld('c0',23901);
function caseAt(day=164,match){
 const w=structuredClone(sample),t=w.teams.c68;
 w.day=day;w.registered42=w.year;
 w.fixtures=w.fixtures.filter(f=>f.a!==t.id&&f.h!==t.id);
 if(match!=null)w.fixtures.push({day:match,h:t.id,a:w.club,type:'league'});
 for(const p of t.roster)p.contract=3;
 const offset=M.deferred14(w,t.id)?'window':0;
 const squad=()=>R.squad42(w,t,offset);
 const {five,bench}=squad();
 assert.ok(bench.length>=2);
 const [p]=five,b=bench[0],member=x=>x.id;
 const expected=five.map(member);
 const terms=x=>P.terms28(w,t,x);
 const rank=x=>P.position(w,t,x);
 function same(){
  const group=rank(p).group;
  assert.deepEqual(group.five.map(member),expected);
  assert.ok(rank(p).starter);
  assert.ok(!rank(b).starter);
 }
 return {w,t,p,b,squad,same,terms,rank};
}
function duty(w,p,end){
 w.nationalCamp={year:w.year,end,members:{[p.id]:true}};
 assert.ok(I.awayOnDuty(w,p));
}
test('T1 · de international komt terug vóór een volgend duel. De invaller krijgt geen vaste plaats op de transfermarkt',()=>{
 const {w,t,p,b,squad,same,terms}=caseAt();
 const before=terms(p).ask,benchBefore=terms(b).ask;
 duty(w,p,170);
 const source=JSON.stringify(w);
 assert.ok(squad().unavailable.includes(p)&&squad().five.includes(b));
 same();
 assert.ok(terms(p).ask>terms(b).ask);
 assert.deepEqual(P.leads42(w,t).filter(x=>x.p===b).map(x=>x.listed),P.position(w,t,b).listed?[true]:[]);
 assert.equal(JSON.stringify(w),source);
 assert.ok(squad().unavailable.includes(p)&&squad().five.includes(b));
 delete w.nationalCamp;
 assert.deepEqual([terms(p).ask,terms(b).ask],[before,benchBefore]);
});
test('T2 · een schorsing geldt tot de speeldag. Een volgende dag geschorst betekent echte afwezigheid',()=>{
 const {w,p,b,same,squad,rank}=caseAt(19,26);
 p.suspended20=26;
 assert.ok(squad().unavailable.includes(p));
 same();
 p.suspended20=27;
 assert.ok(!rank(p).starter&&rank(b).starter);
 p.suspended20=26;duty(w,p,26);
 assert.ok(!rank(p).starter&&rank(b).starter);
 w.nationalCamp.end=25;
 same();
});
test('T3 · ook een terugkerende eerste reserve telt als vervanger. Het herstel verandert de daadwerkelijke selectie van vandaag niet',()=>{
 const {p,b,terms,rank,squad}=caseAt(19,26);
 const quote=terms(p);
 b.injuredUntil=21;
 assert.ok(squad().unavailable.includes(b));
 assert.ok(rank(p).group.bench.includes(b));
 assert.equal(terms(p).floor,quote.floor);
 b.injuredUntil=41;
 assert.ok(!rank(p).group.bench.includes(b));
 assert.ok(terms(p).floor>=quote.floor);
});
test('T4 · een vertrek na de zomer laat de huidige wedstrijden intact. Het eerste duel na de overdracht is maatgevend',()=>{
 const {w,t,p,b,rank,same}=caseAt(76,84);
 w.fixtures.push({day:172,h:t.id,a:w.club,type:'league'});
 p.suspended20=172;same();
 p.suspended20=173;
 assert.ok(!rank(p).starter&&rank(b).starter);
});
test('T5 · bij een aflopend recht telt de interland niet als een gegarandeerde terugkeer in een nieuw seizoen',()=>{
 const {w,p,b,rank}=caseAt();
 duty(w,p,170);p.contract=1;
 assert.ok(!rank(p).starter&&rank(b).starter);
});
test('T6 · fit of op interland, zonder resterend duel geldt dezelfde einddatum voor een contract zonder optie',()=>{
 const {w,t,p,b,rank}=caseAt();
 p.contract=1;delete p.terms20;
 const before=rank(p).starter;
 duty(w,p,170);
 const after=rank(p).starter;
 assert.deepEqual([before,after],[false,false]);
});
test('T7 · een fit gehuurde speler vertrekt vóór de eerste bekende speeldag na zijn terugkeerdatum',()=>{
 const {w,t,p,b,rank}=caseAt(19,100);
 p.contract=1;p.loan={owner:'c1',share:.5,end42:86};
 const official=R.roster42(w,t,'window',undefined,false,100);
 assert.ok(official.departures.includes(p));
 const fit=rank(p).starter;
 p.suspended20=25;
 assert.deepEqual([fit,rank(p).starter],[false,false]);
});
test('T8 · een ongedateerde wedstrijd verdringt de eerst bekende speeldag niet',()=>{
 const {w,t,p,b,rank}=caseAt(19,26);
 p.suspended20=27;
 assert.equal(rank(p).starter,false);
 w.fixtures.push({h:t.id,a:w.club,type:'cup'});
 assert.equal(R.nextFixtureDay(w,t,w.day),26);
 assert.equal(rank(p).starter,false);
});
test('T9 · ook na uitgestelde overdracht volgt de verkoopgroep dezelfde medische raming als de bezettingscontrole',()=>{
 const H=Medical.health21;
 const {w,t,p,rank}=caseAt(76,164);
 let found;
 for(let day=44;day<150&&!found;day++){
  w.day=day;
  for(let date=164;date>day;date--){
   p.injuredUntil=date;
   const estimate=day+H.interval14(t,p,day).estimate;
   if(estimate>164){found={day,date,estimate};break}
  }
 }
 assert.ok(found);
 const place=rank(p);
 assert.equal(place.group.available,R.coverAt(w,t,164));
 assert.ok(!place.starter);
});
test('T10 · verkoopgroep boekt geen genezing en forceert geen wijziging in de wedstrijdselectie',()=>{
 const {w,t,p,b,squad,rank}=caseAt(19,26);
 p.injuredUntil=21;
 const before=JSON.stringify([p,t]);
 assert.equal(rank(p).starter,true);
 assert.equal(JSON.stringify([p,t]),before);
 assert.ok(squad().unavailable.includes(p)&&squad().five.includes(b));
});
test('T11 · een uitgeleende speler is na afloop terug bij de eigen club als zijn contract nog loopt',()=>{
 const {w,t,p,b,rank}=caseAt();
 const tenant=w.teams.c1;
 const slot=t.roster.indexOf(p);
 assert.ok(slot>=0);
 t.roster.splice(slot,1);
 tenant.roster.push(p);
 p.loan={owner:t.id,share:.5};
 w.teams={...w.teams};
 const future=R.roster42(w,t,1);
 assert.ok(future.players.some(x=>x.id===p.id),'Controleer de leenregistratie van het proefgeval');
 assert.ok(rank(b).group.five.some(x=>x.id===p.id));
});
test('T12 · ook zonder volgend speelrecht blijft overdracht van het bestaande contract onderhandelbaar',()=>{
 const {w,t,p,b,rank,terms}=caseAt();
 p.contract=1;delete p.terms20;
 const check=()=>{
  const q=terms(p);
  assert.ok(q.floor>0&&q.ask>=q.floor&&!q.replace);
  assert.equal(rank(p).starter,false);
  assert.equal(rank(b).starter,true);
  assert.equal(Deals.noFieldRisk45(w,t,p),true);
  assert.ok(Deals.sellerOpen11(w,t,p,w.teams.c0));
  return [q.floor,q.ask,terms(b).floor,terms(b).ask];
 };
 const first=check();
 duty(w,p,170);
 assert.deepEqual(check(),first);
 p.exit20=first[0]-1;
 assert.equal(terms(p).ask,p.exit20);
});
test('T13 · de club kan een optie uitoefenen maar heeft die nog niet in haar ingeschreven vijf',()=>{
 const {w,t,p,rank,terms}=caseAt();
 p.contract=1;delete p.terms20;
 const ordinary=terms(p).floor;
 p.terms20={extend:true};
 assert.equal(Deals.noFieldRisk45(w,t,p),false);
 assert.ok(terms(p).floor>ordinary);
 assert.ok(!rank(p).starter);
 const price=terms(p).ask;
 duty(w,p,170);
 assert.equal(terms(p).ask,price);
 p.contract=2;p.terms20.extend=false;
 assert.equal(rank(p).starter,true);
});
test('T14 · op een echte overblijvende speeldag kan de huidige werkgever nog aanspraak maken op een aflopend contract',()=>{
 const {w,t,p,rank}=caseAt(164,171);
 p.contract=1;delete p.terms20;
 assert.equal(Deals.noFieldRisk45(w,t,p),false);
 assert.ok(rank(p).starter);
 duty(w,p,170);assert.ok(rank(p).starter);
 w.nationalCamp.end=171;assert.ok(!rank(p).starter);
});
