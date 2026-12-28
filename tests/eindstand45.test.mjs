import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_competitions:K,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901),round=F.round9;

function setup(size=8,division=0){
 const w=structuredClone(sample),country='Nederland';
 const ids=K.division(w,country,division).slice(0,size);
 w.day=147;w.registered42=w.year;
 for(const id of K.division(w,country,division).slice(size))w.teams[id].pending22=true;
 const code=country+'/'+division;
 const ff=K.rounds(ids).flatMap((a,i)=>a.map(([h,a])=>({
  h,a,id:h+'-'+a,type:'league',code,stage:i,day:K.leagueDays[i],
  sc:ids.indexOf(h)<ids.indexOf(a)?[1,0]:[0,1]})));
 w.fixtures=ff;
 const t=w.teams[ids[4]];
 t.commerce9={year:w.year,deal:0,partner:'geen',remaining:0,covered:[],played:{},seats:0,total:0};
 return {w,t,ids,ff,code,country};
}

test('Definitieve plek vijf, ook vóór publicatie, levert één bedrag aan alle drie scenario’s',()=>{
 for(const size of [6,8])for(const div of [0,1,2,3]){
  const {w,t,ids,country}=setup(size,div);
  const known=F.settlement(w,t,{place:5}).merit;
  assert.ok(known>0);
  for(const published of [false,true]){
   if(published){w.day=165;w.pyramid[country]={[div]:ids};}
   const before=JSON.stringify(t),b=F.budgetForecast(w,t);
   assert.equal(b.merit,known);
   const p=F.commitment42(w,t),row=p.rows[0];
   assert.equal(p.outlook.place,5);assert.equal(p.outlook.merit,known);
   assert.equal(row.upside,row.cash);assert.equal(row.downside,row.cash);
   assert.equal(row.cash,b.closing);
   assert.equal(F.closingRoom41(w,t),round(Math.min(t.cash,b.prudent29)));
   assert.equal(JSON.stringify(t),before);
  }
 }
});

test('Verschil van één euro, geen fictief prijzengeld, een bestuur mag een financieel haalbaar risico nemen',()=>{
 const {w,t,ids,country}=setup();
 w.day=168;w.pyramid[country]=[ids];
 t.cash=10000;
 const x=F.budgetForecast(w,t);
 assert.ok(x.closing>0&&x.closing<t.cash);
 for(const owner of [false,true]){
  if(owner)w.owner21={active:t.id,portfolio:{[t.id]:{pct:90}}};
  const pass=F.commitment42(w,t,null,{fee:x.closing});
  const fail=F.commitment42(w,t,null,{fee:round(x.closing+.001)});
  assert.equal(pass.rows[0].cash,0);
  assert.equal(fail.rows[0].upside,-.001);
  assert.match(fail.warning,/tekort/);
  assert.equal(fail.ok,owner);assert.ok(pass.ok);
 }
});

test('Open wedstrijd, puntenstraf, eindstand en herberekening op dezelfde dag',()=>{
 const {w,t,ids,ff}=setup();
 w.day=146;
 const last=ff.find(f=>f.h===t.id&&f.a===ids[3]);
 delete last.sc;
 const open=F.commitment42(w,t);
 assert.ok(open.outlook.award45.best>1);
 assert.ok(open.outlook.award45.best<=open.outlook.place&&open.outlook.place<=open.outlook.award45.worst);
 assert.equal(F.budgetForecast(w,t).merit,0);
 last.sc=[0,1];
 assert.equal(F.wagePlan10(w,t).outlook.place,5);
 t.licence={points:8,year:w.year};
 assert.equal(F.wagePlan10(w,t).outlook.place,6);
 t.licence.year++;
 assert.equal(F.wagePlan10(w,t).outlook.place,5);
 last.forfeit14={double:true};last.sc=[0,0];
 assert.equal(F.wagePlan10(w,t).outlook.place,K.standings(w,t.country,t.division).findIndex(r=>r.id===t.id)+1);
});

