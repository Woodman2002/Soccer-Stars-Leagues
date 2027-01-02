// Eerste markt uit de autonome carrière. Lees de betreffende worker
// uitsluitend in het geheugen. Alle waarnemers laten de spelkeuze intact.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const id='c38',hagen='pcn06dr-8',seed=23901;
const base=process.argv[2],site=process.env.SSL_SITE||'dist/site';
assert(base,'Geef de map met metingen van huurloop49.mjs mee');
assert([undefined,'vervolg','breed'].includes(process.argv[3]),'Gebruik de standaardmeting, vervolg of breed');
const open=d=>JSON.parse(gunzipSync(file(base+'/1-'+d+'.json.gz')));
const hash=v=>createHash('sha256').update(v).digest('hex');
async function finish(data){
 await new Promise(resolve=>process.stdout.write(JSON.stringify(data)+'\n',resolve));
 process.exit(0);
}
// De controle van het vervolg gebruikt alleen de gepubliceerde peilingen.
// Geen tweede spelwereld, herstart of afhankelijkheid van de laatste v8-save.
if(process.argv[3]==='vervolg'){
 const raw=file(process.argv[4]||'docs/meting-3.0/duur327/villa/zomer.json');
 const a=JSON.parse(raw);
 assert.equal(a.seed,seed);
 const read=name=>{
  const b=JSON.parse(gunzipSync(file(base+'/'+name+'.json.gz')));
  assert.equal(b.seed,seed);assert.equal(b.build,a.build);
  return b;
 };
 const select=(x,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,x[k]]));
 const close=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} en ${y}`);
 const amounts=xs=>xs.reduce((s,x)=>s+x.fee,0);
 const start=read('season-1-opening'),end=read('season-1-players'),bank=read('season-1-cash').clubs[id];
 const next=read('season-2-opening'),before=read('1-172-slot'),after=read('2-0');
 const timeline=[27,41,55,69,83,97,111,125,139,153,164,'172-slot'].map(day=>{
  const d=read('1-'+day),c=d.clubs.find(c=>c.id===id);
  const h=d.loans.find(x=>x.id===hagen);
  assert(h?.owner==='c35'&&h.club===id&&!h.partner&&h.target===.07&&!h.option);
  return {day:d.day,size:c.size,own:c.own,...select(h,'minutes available share target gap promise')};
 });
 const incoming=a.moves.filter(x=>x.to===id),outgoing=a.moves.filter(x=>x.from===id);
 assert.equal(incoming.length,4);assert.equal(outgoing.length,4);
 assert.deepEqual(end.market.filter(r=>r.includes(id)).reverse().map(r=>r.slice(1,8)),
   a.moves.map(x=>[x.day,x.id,x.p,x.from,x.to,x.fee,'Huur']));
 const graduates=end.graduates.filter(r=>r[2]===id);
 const list=xs=>xs.map(x=>x.id).sort(),initial=list(start.clubs[id].roster);
 assert.deepEqual(initial,list(a.initial));
 assert.deepEqual(initial,a.review.next.slice().sort());
 assert.deepEqual(list(a.departed),list(outgoing));
 assert.deepEqual(list(next.clubs[id].roster),initial.concat(graduates.map(r=>r[0])).sort());
 for(const x of incoming)assert(next.clubs[x.from].roster.some(r=>r.id===x.id));
 const team=after.clubs.find(c=>c.id===id);
 assert.equal(team.size,team.own);assert.equal(team.own,9);
 const playerRows=end.rows.concat(end.external42).filter(p=>p.team===id||p.owner===id);
 const players=playerRows.map(p=>({
  ...select(p,'id name team owner status rating games starts minutes intl estimated entryRating graduateClub'),
  share:before.loans.find(x=>x.id===p.id)?.share,available:before.loans.find(x=>x.id===p.id)?.available
 }));
 const h=players.find(p=>p.id===hagen),d=a.detail.final,v=a.review,grade=v.main;
 assert.equal(h.minutes,timeline.at(-1).minutes);
 assert.equal(h.starts,0);
 const x=a.bids.find(p=>p.id===hagen),m=a.moves.find(p=>p.id===hagen);
 assert.equal(x.fee,1644);assert.equal(x.share,0);assert(!x.option);
 close(x.cash-m.cash,x.fee);close(grade.score,x.score);
 close(bank.ledger.sales,amounts(outgoing));close(bank.ledger.signings,amounts(incoming));
 close(bank.ledger.closing,team.cash);close(bank.ledger.net,bank.ledger.closing-bank.ledger.opening);
 assert.equal(bank.difference,0);
 const points=a.scores.find(x=>x.loan),reserve=a.reserves.find(x=>x.ends);
 const plan=d.plan;
 const cover=reserve.role+reserve.style+reserve.readiness*(1+Math.min(1,d.workload))+
  reserve.experience+reserve.affordable*(1+plan.finance)-1.6;
 close(cover,points.cover);
 const place=1+a.detail.players.filter(y=>y.rating>d.report.rating).length;
 const interest=cover-.4*Math.max(0,place-5);
 const unused=1-grade.chance/v.target,ahead=grade.rank-5;
 const work=1-unused*ahead/(ahead+d.cover.immediate);
 const idle=unused*x.fee/(v.tariff*52*v.remaining);
 const burden=x.fee/(1+v.resources.resources);
 const score=interest*work-Math.max(idle,burden)*(1+plan.finance)-grade.opportunity;
 for(const [k,num] of Object.entries({work,idle,burden,interest,score}))close(num,grade[k]);
 const prices=a.offers.filter(o=>o.phase==='markt').map(o=>({
  ...select(o,'share fee option score'),wage:x.weekly*o.share*52*v.remaining,
  sum:o.fee+x.weekly*o.share*52*v.remaining
 }));
 assert.equal(prices.length,8);close(Math.max(...prices.map(o=>o.score)),grade.score);
 const first=a.detail.players.find(p=>p.id===d.rank[5][0]);
 const own=a.detail.players.filter(p=>!p.owner);
 const against=reference=>score-(reference-d.report.rating)*.19*work;
 const control={cover,place,interest,unused,ahead,work,idle,burden,score,
  first,vsFirst:against(first[d.attribute]),vsOwn:against(Math.max(...own.map(p=>p[d.attribute]))),
  vsBasis:against(d.best),withoutStyle:score-reserve.style*work,targetMinutes:h.available*x.goal/100,
  eurosPerMinute:x.fee*1000/h.minutes};
 const history=after.clubs.find(c=>c.id==='c35').links?.[id];
 await finish({seed,build:a.build,summer:hash(raw),control,prices,timeline,players,
  ledger:select(bank.ledger,'opening sales signings payroll playerPaid11 playerCost11 net closing'),
  external:end.externalFlows42.filter(x=>x.club===id),graduates,youth:end.teams[id].youth,
  nextAcademy:next.academy42.filter(x=>x.club===id),next:team,history,
  returned:next.clubs.c35.roster.find(p=>p.id===hagen)});
}
const key='world/game-worker.js',source=file(site+'/'+key,'utf8');
const build=hash(source);
assert.equal(build,open(0).build);
assert.equal(process.versions.node,open(0).node);
let js=source;
function before(marker,command){
 assert.equal(js.split(marker).length,2,marker);
 js=js.replace(marker,command+'\n'+marker);
}
before('const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);',
 "if(buyer.id==='c38'&&p.id==='pcn06dr-8'&&w.day===19)globalThis.villa328.offer(w,buyer,t,p,pact,terms,grade,review,build);");
before('const value=Math.max(contribution,cover)+relief-cost;',
 "if(buyer.id==='c38'&&p.id==='pcn06dr-8')globalThis.villa328.points({loan,rating,fee,improvement,depth,access,succession,training,uncertainty,style,age,pressure,cover,contribution,relief,cost});");
before('return role+style+readiness*(1+Math.min(1,workload))+',
 "if(t.id==='c38'&&p.id==='pcn06dr-8')globalThis.villa328.reserve({q,r,ends,workload,pressure,role,flexible,style,readiness,affordable,urgency,experience});");
before('const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);',
 "if(buyer.id==='c38')globalThis.villa328.inquiry(w,buyer,current,nowNeed,day,a);");
before('if(day.calls49?.entries.length)buyer.loanCalls49=day.calls49;',
 "if(buyer.id==='c38')globalThis.villa328.orders(w,bids);");
before('const answer=proposal(w,buyer,p,t,2,undefined,\'loan\');',
 "if(buyer.id==='c38'&&w.day===19)globalThis.villa328.ask(w,buyer,p,options);");
before('changed.add(t);changed.add(buyer);signed.add(buyer);',
 "if(buyer.id==='c38'||t.id==='c38')globalThis.villa328.winner(w,best);");
before('const choice=payment42(w,buyer,seller,p,{first:fee,ask,limit,split,alternate,requested:human,sellOn,conditional:conditional&&(!human||demand.published!=null)},({fee,now,plan,extra},review)=>{',
 "if(buyer.id==='c38'&&w.day===19)globalThis.villa328.quote(p,seller,report,fit0,ask,fee,limit);");
before('if(choice)return choice;\n  if(![\'cash\',\'permit\',\'budget\',\'strategy\'].includes(review.rejection))break;',
 "if(buyer.id==='c38'&&w.day===19)globalThis.villa328.proposal(p,fee,now,review,choice);");
before('const loan=type===\'Huur\'||type===\'Verhuur\';',
 "if(from==='c38'||to==='c38')globalThis.villa328.move(w,p,from,to,fee,type);");
const files=JSON.parse(file('src/bundles.json'))[key];
assert.equal([...js.matchAll(/^const module\d+=/gm)].length,files.length);
const names=files.map((s,i)=>'module'+i+' as '+s.split('.')[0].replace(/[/-]/g,'_'));
globalThis.self={};
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_emergency:E,world_abroad:A,
       world_prices:P,world_market:M,world_finance:F,core_players:Q}=await import('data:text/javascript;base64,'+
 Buffer.from(js+'\nexport {'+names.join(',')+',talent29};\n//# sourceURL=villawerker.js').toString('base64'));
const moves=[],calls=[],scores=[],reserves=[],bids=[],offers=[],checks=[],contacts=[],purchases=new Map();
const ids=xs=>xs.map(p=>p.id),pick=(x,list)=>Object.fromEntries(list.split(' ').map(k=>[k,x?.[k]]));
const person=p=>({...pick(p,'id name age contract profile mass aim stamina power fit injuredUntil suspended20'),rating:Q.overall(p),weekly:Q.wage(p),
 ...p.loan&&pick(p.loan,'owner share fee option start'),role:p.mood17?.role});
const noDup=(data,row)=>{if(!data.some(r=>JSON.stringify(row)===JSON.stringify(r)))data.push(row)};
const loan=x=>({id:x.p.id,from:x.t.id,seller:x.t.name,to:x.buyer.id,buyer:x.buyer.name,name:x.p.name,actual:Q.overall(x.p),
 estimate:Q.overall(x.prospect),...pick(x,'score fee share option purchase42 must28 ownerScore player'),weekly:Q.wage(x.p),
 ...pick(x.pact,'goal rights preference home chance goalChance49 ownerValue tenantValue minutesAway minutesHome possible')});
const needs=(d,n)=>({q:n.q,attribute:n.attr,best:n.best,...pick(d,'workload ready42 coverDay42 near42 needSubs fitness pressure rest contingencies entryReady44 wageRoom target cover future available returning risk loss'),
 cover:n.coverPlan,rank:n.ranked.map(x=>[x.p.id,x.value]),next:ids(n.next),plan:d.plan});
const w=C.createWorld(null,seed);
w.exact=true;w.perHalf=20;
if(process.argv[3]==='breed'){
 // Beperkte vergelijking met de werkelijke selectie bij de transfer. De
 // clubadministratie is een onafhankelijke lijst, geen gespeelde wereld.
 const last=JSON.parse(gunzipSync(file(base+'/season-1-players.json.gz')));
 const window=open(27),end=open('172-slot'),start=open(0),snapshots=[open(17),open(19),window];
 for(const b of [start,last,...snapshots,end]){assert.equal(b.build,build);assert.equal(b.seed,seed)}
 const graduates=new Set(last.graduates.map(g=>g[0]));
 const pool=new Map([...Object.values(w.teams),...A.schools42(w)].flatMap(t=>t.roster).concat(w.free).map(p=>[p.id,p]));
 const groups=new Map(start.clubs.map(c=>[c.id,c.roster.slice()]));
 const loaned=new Set(),outcomes=new Map(window.loans.map(l=>[l.id,l]));
 const tally=[],skipped=[],transfers=last.market.filter(m=>m[0]===1&&m[1]<=26).reverse();
 const main=id=>last.rows.find(r=>r.id===id);
 function compare(t,p,mates,load,fatigue){
  const plan=R.plans14(w,t);
  const n=R.recruitmentNeed(t,{workload:load,fatigue,roster:mates,plan});
  const path=R.allocation42(t,[...mates,p],load,plan.rotation);
  const share=path.find(r=>r.p===p).share;
  assert(Math.abs(path.reduce((s,x)=>s+x.share,0)-5)<1e-8);
  const attr=n.attr,rank=R.marginal42(t,p,n).rank+1,r=Q.overall(p);
  const bench=n.ranked.slice(5).map(x=>x.p),own=bench.filter(x=>!loaned.has(x.id));
  const best=xs=>xs.reduce((best,x)=>!best||x[attr]>best[attr]?x:best,null);
  const spec=x=>x&&{id:x.id,name:x.name,rating:Q.overall(x),trait:x[attr],loan:loaned.has(x.id),
   seasonTeam:main(x.id)?.team,clubMinutes:main(x.id)?.actualClubMinutes};
  const clock=(Q.timeContribution(p)-Q.timeContribution({...p,aim:n.q}))*.8;
  const variety=Number(!mates.some(x=>x.profile===p.profile&&x.fit>=p.fit))*.85;
  const style=(p[attr]-r)*.19+variety+clock;
  return {attr,q:n.q,rank,trait:p[attr],bestStarter:n.best,style,variety,clock,allocation:share,
   first:spec(bench[0]),own:spec(own[0]),strongest:spec(best(own)),top:spec(best(mates.filter(x=>!loaned.has(x.id))))};
 }
 function capture(m,group){
  const [,day,key,name,from,to,fee,,level]=m;
  const l=outcomes.get(key);
  assert(l&&l.club===to&&l.owner===from&&l.fee===fee&&l.start===day);
  const final=end.loans.find(x=>x.id===key),settled=end.settled.find(r=>r[0]===key)?.[1];
  assert(!!final!==!!settled);
  const minutes=final?.minutes??settled[6][1],available=final?.available??settled[6][2];
  const t=w.teams[to],p=pool.get(key),mates=group.map(i=>pool.get(i));
  const later=transfers.slice(transfers.indexOf(m)+1).filter(x=>x[5]===to).map(x=>x.slice(1));
  const row={key,name,club:to,team:t.name,day,from,fee,option:l.option,target:l.target,level,later,
   before:group.length,ownCount:group.filter(i=>!loaned.has(i)).length,
   minutes,available,share:available?minutes/available:null,ended:settled?.[1]};
  const first=snapshots.find(s=>s.day>day);
  const pupils=first.clubs.find(c=>c.id===to).roster.filter(x=>graduates.has(x));
  if(pupils.length||!p||mates.some(x=>!x)||Q.overall(p)!==level){
   skipped.push({...row,pupils,unknown:[key,...group].filter(x=>!pool.has(x))});return
  }
  const fatigue=R.view14(w,t).fatigue;
  const estimate=compare(t,p,mates,1,fatigue);
  // De nulstand kent geen exacte latere wedstrijdspanning. Controleer
  // ook een rustige en een zware kalender op dezelfde spelerslijst.
  const sides=[compare(t,p,mates,0,0),compare(t,p,mates,2,.5)];
  const sameRole=x=>x.rank===estimate.rank&&x.attr===estimate.attr&&x.first?.id===estimate.first?.id&&x.own?.id===estimate.own?.id;
  tally.push({...row,...estimate,stable:sides.every(sameRole),stableRank:sides.every(x=>x.rank===estimate.rank),
   range:sides.map(x=>[x.attr,x.rank,x.first?.id,x.own?.id])});
 }
 for(const m of transfers){
  const [,day,key,,from,to,,kind]=m;
  const previous=groups.get(from),next=groups.get(to);
  if(previous){
   assert(previous.includes(key),[day,key,from].join(' '));
   previous.splice(previous.indexOf(key),1);
  }
  if(next){
   if(kind==='Huur'){capture(m,next);loaned.add(key)}
   assert(!next.includes(key));next.push(key);
  }
 }
 for(const c of window.clubs)assert.deepEqual(groups.get(c.id).slice().sort(),c.roster.filter(x=>!graduates.has(x)).sort(),c.name);
 assert.equal(tally.length+skipped.length,window.loans.length);
 const retain=tally.concat(skipped);
 for(const r of tally){
  const group=window.clubs.find(c=>c.id===r.club).roster.filter(x=>x!==r.key);
  if(group.some(key=>!pool.has(key)))continue;
  const t=w.teams[r.club],final=compare(t,pool.get(r.key),group.map(i=>pool.get(i)),1,R.view14(w,t).fatigue);
  r.finalRank=final.rank;r.finalAllocation=final.allocation;
 }
 assert.equal(new Set(retain.map(x=>x.key)).size,window.loans.length);
 const totals=xs=>({n:xs.length,available:xs.filter(x=>x.available>0).length,
  low:xs.filter(x=>x.available&&x.share<D.target17[2]).length,
  goal:xs.filter(x=>x.target>0).length,lowGoal:xs.filter(x=>x.target>0&&x.target<D.target17[2]).length,
  belowGoal:xs.filter(x=>x.available&&x.target>x.share).length});
 const category=xs=>{
  return {...totals(xs),positiveStyle:xs.filter(x=>x.style>0).length,
   first:xs.filter(x=>x.first).length,betterFirst:xs.filter(x=>x.first&&x.trait>x.first.trait).length,
   own:xs.filter(x=>x.own).length,betterOwn:xs.filter(x=>x.own&&x.trait>x.own.trait).length,
   betterAllOwnReserves:xs.filter(x=>x.strongest&&x.trait>x.strongest.trait).length,
   betterAllOwn:xs.filter(x=>x.top&&x.trait>x.top.trait).length};
 };
 const reserves=tally.filter(x=>x.rank>5),indoor=reserves.filter(x=>w.teams[x.from]);
 const groups328={outcomes:totals(retain),skipped:totals(skipped),all:category(tally),
  starts:category(tally.filter(x=>x.rank<=5)),reserves:category(reserves),
  domesticReserves:category(indoor),stableRankReserves:category(indoor.filter(x=>x.stableRank)),
  laterDrop:category(tally.filter(x=>x.rank<=5&&x.finalRank>5)),
  finalFive:category(tally.filter(x=>x.finalRank<=5)),finalReserves:category(tally.filter(x=>x.finalRank>5)),
  usedAsReserve:category(tally.filter(x=>x.available&&x.share<D.target17[2])),
  paidReserve:category(indoor.filter(x=>x.fee>0&&!x.option)),
  overlap:category(indoor.filter(x=>x.style>0&&x.strongest&&x.trait<=x.strongest.trait))};
 await finish({seed,build,reference:D.target17[2],clubs:groups.size,summary:groups328,skipped,rows:tally});
}
const t=w.teams[id],initial=t.roster.map(person),sourcePlayers=[...t.roster];
let test,detail,phase='markt',diagnostic=false;
globalThis.villa328={
 move(w,p,from,to,fee,type){
  moves.push({day:w.day,p:p.name,id:p.id,from,to,fee,type,cash:t.cash});
 },
 inquiry(w,t,d,n,day,a){
  calls.push({day:w.day,cash:t.cash,cover:n.coverPlan,pressure:d.pressure,ready:d.ready42,
   held:day.held,seen:day.seen.size,choices:day.choices.map(x=>[x.p.id,x.fit,x.fee,x.deal?.weekly]),...pick(a,'looked closed priced unwilling bids wages')});
  if(w.day===19)detail={...needs(d,n),players:t.roster.map(person),held:pick(day,'held heldBids heldPay weeks delayedPay'),
   seenHagen:day.seen.has(hagen),school:day.school?.map(x=>[x.id,x.day]),search:t.search28};
 },
 orders(w,x){calls.at(-1).loans=x.map(y=>[y.p.id,y.score])},
 ask(w,t,p,options){
  if(diagnostic)return;
  phase=options?.discussed?'hercontrole':'markt';
  contacts.push([phase,p.name,p.id]);
 },
 winner(w,x){bids.push({day:w.day,cash:t.cash,...loan(x)})},
 points(row){if(!diagnostic&&w.day===19)noDup(scores,row)},
 reserve(row){if(!diagnostic&&w.day===19)noDup(reserves,row)},
 quote(p,s,r,fit,ask,fee,limit){
  if(!diagnostic)purchases.set(p.id,{id:p.id,name:p.name,from:s?.id,fit,ask,fee,limit,attempts:[]});
 },
 proposal(p,fee,now,review,choice){
  if(!diagnostic)purchases.get(p.id)?.attempts.push({fee,now,reason:review.rejection,fit:choice?.fit,weekly:choice?.deal?.weekly});
 },
 offer(w,t,s,p,pact,l,g,r,build){
  if(diagnostic)return;
  const row={phase,...pick(l,'share fee option purchase42 must28'),goal:pact.goal,score:g.score,...pick(g,'interest burden idle work overlap loss opportunity continuity resources roomAfter unfunded'),penalty:g.timing?.penalty};
  noDup(offers,row);
  if(l.fee!==1644||l.option)return;
  // De foto blijft in het geheugen. Pas NA de autonome markt wordt er op
  // deze kopie opnieuw gerekend, zonder nieuwe transfer of marktbeurt.
  test={world:structuredClone(w),pact:structuredClone(pact),terms:structuredClone(l),s:s.id,
   report:structuredClone(r.report),held:structuredClone(pick(r,'held heldBids heldPay delayedPay'))};
  detail.final={...needs(r.depth,r.need),buyer:person(p),report:{...person(r.report),...pick(r.report,'confidence margin49 potential')},
    ...pick(r,'chance atRisk goalChance49 blockedGrowth home gap'),risk:r.b,competition:pick(r.competition,'investment broken conflict49'),
    alternatives:r.options?.map(o=>pick(o,'score fee weekly competes')),path:pick(r.pathway,'gain player away minutesAway minutesHome possible credibility'),
    build:build&&pick(build,'places reserve committed weekly'),pact:pick(pact,'blocked preference ownerValue tenantValue rights goal'),signed:row};
 }
};
function check(day){
 const saved=open(day),stored=JSON.parse(file(base+'/1-'+day+'-opslag.json'));
 assert(w.exact&&w.perHalf===20&&!w.owner21?.active&&!w.coach&&w.unemployed20&&w.day===day&&w.year===1&&w.seed===seed);
 assert.equal(saved.build,build);
 assert.equal(Object.keys(w.teams).length,272);
 for(const row of saved.clubs){
  const c=w.teams[row.id],team=c.roster.filter(p=>p.contract>0&&p.coverSlot==null);
  assert(!D.controls42(w,c));
  assert.deepEqual([c.cash,ids(team),team.filter(p=>E.playable(w,c,p)).length],[row.cash,row.roster,row.ready]);
 }
 const played=w.fixtures.filter(f=>f.sc);
 assert.equal(hash(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))),stored.gameHash);
 assert.equal(Buffer.byteLength(JSON.stringify(w)),stored.bytes);
 assert.deepEqual(JSON.parse(JSON.stringify((w.globe20.transfers||[]).filter(m=>m[0]===w.year&&m[7]==='Huur'))),saved.moves);
 checks.push({day,games:played.length,size:stored.bytes,loans:saved.loans.length,club:t.cash});
 console.error('Controle dag',day,'geslaagd',t.cash);
}
check(0);
for(const until of [16,18,26]){
 C.advance(w,{until,stop:false});
 check(until+1);
}
assert(test&&detail.final);
diagnostic=true;
const final=t.roster.map(person);
const departed=sourcePlayers.filter(p=>!t.roster.includes(p)).map(p=>({...person(p),events:p.life20?.events?.filter(e=>e[0]===1),
 loan:p.loan&&pick(p.loan,'owner share fee option start end42')}));
const state={seed,build,checks,initial,final,departed,moves,bids,calls,contacts,scores,reserves,detail,offers,
 buys:[...purchases.values()].filter(x=>x.id===hagen||x.attempts.length||x.fee<=5000&&x.fit>0),
 attempted:purchases.size,reasonCounts:[...purchases.values()].reduce((z,x)=>{const k=x.attempts.at(-1)?.reason||(x.attempts.length?'assessed':'unquoted');z[k]=(z[k]||0)+1;return z},{}),
 follow:[27,41,55,69,83,97,111].map(day=>({day,loans:open(day).loans.filter(x=>x.club===id||x.owner===id).map(x=>[x.id,x.minutes,x.available,x.target,x.partner])}))};
function review(){
 const {world:w,pact,terms,s,report,held}=test,b=w.teams[id],club=w.teams[s],p=club.roster.find(x=>x.id===hagen);
 const depth=R.bidDepth44(w,b,R.view14(w,b)),need=R.recruitmentNeed(b,depth);
 const q=P.terms28(w,club,p,0,b),rate=D.portion11(w);
 const low={...report},actual={...report};
 for(const a of ['mass','aim','power','stamina']){
  low[a]=Math.max(1,report[a]-(report.margin49||0));actual[a]=p[a];
 }
 function grade(report,d=depth){
  const n=R.recruitmentNeed(b,d);
  const r={...L.review42(w,club,b,p,report),depth:d,need:n,...held};
  const a=L.tenant42(w,b,p,pact,terms,r),m=R.marginal42(b,report,n);
  return {rating:Q.overall(report),chance:r.chance,cover:n.coverPlan,pressure:d.pressure,interest:a.interest,rank:m.rank,
   score:a.score,burden:a.burden,idle:a.idle,work:a.work,continuity:a.continuity,opportunity:a.opportunity,loss:a.loss,penalty:a.timing?.penalty};
 }
 return {rate,remaining:L.remaining42(w,p),tariff:Q.scale11(Q.overall(report)),actualTariff:Q.scale11(Q.overall(p)),target:D.target17[2],
  known:R.known42(w,b,p,club),closed:P.closed17(w,club,p,b),ceiling:P.ceiling28(w,b,report,depth,need),
  ask:q.ask,floor:q.floor,replace:q.replace,listed:q.listed,resources:L.resources42(w,b,depth,held.held),
  next:ids(R.roster42(w,b,1).players),free:ids(w.free),main:grade(report),low:grade(low),accurateSkills:grade(actual),
  noFuture:grade(report,{...depth,pressure:depth.pressure-depth.future}),
  noPressure:grade(report,{...depth,pressure:0}),bench:grade(report,{...depth,contingencies:0,rest:0,fitness:0,needSubs:2,pressure:0})};
}
try{state.review=review()}catch(e){console.error(e.message);process.exitCode=1}
console.log(JSON.stringify(state,(k,x)=>typeof x==='number'&&!Number.isFinite(x)?String(x):x));
