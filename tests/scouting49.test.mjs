import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S,ui_market_filters:L,ui_analysis:A}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_abroad:B,world_coach_talk:Talk,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,core_players:U,talent29:T}=await engine();
const sample=oudeBeginstand(23901);
const world=()=>structuredClone(sample);
const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const round=n=>+n.toFixed(3);
const observed=(w,t,p)=>{
 const x=R.report9(w,t,p);
 return {info:x.confidence,level:U.overall(x),profile:x.profile,power:x.power,aim:x.aim,mass:x.mass,stamina:x.stamina,peak:x.potential};
};
const log=(k,v)=>console.log(k,JSON.stringify(v));
function finish(w){
 const orders=T.orders42(w);
 assert.ok(orders.length);
 w.day=Math.max(...orders.map(x=>x.due));
 T.complete(w);T.complete(w);
 assert.equal(T.orders42(w).length,0);
 return w.reports15[0];
}
function cost(w,t,country,target){
 const q=T.quote(w,t,country,target);
 assert.equal(q.reason,'');
 return {days:q.days,fee:q.price};
}
test('14-01, 11, 13 · onbekend profiel, openbare vraagprijs en alle zoekgrenzen met één oudere kandidaat',async()=>{
 const w=world(),t=w.teams.c0,b=B.employer42(w,'extBRA');
 const unseen=b.roster.find(p=>!p.young42&&!R.known42(w,t,p,b));
 assert.ok(unseen);
 const before=t.cash,first=observed(w,t,unseen);
 assert.equal(M.survey21(w,unseen).latest,null);
 P.follow28(w,t,unseen,R.plans14(w,t),2,'aim');
 assert.equal(R.known42(w,t,unseen,b),true);
 assert.deepEqual(observed(w,t,unseen),first);
 const it=T.inspect(w,t,b,unseen);
 assert.ok(it&&it.n<100);
 assert.equal(it.g.profile,first.profile);
 const all=T.filter(w,t,{minage:'30',aim29:'now',budget:'yes'});
 const entry=all.find(x=>x.club&&!x.club.outside42&&x.p.profile!==x.g.profile&&x.r!==U.overall(x.p));
 assert.ok(entry);
 const {p,club,interest,r,n,role,weekly,g,worth}=entry;
 const ask=Math.floor(worth/2);
 w.saleListings??={};w.saleListings[p.id]={owner:club.id,season:w.year,ask};
 const criteria={minage:String(p.age),age:String(p.age),aim29:'now',profile:g.profile,nat:p.nat,country:club.country,
  text:p.name.toLowerCase(),rating:r,maxrating:r,contract:p.contract,status:'Onder contract',interest,
  wage:Math.ceil(weekly*1000),value:worth*1000,price:ask*1000,budget:'yes',role:String(role),attr:'aim',min:g.aim};
 const within=filter=>T.filter(w,t,{...criteria,...filter}).map(x=>x.p.id);
 assert.deepEqual(within({}),[p.id]);
 for(const x of [{profile:p.profile},{min:g.aim+1},{age:p.age-1},{minage:p.age+1},{rating:r+1},{maxrating:r-1},{wage:criteria.wage-1},{value:worth*1000-1},{price:ask*1000-1},{status:'Vrij'}])assert.deepEqual(within(x),[]);
 const at=T.inspect(w,t,club,p);
 assert.equal(at.price,ask);
 assert.equal(at.g.profile,g.profile);
 for(const key of ['profile','med12','exit20','terms20']){
  const old=p[key];p[key]=key==='med12'?{injuries:[{},{}]}:key==='profile'?'VERBORGEN':{secret:true};
  assert.equal(T.inspect(w,t,club,p).score,at.score,key);p[key]=old;
 }
 assert.equal(t.cash,before);
 delete w.saleListings[p.id];
 const fresh=await reload(w),a=fresh.teams.c0,v=B.employer42(fresh,b.id).roster.find(x=>x.id===unseen.id);
 assert.deepEqual(observed(fresh,a,v),first);
 assert.equal(T.orders42(fresh).length,0);
 log('Zoeken',{unseen:unseen.name,first,affordable:all.length,name:p.name,age:p.age,publicProfile:g.profile,real:p.profile,observed:r,actual:U.overall(p),worth,ask,info:n,interest,role,weekly});
});