test('Gedeelde plaats levert pas ná het beslissingsduel een vaste premie op',()=>{
 const {w,t,ids,ff,code}=setup();
 const rival=ids[3];
 for(const f of ff)if([t.id,rival].includes(f.h)&&[t.id,rival].includes(f.a))f.sc=[0,0];
 const view=()=>F.wagePlan10(w,t).outlook;
 assert.equal(F.budgetForecast(w,t).merit,0);
 assert.equal(view().award45.best,4);assert.equal(view().award45.worst,5);
 assert.equal(view().award45.high,F.settlement(w,t,{place:4}).merit);
 const order=ids.slice();[order[3],order[4]]=[order[4],order[3]];
 w.tie21={['league:'+code]:{done:true,contested:[t.id,rival],ids:order}};
 assert.equal(view().place,4);assert.equal(F.budgetForecast(w,t).merit,F.settlement(w,t,{place:4}).merit);
});

test('Geen prijzengeld voor de wachtkamer of na terugtrekking. Oud rechtenstelsel gebruikt zijn eigen formule',()=>{
 const {w,t,ids,country}=setup();
 w.pyramid[country]=[ids,[],[],[],K.division(w,country,4)];
 const wait=w.teams[w.pyramid[country][4][0]];
 assert.equal(F.wagePlan10(w,wait).outlook.merit,0);
 w.rights41From=w.year+1;
 const expected=F.settlement(w,t,{place:5}).merit;
 assert.ok(expected<0);assert.equal(F.wagePlan10(w,t).outlook.merit,expected);
 t.withdrawn22=w.year;t.pending22=true;
 assert.equal(F.budgetForecast(w,t).merit,0);
 assert.equal(F.wagePlan10(w,t).outlook.merit,0);
});

test('Publieksbonus blijft onzeker tijdens de play-off en telt pas bij de jaarafrekening mee',()=>{
 const {w,t,ids,ff,country}=setup();
 w.day=159;w.pyramid[country]=[ids];
 const s=t.commerce9;
 Object.assign(s,{partner:'publiek',deal:100,total:900,seats:1000});
 const f={id:'extra',type:'playoff',day:161,code:country,h:t.id,a:ids[1]};
 ff.push(f);
 const read=()=>F.commitment42(w,t).rows[0];
 const a=read();assert.ok(a.cash<a.upside&&a.cash>a.downside);
 f.sc=[1,0];w.day=162;
 const b=read();assert.equal(b.cash,b.upside);assert.equal(b.cash,b.downside);
 assert.equal(F.guaranteedSponsor11(w,t),54);
 const before=t.cash;
 F.settleSponsor11(w,t,1);assert.equal(round(t.cash-before),54);
 F.settleSponsor11(w,t,1,true);assert.equal(round(t.cash-before),109.8);
 F.settleSponsor11(w,t,1,true);assert.equal(round(t.cash-before),109.8);
});

test('Europees sponsorbedrag verhoogt de eindopbrengst één keer en komt niet eerder op de bank',()=>{
 const {w,t}=setup();
 Object.assign(t.commerce9,{partner:'vast',deal:150,earned42:6.25});
 const before=F.commitment42(w,t).rows[0];
 t.commerce9.earned42=0;
 const zero=F.commitment42(w,t).rows[0];
 for(const k of ['cash','upside','downside'])assert.equal(round(before[k]-zero[k]),6.25);
 t.commerce9.earned42=6.25;
 assert.equal(F.guaranteedSponsor11(w,t),150);
 const cash=t.cash;
 F.settleSponsor11(w,t,.5);assert.equal(round(t.cash-cash),75);
 assert.equal(D.portion11(w)<1,true);
});

test('Ingetrokken en reglementaire thuisduels leveren geen recette meer op, terugbetaling telt één keer',()=>{
 for(const mode of ['afgelast','verstek']){
  const w=structuredClone(sample),t=w.teams.c0;
  w.day=18;t.licenceYear9=w.year;F.saleDay9(w);
  const s=t.commerce9,homes=w.fixtures.filter(f=>s.covered.includes(f.id));
  assert.equal(homes.length,7);assert.ok(s.deferred>0);
  const before=F.budgetForecast(w,t),net=F.gatePlan41(w,t,true);
  const line=F.bridgeLine44(w,t).yearEnd44,first=homes.shift();
  if(mode==='afgelast')w.fixtures=w.fixtures.filter(f=>f!==first);
  else {first.sc=[3,0];first.forfeit14={};}
  const partial=F.budgetForecast(w,t);
  let balance=s.deferred;
  for(let i=7;i>1;i--)balance=round(balance-round(balance/i));
  assert.equal(partial.refund45,balance);
  assert.equal(round(before.closing-partial.closing),balance);
  assert.equal(F.bridgeLine44(w,t).yearEnd44,line);
  assert.ok(Math.abs(F.gatePlan41(w,t,true)-net*6/7)<.001);
  for(const f of homes){f.sc=[2,2];F.gameSales9(w,f,t,w.teams[f.a])}
  assert.equal(F.gatePlan41(w,t,true),0);
  assert.equal(F.budgetForecast(w,t).refund45,balance);
  const prior=t.cash;
  F.endSales9(w,t);
  assert.equal(s.refund,balance);
  assert.equal(round(prior-t.cash),balance);
  assert.equal(F.budgetForecast(w,t).refund45,0);
  F.endSales9(w,t);assert.equal(round(prior-t.cash),balance);
 }
});

