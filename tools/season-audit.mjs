// Diagnostics run on copies. No calls to match planning or random draws.
import {serialize,deserialize} from 'node:v8';
import {gzipSync} from 'node:zlib';
import {writeFileSync,renameSync} from 'node:fs';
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
    if(!a||!b)continue;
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
  const rows=[],graduates=[],retirements=[],clock={compared:0,errors:0};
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
    if(ref&&!w.teams[ref])problems.push(['missing loan owner',p.id,ref]);
    if(l?.years?.some(r=>!w.teams[r[1]]&&!w.defunct22?.[r[1]]||r[0]>year||r[4]<0))problems.push(['invalid history',p.id]);
    const rating=players.overall(p);
    rows.push({id:p.id,team,status,owner:ref,age:p.age,nat:p.nat,rating,potential:p.potential,
      peak:l?.peak,first:l?.debut,games:stats?.games||0,minutes:stats?.minutes||0,
      origin:p.school29?.[0],entry:p.school29?.[1],entryRating:p.school29?.[2],promoted:p.school29?.[3],
      wage:status==='active'?players.wage(p):null,value:players.value(p),contract:p.contract,
      injuries:p.med12?.injuries?.filter(i=>i.year===year).map(i=>[i.day,i.days,i.kind,i.recurrence]),
      request:p.mood17?.request,role:p.mood17?.role,starts:p.starts,playedForAcademy:p.school29?.[5]});
  }
  for(const t of Object.values(w.teams)){
    const plan=finance.wagePlan10(w,t);
    const balance=finance.balance9(w,t);
    teams[t.id]={assets:balance.assets,equity:balance.equity,name:t.name,country:t.country,division:t.division,quality:players.quality(t),cash:t.cash,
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
    id(p.id,country);internationalPool++;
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
  const academy=rows.filter(p=>p.status==='academy'),rating=p=>p.rating;
  const prefix=dir+'/season-'+year;
  atomic(prefix+'-players.json.gz',gzipSync(JSON.stringify({year,seed,teams,rows,market,bills:g.bills,graduates,retirements})));
  const nonfinite=[];
  JSON.stringify({rows,teams,market,bills:g.bills},(k,v)=>{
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
    clubs:{count:all.length,cash:describe(all.map(t=>t.cash)),equity:describe(all.map(t=>t.equity)),budget:describe(all.map(t=>t.annualCapacity)),
      signings:sum(all.map(t=>t.paid)),projects:sum(all.map(t=>t.projects)),bankrupt:all.filter(t=>t.bankrupt).length,
      arrears:all.filter(t=>t.arrears>0).length,negativeCash:all.filter(t=>t.cash<0).length,
      youth:describe(all.map(t=>t.academy)),scouting:describe(all.map(t=>t.scouting)),
      champions:Object.fromEntries(Object.entries(w.pyramid).map(([country,d])=>[country,d[0][0]]))},
    technical:{clock,valid:storage.validWorld(w),nonfinite,problems,bytes:data.length,
      writeMs:rounded(writeMs),readMs:rounded(readMs),memory:process.memoryUsage().rss}};
  atomic(prefix+'.json',JSON.stringify(result,null,2));
  return result;
}