test('14-02, 03, 12, 14 · clubbezoek, buitenland, vrije speler en verhuurde, geen dubbele betaling, geen verborgen basis',async()=>{
 const w=world(),t=w.teams.c0,other=w.teams.c1,b=B.employer42(w,'extBRA'),p=b.roster[0],x=w.free[1];
 t.facilities.scouting=0;
 const start=t.cash;
 const broad=cost(w,t,other.country,false),target=cost(w,t,b.country,true);
 assert.equal(T.capacity42(t),1);
 assert.ok(T.start(w,b.country,'aim',null,0,{},p.id));
 const cash=t.cash;
 assert.equal(cash,round(start-target.fee));assert.equal(w.scout.due,w.day+target.days);
 assert.ok(!T.start(w,'','power',null,0,{},x.id));
 assert.ok(!T.start(w,other.country,'aim',null,0,{rival49:other.id}));
 assert.equal(t.cash,cash);
 assert.ok(T.cancel42(w,0));assert.equal(T.cancel42(w,0),false);
 assert.equal(t.cash,cash);assert.equal(T.orders42(w).length,0);
 assert.ok(T.start(w,other.country,'power',null,0,{rival49:other.id}));
 assert.equal(t.cash,round(cash-broad.fee));
 const mirror=structuredClone(w);
 mirror.teams.c1.roster.reverse();
 const f=finish(w),g=finish(mirror);
 assert.deepEqual(f,g);assert.ok(f.rows.length>1);assert.equal(f.rival49,other.id);
 assert.equal(f.focused21,false);assert.equal(f.rows[0].seen49.slice(0,8).length,8);
 assert.equal(T.prior(w,t,f.rows[0]),39);
 assert.ok(T.start(w,'','power',null,0,{},x.id));
 assert.equal(finish(w).rows[0].owner,'free');
 const borrower=w.teams.c3,loanee=borrower.roster[0];
 loanee.loan={owner:other.id,share:.5};
 assert.equal(T.inspect(w,t,borrower,loanee,{status:'Verhuurd'}).p,loanee);
 assert.ok(T.start(w,borrower.country,'mass',null,0,{},loanee.id));
 const loan=finish(w);
 assert.equal(loan.rows[0].owner,borrower.id);
 assert.equal(T.orders42(w).length,0);
 assert.equal(w.reports15.length,3);
 assert.equal(round(start-t.cash),round(t.flows.missions29));
 assert.equal(t.flows.missions29,t.flows.projects);
 w.day=171;assert.ok(!T.start(w,'','aim',null,0,{},p.id));
 log('Bezoeken',{broad,target,initial:start,afterCancellation:cash,after:t.cash,visits:round(t.flows.missions29),returned:f.rows.length,loan:loan.rows[0].name,free:x.name});
});
test('14-02..05, 09, 10, 12 · twee onafhankelijke scouts volgen dezelfde buitenlandse speler op andere dagen',async()=>{
 const w=world(),h=w.teams.c0,a=w.teams.c2,b=B.employer42(w,'extBRA'),p=b.roster[0];
 for(const c of [h,a])c.facilities.scouting=0;
 const free=structuredClone(w);free.unemployed20={};
 const before=observed(w,h,p);
 assert.deepEqual(observed(free,free.teams.c0,p),before);
 const quote=cost(w,h,b.country,true);
 const start=h.cash;
 assert.ok(T.start(w,b.country,'aim',null,0,{},p.id));
 w.day=w.scout.due-1;T.complete(w);assert.deepEqual(observed(w,h,p),before);
 const human=finish(w),after=observed(w,h,p);
 assert.ok(after.info>before.info&&after.info<100);
 assert.equal(h.cash,round(start-quote.fee));assert.equal(T.start(w,b.country,'aim',null,0,{},p.id),false);
 const other=observed(w,a,p),aiPrice=cost(w,a,b.country,true),held=a.cash,plan=R.plans14(w,a),f=w.free[2];
 for(let i=0;i<35&&!a.mission29;i++){
  ++w.day;
  T.aiObserve(w,a,{p,seller:b,fee:0,reserve:0},plan);
 }
 assert.ok(a.mission29);
 const order=structuredClone(a.mission29);
 assert.equal(a.cash,round(held-aiPrice.fee));
 assert.equal(order[1]-order[3],aiPrice.days);
 T.aiObserve(w,a,{p:f,fee:0,reserve:0},plan);
 assert.deepEqual(a.mission29,order);assert.equal(a.studies42,undefined);
 assert.equal(a.cash,round(held-aiPrice.fee));
 w.day=order[1]-1;T.reviewAI(w,a);assert.deepEqual(observed(w,a,p),other);
 w.day++;T.reviewAI(w,a);T.reviewAI(w,a);
 const next=observed(w,a,p);
 assert.equal(a.mission29,undefined);assert.equal(a.scoutReports42.length,1);
 assert.ok(next.info>other.info);assert.deepEqual(observed(w,h,p),after);
 const saved=await reload(w),entry=B.employer42(saved,b.id).roster.find(x=>x.id===p.id);
 for(const [club,expected] of [[h,after],[a,next]])assert.deepEqual(observed(saved,saved.teams[club.id],entry),expected);
 const prior=structuredClone(human);
 w.year++;w.day=1;p.life20??={};p.life20.gp=39;p.life20.min=1900;
 p.injuredUntil=w.day+25;p.aim=Math.min(99,p.aim+10);p.mood17.role=0;p.mood17.recent=[.8,.85,1,.95];
 const aged=observed(w,h,p);
 assert.ok(aged.info<after.info);
 assert.ok(T.start(w,b.country,'mass',null,0,{},p.id));
 const fresh=finish(w);
 assert.deepEqual(w.reports15[1],prior);
 assert.deepEqual(fresh.rows[0].seen49.slice(8),[90,4]);assert.equal(fresh.rows[0].seen49[4],39);assert.equal(fresh.rows[0].seen49[6],1);
 assert.notDeepEqual(fresh.rows[0].seen49,prior.rows[0].seen49);
 log('Twee clubs',{player:p.name,first:h.name,quote,before,after,day:prior.day,second:a.name,other,aiPrice,next,completed:order[1],aged,fresh:fresh.rows[0].seen49});
});
test('14-04, 06, 07, 15 · netwerk, transferkennis en foutmarge, onder- en overschatting, jaarprognose',()=>{
 const w=world(),t=w.teams.c0;
 w.day=1;C.academy14.open(w);
 const pool=Object.values(w.teams).filter(s=>s!==t).flatMap(s=>T.list(w,s));
 const rows=[];
 for(const [level,market] of [[0,25],[0,90],[9,25],[9,90]]){
  t.facilities.scouting=level;t.boss20.craft32.market=market;
  const reach=T.staff(t).reach,capacity=T.capacity42(t),trip=cost(w,t,'Brazilië',false);
  const errors=pool.map(p=>{
   const rating=U.overall(p),est=observed(w,t,p);
   return Math.abs(est.level-rating);
  });
  const max=Math.max(...errors),mean=round(errors.reduce((a,b)=>a+b)/pool.length);
  rows.push({level,market,reach:round(reach),capacity,...trip,mean,max});
 }
 assert.ok(rows[3].days<rows[0].days&&rows[3].mean<rows[0].mean&&rows[3].capacity>rows[0].capacity);
 const errors=pool.map(p=>{
  const forecast=D.potential12(w,t,p);
  return {name:p.name,estimate:forecast.estimate,uncertainty:[forecast.low,forecast.high],proxy:p.potential,gap:forecast.estimate-p.potential};
 }).sort((a,b)=>a.gap-b.gap);
 const low=errors[0],high=errors.at(-1);
 assert.ok(low.gap<0&&high.gap>0);
 const old=Object.values(w.teams).filter(s=>s!==t).flatMap(s=>s.roster).find(p=>p.age>=35);
 const projection=D.outlook44(w,t,old);
 assert.ok(projection.marks.some(x=>x.mid<x.now));
 const revised=structuredClone(old);
 revised.potential=1;revised.rel21={learning:400};
 assert.deepEqual(D.outlook44(w,t,revised),projection);
 log('Kennis',{cohort:pool.length,rows,low,high,old:old.name,age:old.age,projection:projection.marks.map(x=>[x.key,x.now,x.mid])});
});
test('14-08, 11, 15 · bieden met een onvolledig beeld en blijven vergelijken na een wisseling van werkgever',async()=>{
 const w=world(),t=w.teams.c0,b=w.teams.c1,p=b.roster.at(-1),q=R.report9(w,t,p);
 assert.ok(q.confidence<97&&!M.survey21(w,p).latest);
 w.watchlist=[T.longWatch(w,t,p,b)];
 const need=R.recruitmentNeed(t,R.view14(w,t)),idea=R.recruitScore(t,q,0,need);
 assert.ok(Number.isFinite(idea));
 const fee=P.askingPrice(w,b,p,0,t);
 assert.ok(M.offer(w,b.id,p.id,fee,3,0,undefined,undefined,{today14:true}));
 const bid=structuredClone(w.offers[0]);
 assert.ok(bid.week17>0&&bid.signing>=0);assert.equal(T.orders42(w).length,0);
 const world2=await reload(w);
 assert.deepEqual(world2.offers[0],bid);
 M.settleOffers(world2);M.resolve28(world2,true);
 const employer=T.sourceOf(world2,p.id).t;
 assert.ok(employer);
 assert.equal(world2.teams[employer.id].roster.filter(x=>x.id===p.id).length,1);
 log('Bod',{name:p.name,scene:idea,info:q.confidence,rating:U.overall(q),real:U.overall(p),weekly:bid.week17,fee:bid.bid,signing:bid.signing,employer:employer.name});
});
test('14-01, S-022 · een echte bankversterking onder het gemiddelde valt binnen de directe kasgrens',()=>{
 const w=world(),t=w.teams.c0;
 w.day=1;t.facilities.scouting=0;
 C.academy14.open(w);
 const average=t.roster.map(U.overall).reduce((a,b)=>a+b)/t.roster.length;
 const args={maxrating:String(Math.floor(average)),minage:'22',budget:'yes',wage:'10000',value:'5000000',place49:'bench'};
 const all=T.filter(w,t,args);
 assert.ok(all.length>=2);
 const pair=all.sort((a,b)=>a.p.age-b.p.age||a.p.name.localeCompare(b.p.name,'nl')).slice(0,2).map(x=>{
  const {p,club,price,r,g}=x,m=R.impact42(w,t,g),deal=D.contractQuote(g);
  assert.ok(m.bench>0&&!m.displaced&&m.rank>=5&&m.rank<7);
  assert.ok(r<average&&m.share>0);
  assert.ok(M.permitBid11(w,t,price,deal.fee,deal.weekly).ok);
  assert.equal(T.inspect(w,t,club,p,{...args,place49:'start'}),undefined);
  assert.equal(T.inspect(w,t,club,p,{...args,place49:'depth'}),undefined);
  const old=structuredClone(x);
  p.week17=999;p.profile='VERBORGEN';p.terms20={sellOn:42};
  p.agency42={active:true};p.exit20={retire:true};
  p.mood17.role=7;p.med12={injuries:[{days:55,year:w.year+1}]};
  const hid=T.inspect(w,t,club,p,args);
  for(const key of ['score','r','role','price','worth','interest','weekly','g'])assert.deepEqual(hid[key],old[key],key);
  return {name:p.name,rank:m.rank+1,share:round(m.share),weekly:round(1000*deal.weekly),r,price};
 });
 log('Bank',{n:all.length,average:round(average),pair});
});

