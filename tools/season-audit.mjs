// Diagnostics run on copies. No calls to match planning or random draws.
import {serialize,deserialize} from 'node:v8';
import {marketTrends} from './market-trends.mjs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {writeFileSync,renameSync,readFileSync,existsSync} from 'node:fs';
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const rounded=n=>Math.round(n*1000)/1000;
const describe=xs=>xs.length?{n:xs.length,min:xs.reduce((a,b)=>Math.min(a,b)),mean:rounded(sum(xs)/xs.length),max:xs.reduce((a,b)=>Math.max(a,b))}:{n:0};
function group(rows,key,value){
  const groups=Object.groupBy(rows,key);
  return Object.fromEntries(Object.entries(groups).map(([k,g])=>[k,value?describe(g.map(value)):g.length]));
}
function atomic(file,data){
  const tmp=file+'.'+process.pid;
  writeFileSync(tmp,data,{flag:'wx'});
  renameSync(tmp,file);
}
function fixtures(w,teams) {
  const games=w.fixtures.filter(f=>f.sc),scored=games.filter(f=>f.stats);
  const goals=games.flatMap(f=>f.goals||[]);
  const injuries=games.flatMap(f=>f.injuries21||[]);
  const ratios={};
  for(const f of games){
    const a=teams[f.h],b=teams[f.a];
    if(a?.quality==null||b?.quality==null||f.forfeit14)continue;
    const d=a.quality-b.quality,adv=Math.sign(d)*(f.sc[0]-f.sc[1]);
    const bin=Math.abs(d)<5?'0–4':Math.abs(d)<10?'5–9':'10+';
    const r=ratios[bin]??={higher:0,draw:0,lower:0,equalQuality:0};
    r[d===0?'equalQuality':adv>0?'higher':adv<0?'lower':'draw']++;
  }
  const stat=k=>sum(scored.flatMap(f=>f.stats.map(s=>s[k])));
  const xg=[0,1].map(s=>sum(games.map(f=>f.expected?.[s][1]||0))/1000);
  return {
    games:games.length,missing:w.fixtures.length-games.length,withStats:scored.length,
    forfeits:games.filter(f=>f.forfeit14).length,
    awardedGoals:sum(games.filter(f=>f.forfeit14).map(f=>sum(f.sc))),
    byType:group(games,f=>f.type),scores:group(games,f=>f.sc.join('-')),
    goals:describe(games.map(f=>sum(f.sc))),recordedGoals:goals.length,
    withoutGoals:games.filter(f=>!sum(f.sc)).length,own:goals.filter(g=>g.own).length,
    pushed:goals.filter(g=>g.own&&g.pushed22).length,
    shots:stat(2),onTarget:stat(3),blocked:stat(7),saves:sum(games.flatMap(f=>f.summary23?.[3]?.map(r=>r[1])||[])),
    xg,xga:xg.slice().reverse(),injuries:describe(injuries.map(i=>i.days)),severity:group(injuries,i=>i.severity),
    perHalf:w.perHalf,byClosingQuality:ratios,penalties:games.filter(f=>f.pens).length,
    extraTime:games.filter(f=>f.periods?.some(h=>h.half>2)).length,
    replayCount:games.filter(f=>f.film21).length
  };
}
// Use complete fives only. The game has a prestige fallback for an
// empty squad, which must never count as a measurement of player ability.
function strength(t,players){
  const values=t.roster.map(players.overall).sort((a,b)=>b-a);
  const mean=v=>v.length?rounded(sum(v)/v.length):null;
  return {quality:values.length>=5?mean(values.slice(0,5)):null,mean:mean(values),bench:mean(values.slice(5))};
}

