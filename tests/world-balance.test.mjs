// De looptijd wordt afzonderlijk gevarieerd bij hetzelfde actuele salaris, de jaarsluiting bij dezelfde loonlijst.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,world_market:M,core_players:P}=await engine();

function champions(){
 const w=C.createWorld('c68',123),t=w.teams[w.club];
 w.year=2;w.day=22;
 w.entries=[[t.id],['c1'],['c2']];
 const wish=p=>D.europe41(w,t,p,t);
 const p=t.roster.find(a=>wish(a).label.startsWith('Harde'));
 assert.ok(p);
 return {w,t,p,wish};
}

test('Champions League is individueel. Deelname blijft gelden na uitschakeling, andere toernooien voldoen niet',()=>{
 const {w,t,p,wish}=champions();
 // Compare the same three-year remainder as in the original fixture.
 // A longer guarantee can bind even when the sport premium changes.
 p.contract=3;
 const entry=D.proposal(w,t,p,t);
 assert.ok(entry.willing&&wish(p).qualified&&wish(p).discount>0);
 assert.ok(t.roster.some(a=>wish(a).label===''));
 assert.ok(t.roster.some(a=>wish(a).label.startsWith('Speelt graag')));
 assert.ok(t.roster.some(a=>wish(a).label.startsWith('Sterke voorkeur')));
 w.euroGroups=[];w.winners={0:'c1'};
 assert.deepEqual(D.proposal(w,t,p,t),entry);
 for(const other of [1,2]){
  w.entries=[['c1'],[],[]];w.entries[other].push(t.id);
  const a=D.proposal(w,t,p,t);
  assert.ok(wish(p).hard&&!a.willing);
  assert.match(a.reason,/alleen.*Champions League/);
  assert.ok(a.weekly>entry.weekly);
  assert.ok(t.roster.some(x=>wish(x).label.startsWith('Sterke')&&D.proposal(w,t,x,t).willing));
  const length=p.contract;
  assert.equal(M.renew(w,p.id,4,undefined,9999),false);
  assert.equal(p.contract,length);
 }
});

test('Een lange loongarantie kan de geldelijke CL-voorkeur afdekken terwijl de sportieve eis blijft gelden',()=>{
 const {w,t,p}=champions();
 // Op 18-jarige leeftijd verdiende deze speler in de oude start €63.995.
 // Behoud nu zijn werkelijke salaris, zoals bij de driejarige tegenproef.
 const weekly=p.week17;
 p.contract=4;
 const withTicket=D.proposal(w,t,p,t);
 w.entries=[['c1'],[t.id],[]];
 const withoutTicket=D.proposal(w,t,p,t);
 assert.ok(withTicket.willing&&!withoutTicket.willing);
 assert.match(withoutTicket.reason,/alleen.*Champions League/);
 // Both private thresholds are identical. The public request is the
 // first wage step at or above the guaranteed minimum.
 assert.equal(withTicket.minimum,withoutTicket.minimum);
 assert.equal(withTicket.minimum,97.052);
 assert.equal(withTicket.weekly,97.5);
 assert.equal(withoutTicket.weekly,withTicket.weekly);
 // Bij een lagere garantie verschilt naast bereidheid ook de looneis.
 assert.ok(weekly>63.995);
 p.week17=63.995;
 const reduced=D.proposal(w,t,p,t);
 w.entries=[[t.id],['c1'],['c2']];
 const placed=D.proposal(w,t,p,t);
 assert.ok(placed.willing&&!reduced.willing);
 assert.ok(reduced.weekly>placed.weekly&&placed.weekly>placed.minimum);
});