test('14-05, 07 · een prognose blijft een schatting bij twaalf gelijke opleidingsjaren in het ontwikkelingsmodel',()=>{
 const w=world(),t=w.teams.c0;
 w.day=1;C.academy14.open(w);
 const pool=Object.values(w.teams).filter(s=>s!==t).flatMap(s=>T.list(w,s)).slice(0,96);
 const forecasts=pool.map(p=>{
  const q=D.potential12(w,t,p);
  const x=structuredClone(p);
  x.contract=3;
  const ratings=[U.overall(x)];
  for(let year=1;year<=12;year++,x.age++){
   const scope={...w,day:172,year,news:[]};
   D.year20(scope,t,x)[4]=900;x.life20.min+=900;
   const c=D.cycle12(scope,x);
   c.work42=[172,172,172,129];c.measured42=900;
   c.test42=Object.keys(U.attributes).map(k=>900*Math.min(99,x[k]+4));
   ratings.push(D.develop12(scope,t,x).after);
  }
  const peak=Math.max(...ratings);
  return {name:p.name,age:p.age,estimate:q.estimate,range:[q.low,q.high],peak,gap:q.estimate-peak,ratings};
 }).sort((a,b)=>a.gap-b.gap);
 const low=forecasts[0],high=forecasts.at(-1);
 assert.ok(low.gap<0&&high.gap>0);
 log('Ontwikkeling',{size:pool.length,low,high});
});