test('Geen opkomst bij een definitief leeg programma geeft alleen het overeengekomen minimum',()=>{
 const {w,t,ids,country}=setup();
 w.pyramid[country]=[ids];
 Object.assign(t.commerce9,{partner:'publiek',deal:500,total:0,seats:0});
 assert.equal(F.sponsor9(w,t),270);
 assert.equal(F.guaranteedSponsor11(w,t),270);
});

test('Bekende titel- en bekerpremie van de trainer en eigenaar van een contract gaan één keer van de eindkas af',()=>{
 const {w,t,ids,country}=setup();
 ids.splice(ids.indexOf(t.id),1);ids.unshift(t.id);
 w.day=165;w.pyramid[country]=[ids];
 const c=t.boss20.deal21,p=t.roster[0];
 Object.assign(c,{club:t.id,start:w.year,until:w.year+1,bonus:0,title:21,cup34:15});
 p.terms20={title28:7};
 const plan=()=>F.commitment42(w,t);
 const a=plan(),b=F.budgetForecast(w,t);
 assert.equal(b.bonuses45,28);
 w.winners[country]=t.id;
 assert.equal(F.budgetForecast(w,t).bonuses45,43);
 const won=plan();
 for(const k of ['cash','upside','downside'])assert.equal(round(a.rows[0][k]-won.rows[0][k]),15);
 // De bestaande competitie eindigde op dag 146. Alleen de speler krijgt
 // dan de titelpremie. Een beslissingsduel onder de nieuwe trainer levert
 // ook diens aanspraak op, nog onafhankelijk van de beker.
 c.startDay34=151;
 assert.equal(F.budgetForecast(w,t).bonuses45,7);
 w.fixtures.push({type:'decider',source21:'league',h:t.id,a:ids[1],day:151,sc:[1,0],winner:t.id});
 assert.equal(F.budgetForecast(w,t).bonuses45,28);
 w.fixtures.push({type:'cup',h:t.id,a:ids[1],day:152,sc:[1,0],winner:t.id});
 assert.equal(F.budgetForecast(w,t).bonuses45,43);
 const renew=F.commitment42(w,t,p,{renew:true,weekly:p.week17||1,years:2,options20:{title28:10}});
 const identical=F.commitment42(w,t,p,{renew:true,weekly:p.week17||1,years:2,options20:{title28:7}});
 assert.equal(round(identical.rows[0].cash-renew.rows[0].cash),3);
 assert.equal(identical.rows[0].conditional,renew.rows[0].conditional);
 const other=w.teams[ids[2]].roster[0];
 const offer=(title28,summer42=false)=>F.commitment42(w,t,other,{weekly:2,years:2,options20:{title28},summer42}).rows[0];
 assert.equal(round(offer(0).cash-offer(9).cash),9);
 assert.equal(offer(9,true).cash,offer(0,true).cash);
});

