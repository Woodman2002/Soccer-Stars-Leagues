import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_loans:L,core_players:Q}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_desk:UI,world_storage:S}=await engine('ui/game.js','world/browser-pool.js');
function scenario(side){
 const w=C.createWorld(side===1?'c0':'c1',123),{c0:s,c1:t}=w.teams,p=t.roster.at(-1);
 p.contract=3;
 p.loan={owner:s.id,year:w.year,start:1,option:null,fee:8,share:1,pact27:{goal:90,rights:0,refund42:'half',penalty42:2,start:Q.overall(p),home:0}};
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,1800,20,0,0,0,20,0,0,20,0,0]],recent:[]};w.day=60;
 p.week17=100;
 for(const club of [s,t])Object.assign(club.board20,{immediate:.9,finance:1,risk:1,patience:0});
 return {w,s,t,p};
}
for(const side of [1,2])test('Wederzijds einde met menselijke '+(side===1?'verhuurder':'huurder')+' vergt toestemming tot aan de deadline',()=>{
 const {w,s,t,p}=scenario(side),sum=s.cash+t.cash;
 const news=L.review27(w);
 const item=news.find(x=>x.loan27?.[4]);
 assert.ok(item,JSON.stringify(news));assert.equal(item.loan27[4],3-side);
 w.news.unshift({...item,year:w.year,day:w.day});
 assert.ok(p.loan);assert.equal(L.review27(w).length,0);
 assert.ok(!L.end27(w,t,p,3-side,false,true));assert.equal(s.cash+t.cash,sum);
 const offer=L.invitation44(w,t,p,side);
 assert.ok(offer&&offer.until>=w.day);
 assert.match(UI.letter(w,w.news[0]),/Voorstel bekijken/);
 assert.match(UI.mailbox(w,'Actie nodig'),/in overleg/);
 assert.ok(S.validWorld(w),'geldige opslag');
 if(process.env.SSL_HUUR44)writeFileSync(process.env.SSL_HUUR44+side+'.json',JSON.stringify({format:'ssl-backup-1',w}));
 for(const action of ['yes','no','late','other','purchase','job']){
  const v=JSON.parse(JSON.stringify(w)),club=v.teams[t.id],x=club.roster.at(-1);
  v.day=offer.until;
  if(action==='late')v.day++;
  if(action==='job')v.unemployed20={year:1};
  if(action==='purchase')x.loan.must28=true;
  const before=club.cash;
  const done=L.answer44(v,club,x,action==='other'?3-side:side,action!=='no');
  assert.equal(!!done,['yes','no'].includes(action),action);
  assert.equal(club.cash,before+(action==='yes'?4:0));
  assert.equal(v.teams[s.id].cash,s.cash-(action==='yes'?4:0));
  assert.equal(club.roster.includes(x),action!=='yes');
  if(action==='yes'||action==='no'){
   assert.equal(L.answer44(v,club,x,side,true),false);
   assert.doesNotMatch(UI.letter(v,v.news[0]),/Voorstel bekijken/);
  }
 }
});

for(const side of [1,2])test('Nieuwe uitgaven vóór het huurantwoord. Verhuurder '+(side===1?'reageert':'nodigt uit'),()=>{
 const {w,s,t,p}=scenario(side);
 assert.ok(L.review27(w).find(x=>x.loan27?.[4]));
 const offer=L.invitation44(w,t,p,side);
 assert.ok(offer);
 const check=(balance,bill,arrears,expected,paid=true)=>{
  const v=JSON.parse(JSON.stringify(w)),a=v.teams[s.id],b=v.teams[t.id],x=b.roster.at(-1);
  a.cash=balance;a.playerDue11=arrears;if(paid)a.licenceYear9=v.year;
  if(bill)v.globe20.bills.push({year:v.year,day:v.day,to:s.id,from:'c2',amount:bill});
  const old=JSON.stringify(v);
  const ok=!!L.answer44(v,b,x,side,true);
  console.log({balance,bill,arrears,ok,cash:a.cash,refund:b.cash-t.cash});
  assert.equal(ok,expected);
  if(!ok){
   assert.equal(JSON.stringify(v),old);
   assert.ok(L.answer44(v,b,x,side,false));
  }else assert.equal(a.cash,balance-4);
 };
 check(3,0,0,false);check(4,0,0,true);check(7,4,0,false);check(7,0,4,false);
 check(8,3,1,true);check(4,0,0,false,false);
 // An agreed unilateral right stays binding, also with a negative cash account.
 s.cash=0;p.loan.pact27.rights=1;
 assert.ok(L.end27(w,t,p,1));
 assert.equal(s.cash,-6);
});