test('14-02, 11, S-023, 15-06 · eerst volgen, rapport betalen en daarna zelf een eerste profcontract bieden',async()=>{
 const w=world(),t=w.teams.c0;
 w.day=1;t.facilities.scouting=0;C.academy14.open(w);
 const first=t.cash;
 const {p,t:s}=T.prospects(w,t).find(({p,t:o})=>!T.blocked(w,t,o,p,T.ask(w,t,o,p)));
 const seen=observed(w,t,p);
 assert.ok(!p.race29);
 w.watchlist=[{...T.longWatch(w,t,p,s),school:true}];
 assert.equal(t.cash,first);assert.equal(T.orders42(w).length,0);
 const trip=cost(w,t,s.country,true);
 assert.ok(T.start(w,s.country,'aim',null,0,{},p.id));
 const report=finish(w),latest=observed(w,t,p);
 assert.equal(report.rows[0].owner,s.id);
 assert.equal(t.cash,round(first-trip.fee));assert.ok(!p.race29);
 assert.ok(latest.info>seen.info);
 const q=T.ask(w,t,s,p);
 assert.equal(T.blocked(w,t,s,p,q),'');
 assert.equal(T.offer(w,t,s,p,q.weekly,q.years),'');
 const cash=round(first-trip.fee);
 if(p.race29){
  assert.equal(t.cash,cash);
  w.day=p.race29.due;
  T.conclude(w,s,p);
 }
 assert.ok(!p.race29);
 const signed=t.roster.includes(p);
 assert.ok(signed||p.declined29===w.day||p.school29?.[4]);
 if(signed){
  assert.equal(t.cash,round(cash-q.fee));assert.equal(t.flows.academyFee29,q.fee);
  assert.equal(p.week17,q.weekly);assert.ok(!T.list(w,s).includes(p));
 }else assert.equal(t.cash,cash);
 const saved=await reload(w);
 assert.equal(saved.teams.c0.cash,t.cash);
 log('Jeugdcontract',{name:p.name,origin:s.name,seen,trip,latest,weekly:q.weekly,signing:q.fee,signed,decision:w.day,after:t.cash});
});

