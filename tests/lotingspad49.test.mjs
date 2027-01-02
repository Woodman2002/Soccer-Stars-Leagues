import test from 'node:test';
import assert from 'node:assert/strict';
import {sample,K,C,F,V,setup,admit,play,full,mine,c} from './lotingspad49.mjs';
import {engine} from './bundle.mjs';
const {core_clock:Clock,core_match:M,core_ai:A,world_season_record:Y}=await engine();
const euro=w=>w.fixtures.filter(f=>f.type==='euro');
const pool=(w,k)=>euro(w).filter(f=>+f.code===k);
const toMoney=n=>Math.round(n*1000);
test('23-01 t/m 06, X-21 · na herladen één lagere bekerwinnaar en één echte opvolger per vrijgekomen Europese plaats',()=>{
 const w=JSON.parse(JSON.stringify(setup())),previous=w.history[0];
 const live=euro(w);
 assert.equal(live.length,48);assert.equal(w.euroGroups[0].length,4);
 const before=structuredClone(live);
 assert.ok(w.entries[1].includes('c8'));
 assert.equal(previous.winners.Engeland,previous.champions.Engeland);
 const prior=structuredClone(previous.clubs);
 const placements=structuredClone(w.placements11||[]);
 admit(w);
 assert.deepEqual(w.entries.map(g=>g.length),[16,8,8]);
 const changes=(w.placements11||[]).slice(placements.length).filter(x=>x.reason.includes('volgens de geschoonde eindstand'));
 assert.deepEqual(changes.map(r=>[r.id,r.source]),[['c2','c1'],['c3','c2']]);
 assert.equal(previous.clubs.c1.admitted42,false);
 for(const [id,r] of Object.entries(previous.clubs))assert.equal(r.place,prior[id].place);
 const altered=before.filter(f=>mine('c1')(f)||mine('c2')(f)).map(f=>f.id);
 assert.equal(altered.length,6);
 for(const f of euro(w)){
  const g=before.find(g=>g.id===f.id);
  assert.equal(g.day,f.day);
  if(!altered.includes(f.id))assert.deepEqual(f,g);
  else for(const side of ['h','a'])assert.equal(f[side],({c1:'c2',c2:'c3'})[g[side]]||g[side]);
 }
 assert.deepEqual(w.entries.map(g=>g.filter(id=>w.teams[id].country==='Engeland')),[['c34','c35','c36'],['c37'],['c38']]);
 assert.ok(!w.teams.c2.flows.entry&&!w.teams.c3.flows.entry);
 const after=JSON.parse(JSON.stringify(w));
 play(after,37);
 assert.deepEqual(['c0','c1','c2','c3','c8'].map(id=>after.teams[id].flows.entry||0),[4300,0,4300,817,1634]);
 const teams=new Map(),value=K.europeContribution(after,teams);
 assert.ok(!teams.has('c1'));
 const sum=[...teams.values()].filter(r=>r.country===c).reduce((n,r)=>n+r.units,0);
 assert.equal(value[c],Math.round(sum*50/4)/1000);
 console.log('Nederland dag 37',sum,'twintigsten, vier deelnemers',value[c]);
});
test('23-06/08/11/12/14 · 48 groepsduels, 12 halve finales, drie finales. Reconciliatie van 32 premiesommen en acht bijdragen',()=>{
 const w=full(),clubs=new Map(),points=K.europeContribution(w,clubs);
 assert.equal(euro(w).length,63);
 assert.equal(clubs.size,32);
 for(const [k,g] of w.euroGroups.entries()){
  const games=pool(w,k),first=games.filter(f=>f.stage===3),returns=games.filter(f=>f.stage===4);
  const a=g.map(group=>group.slice().sort((x,y)=>Number(x.slice(1))-Number(y.slice(1))));
  const q=k===0?a.map(b=>b[0]):[a[0][0],a[1][1],a[1][0],a[0][1]];
  assert.deepEqual(first.map(f=>[f.a,f.h]).flat(),q);
  for(const [j,game] of first.entries()){
   const back=returns[j];
   assert.deepEqual([game.h,game.a,game.id],[back.a,back.h,back.leg]);
   assert.deepEqual(back.aggregate,back.winner===back.h?[4,0]:[0,4]);
  }
  assert.equal(games.filter(f=>f.stage===5).length,1);
  const champ=w.winners[K.euros[k]];
  assert.ok(champ&&returns.some(f=>f.winner===champ));
  for(const id of g.flat()){
   const t=w.teams[id],events=games.filter(mine(id));
   assert.equal(events.filter(f=>f.stage<3).length,3);
   const credit=events.reduce((a,f)=>a+(f.prizes?.[Number(f.a===id)]||0),0);
   const total=(t.flows.entry||0)+(t.flows.result||0)+(t.flows.title||0);
   assert.equal(credit,total);
   assert.equal(total,t.prize);
   const wins=events.filter(f=>f.winner===id).length;
   const expected=(k===0?2:0)+wins*[2,1.2,.7][k]+(Number(events.length>=5)+Number(events.length>5)+Number(id===champ))*[2,1,.5][k];
   assert.equal(clubs.get(id).units,Math.round(expected*20));
  }
  assert.equal(w.teams[champ].prize,[24050,9139,4572][k]);
  console.log(K.euros[k],w.teams[champ].name,toMoney(w.teams[champ].prize),clubs.get(champ).units/20,'punten');
 }
 for(const [land,score] of Object.entries(points)){
  const teams=[...clubs.values()].filter(r=>r.country===land);
  assert.equal(score,Math.round(50*teams.reduce((s,r)=>s+r.units,0)/teams.length)/1000);
 }
});
test('23-07 · verlies eerste halve finale en een gelijk totaal na de return laten geen uitdoelpunt beslissen',()=>{
 const w=setup();admit(w);for(const d of [37,65,93,121])play(w,d);
 const f=pool(w,0).find(g=>g.stage===4);
 const first=w.fixtures.find(g=>g.id===f.leg),home=first.winner===f.a;
 w.day=f.day;
 const before=C.matchFor(w,f);
 assert.deepEqual(before.agg,first.sc.slice().reverse());assert.ok(before.ko);
 before.score=home?[3,1]:[1,3];
 for(const half of [1,2,3,4]){
  assert.equal(before.half,half);
  before.clock.elapsed=Clock.boundary(before)-1;
  M.advanceAim(before,1);
  if(half<4){assert.equal(before.phase,'break');M.resumeHalf(before)}
 }
 assert.equal(before.phase,'penalties');
 const {score,winner}=A.simulate(before);
 assert.ok([0,1].includes(winner));
 C.commitMatch(w,f,score,winner,before);
 assert.ok(f.pens&&f.pens[0]!==f.pens[1]);
 console.log('Return gelijk',f.sc,'serie',f.pens,'door',w.teams[f.winner].name);
 assert.deepEqual(f.aggregate,[3,3]);
 assert.equal(f.winner,winner===0?f.h:f.a);
 play(w,128);assert.ok(pool(w,0).some(g=>g.stage===5&&mine(f.winner)(g)));
});
test('23-07/08 · na de eerste halve finale volgt bij faillissement vrije doorgang zonder tweede premie of tweede doelpunt',()=>{
 const w=setup();admit(w);for(const d of [37,65,93,121])play(w,d);
 const first=pool(w,0).filter(g=>g.stage===3).at(-1),id=first.a,other=first.h;
 const t=w.teams[id],left=w.teams[other];
 const cash=left.cash,prize=left.prize,entries=new Map();
 K.europeContribution(w,entries);
 w.day=126;t.cash=-1e9;t.deadline22={year:w.year,day:126};
 V.distress22(w);
 assert.ok(t.pending22&&w.withdrawals22.some(q=>q.club===id));
 assert.ok(!pool(w,0).some(g=>g.stage===4&&mine(id)(g)));
 const next=new Map();K.europeContribution(w,next);
 assert.ok(next.get(id).exit);assert.equal(next.size,entries.size);
 play(w,128);
 assert.equal(left.prize,prize);
 assert.equal(left.cash,cash);
 assert.ok(pool(w,0).some(g=>g.stage===5&&mine(other)(g)));
});
test('23-07/08 · terugtrekking in de groep laat vier echte Nederlandse deelnemers in de noemer staan',()=>{
 const w=setup();admit(w);play(w,37);
 const values=new Map(),initial=K.europeContribution(w,values);
 const t=w.teams.c2,game=euro(w).find(f=>f.sc&&mine(t.id)(f));
 assert.ok(game&&values.has(t.id));
 t.cash=-1e9;t.deadline22={year:w.year,day:42};w.day=42;
 V.distress22(w);
 const clubs=new Map(),later=K.europeContribution(w,clubs);
 assert.ok(clubs.get(t.id).exit);
 assert.ok(game.withdrawn22&&!w.euroGroups[0].flat().includes(t.id));
 assert.equal([...clubs.values()].filter(r=>r.country===c).length,4);
 assert.deepEqual(later,initial);
 for(const d of [65,93,121,128,143])play(w,d);
 assert.ok(!euro(w).some(f=>f.day>37&&mine(t.id)(f)));
 assert.ok(K.euros.every(k=>w.winners[k]));
});
test('23-12/14 · dezelfde club met dezelfde bezoekers, uitduels en uitslagen op de drie niveaus',()=>{
 const base=setup();admit(base);
 const id='c0',opponents=['c34','c68','c102','c136','c136','c170'];
 const home=[0,2,4,5],cash=[];
 for(const k of [0,1,2]){
  const w=structuredClone(base),t=w.teams[id],startCash=t.cash;
  w.fixtures=w.fixtures.filter(f=>f.type!=='euro');
  const games=K.euDays.map((day,j)=>{
   const [a,b]=home.includes(j)?[id,opponents[j]]:[opponents[j],id];
   assert.notEqual(w.teams[a].country,w.teams[b].country);
   return K.fixture(w,day,a,b,'euro',String(k),j,j>=4,j<3?{group:0}:{});
  });
  games[4].leg=games[3].id;
  let received=0,takings=0,net=0;
  const route=[];
  for(const [j,g] of games.entries()){
   const side=Number(g.a===id);w.day=g.day;
   const before=toMoney(t.cash);
   assert.ok(C.commitMatch(w,g,side?[0,2]:[2,0],side));
   const b=g.sales9;
   const income=side?0:toMoney(b.net+b.revenue+b.hospitality-b.cost-b.organisation);
   const paid=toMoney(g.prizes[side]);
   received+=paid;takings+=income;net+=toMoney(t.cash)-before;
   assert.equal(net,received+takings);
   assert.equal(net,toMoney(t.cash-startCash));
   if([2,4,5].includes(j))route.push([received,takings,net]);
  }
  assert.equal(received,toMoney(t.prize));
  cash.push(route);
  console.log('PSV · premie, netto thuis, kasverschil',K.euros[k],route);
 }
 for(let round=0;round<3;round++){
  for(const metric of [0,2]){
   assert.ok(cash[0][round][metric]>cash[1][round][metric]);
   assert.ok(cash[1][round][metric]>cash[2][round][metric]);
  }
 }
});
test('23-15 · na de drie Nederlandse titels volgt pas twee seizoenen later de extra CL-plaats in de loting',()=>{
 const w=full(),local=g=>g.map(a=>a.filter(id=>w.teams[id].country===c));
 const prior=structuredClone(w.entries);
 // Isolate ranking, holding the sporting finish and the lower cup winner fixed.
 function close(){
  for(const country in K.initialCo){
   w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
   w.winners[country]=country===c?'c8':w.pyramid[country][0][0];
  }
  const h={year:w.year,clubs:{},champions:{},winners:{...w.winners}};
  w.history.unshift(h);K.updateEurope(w);
  w.year++;K.setupSeason(w);
  return h;
 }
 assert.equal(K.ranking(w)[5].country,c);
 assert.equal(K.europeContribution(w)[c],12.975);
 assert.ok(w.teams.c1.pending22);
 const end2=close(),start3=structuredClone(w.entries);
 assert.deepEqual(end2.countries44[1],[c,25.775,12.975,3,1,1]);
 assert.equal(w.year,3);assert.equal(K.ranking(w)[1].country,c);
 assert.deepEqual(local(start3),local(prior));
 assert.equal(w.euroGroups[0].flat().includes('c3'),false);
 assert.ok(w.euroGroups[2].flat().includes('c3'));
 for(const d of K.euDays)play(w,d,id=>1000*Number(w.teams[id].country===c)+Number(id.slice(1)));
 assert.deepEqual(w.entries,start3);
 const points=K.europeContribution(w)[c];
 assert.ok(points<12.975);
 const end3=close();
 assert.equal(w.year,4);
 assert.deepEqual(local(w.entries),[['c0','c2','c3'],['c8'],['c4']]);
 const group=w.euroGroups[0].find(g=>g.includes('c3'));
 assert.equal(group.length,4);assert.equal(pool(w,0).filter(mine('c3')).length,3);
 console.log('S3 bijdrage',points,'rang',end3.countries44.findIndex(a=>a[0]===c)+1,'S4 AZ in CL met',group.map(id=>w.teams[id].name));
});
test('H-K03 · puntenkampioen, geweigerde bekerwinnaar, verplichte degradatie, play-off, onderste vacature en een tweede beoordeling',()=>{
 const w=structuredClone(sample),champions={};
 for(const country in K.initialCo){
  const tiers=w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  champions[country]=w.winners[country]=tiers[0][0];
 }
 const [a,b,,e]=w.pyramid[c],nl=g=>g.map(x=>x.filter(id=>w.teams[id].country===c));
 const first=a[0];
 for(const f of w.fixtures.filter(f=>f.type==='league'&&f.code===c+'/0')){
  const home=a.indexOf(f.h)<a.indexOf(f.a);
  f.sc=home?[1,0]:[0,1];f.winner=home?f.h:f.a;
 }
 w.teams[first].licence={year:1,points:3,action:'points'};
 const final=K.fixture(w,150,a[4],b[0],'cup',c,5,true);
 w.day=150;C.commitMatch(w,final,[0,1],1);K.afterDomestic(w,150);
 assert.equal(w.winners[c],b[0]);
 const po=K.fixture(w,161,a[6],b[1],'playoff',c,0,true);
 w.day=161;C.commitMatch(w,po,[0,2],1);
 const clubs=Y.clubSeasonRecords(w);
 assert.deepEqual(clubs[first].points42,{earned:42,deducted:3,total:39});
 assert.deepEqual(clubs[b[1]].playoff42,{other:a[6],won:true});
 for(const r of Object.values(clubs)){
  if(r.division>0&&r.place===1)r.next--;
  if(r.division<4&&r.place===8)r.next++;
 }
 clubs[a[6]].next=1;clubs[b[1]].next=0;
 for(const [id,action] of [[a[1],'drop'],[b[0],'refuse'],[e[7],'bankrupt']]){
  clubs[id].licence=w.teams[id].licence={year:2,action};
 }
 w.teams[e[7]].pending22=true;
 w.day=172;w.finished=true;
 w.history=[{year:1,clubs,winners:w.winners,champions,scores:[],reports:[],club:w.club}];
 K.reseat11(w,clubs);K.updateEurope(w);
 assert.deepEqual([a[1],b[0],b[1],e[7]].map(id=>clubs[id].next),[1,1,0,4]);
 assert.deepEqual(nl(w.entries),[['c0','c2'],['c3'],['c4']]);
 const old=w.placements11.length;
 K.reseat11(w,clubs);assert.equal(w.placements11.length,old);
 w.year++;K.setupSeason(w);
 for(const id of ['c2',e[7]])for(const p of w.teams[id].roster.slice(4))p.injuredUntil=18;
 for(const t of Object.values(w.teams)){t.flows={};t.prize=0}
 w.day=17;
 const reload=x=>JSON.parse(JSON.stringify(x));
 function run(x){
  K.registration22(x);x.registered42=x.year;
  assert.deepEqual(nl(x.entries),[['c0','c3'],['c4'],['c5']]);
  assert.equal(new Set(x.entries.flat()).size,32);
  assert.deepEqual(x.history[0].clubs[first].points42,{earned:42,deducted:3,total:39});
  for(let d=0;d<4;d++)assert.equal(K.division(x,c,d).length,8);
  x=reload(x);x.day=18;F.saleDay9(x);play(x,37);
  const fees=Object.values(x.teams).map(t=>[t.id,t.flows.entry||0]).filter(([,n])=>n);
  assert.equal(fees.length,32);
  assert.equal(fees.reduce((s,[,n])=>s+n,0),16*4300+8*1634+8*817);
  assert.equal(fees.filter(([id])=>!x.entries.flat().includes(id)).length,0);
  return {fees,places:x.placements11,clubs:x.history[0].clubs};
 }
 assert.deepEqual(run(structuredClone(w)),run(reload(w)));
});
test('H-K01/02 · 72 nieuwe landensommen in negen gecontroleerde seizoenen, iedere finale en het oudste jaar apart',()=>{
 const w=structuredClone(sample),window=Array(5).fill(K.initialCo);
 let n=0,stages=0;
 function close(){
  for(const country in K.initialCo){
   w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
   w.winners[country]=w.pyramid[country][0][w.year%8];
  }
  const h={year:w.year,clubs:{},champions:{},winners:{...w.winners}};
  w.history.unshift(h);K.updateEurope(w);
  return h;
 }
 close();
 for(let year=2;year<=10;year++){
  w.year=year;K.setupSeason(w);
  // A total order gives known group results, with a different set of winners each season.
  const order=id=>((year*13+1)*Number(id.slice(1))+year*19)%277;
  for(const d of K.euDays)play(w,d,order);
  const games=euro(w);
  assert.equal(games.length,63);
  const values=K.europeContribution(w);
  assert.deepEqual(K.europeContribution({...w,fixtures:games.slice().reverse()}),values);
  assert.deepEqual(K.europeContribution({...w,fixtures:games.slice().sort((a,b)=>a.h.localeCompare(b.h))}),values);
  const source={};
  for(const country in K.initialCo){
   const domestic=id=>w.teams[id].country===country;
   let earned=0,participants=0;
   for(const [k,g] of w.entries.entries()){
    const clubs=g.filter(domestic);
    participants+=clubs.length;
    for(const id of clubs){
     const duels=games.filter(mine(id)),wins=duels.filter(f=>f.winner===id).length;
     const rounds=Number(duels.length>=5)+Number(duels.length===6)+Number(w.winners[K.euros[k]]===id);
     earned+=(k===0?200:0)+wins*[200,120,70][k]+rounds*[200,100,50][k];
    }
   }
   source[country]=Math.floor((earned*10+participants/2)/participants)/1000;
   assert.equal(source[country],values[country],country+' S'+year);n++;
  }
  window.push(source);window.shift();
  const h=close();
  for(const [country,total,recent] of h.countries44){
   assert.equal(recent,source[country]);
   assert.equal(total,window.reduce((s,row)=>s+Math.round(row[country]*1000),0)/1000);
  }
  stages+=games.length;
  console.log('S'+year,JSON.stringify(source));
 }
 assert.equal(n,72);assert.equal(stages,567);
});