// A club counts once in the spread across clubs. A footballer counts once
// in the population, even if his club has fewer than five players.
function qualityTrends(report,dir,stage,youth){
  const {year,seed,build,clubs,free}=report;
  const rows=Object.values(clubs);
  function spread(values){
    const xs=values.filter(Number.isFinite),n=xs.length;
    if(!n)return {n};
    const mean=sum(xs)/n;
    return {...describe(xs),sd:rounded(Math.sqrt(sum(xs.map(x=>(x-mean)**2))/n))};
  }
  function clubsIn(list){
    return {clubs:list.length,incomplete:list.filter(c=>c.quality==null).length,
      topFive:spread(list.map(c=>c.quality)),squad:spread(list.map(c=>c.mean)),
      depth:spread(list.map(c=>c.bench)),players:spread(list.flatMap(c=>c.roster.map(p=>p.rating)))};
  }
  function compare(y){
    const file=dir+'/season-'+y+'-'+stage+'.json.gz';
    if(y<1||y>=year||!existsSync(file))return null;
    const past=JSON.parse(gunzipSync(readFileSync(file)));
    if(past.build!==build||past.seed!==seed||past.year!==y)return null;
    const changes={year:y};
    for(const key of ['quality','mean','bench']){
      const delta=[];
      for(const [id,c] of Object.entries(clubs)){
        const before=past.clubs[id]?.[key];
        if(Number.isFinite(before)&&Number.isFinite(c[key]))delta.push(c[key]-before);
      }
      changes[key]={...spread(delta),up:delta.filter(x=>x>0).length,
        down:delta.filter(x=>x<0).length,same:delta.filter(x=>x===0).length};
    }
    return changes;
  }
  const freeRatings=free.map(p=>p[1]);
  return {overall:clubsIn(rows),byDivision:groupSummary(rows),youth:spread(youth),
    free:spread(freeRatings),allProfessionals:spread(rows.flatMap(c=>c.roster.map(p=>p.rating)).concat(freeRatings)),
    fromStart:compare(1),fromPrevious:compare(year-1)};
  function groupSummary(list){
    return Object.fromEntries(Object.entries(Object.groupBy(list,c=>c.division)).map(([k,v])=>[k,clubsIn(v)]));
  }
}

// The opening and first post-deadline checkpoint complement actual match
// lineups and the closing books. Keep diagnostic data out of game saves.
export function marketSnapshot(w,{players,finance,jobs},dir,build,stage){
  const clubs={};
  for(const t of Object.values(w.teams)){
    const plan=finance.wagePlan10(w,t);
    clubs[t.id]={name:t.name,country:t.country,division:t.division+1,coach:t.boss20?.id,
      coachLevel:t.manager,interim:!!t.boss20?.caretaker21,...strength(t,players),
      annualCapacity:rounded(plan.capacity),annualWages:rounded(52*plan.weekly),cash:t.cash,
      arrears:(t.playerDue11||0)+(t.salaryDue22||0),debt:t.debt20||0,
      roster:t.roster.map(p=>({id:p.id,name:p.name,age:p.age,rating:players.overall(p),nat:p.nat,
        contract:p.contract,weekly:players.wage(p),academy:p.school29?.[0],owner:p.loan?.owner,share:p.loan?.share,
        request:p.mood17?.request,sporting:p.mood17?.sport41,promise:p.mood17?.promise20?.kind}))};
  }
  const free=w.free.map(p=>[p.id,players.overall(p),p.prior20?.club,p.prior20?.higher41]);
  const coaches=w.globe20.coaches.map(b=>({id:b.id,rating:b.rating,age:b.age,waiting:rounded(jobs.yearsFree(w,b)),
    lastPay:b.record22?.at(-1)?.pay}));
  const report={build,seed:w.seed,year:w.year,day:w.day,clubs,free,coaches};
  if(stage==='opening'){
    // Keep the historical market (eight playable countries plus free
    // agents) intact. Audit other registrations under the same player ID.
    report.external42=[];
    report.externalEconomy42=Object.values(w.globe20.nations).flatMap(n=>{
      const t=n.employer42;
      return t?[{id:t.id,cash:t.cash,last:t.years42?.at(-1),receipts:t.receipts42,education:t.education42,reach:t.reach42,market:t.market42}]:[];
    });
    report.freeRegistration42=w.free.map(p=>({id:p.id,name:p.name,age:p.age,nat:p.nat,rating:players.overall(p),
      previous:p.prior20,origin42:p.origin42,school:p.school29,since:p.free20}));
    for(const [id,nation] of Object.entries(w.globe20.nations))for(const p of nation.depth21||[]){
      report.external42.push({id:p.id,name:p.name,age:p.age,nat:p.nat,rating:players.overall(p),
        club:nation.employer42?.id??null,country:id,weekly:p.week17,origin42:p.origin42,school:p.school29,young42:p.young42,owner:p.loan?.owner,contract:p.contract});
    }
    report.academy42=Object.values(w.teams).flatMap(t=>(t.intake14?.players||[]).map(p=>({
      id:p.id,club:t.id,age:p.age,rating:players.overall(p),entry:p.school29?.[1]})));
  }
  report.qualityTrends=qualityTrends(report,dir,stage,
    Object.values(w.teams).flatMap(t=>(t.intake14?.players||[]).map(players.overall)));
  marketTrends(w,{players,jobs},dir,build,stage);
  atomic(dir+'/season-'+w.year+'-'+stage+'.json.gz',gzipSync(JSON.stringify(report)));
}