test('14-10, 11, 13, 15 en S-049 · echte AI-voorstellen met een onvolledig rapport en bekende werkgever na overstap',()=>{
 const w=oudeBeginstand(23901,null),calls=[];
 const methods=[[M,'hold28'],[B,'submit42']];
 const originals=methods.map(([obj,key])=>obj[key]);
 try{
  for(const [i,[module,key]] of methods.entries())module[key]=function(world,buyer,...args){
   const [seller,p]=key==='hold28'?[args[0].seller,args[0].p]:args.slice(0,2);
   const report=R.report9(world,buyer,p),n=T.prior(world,buyer,p);
   const result=originals[i](world,buyer,...args);
   if(key==='hold28'?result:!result.reason){
    calls.push({buyer:buyer.name,from:seller?.name||'Vrij',player:p.name,info:report.confidence,first:!n,estimated:U.overall(report),actual:U.overall(p)});
   }
   return result;
  };
  C.advance(w,{until:2,arrive:2,stop:false});
 }finally{for(const [i,[obj,key]] of methods.entries())obj[key]=originals[i]}
 const missed=calls.filter(x=>x.info<97&&x.first&&x.estimated!==x.actual);
 assert.ok(missed.length>0);
 const start=oudeBeginstand(23901,null);
 const moved=w.deals.find(d=>d.to!==d.from&&T.sourceOf(start,d.id).t?.id===d.from&&T.sourceOf(w,d.id).t?.id===d.to);
 assert.ok(moved);
 const {t,p}=T.sourceOf(start,moved.id);
 const mark=T.longWatch(start,start.teams.c0,p,t);
 start.watchlist=[mark];
 assert.equal(L.watchedPlayers(start)[0]?.owner,moved.from);
 w.watchlist=[mark];
 assert.equal(L.watchedPlayers(w)[0]?.owner,moved.to);
 log('AI-voorstellen',{observed:calls.length,missed:missed.length,example:missed[0],moved:{name:p.name,from:t.name,to:T.sourceOf(w,p.id).t.name}});
});
test('14-08 en 13 · beide vergelijkers gebruiken alleen het stafvoorstel en eigen afspraken',()=>{
 const w=world(),h=w.teams.c0,o=w.teams.c1,b=w.teams.c2,p=o.roster.at(-1),q=R.report9(w,h,p);
 const compare=()=>A.comparisonTerms49(w,o,p,R.report9(w,h,p));
 const before=compare();
 assert.equal(before.status,'Voorstel van de staf');
 assert.equal(before.weekly,U.weeklyOffer49(q.week17));
 const rival={id:p.id,from:o.id,to:b.id,year:w.year,fee:6400,weekly:23.47,years:4,sign:39,role:7};
 w.preBids42=[rival];
 assert.deepEqual(compare(),before);
 for(const book of ['preBids42','expiring42','crossBids42']){
  // The earlier club can still be in the decision book during handover.
  w[book]=[{...rival,to:h.id,from:b.id}];
  assert.deepEqual(compare(),before,book+' vorig contract');
  w[book][0].from=o.id;
  assert.equal(compare().weekly,rival.weekly,book+' huidig contract');
  assert.equal(compare().status,'Eigen voorstel');
  w[book]=[];
 }
 const fee=P.askingPrice(w,o,p,0,h);
 assert.ok(M.offer(w,o.id,p.id,fee,3,0,undefined,undefined,{today14:true}));
 const bid=w.offers[0],offered=compare();
 assert.equal(offered.status,'Eigen voorstel');
 assert.equal(offered.transfer,bid.bid);assert.equal(offered.sign,bid.signing);
 assert.equal(offered.weekly,bid.week17);assert.equal(offered.years,bid.years);
 assert.equal(offered.total,bid.bid+bid.signing+bid.week17*52*bid.years);
 w.offers=[];
 w.forward14=[{...rival,signing:39}];
 const privateOffer=compare();
 assert.equal(privateOffer.status,'Geen gewone koop');
 assert.ok([privateOffer.total,privateOffer.weekly,privateOffer.transfer,privateOffer.sign].every(x=>x===null));
 assert.ok(!JSON.stringify(privateOffer).includes('23.47'));
 const ours={...rival,to:h.id,signing:39};
 w.forward14=[ours];
 const signed=compare();
 assert.equal(signed.status,'Getekend');
 assert.equal(signed.total,ours.fee+ours.signing+ours.weekly*ours.years*52);
 const personal=h.roster[0];
 const current=A.comparisonTerms49(w,h,personal,personal);
 assert.equal(current.weekly,U.wage(personal));assert.equal(current.total,null);
 log('Vergelijken',{raming:before.total,bod:offered.total,ondertekend:signed.total,eigen:current.weekly});
});

