import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const worker=await engine(),ui=await engine('ui/game.js','ui/career.js');
const sample=worker.world_career.createWorld('c0',23901);
const pledge=(t,key='solvency',until=1)=>({year:1,until,club:t.id,key,terms:'Sluit af met een niet-negatieve kas',value:0});
function fixture(human,api=worker){
 const w=structuredClone(sample),t=w.teams[human?w.club:'c1'];
 const a=human?w.private21:t.council24={manager:t.boss20.id,trust:{},talks:[],promises:[],extra:{}};
 a.promises=[pledge(t)];a.trust[t.id]=0;
 w.day=172;w.finished=true;
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,Array.from({length:5},(_,d)=>
  Object.values(w.teams).filter(x=>x.country===c&&x.division===d).map(x=>x.id))]));
 const finish=[],D=api.world_deals;
 function start(){
  if(human)D.settlementCareer21(w,null,null,finish);
  else D.closeCouncil24(w,t,finish);
 }
 return {w,t,a,p:a.promises[0],start,finish,D};
}
function verdict(x,cash,players=0,coach=0,proposal){
 const {w,t,a,p,finish}=x;
 assert.equal(finish.length,1);assert.equal(p.result,undefined);
 t.ledger={year:w.year,closing:cash};t.cash=cash+10;
 t.playerDue11=players;t.salaryDue22=coach;
 t.unpaid22=coach?[{amount:coach,id:'me',text:'Ontslagvergoeding',user:true,settlement34:proposal}]:[];
 const accounts=()=>JSON.stringify([t.cash,t.playerDue11,t.unpaid22,t.flows,t.ledger,w.private21.cash]);
 const held=accounts();
 finish[0]();
 const after=JSON.stringify([a.trust,a.promises,w.news,w.hall32?.links]);
 finish[0]();
 assert.equal(after,JSON.stringify([a.trust,a.promises,w.news,w.hall32?.links]));
 assert.equal(accounts(),held);
 return p.result;
}
for(const [title,api] of [['worker',worker],['scherm',ui]])for(const human of [false,true]){
 test('Kasafspraak voor '+(human?'speler':'AI')+' in '+title+' volgt de boeken op de euro en verandert geen enkele betaling',()=>{
  let x=fixture(human,api);
  x.start();
  assert.equal(verdict(x,-.001),'Gemist');
  const low=x.a.trust[x.t.id];
  x=fixture(human,api);
  x.start();
  assert.equal(verdict(x,0),'Nagekomen');
  assert.equal(x.a.trust[x.t.id]-low,5);
  x=fixture(human,api);
  x.start();
  assert.equal(verdict(x,6.999,4,3),'Gemist');
  assert.deepEqual(x.p.closing45,{cash:6.999,due:7,net:-.001});
  x=fixture(human,api);
  x.start();
  assert.equal(verdict(x,7,4,3),'Nagekomen');
  assert.deepEqual(x.p.closing45,{cash:7,due:7,net:0});
  assert.equal(JSON.parse(JSON.stringify(x.p)).closing45.net,0);
 });
}
test('Lopende voorstellen komen pas ten laste van de afspraak zodra de vergoeding opeisbaar wordt',()=>{
 for(const [dueYear,dueDay,expected] of [[2,7,'Nagekomen'],[1,172,'Nagekomen'],[1,171,'Gemist']]){
  const x=fixture(false);x.start();
  assert.equal(verdict(x,.001,.001,80,{dueYear,dueDay,offer:63}),expected);
 }
});
test('De oorspronkelijke trainer en voorzitter houden de kasafspraak na een overstap. De opvolger erft geen oordeel',()=>{
 const x=fixture(true),{w,t,a,D}=x;
 const chair=t.board20.name,boss=t.boss20.id;
 const extra=pledge(t,'project',2);extra.value=5;a.promises.push(extra);
 x.start();
 assert.equal(extra.result,undefined);
 assert.equal(D.settlementCareer21(w,null,null,x.finish),undefined);
 t.board20={...t.board20,name:'Nieuwe voorzitter'};t.boss20={id:'opvolger'};
 w.club='c2';
 assert.equal(verdict(x,-.001),'Gemist');
 assert.equal(a.trust.c2,undefined);
 assert.equal(w.hall32.links[boss]['b'+t.id+'|'+chair].event,'Bestuursafspraken gemist');
 assert.equal(w.hall32.links.opvolger,undefined);
 assert.match(w.news[0].msg,/Kasafspraak gemist/);assert.ok(w.news[0].msg.includes(t.name));
 assert.equal(extra.result,undefined);
});
test('Overige afspraken tellen precies eenmaal. Een vroegere trainer en een failliete werkgever schuiven niets door',()=>{
 const x=fixture(false),other=pledge(x.t,'project');x.a.promises.push(other);
 x.start();assert.equal(other.result,'Nagekomen');
 assert.equal(verdict(x,0),'Nagekomen');
 const y=fixture(false);y.start();verdict(y,0);
 assert.equal(x.a.trust[x.t.id]-y.a.trust[y.t.id],2);
 const former=fixture(false);former.t.boss20={id:'opvolger'};former.start();
 assert.equal(former.p.result,'Einde dienstverband');assert.equal(former.finish.length,0);
 const b=fixture(false);b.start();b.t.licence={year:2,action:'bankrupt'};
 assert.equal(verdict(b,50),'Vervallen bij faillissement');assert.equal(b.p.closing45,undefined);
 const c=fixture(true);c.start();c.p.result='Vervallen bij faillissement';c.finish[0]();
 assert.equal(c.p.result,'Vervallen bij faillissement');assert.equal(c.p.closing45,undefined);
});
test('Zonder speelschema geldt de kasafspraak nog. Ook vroegere reserveafspraken houden hun eigen bedrag',()=>{
 const x=fixture(false);x.t.pending22=true;
 x.start();assert.equal(verdict(x,0,.001),'Gemist');
 for(const key of ['wages','reserve']){
  const old=fixture(true);old.p.key=key;old.p.value=6;
  old.start();assert.equal(verdict(old,5.999),'Gemist');
 }
});
test('Kas bewaken is voor ondertekening zichtbaar en geeft één afspraak, met de aftrek van open loon',()=>{
 const w=structuredClone(sample),t=w.teams[w.club],a=w.private21;
 a.promises=[];a.contract.policy='kas bewaken';
 const text=ui.ui_coach_talk.summary(w,a.contract);
 assert.match(text,/minstens € 0/);
 assert.match(text,/loon af dat de club al had moeten betalen/);assert.match(text,/spelers en trainers/);
 for(let i=0;i<2;i++)ui.world_deals.mandate21(w,true);
 const promises=a.promises.filter(p=>p.key==='solvency');
 assert.equal(promises.length,1);assert.equal(promises[0].value,0);
 assert.match(promises[0].terms,/onbetaald loon/);
});