// A fresh set of books must carry the old closing cash forward. Compare
// opening, not today's cash: the new season can already have transactions.
// Keep unobserved, insolvent or newly admitted clubs identifiable in the file.
export function cashSnapshot(w,dir,build){
  const year=w.year-1,clubs={},issues=[];
  let checked=0;
  for(const [id,t] of Object.entries(w.teams)){
    const ledger=t.ledger?.year===year?t.ledger:null;
    const complete=Number.isFinite(ledger?.closing)&&Number.isFinite(t.opening);
    const difference=complete?rounded(t.opening-ledger.closing):null;
    const unexplained=ledger?.other??null;
    if(complete&&unexplained!=null)checked++;
    if(difference||unexplained)issues.push({id,difference,unexplained});
    clubs[id]={name:t.name,ledger,opening:t.opening,cash:t.cash,difference,
      division:t.division+1,flows:t.flows,debt:t.debt20||0,
      arrears:rounded((t.playerDue11||0)+(t.salaryDue22||0)),
      status:t.licence?.action,withdrawn:t.withdrawn22===year};
  }
  const audit={build,seed:w.seed,year,checked,issues,clubs,bills:w.globe20.bills};
  atomic(dir+'/season-'+year+'-cash.json.gz',gzipSync(JSON.stringify(audit)));
  return {checked,issues};
}