test('14-03, 05 en 12 · leeg rapport kost één reis en een AI-club kan na terugkeer opnieuw kiezen',()=>{
 const w=world(),h=w.teams.c0,a=w.teams.c2;
 for(const t of [a,h])t.facilities.scouting=0;
 const start=h.cash;
 assert.ok(T.start(w,h.country,'mass',null,0,{value:'0'}));
 const paid=w.scout.price29;
 assert.equal(finish(w).rows.length,0);
 assert.equal(h.cash,round(start-paid));
 const plan=R.plans14(w,a),players=w.free.slice(0,2);
 const trips=[];
 for(const p of players){
  const cash=a.cash;
  while(!a.mission29&&w.day<154){
   w.day++;
   T.aiObserve(w,a,{p,fee:0,reserve:0},plan);
  }
  assert.equal(a.mission29[0],p.id);
  const [,due,,departure,price]=a.mission29;
  assert.equal(a.cash,round(cash-price));
  w.day=due;T.reviewAI(w,a);T.reviewAI(w,a);
  assert.equal(a.mission29,undefined);assert.equal(T.prior(w,a,p),52);
  trips.push([departure,due,price,p.name]);
 }
 assert.equal(a.scoutReports42.length,2);
 log('Vrijgave',{empty:paid,trips});
});
test('14-09 en 12 · AI erft een clubbezoek en kan een jeugdspeler daarna zelf onderzoeken',async()=>{
 const w=world(),h=w.teams.c0,b=w.teams.c1;
 h.facilities.scouting=0;
 w.day=1;C.academy14.open(w);
 const youth=T.prospects(w,h)[0];
 assert.ok(youth);
 const start=h.cash;
 assert.ok(T.start(w,b.country,'aim',null,0,{rival49:b.id}));
 const trip=w.scout.price29,day=w.scout.due;
 assert.equal(h.cash,round(start-trip));
 h.waitScout49=[{id:youth.p.id,rival:''}];
 assert.ok(Talk.dismissNow(w,'Andere koers'));
 const baseline=h.cash;
 const saved=await reload(w),a=saved.teams.c0,act=T.locate(saved,youth.p.id);
 assert.equal(a.scouts42.length,1);assert.equal(a.scouts42[0].due,day);
 assert.equal(T.cancel42(saved,0),false);
 const plan=R.plans14(saved,a);
 const next=()=>T.aiObserve(saved,a,{p:act.p,seller:act.t,fee:0,reserve:0},plan);
 while(saved.day<day){next();saved.day++}
 assert.equal(a.mission29,undefined);assert.equal(a.cash,baseline);
 T.reviewAI(saved,a);T.reviewAI(saved,a);
 assert.equal(a.scoutReports42.length,1);assert.equal(a.scoutReports42[0].rival49,b.id);
 assert.equal(a.cash,baseline);assert.equal(a.scouts42,undefined);
 saved.day=Math.max(saved.day,1+Math.max(...a.unpaid22.map(x=>x.settlement34?.dueDay||0)));
 assert.match(T.quote(saved,a,act.t.country,true).reason,/betalingsachterstand/);
 D.settleSalary22(saved,a);const cleared=a.cash;
 assert.ok(cleared<baseline);
 while(!a.mission29&&saved.day<100){saved.day++;next()}
 assert.equal(a.mission29[0],act.p.id);assert.equal(a.waitScout49,undefined);
 const [id,due,,sent,fee]=a.mission29;
 saved.day=due;
 T.reviewAI(saved,a);T.reviewAI(saved,a);
 assert.equal(a.cash,round(cleared-fee));assert.equal(a.scoutReports42.length,2);
 assert.equal(a.scoutReports42[0].rows[0].id,id);assert.equal(T.prior(saved,a,act.p),52);
 assert.ok(!saved.reports15?.length);
 log('Overdracht',{club:a.name,rival:b.name,trip,day,settlement:round(baseline-cleared),player:act.p.name,sent,due,fee});
});
test('14-10, 13 · verkenning en rangschikking vóór contact lezen geen privéafspraak, aanleg of toekomst',()=>{
 const w=world();
 const hidden=['potential','agency42','apt','aptitude','growth','development','exit20','terms20','week17','med12','profile'];
 let n=0;
 for(const buyer of [w.teams.c0,w.teams.c1,w.teams.c32,w.teams.c103]){
  const need=R.recruitmentNeed(buyer);
  const review=p=>{
   const g=R.report9(w,buyer,p);
   return {g,fit:R.recruitScore(buyer,g,0,need),impact:R.impact42(w,buyer,g),time:R.minutes42(w,buyer,g)};
  };
  for(const other of [w.teams.c23,w.teams.c30,w.teams.c2]){
   for(const p of other.roster){
    const protectedCopy={...p};
    for(const key of hidden)Object.defineProperty(protectedCopy,key,{get(){throw Error('Privé bij eerste verkenning · '+key)}});
    const expected=review(p);
    assert.ok(expected.g.confidence<100);
    const {ability12,estimate12}=U;
    try{
     U.ability12=U.estimate12=()=>assert.fail('Individuele aanleg uitgelezen bij rangschikken');
     assert.deepEqual(review(protectedCopy),expected);
    }finally{Object.assign(U,{ability12,estimate12})}
    n++;
   }
  }
 }
 assert.ok(n>60);
 log('Blinde beoordeling',{n});
});

