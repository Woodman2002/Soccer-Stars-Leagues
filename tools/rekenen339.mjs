// Controle van rekenvoorbeelden zonder een seizoen door te spelen.
// Start vanuit een map met dist/ voor de tijdelijke proefbundel. Optionele argumentwaarde is het pad naar de checkout.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]||'.');
const {engine}=await import(pathToFileURL(resolve(root,'tests/bundle.mjs')));
const {world_career:C,world_deals:D,world_prices:P,world_loans:L,world_finance:F,world_training:T,world_recruitment:R,
 world_player_dialogue:A,core_players:Q,core_random:B,talent29:Y}=await engine();
const sample=C.createWorld('c0',23901),fresh=()=>structuredClone(sample);
const result={kern:createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex')};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' tegenover '+b);
const euro=k=>Math.round(k*1000);
function add(id,values){result[id]=values;if(process.env.SSL_TRACE)console.error(id,values);}
{
 const w=fresh(),t=w.teams.c95;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 w.day=1;C.academy14.open(w);
 const p=Y.list(w,t).find(p=>p.id==='p1gmrbub-1'),day=w.day,observed=Q.overall(p);t.cash=2479;
 const rights=[Y.authorized42(w,t,t)];assert.ok(Y.delegate42(w,t,true));
 rights.push(Y.authorized42(w,t,t),Y.authorized42(w,t,w.teams.c0));
 assert.ok(Y.delegate42(w,t,false));rights.push(Y.authorized42(w,t,t));
 assert.deepEqual(rights,[false,true,false,false]);
 const offer=Y.ask(w,t,t,p,5.75,2),start=t.cash;
 assert.equal(Y.offer(D.office42(w,t),t,t,p,5.75,2),'');
 if(p.race29){w.day=p.race29.due;Y.conclude(w,t,p)}
 assert.ok(t.roster.includes(p));
 near(t.cash,start-offer.fee);
 add('H059',{club:t.name,speler:p.name,trainerMag: rights,dag:w.day,begin:euro(start),betaling:euro(offer.fee),eind:euro(t.cash)});
 add('H069',{id:p.id,instroom:p.school29[2],waarnemingsdag:day,waargenomen:observed,contractdag:w.day,eersteContract:p.school29[6],debuut:p.life20?.firstRating42??null});
}
{
 const w=fresh(),t=w.teams.c0,p=w.free[0];
 for(const x of t.roster)x.contract=4;
 const terms={years:4,weekly:45,fee:10};
 const a=F.commitment42(w,t,p,terms),b=F.commitment42(w,t,p,{...terms,years:3});
 assert.ok(!a.ok&&b.ok&&!a.hard&&a.rows.every(x=>x.cash>0));
 w.owner21={active:t.id};
 const o=F.commitment42(w,t,p,terms);
 assert.ok(o.ok&&o.warning&&o.rows[3].cash===a.rows[3].cash);
 assert.ok(!F.commitment42(w,t,p,{...terms,delegated:true}).ok);
 near(a.rows[3].payroll-b.rows[3].payroll,45*52);
 const atYear4=a.rows[3];
 add('H060',{vierdeJaar:euro(atYear4.payroll-b.rows[3].payroll),eindkas:euro(atYear4.cash),reden:a.reason});
}
{
 const w=fresh(),t=w.teams.c0,initial=t.cash;
 t.change20=-1;
 Object.assign(t.board20,{patience:.5,risk:.5,finance:.5,immediate:.5,ambition:.5});
 const quality=Q.quality(t),level=w.strength[t.country][t.division];
 const strength=.5+.5*Math.tanh((quality-level)/12);
 const view=n=>{
  const a=F.wagePlan10(w,t).outlook,form=4*strength/(4+n);
  near(a.form,form);near(a.place,+(8-7*form).toFixed(2));
  return {vorm:form,plek:a.place,raming:euro(a.estimated)};
 };
 const before=view(0);
 for(const f of w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(0,5)){
  f.sc=t.id===f.h?[0,1]:[1,0];f.winner=t.id===f.h?f.a:f.h;w.day=f.day;
 }
 const losses=view(5);w.nextEntries41=[[t.id],[],[]];
 const ticket=view(5);
 assert.equal(t.cash,initial);assert.equal(ticket.raming-losses.raming,4300000);
 add('H061',{quality,level,before,losses,ticket});
}
{
 const w=fresh(),t=w.teams.c0,initial=t.cash;
 const match={type:'euro',code:'0',stage:0,day:37,h:t.id,a:'c1',sc:[1,0]};
 F.creditPrize(t,match,0);F.creditPrize(t,match,0);near(t.cash-initial,4300+550);
 const cup={type:'cup',h:t.id,a:'c1',winner:t.id,stage:2};
 F.creditPrize(t,cup,0);F.creditPrize(t,cup,0);near(t.cash-initial,4300+550+30*3**2);
 add('H062',{europees:euro(match.prizes[0]),beker:euro(cup.prizes[0]),totaal:euro(t.cash-initial)});
}
{
 const w=C.createWorld('c0',123),{c0:b,c1:s}=w.teams,p=s.roster[7];
 b.cash=8766.396;p.contract=3;p.available20=w.year;b.roster.splice(4);
 const initial=b.cash;
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42:'half',split42:true}));
 const {fee,option,purchase42:{deposit,advance,later}}=p.loan,now=L.due42(p.loan)-later;
 near(initial-b.cash,fee+deposit);
 assert.equal(advance,0);assert.equal(deposit,Math.ceil(option/2));assert.equal(later,Math.floor((option-deposit)/2));
 assert.equal(now+later+deposit,option);
 w.day=163;assert.equal(F.budgetForecast(w,b).purchases,now);
 w.day=164;const before=b.cash;
 L.reviewLoanOptions(w);L.reviewLoanOptions(w);
 near(before-b.cash,now);assert.ok(!p.loan&&b.roster.includes(p));
 add('H063',{naam:p.name,huur:euro(fee),koop:euro(option),depot:euro(deposit),bijOvername:euro(now),later:euro(later)});
}
{
 const w=fresh(),t=w.teams.c0,p=t.roster[3],before=t.cash;w.day=3;
 const amount=Math.max(8,Math.round(2*Q.wage(p)));
 assert.ok(T.scheduleTraining(w,p.id,'aim','-++-+++'));
 near(t.cash,before-amount);assert.equal(w.training.due,31);
 add('H064',{speler:p.name,loon:euro(Q.wage(p)),betaald:euro(amount),dag:w.training.due});
}
{
 const t=sample.teams.c0;
 const trace=(prior,last,days=0,year=2)=>{
  const w={...sample,year:2,day:172,unemployed20:{}};
  const p={id:t.roster[0].id,age:20,power:65,mass:65,aim:65,stamina:65,fit:100,contract:3};
  if(days)p.med12={injuries:[{days,year}]};
  D.year20(w,t,p)[4]=900;p.life20.min=prior+900;p.life20.challenge42=Array(4).fill(last);
  const c=D.cycle12(w,p);
  c.work42=[172,172,172,129];c.test42=Array(4).fill(69*900);c.measured42=900;
  const rows=[];D.develop12(w,t,p,x=>rows.push(x));
  const a=rows[0],known=prior/(1+((69-last)/10)**2);
  near(a.experience,1-Math.exp(-900/(650*(1+Math.log(1+known/1300)))));
  near(a.trauma,year===2&&days>=20?Math.log(1+(days-19)/90):0);
  return a;
 };
 add('H065',{nieuw:trace(0,69).experience,zelfde:trace(2600,69).experience,anders:trace(2600,59).experience});
 add('H075',{negentien:trace(0,69,19).trauma,twintig:trace(0,69,20).trauma,eerder:trace(0,69,20,1).trauma});
}
{
 const p=sample.teams.c0.roster[0],r=B.random(B.hash(p.id+'/speelverleden'));
 const start=16-4*Math.log1p(-r()),years=Math.max(0,p.age-start),past=r();
 const role=D.target17[p.mood17.role],fraction=past+(role-past)/(1+years);
 const league=sample.fixtures.filter(x=>x.type==='league'),season=league.length*180/new Set(league.flatMap(x=>[x.h,x.a])).size;
 assert.equal(p.exposure42,Math.round(years*season*fraction));
 add('H066',{naam:p.name,leeftijd:p.age,start,season,past,role,fraction,geschat:p.exposure42,officieel:p.life20?.min||0});
 const players=Object.values(sample.teams).flatMap(t=>t.roster);
 const young=players.filter(p=>p.age===17);
 assert.ok(young.length&&young.every(p=>p.openingElapsed49===0));
 add('H067',{start:players.length,zeventien:young.length,lopenSindsEerder:young.filter(p=>p.openingElapsed49).length});
}
{
 const school='c0',cohort=0,u=.5,education=.6;
 const gen=B.hash([sample.seed,cohort,school,'generatie'].join('/'))/4294967296;
 const value=Y.entry42(sample,school,cohort,education,()=>u);
 near(value,27+53*education**1.35+2.4*(gen-.5));
 add('H068',{basis:27+53*education**1.35,afwijking:2.4*(gen-.5),waarde:value});
}
{
 const w=fresh(),t=w.teams.c0;t.facilities.scouting=0;
 const s=Y.staff(t),a=D.careerSupport21(w,t).scout;
 const days=Math.max(2,Math.round(7*(1.28-.74*s.reach-(a?.16:0))));
 const price=Math.round(1000*1.35*(.18+.035*s.sc+.015*days)*(s.sc?1:1.55));
 const start=t.cash;
 assert.ok(Y.start(w,t.country,'mass',null,0,{value:'0'}));
 assert.equal(Y.capacity42(t),1);
 assert.equal(w.scout.due,w.day+days);assert.equal(euro(w.scout.price29),price);
 assert.ok(!Y.start(w,t.country,'mass',null,0,{value:'0'}));
 assert.ok(Y.cancel42(w,0));assert.equal(Y.orders42(w).length,0);
 assert.equal(euro(start-t.cash),price);
 add('H070',{bereik:s.reach,niveau:s.sc,assistent:!!a,days,price});
}
{
 const w=fresh(),t=w.teams.c0,p=t.roster[8];
 assert.ok(D.relations21.pact(w,t,p,'minutes'));
 D.track17(w,t,p,.5,90);w.day+=4;t.boss20={...t.boss20,id:'volgende',name:'Interim'};
 A.handover(w,t);D.relations21.ensure(w,t,p);A.handover(w,t);
 assert.equal(p.life20.pacts34.length,1);
 const r=p.life20.pacts34[0];
 near(r.total49,.5*r.available49);
 add('H071',{minuten:r.total49,inzetbaar:r.available49,duels:r.games49,plan:r.term49,reden:r.reason});
}
{
 const w=fresh(),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1);
 t.roster.splice(6);for(const q of t.roster)Object.assign(q,{power:52,aim:52,mass:52,stamina:52,fit:100,week17:1});
 const report=Object.assign(R.report9(w,t,p),{power:75,aim:75,mass:75,stamina:75,fit:100,week17:1});
 const c=L.review42(w,s,t,p,report),pact=L.offer27(w,s,t,p,1,false,null,0,c),depth=R.view14(w,t);
 const amounts=[-5,0,1].map(wageRoom=>L.tenant42(w,t,p,pact,{share:.5,fee:0},{...c,depth:{...depth,wageRoom},options:[]}).extra);
 const weekly=Q.wage(p),weeks=p.contract===1?26:52;
 for(const [i,room] of [-5,0,1].entries())near(amounts[i],weeks*Math.max(0,weekly*.5-Math.max(0,room)));
 add('H072',{weeks,loon:euro(weekly),druk:amounts.map(euro)});
}
{
 const w=fresh(),t=w.teams.c4,buyer=w.teams.c8,p=t.roster.find(a=>a.id==='pj2o5op-8');
 const ask=P.terms28(w,t,p,0,buyer).ask;
 const cash=P.acceptance28(w,t,p,buyer,{}).ask;
 const split=P.acceptance28(w,t,p,buyer,{flags:{split:true}}).ask;
 const wait=.04*(t.board20.finance+.4);
 assert.equal(split,Math.round(ask*(1+wait)));
 add('H073',{speler:p.name,contant:euro(cash),beleid:t.board20.finance,wait,gespreid:euro(split)});
}
{
 const w=fresh(),t=w.teams.c3;for(const p of t.roster)p.contract=3;
 for(const p of R.squad42(w,t).five.slice(0,4))p.loan={owner:'c1',year:w.year,start:0,fee:0,share:1,option:null};
 L.loanChange22(w);const first=F.commitment42(w,t).rows[1].cover,group=R.squad42(w,t);
 const initial=t.cash;t.roster=group.five.concat(group.bench[0]);
 const sparse=F.commitment42(w,t).rows[1].cover;
 assert.equal(t.cash,initial);assert.equal(first.missing,0);
 assert.equal(sparse.missing,4-1);
 const costs=sparse.openings.filter(x=>!x.successor).map(x=>euro(x.annual));
 assert.ok(Math.abs(costs.reduce((a,b)=>a+b)-euro(sparse.starters))<=1);
 add('H074',{club:t.name,plekken:sparse.openings.length,onbezet:sparse.missing,jaarlonen:costs,raming:euro(sparse.starters)});
}
{
 const w=fresh(),id='pzkh4cl-8';
 assert.ok(L.lend(w,id,'c77',0,false,{rights:1,goal:0,refund42:'none',cause42:'any',penalty42:2}));
 const p=w.teams.c77.roster.find(p=>p.id===id),l=p.loan;
 const recall=L.settlement42(w,l,1),agreed=L.settlement42(w,l,1,true);
 assert.equal(recall.net,l.fee+2);assert.equal(agreed.net,l.fee);
 p.usage14={rows:[[1,'c77','*',0,0,0,0,0,90,1]],recent:[]};
 assert.equal(L.end27(w,w.teams.c77,p,2),false);
 const later=L.settlement42(w,l,1);
 assert.equal(later.net,2);
 add('H076',{speler:p.name,huur:euro(l.fee),terug:euro(recall.net),akkoord:euro(agreed.net),naKans:euro(later.net)});
}
{
 const p={power:60,aim:70,mass:75,stamina:65,fit:64};
 near(Q.overall(p),Math.round(270/4));
 const speed=(415+2.35*60+.012*60**2+.000390*60**3+.017*20**2)*.8;
 near(Q.powerLimit(p),speed);
 add('veld',{rating:Q.overall(p),snelheid:speed,richtlijn:Q.aimRange(p)});
}
console.log(JSON.stringify(result,null,2));