test('Selectiekosten volgen de bezetting na huur, met en zonder koopverplichting',()=>{
 const {w,t,ids,country}=setup();
 w.day=168;w.pyramid[country]=[ids];
 const other=w.teams[ids[1]];
 const change=w.teams[ids[2]].roster[0];
 let boundary=false;
 for(let n=5;n<=10;n++){
  t.roster=[...t.roster,...other.roster].slice(0,n);
  const known=F.settlement(w,t).operating;
  const added=F.settlement(w,{...t,roster:t.roster.concat(change)}).operating;
  const base=F.commitment42(w,t),deal={weekly:2,years:2};
  const proposed=F.commitment42(w,t,change,deal),salary=F.proposalPay43(w,change,deal);
  assert.equal(round(base.rows[0].cash-proposed.rows[0].cash-salary),round(added-known));
  if(added!==known){
   boundary=true;
   change.loan={owner:ids[2],share:.5,start:12};
   t.roster.push(change);
   assert.equal(F.budgetForecast(w,t).operations-F.budgetForecast(w,t).planned37,known);
   Object.assign(change.loan,{must28:true,agreed17:{weekly:2,years:2},option:100});
   assert.equal(F.budgetForecast(w,t).operations-F.budgetForecast(w,t).planned37,added);
   break;
  }
 }
 assert.ok(boundary);
});

test('Doelstellingen liggen vóór de eerste marktdag vast bij alle 272 clubs, ook na een trainerswissel',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL("https://localhost/");
 const {world_board:B,world_storage:S}=await engine('ui/game.js','ui/desk.js');
 const w=structuredClone(sample),ids=Object.keys(w.teams);
 assert.ok(S.validWorld(w));
 const count=new Set();
 for(const t of Object.values(w.teams)){
  const g=t.objective45;
  assert.equal(g?.year,w.year);
  count.add(g.type);
  const a=B.clubObjective({...w,club:t.id,teams:{...w.teams,[t.id]:{...t}}});
  assert.equal(a.goals[0].type,g.type);
  assert.equal(a.goals[0].target,g.target);
 }
 assert.equal(count.size,5);
 const t=w.teams.c21,prev=structuredClone(t.objective45);
 w.day=164;t.cash+=1e5;
 t.roster=w.teams.c0.roster.slice();t.manager=90;
 w.club=t.id;delete t.assignment;
 B.openGoals45(w);
 const g=B.clubObjective(w).goals[0];
 assert.deepEqual(t.objective45,prev);
 assert.equal(g.type,prev.type);assert.equal(g.target,prev.target);
 const old=structuredClone(sample);delete old.teams[ids[2]].objective45;
 assert.ok(S.validWorld(old));
 old.teams[ids[2]].objective45={year:old.year,type:'rank',target:0};
 assert.ok(!S.validWorld(old));
});

test('Doelpremie gebruikt het afgesproken puntenaantal na aftrek en de vaste rang, zelfs bij extra aankopen',async()=>{
 const {world_board:B}=await engine();
 const {w,t,ids,country}=setup();
 w.day=167;w.pyramid[country]=[ids];
 t.licence={points:1,year:w.year};
 const c=t.boss20.deal21;
 Object.assign(c,{club:t.id,start:w.year,until:w.year+1,title:0,cup34:0,bonus:8});
 const pts=K.standings(w,country,0).find(r=>r.id===t.id).pts;
 for(const [type,target,met] of [['rank',5,true],['rank',4,false],['points',pts,true],['points',pts+1,false],['stay',1,false]]){
  t.objective45={year:w.year,type,target};
  for(const cash of [20,1e6]){
   t.cash=cash;
   assert.equal(B.earnedGoal45(w,t,5).met,met);
   assert.equal(F.budgetForecast(w,t).bonuses45,met?8:0);
  }
 }
});

test('Halve euro loon wordt bij beide optelvolgordes en na teruggave precies eenmaal betaald',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 t.roster=t.roster.slice(0,2);
 t.roster[0].week17=1.157;t.roster[1].week17=.642;
 t.payAdjustment=211.61149999999998-(1.157+.642)*52;
 assert.equal(F.playerCost11(w,t).payroll,211.612);
 t.roster.reverse();assert.equal(F.playerCost11(w,t).payroll,211.612);
 F.accruePlayers11(w,t,1);F.settlePlayers11(w,t);
 t.payAdjustment=211.6115;t.roster=[];
 F.accruePlayers11(w,t,1);
 assert.equal(t.playerDue11,0);assert.equal(t.flows.playerPaid11,211.612);
 t.payAdjustment=211.61149;assert.equal(F.playerCost11(w,t).payroll,211.611);
});