test('H-096 · bieden en tekenen zonder afdeling, opdracht, rapport of shortlist, ook na laden',async()=>{
 for(const absent of [true,false]){
  const w=world(),t=w.teams.c0,b=w.teams.c1,p=b.roster.at(-1);
  t.facilities.scouting=0;
  if(absent)t.absent9=[...t.absent9||[],'scouting'];
  const cash=t.cash,fee=P.askingPrice(w,b,p,0,t);
  const verify=w=>{
   const t=w.teams.c0;
   assert.equal(!!t.absent9?.includes('scouting'),absent);
   assert.equal(t.facilities.scouting,0);
   assert.equal(T.prior(w,t,p),0);
   assert.equal(M.survey21(w,p).gain,0);
   assert.equal(M.survey21(w,p).latest,null);
   assert.ok(!w.watchlist?.some(x=>x.id===p.id));
   assert.equal(t.flows?.missions29||0,0);
   assert.equal(T.orders42(w).length,0);
  };
  verify(w);
  const first=observed(w,t,p);
  assert.ok(first.info>0&&first.info<100);
  assert.ok(M.offer(w,b.id,p.id,fee,3,0,undefined,undefined,{today14:true}));
  const bid=structuredClone(w.offers[0]);
  assert.equal(t.cash,cash);
  const second=await reload(w);
  verify(second);
  assert.deepEqual(second.offers[0],bid);
  M.settleOffers(second);M.resolve28(second,true);
  verify(second);
  const a=second.teams.c0,source=T.sourceOf(second,p.id);
  log('Zonder rapport',{absent,first,person:p.name,fee,signing:bid.signing,cash,after:a.cash,employer:source.t?.name});
  assert.equal(source.t?.id,a.id);
  assert.equal(round(a.cash),round(cash-bid.bid-bid.signing));
  assert.equal(second.deals.filter(x=>x.id===p.id&&x.to===a.id&&x.year===w.year).length,1);
 }
});
test('14-01 · naam, land op de spelerskaart en club zijn samen vindbaar, ook met accenten en extra spaties',()=>{
 const w=world(),t=w.teams.c0,b=B.employer42(w,'extBRA'),p=b.roster.find(p=>!p.young42&&!p.loan);
 p.name='Dženis Delić';
 for(const text of ['Dženis Delić '+b.country,'  BRAZILIE  Dzenis   Delic ',p.name+' '+b.name]){
  assert.ok(T.inspect(w,t,b,p,{text}),text);
 }
 assert.equal(T.inspect(w,t,b,p,{text:'Dzenis   Engeland'}),undefined);
 assert.ok(T.inspect(w,t,b,p,{text:'Delic'}));
 const x=w.free[1];x.prior20={club:b.id};
 assert.ok(T.inspect(w,t,null,x,{text:x.name+' '+b.country}));
 assert.equal(T.inspect(w,t,null,x,{text:x.name+' '+b.country,status:'Onder contract'}),undefined);
});

