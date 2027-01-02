import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_deals:D,world_competitions:K,world_market:M,world_finance:F,world_prices:P}=await engine();

test('13-08 · Een speler met precies 20 minuten en twee doelpunten ontvangt de afgesproken premies van de werkgever',()=>{
 for(const loan of [false,true]){
  const w=oudeBeginstand(23901),t=w.teams.c0,owner=loan?w.teams.c1:t,p=t.roster.at(-1);
  p.terms20={appearance:31,goal28:12};
  if(loan)p.loan={owner:owner.id,share:.75};
  const before=owner.cash,other=t.cash;
  const book=(minutes,goals,type='league')=>D.record20(w,t,p,{type,sc:[goals,0]},
   {playerEvents:[[{goals}],[]]},0,0,minutes);
  const check=amount=>{
   assert.equal(F.round9(before-owner.cash),amount);
   assert.equal(owner.flows?.bonus||0,-amount||0);
   if(loan)assert.equal(t.cash,other);
  };
  book(19.999,0);check(0);
  book(20,2);check(55);
  book(40,1,'friendly');check(55);
  book(40,1,'intl');check(55);
  book(2,1,'cup');check(67);
 }
});

test('13-08 · Divisietitel, promotie en Europees ticket zijn verschillende voorwaarden bij de jaarafrekening',()=>{
 const w=oudeBeginstand(23901),positions={};
 w.finished=true;w.day=172;
 for(const country in K.initialCo){
  const divisions=Array.from({length:5},(_,i)=>K.division(w,country,i).sort());
  w.pyramid[country]=divisions;
  divisions.forEach((g,d)=>g.forEach((id,i)=>{
   positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)};
  }));
 }
 const targets=w.pyramid[w.teams.c0.country].slice(0,2).flatMap(g=>g.slice(0,3));
 for(const id of targets){
  const t=w.teams[id],p=t.roster[0];
  p.terms20=D.options20(w,t,p,{title28:29,promotion:37,europe28:41});
  p.contract=1;
  assert.equal(t.flows?.bonus||0,0);
 }
 M.annual(w,positions);
 const qualified=new Set(w.nextEntries41.flat());
 let promoted=0,champions=0,qualifiedClubs=0;
 for(const id of targets){
  const t=w.teams[id],pos=positions[id],up=t.division<pos.division,title=pos.place===1,ticket=qualified.has(id);
  assert.equal(-(t.ledger.bonus||0)||0,(title?29:0)+(ticket?41:0)+(up?37:0),t.name);
  promoted+=Number(up);champions+=Number(title);qualifiedClubs+=Number(ticket);
 }
 assert.equal(champions,2);assert.ok(promoted);assert.ok(qualifiedClubs);
});

test('13-08 · Een afgesproken afkoop bij degradatie kan pas na degradatie en bij een doorlopend contract',()=>{
 for(const downhill of [false,true])for(const contract of [1,2]){
  const w=oudeBeginstand(23901),team=w.teams.c0,p=team.roster[1];
  p.contract=contract;
  p.terms20=D.options20(w,team,p,{release:true,dropPrice42:42,buyout:true,releasePrice28:100});
  assert.equal(P.clause28(p),100);
  if(downhill)team.division++;
  D.movement11(w,team,{division:0});
  assert.equal(P.clause28(p),downhill&&contract>1?42:100);
 }
});