test('Na het laatste duel mag een gemeten publiekstoeslag meetellen, een eventuele thuisplay-off blijft open',()=>{
 const {w,t,ids}=setup();
 const seventh=w.teams[ids[6]];
 for(const club of [t,seventh]){
  club.commerce9={...t.commerce9,partner:'publiek',deal:100,total:500,seats:1000};
  const b=F.commitment42(w,club).rows[0];
  if(club===t)assert.equal(b.downside,b.upside);
  else assert.ok(b.downside<b.upside);
 }
});

test('Huidig en getekend loon worden vóór afronding opgeteld, ook in een nieuw bod',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=164;
 const portion=52*(1-D.portion11(w,164));
 const weekly=Array.from({length:50},(_,i)=>(i+1000)/1000).find(a=>Math.abs(a*portion*1000%1-1/3)<.00001);
 assert.ok(weekly);
 t.payAdjustment=1/3000;
 const known=F.budgetForecast(w,t).payroll;
 const extra=F.round9(weekly*portion+1/3000);
 const deal={start:164,weekly,years:2};
 const p=w.teams.c11.roster[0],proposed=F.commitment42(w,t,p,deal);
 assert.equal(round(proposed.rows[0].payroll-known),extra);
 t.deposits14=[{...deal,id:p.id}];
 const b=F.budgetForecast(w,t);
 assert.equal(b.payroll,round(known+extra));assert.equal(b.protected29,b.payroll);
 assert.equal(b.futureCost14,extra);
});

test('Een onbereikbare achterstand is definitief na de laatste mogelijkheid tot intrekking',()=>{
 const {w,t,ids,ff}=setup();
 // One undecided meeting of two other clubs cannot move the fifth club.
 const game=ff.find(f=>f.h===ids[0]&&f.a===ids[1]);
 delete game.sc;game.day=146;
 w.day=140;
 assert.equal(F.budgetForecast(w,t).merit,0);
 w.day++;
 assert.equal(F.budgetForecast(w,t).merit,F.settlement(w,t,{place:5}).merit);
});

test('Na de laatste licentiezitting telt een vaste publiekstoeslag zodra elk thuisduel uitgesloten is',()=>{
 const {w,t,ids,ff,country}=setup();
 t.commerce9={...t.commerce9,partner:'publiek',deal:100,total:500,seats:1000};
 const game=ff.find(f=>f.h===ids[0]&&f.a===ids[1]);
 delete game.sc;game.day=146;
 const range=()=>{
  const p=F.commitment42(w,t),b=p.rows[0];return round(b.upside-b.downside-p.outlook.cup-p.outlook.prize);
 };
 w.day=140;
 assert.ok(range()>0);
 w.day=141;assert.equal(range(),0);
 w.fixtures=[...ff,{type:'cup',h:t.id,a:ids[1],code:country,day:150}];
 assert.equal(range(),31);
 w.fixtures.at(-1).sc=[0,1];
 assert.equal(range(),0);
 assert.equal(F.guaranteedSponsor11(w,t),54);
});

test('Een aanvaard lichter doel telt in de opdracht, de begroting en de echte doelpremie',async()=>{
 const {world_board:B,world_coach_finance:H}=await engine();
 for(const type of ['rank','points'])for(const allowed of [false,true]){
  const {w,t,ids,country}=setup();
  w.club=t.id;
  t.cash=10000;t.board20.patience=1;
  w.private21.trust[t.id]=12;
  const c=w.private21.contract;
  Object.assign(c,{club:t.id,start:w.year,until:w.year+1,title:0,cup34:0,stay34:0,bonus:8});
  const pts=K.standings(w,country,0).find(r=>r.id===t.id).pts;
  const target=type==='rank'?4:pts+2;
  t.objective45={year:w.year,type,target};
  const plan=B.clubObjective(w);
  plan.place=5;plan.q=0;
  for(const p of t.roster)p.injuredUntil=0;
  if(allowed)for(const p of t.roster.slice(0,2))p.injuredUntil=w.day+11;
  assert.equal(F.budgetForecast(w,t).bonuses45,0);
  const x=D.askChair21(w,'goal');
  assert.equal(x.answer,allowed?'Akkoord':'Afgewezen',x.text);
  const agreed=allowed?(type==='rank'?5:pts):target;
  assert.equal(t.assignment.goals[0].target,agreed);
  assert.equal(t.objective45.target,agreed);
  assert.equal(B.boardReport(w).goals[0].met,allowed);
  assert.equal(F.budgetForecast(w,t).bonuses45,allowed?8:0);
  delete t.assignment;
  assert.equal(B.clubObjective(w).goals[0].target,agreed);
  w.pyramid[country]=[ids];
  const claim={club:t.id,boss:t.boss20,c,user:true,target:B.earnedGoal45(w,t,5)};
  const before=t.cash;
  for(let i=0;i<2;i++)H.finishSeason(w,{[t.id]:{place:5,division:0}},new Set(),[claim]);
  assert.equal(before-t.cash,allowed?8:0);
 }
});