test('De vergelijking benoemt de prognose per speler, ook na de zomerperiode en bij een vroege overstap',()=>{
 const w=world(),h=w.teams.c0,o=w.teams.c1,p=o.roster.at(-1),q=h.roster[0];
 const compare=(s,x)=>A.comparisonUse49(w,s,x,s===h?x:R.report9(w,h,x));
 w.day=26;
 assert.match(compare(o,p).minutes,/dit seizoen/);
 w.day=27;
 assert.match(compare(o,p).minutes,/volgend seizoen/);
 assert.match(compare(h,q).minutes,/dit seizoen/);
 w.day=164;
 assert.match(compare(h,q).minutes,/volgend seizoen/);
 w.day=15;w.forward14=[{id:p.id,from:o.id,to:h.id,year:w.year,years:2,weekly:23,signing:50}];
 assert.match(compare(o,p).minutes,/volgend seizoen/);
 assert.equal(compare(o,p).interest,'Overstap vast');
});
test('Een huurling kan spelen, een vrije speler is geen selectielid en een jeugdspeler zoekt zijn eerste contract',()=>{
 const w=world(),h=w.teams.c0,o=w.teams.c1,p=h.roster[0],q=o.roster.at(-1);
 const compare=(t,x,school=false)=>A.comparisonUse49(w,t,x,t===h?x:R.report9(w,h,x),school);
 p.loan={owner:o.id,share:.5};
 assert.equal(compare(h,p).availability,'Inzetbaar');
 assert.equal(compare(h,p).interest,'Gehuurd');
 p.injuredUntil=w.day+5;
 assert.equal(compare(h,p).availability,'Geblesseerd');
 p.injuredUntil=w.day;p.suspended20=w.day+1;
 assert.equal(compare(h,p).availability,'Geschorst');
 p.suspended20=w.day;w.nationalCamp={end:w.day,members:{[p.id]:true}};
 assert.equal(compare(h,p).availability,'Op interlandreis');
 assert.equal(compare(null,w.free[0]).availability,'Geen uitval gemeld');
 assert.equal(compare(o,q,true).interest,'Eerste contract');
 q.loan={owner:h.id,share:.2};w.day=29;
 assert.equal(compare(o,q).interest,'Verhuurd');
 assert.match(compare(o,q).minutes,/dit seizoen/);
});