export function season(w,{players,finance,storage},dir,build) {
  const t0=performance.now(),data=serialize(w),writeMs=performance.now()-t0;
  const t1=performance.now();
  w=deserialize(data);
  const readMs=performance.now()-t1;
  const {year,seed,globe20:g}=w,playersById=new Map(),teams={},problems=[];
  const id=(key,kind)=>{
    if(!key||playersById.has(key))problems.push([key,kind,playersById.get(key)]);
    playersById.set(key,kind);
  };
  const rows=[],external42=[],graduates=[],retirements=[],clock={compared:0,errors:0};
  const employers=new Set(Object.values(g.nations).map(n=>n.employer42?.id).filter(Boolean));
  const checkClock=p=>{
    const usage=p.usage14?.rows,life=p.life20;
    if(!usage||!life?.years)return;
    for(const [y,club,,games,minutes] of life.years){
      if(y!==year||!games)continue;
      const measured=usage.find(row=>row[0]===y&&row[1]===club&&row[2]==='*');
      if(!measured||measured[10]!==games)continue;
      clock.compared++;
      if(Math.abs(measured[7]-minutes)>1e-8){
        clock.errors++;
        problems.push(['clock',p.id,y,club,measured[7],minutes]);
      }
    }
  };
  function track(p,team,status){
    id(p.id,status);
    checkClock(p);
    if(p.school29?.[3]===year)graduates.push([p.id,p.school29[0],p.school29[4]]);
    const l=p.life20,stats=p.seasonStats?.year===year?p.seasonStats:null;
    const ref=p.loan?.owner;
    if(ref&&!w.teams[ref]&&!employers.has(ref))problems.push(['missing loan owner',p.id,ref]);
    if(l?.years?.some(r=>!w.teams[r[1]]&&!w.defunct22?.[r[1]]||r[0]>year||r[4]<0))problems.push(['invalid history',p.id]);
    const rating=players.overall(p);
    const cycle=p.growth12?.year===year?p.growth12:null;
    const before=cycle?.base?Math.round(sum(cycle.base)/4):undefined;
    const target=status.startsWith('external')?external42:rows;
    const actualClubMinutes=l?.years?.reduce((s,r)=>s+(r[0]===year?r[4]:0),0);
    target.push({id:p.id,name:p.name,team,status,owner:ref,age:p.age,nat:p.nat,rating,potential:p.potential,
      origin42:p.origin42,firstContractRating:p.school29?.[6],firstPlayedRating:l?.firstRating42,
      before,extra:cycle?.extra,exposure:p.exposure42,
      estimated:cycle?.outside42,estimatedPrior:l?.outside42,
      actualClubMinutes,prior:l?Math.max(0,(l.min||0)+(l.countryMin21||0)-(cycle?.intl||0)-(actualClubMinutes||0)):undefined,
      lost:l?.lost,loanMinutes:cycle?.loanMinutes,playedFor:p.life20?.firstGame26?.[1],
      peak:l?.peak,first:l?.debut,games:stats?.games||0,minutes:stats?.minutes||0,
      origin:p.school29?.[0],entry:p.school29?.[1],entryRating:p.school29?.[2],promoted:p.school29?.[3],
      graduateClub:p.school29?.[4],intl:p.growth12?.intl||0,
      attrs:Object.keys(players.attributes).map(k=>p[k]),
      aptitude:Object.keys(players.attributes).map(k=>rounded(players.ability12(p,k))),
      work:p.growth12?.work42,opposition:p.life20?.challenge42,
      wage:status==='active'?players.wage(p):null,value:players.value(p),contract:p.contract,
      injuries:p.med12?.injuries?.filter(i=>i.year===year).map(i=>[i.day,i.days,i.kind,i.recurrence]),
      request:p.mood17?.request,sporting:p.mood17?.sport41,role:p.mood17?.role,starts:p.starts,playedForAcademy:p.school29?.[5]});
  }
  for(const t of Object.values(w.teams)){
    const plan=finance.wagePlan10(w,t);
    const balance=finance.balance9(w,t);
    teams[t.id]={assets:balance.assets,equity:balance.equity,name:t.name,country:t.country,division:t.division,...strength(t,players),cash:t.cash,
      weekly:plan.weekly,annualCapacity:plan.capacity,players:t.roster.length,arrears:(t.playerDue11||0)+(t.salaryDue22||0),
      debt:t.debt20||0,bankrupt:t.withdrawn22===year||w.estates22?.some(e=>e.id===t.id&&e.year===year)||false,
      scouting:t.facilities?.scouting,academy:t.academy,youth:t.alumni29,
      projects:t.flows?.projects||0,paid:t.flows?.signings||0,sales:t.flows?.sales||0};
    for(const p of t.roster)track(p,t.id,'active');
    for(const p of t.intake14?.players||[])track(p,t.id,'academy');
  }
  for(const p of w.free)track(p,null,'free');
  let internationalPool=0;
  for(const [country,n] of Object.entries(g.nations))for(const p of n.depth21||[]){
    track(p,n.employer42?.id??null,p.young42?'externalAcademy':'external');internationalPool++;
  }
  const duration=[];
  for(const a of g.retired){
    id(a[0],'archive');
    const l=JSON.parse(a[9]);
    if(l.end26===year-1)retirements.push([a[0],l.debut,l.end26,a[3],a[4],a[5],a[6],a[7],!!l.outside]);
    if(l.firstGame26&&l.debut&&l.end26>=l.debut)duration.push(l.end26-l.debut+1);
  }
  const all=Object.values(teams),active=rows.filter(p=>p.status==='active');
  const market=(g.transfers||[]).filter(r=>r[0]===year);
  const types=group(market,x=>x[7]),fee=market.filter(x=>x[4]!=='free'&&!['Huur','Verhuur'].includes(x[7]));
  const abroad=market.filter(x=>teams[x[4]]&&teams[x[4]].country!==teams[x[5]]?.country);
  const externalFlows42=(w.foreignFlows42||[]).filter(f=>f.year===year);
  const academy=rows.filter(p=>p.status==='academy'),rating=p=>p.rating;
  const prefix=dir+'/season-'+year;
  atomic(prefix+'-players.json.gz',gzipSync(JSON.stringify({year,seed,build,teams,rows,external42,externalFlows42,market,bills:g.bills,graduates,retirements})));
  const nonfinite=[];
  JSON.stringify({rows,external42,teams,market,bills:g.bills},(k,v)=>{
    if(typeof v==='number'&&!Number.isFinite(v))nonfinite.push(k);
    return v;
  });
  const result={year,seed,build,day:w.day,finished:!!w.finished,
    matches:fixtures(w,teams),
    players:{status:group(rows,p=>p.status),age:describe(active.map(p=>p.age)),byAge:group(active,p=>p.age),
      rating:describe(active.map(rating)),histogram:group(active,rating),
      byAgeRating:group(active,p=>p.age,rating),
      byLeague:group(active,p=>teams[p.team].country+' '+(teams[p.team].division+1),rating),
      promotedActive:active.filter(p=>p.promoted).length,graduatesInAction:active.filter(p=>p.promoted&&p.games).length,
      youth:describe(academy.map(rating)),topYouth:academy.filter(p=>p.potential>=90).length,
      internationalPool,retired:w.retired,archived:g.retired.length,careerYears:describe(duration)},
    transfers:{types,activity:{...g.activity},all:market.length,fee:describe(fee.map(x=>x[6])),
      borders:group(abroad,x=>teams[x[4]].country+' → '+teams[x[5]]?.country),
      withdrawn:g.activity.withdrawn||0,
      salary:describe(active.map(p=>p.wage)),value:describe(active.map(p=>p.value)),
      bills:g.bills.length,amount:sum(g.bills.map(x=>x.amount)),conditional:sum(g.bills.filter(x=>x.conditional).map(x=>x.amount))},
    clubs:{count:all.length,incomplete:all.filter(t=>t.quality==null).length,cash:describe(all.map(t=>t.cash)),equity:describe(all.map(t=>t.equity)),budget:describe(all.map(t=>t.annualCapacity)),
      signings:sum(all.map(t=>t.paid)),projects:sum(all.map(t=>t.projects)),bankrupt:all.filter(t=>t.bankrupt).length,
      arrears:all.filter(t=>t.arrears>0).length,negativeCash:all.filter(t=>t.cash<0).length,
      youth:describe(all.map(t=>t.academy)),scouting:describe(all.map(t=>t.scouting)),
      champions:Object.fromEntries(Object.entries(w.pyramid).map(([country,d])=>[country,d[0][0]]))},
    technical:{clock,valid:storage.validWorld(w),nonfinite,problems,bytes:data.length,
      writeMs:rounded(writeMs),readMs:rounded(readMs),memory:process.memoryUsage().rss}};
  atomic(prefix+'.json',JSON.stringify(result,null,2));
  return result;
}
