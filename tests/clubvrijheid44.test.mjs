import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_board:B,world_deals:D,world_competitions:K,world_finance:F,
 core_players:P,world_season_record:H}=await engine();
const sample=C.createWorld(null,23901);
// Independent inputs at a single awards meeting. There is no season loop.
function ceremony(count,place=1,level=80,registered=true){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=172;w.finished=true;
 const tiers=w.pyramid[t.country]=Array.from({length:5},(_,i)=>K.division(w,t.country,i));
 const order=tiers[0];order.splice(order.indexOf(t.id),1);order.splice(place-1,0,t.id);
 const clubs=H.clubSeasonRecords(w);
 w.history=[{year:w.year,clubs,board:{trust:50},winners:{}}];
 if(registered)for(const id of order)w.globe20.clubs[id]={minutes42:90,quality42:(id===t.id?level:77)*90};
 t.titleRun20=count;
 const initial=structuredClone(t.rep20),start=P.quality(t),cash=t.cash;
 D.season20(w,Object.fromEntries(order.map(id=>[id,clubs[id]])));
 assert.equal(t.cash,cash);assert.equal(P.quality(t),start);
 const rep=t.rep20;
 t.prestige=.36*rep.history+.41*rep.sport+.12*rep.world+.11*rep.finance;
 const base=F.marketIncome(w,t);
 console.log('Reeks',count,place,level,t.titleRun20,initial.sport,rep.sport,base);
 return {titles:t.titleRun20,state:{initial,rep,base,start,cash}};
}
test('3.03 en 6.08 · een dertigste titel heeft dezelfde sportieve en economische waardering als de eerste',()=>{
 const first=ceremony(0),repeat=ceremony(29);
 assert.equal(first.titles,1);
 assert.equal(repeat.titles,30);
 assert.deepEqual(repeat.state,first.state);
 const lost=ceremony(29,8);
 assert.equal(lost.titles,0);
 assert.ok(lost.state.rep.sport<first.state.rep.sport);
 assert.ok(lost.state.base<first.state.base);
 const noEvidence=ceremony(0,5,0,false).state;
 assert.equal(noEvidence.rep.sport,noEvidence.initial.sport);
});
test('3.01–3.14 · huidige middelen en eigen publiekswaarde kunnen voor zowel MVV als PSV de doorslag geven',()=>{
 const w=structuredClone(sample),big=w.teams.c0,small=w.teams.c32;
 assert.match(small.name,/MVV/);
 const rights=(id,model,level)=>F.marketIncome(w,{...model,id,name:w.teams[id].name},level);
 const scale=[];
 for(let d=0;d<5;d++){
  const rows=[small,big].map(current=>{
   const high=rights(big.id,current,d),low=rights(small.id,current,d);
   assert.equal(high,low);
   return high;
  });
  assert.ok(rows[1]>rows[0]);scale.push(rows);
 }
 for(let d=1;d<5;d++)for(let n=0;n<2;n++)assert.ok(scale[d-1][n]>scale[d][n]);
 console.log('Rechten bij actuele aanhang van MVV en PSV per niveau',scale);
});
function meeting(cash,amount,owed=false){
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 w.day=1;F.saleDay9(w);
 for(const p of t.roster)p.week17=.1;
 w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;t.cash=cash;

 const f=K.fixture(w,w.day,t.id,'c1','league',t.country+'/0');
 f.sc=[1,1];f.winner=null;
 if(amount){
  w.teams.c1.cash=amount+2000;
  w.globe20.bills.push({year:w.year,day:w.day+1,to:owed?t.id:'c1',from:owed?'c1':t.id,amount});
 }
 if(F.bridgeLine44&&amount&&!owed)assert.ok(F.bridgeLine44(w,t).backed,JSON.stringify(F.bridgeLine44(w,t)));
 const report=B.boardReport(w);
 assert.equal(report.played,1);
 console.log('Bestuur',cash,amount,owed,report.pressure,report.trust);
 return report;
}
test('7.03 · geen automatische vertrouwensstraf bij één euro gedekt rood',()=>{
 const yes=meeting(.001,400),no=meeting(-.001,400);
 assert.equal(no.pressure,0);assert.equal(no.trust,yes.trust);
});
test('7.09 · het bestuur weegt de betaalbaarheid van de termijnen aan beide kanten van nul',()=>{
 const a=meeting(-200,400),b=meeting(500,40000,true);
 assert.ok(b.pressure<a.pressure);
 assert.ok(b.trust<a.trust);
});

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A,ui_licensing:V}=await engine('ui/game.js','ui/tournament-panels.js');
test('7.02 · resultaat en eindkas blijven per jaar apart zichtbaar, ook zonder inschrijving en bij oude opslag',()=>{
 const w=structuredClone(sample),t=w.teams.c32;
 w.finished=true;w.day=172;t.pending22=true;
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[
  country,w.strength[country].map((_,d)=>Object.values(w.teams)
   .filter(c=>c.country===country&&c.division===d&&!c.pending22).map(c=>c.id))
 ]));
 assert.ok(C.newSeason(w));
 const h=w.history[0];
 for(const c of [t,w.teams.c0]){
  assert.ok(Number.isFinite(c.ledger.balance9.profit));
  assert.equal(h.profit44?.[c.id],c.ledger.balance9.profit);
  const old=h.unrankedMoney22?.[c.id]??h.clubs[c.id].money;
  assert.equal(c.ledger.closing,old[0]);
  assert.equal(old.length,7);
  console.log(c.name,'slot',old[0],'resultaat',h.profit44[c.id]);
 }
 assert.notEqual(h.unrankedMoney22[t.id][0],h.profit44[t.id]);
 const copy=JSON.parse(JSON.stringify(w));
 const club=copy.teams[t.id];delete club.ledger;
 assert.match(A.financesOf(copy,club),/Jaarresultaat/);
 assert.match(V.clubReport11(copy,club),/Resultaat boekjaar S1/);
 delete copy.history[0].profit44;
 assert.doesNotMatch(A.financesOf(copy,club),/Jaarresultaat/);
 assert.doesNotMatch(V.clubReport11(copy,club),/Resultaat boekjaar S1/);
});