test('Werkelijke plaatsing in het seizoen van de afspraak telt ook voor een vrije speler, een optie en bij verlenging',()=>{
 const {w,t,p,wish}=champions();
 const free=structuredClone(p);delete free.mood17;delete free.week17;
 free.contract=0;free.free20=w.year;
 t.roster.splice(t.roster.indexOf(p),1);
 w.free.push(free);
 assert.equal(D.proposal(w,t,free,null).willing,true);
 w.day=165;
 assert.match(D.proposal(w,t,free,null).reason,/wacht op bevestiging/);
 assert.equal(wish(p).hard,false);
 assert.equal(D.europe41(w,t,p,t,false,true).qualified,true);
 w.nextEntries41=[['c2'],[t.id],[]];
 assert.equal(wish(p).hard,true);
 assert.match(D.proposal(w,t,free,null).reason,/alleen.*Champions League/);
 w.entries=[['c2'],[t.id],[]];
 w.nextEntries41=[[t.id],[],[]];
 assert.equal(D.proposal(w,t,free,null).willing,true);
 w.day=22;
 assert.equal(D.europe41(w,t,p,t,false,true).qualified,false);
 assert.equal(D.proposal(w,t,p,w.teams.c1,3,5,'option').reason.includes('Champions League'),false);
 assert.match(D.proposal(w,t,p,w.teams.c1,3,5,'loan').reason,/Champions League/);
});

test('Sportieve ondergrens verandert de verlenging en de transferwens zonder een bestaand contract te ontbinden',()=>{
 const {w,t,p}=champions();
 const full=t.roster.map(x=>[x.id,P.overall(x),x.contract,x.week17]);
 w.nextEntries41=[['c1'],[t.id],[]];w.finished=true;
 D.movement11(w,t,{division:t.division});
 assert.equal(p.mood17.request,'Transfer');
 assert.ok(D.retention20(w,t,p).exit);
 assert.equal(D.renewPlan20(w,t,p,D.retention20(w,t,p)),undefined);
 assert.deepEqual(full,t.roster.map(x=>[x.id,P.overall(x),x.contract,x.week17]));
 w.nextEntries41=[[t.id],[],[]];
 D.movement11(w,t,{division:t.division});
 assert.ok(!p.mood17.sport41);
});

test('Uitzendrechten, prijzengeld en loonruimte volgen de nieuwe divisie zonder de kas of attributen te corrigeren',()=>{
 const w=C.createWorld('c207',193),t=w.teams.c207;
 const cash=t.cash,quality=P.quality(t),pay=F.wagePlan10(w,t).weekly;
 const plans=[0,1,2,3,4].map(division=>{
  t.division=division;
  const {income,merit}=F.settlement(w,t,{place:4});
  const plan=F.wagePlan10(w,t);
  assert.equal(plan.weekly,pay);
  const other={...t,prestige:45};
  assert.equal(F.settlement(w,other,{place:4}).merit,merit);
  return [income,merit,plan.capacity];
 });
 for(let i=1;i<plans.length;i++)for(let j=0;j<3;j++)assert.ok(plans[i-1][j]>plans[i][j],JSON.stringify(plans));
 assert.equal(t.cash,cash);
 assert.equal(P.quality(t),quality);
 const reduced=F.wagePlan10(w,t).capacity;
 t.division=0;
 assert.ok(F.wagePlan10(w,t).capacity>reduced);
});

test('Oude rechten worden uitbetaald. Alleen reguliere thuisduels komen in de volgende loonbegroting',()=>{
 const w=C.createWorld('c207',196),t=w.teams.c207;
 w.day=80;t.division=2;delete w.rights41From;
 const expected=F.settlement(w,t,{place:7});
 D.init20(w);
 assert.equal(w.rights41From,w.year+1);
 assert.deepEqual(F.settlement(w,t,{place:7}),expected);
 const receipt={net:41,organisation:8,released:11};
 w.fixtures=[{id:'a',h:t.id,type:'league',sales9:receipt},{id:'b',h:t.id,type:'cup',sales9:{...receipt,net:1000}}];
 t.commerce9={year:w.year,deferred:0};
 F.endSales9(w,t);
 assert.equal(t.commerce9.leagueNet41,44);
 t.ledger={division:2,leagueDates41:1,leagueNet41:44,gate:5000};
 assert.equal(F.gatePlan41(w,t),308);
 const budget=F.wagePlan10(w,t);
 t.ledger.gate*=10;t.ledger.prizes=99999;
 assert.deepEqual(F.wagePlan10(w,t),budget);
 t.ledger.leagueDates41=0;
 assert.equal(F.gatePlan41(w,t),0);
 w.year++;D.init20(w);
 assert.ok(F.settlement(w,t,{place:7}).merit>0);
});