test('Een AI-trainer kan op dag 84 dezelfde doelwijziging krijgen zonder het privécontract van de speler te raken',async()=>{
 const {world_board:B}=await engine();
 const {w,t,ids}=setup();w.day=84;
 t.cash=10000;t.support20=35;t.board20.patience=1;
 t.objective45={year:w.year,type:'rank',target:4};
 const local={...w,club:t.id};
 const plan=B.clubObjective(local);plan.place=6;
 for(const p of t.roster.slice(0,2))p.injuredUntil=w.day+11;
 const prior=structuredClone(w.private21);
 D.councilDay24(w,t);
 assert.equal(t.council24?.talks[0]?.answer,'Akkoord');
 assert.equal(t.objective45.target,5);
 assert.equal(B.earnedGoal45(w,t,5).met,true);
 assert.deepEqual(w.private21,prior);
});

test('Een eerdere seizoensopdracht mag niet naast een identieke nieuwe hoofdopdracht meetellen',async()=>{
 const {world_board:B}=await engine();
 const w=structuredClone(sample);w.year++;
 let seen=0;
 for(const t of Object.values(w.teams)){
  t.assignment={year:w.year-1,goals:[{type:t.division?'up':'europe',target:1,base:t.division,until:w.year+1,weight:2}]};
  delete t.objective45;
 }
 B.openGoals45(w);
 for(const t of Object.values(w.teams)){
  if(t.division===4)continue;
  const g=B.clubObjective({...w,club:t.id}).goals;
  assert.equal(g.filter(x=>x.type===g[0].type).length,1);
  assert.equal(g[0].type,t.objective45.type);
  if(g.some(x=>x.until>w.year))seen++;
 }
 assert.equal(seen,256);
});

test('Een stap hoger geldt vanaf het echte bestuursdoel en kan alleen bij een hogere haalbare plaats',async()=>{
 const {world_board:B}=await engine();
 for(const target of [1,2,4]){
  const w=structuredClone(sample),t=w.teams[w.club];
  t.assignment.place=1;t.objective45={year:w.year,type:'rank',target};
  Object.assign(t.assignment.goals[0],{type:'rank',target});
  w.private21.promises=[];w.private21.contract.target='stap hoger';
  const limit=B.higherRank45(w,t);
  assert.equal(limit,target-1);
  D.mandate21(w,true);
  assert.deepEqual(w.private21.promises.filter(p=>p.key==='goal').map(p=>p.value),limit?[limit]:[]);
  t.division=4;assert.equal(B.higherRank45(w,t),0);
 }
});

test('Clubkoers en beide trainersarchieven gebruiken het juiste seizoen en scheiden het doel van de eigenaar',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 const ui=await engine('ui/game.js','ui/ground.js'),worker=await engine();
 for(const x of [ui,worker]){
  const w=structuredClone(sample),t=w.teams.c0;
  t.objective45={year:w.year,type:'rank',target:2};
  t.assignment={year:w.year-1,place:1,goals:[{label:'Oud doel'},{label:'Oude neventaak'}]};
  t.policy21={goal:'Handhaving'};
  const r={year:w.year,club:t.id,w:1,d:1,l:1,base:210,opposition:210};
  t.boss20.record22=[r];
  x.world_coach_market.year22(w,t,{place:2,next:0},[],0);
  assert.equal(r.goal,'Eindig in de top 2');
  assert.equal(r.ownerGoal45,'Handhaving');
  if(x===ui){
   const text=ui.ui_prestige.identity(w,t);
   assert.match(text,/Eindig in de top 2/);assert.doesNotMatch(text,/Oud doel|Oude neventaak/);
   delete t.objective45;
   assert.doesNotMatch(ui.ui_prestige.identity(w,t),/Oud doel|Oude neventaak/);
  }
 }
});