test('Ontwikkeling is eenmalig. Individuele belasting heeft invloed, de divisie op zichzelf niet',()=>{
 const w=C.createWorld(null,8),t=w.teams.c0;
 const ratings=Object.values(w.teams).flatMap(t=>t.roster);
 assert.ok(ratings.some(p=>p.age>=35)&&ratings.some(p=>p.age<=21));
 for(const original of t.roster){
  const first=structuredClone(original),last=structuredClone(original);
  const event=D.develop12(w,t,first);
  assert.deepEqual(D.develop12(w,t,first),event);
  assert.equal(first.development.length,1);
  assert.deepEqual(D.develop12(w,{...t,division:3},last).attrs,event.attrs);
 }
});

for(const extra of [0,1000])test('AZ, €'+extra*1000+' extra · Een positieve kas kan al nodig zijn voor de jaarrekening. Oud loon, sponsor en termijnen tellen eenmaal',()=>{
 const w=C.createWorld(null,24106),t=w.teams.c3;
 w.day=91;
 // De werkelijke opening heeft al onvoldoende ruimte bij nul tekengeld.
 // Met een afzonderlijke kasreserve zijn beide kanten van de grens bereikbaar.
 t.cash=F.round9(t.cash+extra);
 const money=t.cash;
 const b=F.budgetForecast(w,t);
 const room=F.closingRoom41(w,t);
 assert.ok(room<=t.cash);
 const locked=F.round9(t.cash-room+125);
 t.facilities.maintenance=F.round9(t.facilities.maintenance+locked);
 const constrained=F.closingRoom41(w,t);
 assert.ok(constrained<=money-124.99);
 // This board will not cover an expected deficit with a speculative
 // sporting upside. The immediate payment still fits the cash balance.
 t.board20.ambition=0;
 const player={week17:1},offer=fee=>F.commitment42(w,t,player,{weekly:1,fee});
 const expensive=F.round9(money-100),refused=offer(expensive);
 assert.equal(refused.hard,'');
 assert.equal(refused.today,100);
 assert.ok(refused.rows[0].cash<0);
 assert.match(refused.reason,/jaarafrekening/);
 assert.ok(!F.sustainableSigning(w,t,player,expensive));
 // Check both sides of the actual year-end limit in whole euros.
 const limit=Math.round(offer(0).rows[0].cash*1000);
 if(extra)assert.ok(limit>0&&limit<Math.round(expensive*1000));
 else{
  assert.ok(limit<0);
  assert.ok(!offer(0).ok&&!F.sustainableSigning(w,t,player,0));
 }
 if(extra)for(const euro of [-1,0,1]){
  const fee=(limit+euro)/1000;
  assert.equal(offer(fee).rows[0].cash,(0-euro)/1000);
  assert.equal(F.sustainableSigning(w,t,player,fee),euro<=0);
 }
 const later=F.closingRoom41(w,t,52,164);
 assert.ok(later>F.closingRoom41(w,t,52));
 assert.ok(Math.abs((constrained-later)-52*(1-D.portion11(w,164)))<.002);
 w.globe20.bills.push({year:w.year,day:150,to:t.id,from:'c0',amount:40});
 assert.equal(F.closingRoom41(w,t),constrained);
 assert.equal(D.due20(w,t),40);
 w.globe20.bills.push({year:w.year,day:150,from:t.id,to:'c0',amount:2000});
 assert.equal(F.closingRoom41(w,t),constrained);
 t.playerDue11=10;
 assert.equal(F.round9(F.closingRoom41(w,t)-constrained),-10);
 assert.equal(t.cash,money);
 w.finished=true;w.day=172;
 assert.ok(F.closingRoom41(w,t)<t.cash);
 t.bank10={year:w.year,closed:true};
 assert.equal(F.closingRoom41(w,t),money-10);
 assert.ok(b.payroll>0);
});
