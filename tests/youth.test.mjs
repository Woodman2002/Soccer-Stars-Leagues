import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_market:M,world_deals:D,world_birthdays:B,world_training:{health21:H},
       core_players:P,core_random:R,talent29:T}=await engine();
const log=(test,values)=>console.log(JSON.stringify({test,...values}));

test('twee werkelijke lichtingen met dezelfde generatorwaarde behouden aparte spelers',()=>{
  // The two draws can coincide even when only the original club is still fielding the older player.
  const w=C.createWorld('c0',4233),first=w.teams.c49,next=w.teams.c200;
  w.year=75;
  M.intake12(w,first,75);
  const old=first.intake14.players.shift();
  assert.equal(old.id,'p1imu3ci-3');
  first.roster.push(old);
  const snapshot=structuredClone(old);
  w.year=81;
  const saved=structuredClone(w);
  M.intake12(w,next,81);
  const fresh=next.intake14.players[0];
  log('identiteit',{seed:w.seed,old:old.id,fresh:fresh.id});
  assert.notEqual(fresh.id,old.id);
  assert.deepEqual(old,snapshot);
  assert.equal(fresh.potential,P.estimate12(fresh,next));
  M.intake12(saved,saved.teams.c200,81);
  assert.deepEqual(saved.teams.c200.intake14,next.intake14);
  // A repeated review, or a load after the older player's retirement, must be safe too.
  M.intake12(w,next,81);
  assert.deepEqual(saved.teams.c200.intake14,next.intake14);
  delete saved.teams.c200.intake14;
  delete saved.teams.c200.cohort14;
  saved.teams.c49.roster.pop();
  saved.globe20.retired.push([old.id,old.name]);
  M.intake12(saved,saved.teams.c200,81);
  assert.notEqual(saved.teams.c200.intake14.players[0].id,old.id);
});

test('registratie bewaart nationale reserves, opleiding en historie bij herhaalde botsingen',()=>{
  const w=C.createWorld('c0',97), [{roster}]=Object.values(w.teams);
  const old=roster[0], newPlayer=()=>structuredClone(old);
  const national=Object.values(w.globe20.nations).find(n=>n.depth21);
  national.depth21[0].id=old.id+'-2';
  w.hall32.names[old.id+'-3']='Historisch';
  w.free[0].id=old.id+'-4';
  w.teams.c1.intake14={year:1,players:[{id:old.id+'-5'}]};
  const register=B.playerRegistry(w);
  const a=newPlayer(),b=newPlayer();
  register(a,w.teams.c1);register(b,w.teams.c2);
  assert.equal(a.id,old.id+'-6');
  assert.equal(b.id,old.id+'-7');
});

test('spelersbeloften beoordelen de afspraak en tellen een gedwongen uitval niet mee',()=>{
  const w=C.createWorld('c0',579),t=w.teams.c0;
  const outcomes=[];
  for(const [index,minutes,injured] of [[0,270,false],[1,60,false],[2,0,false],[3,270,true]]){
    const p=t.roster[index],m=p.mood17;
    assert.ok(D.relations21.pact(w,t,p,'minutes'));
    assert.equal(D.relations21.pact(w,t,p,'start'),false);
    const goal=m.promise20.goal,before=p.life20.trust;
    if(injured){
      D.track17(w,t,p,.2,90,true,true);
      assert.equal(m.promise20.left,3);
      assert.equal(m.promise20.total,0);
      assert.ok(D.relations21.commitment(w,t,p).canReview);
    }
    for(let i=0;i<3;i++)D.track17(w,t,p,minutes/270,90,minutes===270);
    assert.ok(!m.promise20);
    const review=p.rel21.review;
    assert.equal(review.kept,minutes>=goal);
    assert.equal(p.life20.trust>before,review.kept);
    outcomes.push({goal,minutes,injured,kept:review.kept,trust:p.life20.trust});
  }
  const p=t.roster[4];
  assert.ok(D.relations21.pact(w,t,p,'start'));
  D.track17(w,t,p,1,90,true);
  assert.equal(p.rel21.review.kept,true);
  log('beloften',{outcomes});
});

test('langdurig passeren en hernieuwd vertrouwen hebben individuele gevolgen',()=>{
  const w=C.createWorld('c0',266),sample=Object.values(w.teams).filter(t=>t.roster.length>=9);
  const roles=[];
  for(const slot of [0,6,8]){
    const a=sample.map(t=>{
      const p=t.roster[slot],rate=()=>D.relations21.satisfaction(t,p);
      const initial=rate();
      for(let i=0;i<24;i++)D.track17(w,t,p,0,90);
      const before=rate(),request=p.mood17.request,loyal=D.persona20(p).loyal;
      assert.equal(p.mood17.minutes,0);
      for(let i=0;i<24;i++)D.track17(w,t,p,1,90,true);
      const after=rate();
      assert.equal(p.mood17.minutes,2160);
      return {initial,before,after,request,loyal,resolved:!!request&&!p.mood17.request};
    });
    roles.push({slot,n:a.length,initial:mean(a.map(x=>x.initial)),omitted:mean(a.map(x=>x.before)),
      restarted:mean(a.map(x=>x.after)),transfer:a.filter(x=>x.request==='Transfer').length,
      loan:a.filter(x=>x.request==='Verhuur').length,resolved:a.filter(x=>x.resolved).length,
      loyalRequests:a.filter(x=>x.request&&x.loyal>.75).length,
      loyalPlayers:a.filter(x=>x.loyal>.75).length});
  }
  log('reserve',{roles});
  assert.ok(roles[0].omitted<roles[0].restarted);
  assert.ok(roles[0].transfer>0&&roles[0].resolved>0);
});

function mean(a){return a.length?Number((a.reduce((s,n)=>s+n,0)/a.length).toFixed(4)):null}

test('medische blootstelling, risicoprofiel, herstel en zomerovergang',()=>{
  const w=C.createWorld('c0',851),t=w.teams.c2,p=t.roster[0];
  const cohort=Object.values(w.teams).flatMap(t=>t.roster);
  const stats=[];
  for(const [care,fatigue,loaded] of [[0,false,false],[9,false,false],[9,true,false],[9,true,true]]){
    t.facilities.medical=care;
    const groups=[[],[]],n=50;
    for(const a of cohort){
      const actor={...a,fit:fatigue?55:100};
      if(loaded)H.used(w,actor,90,42);
      actor.readiness12=H.ready(w,t,actor);
      const rng=R.random(R.hash('blessure/'+a.id));
      assert.equal(P.assess12(actor,0,0,rng),null);
      const group=groups[Number(R.hash(a.id+'/kwetsbaarheid')%1000>=500)];
      for(let i=0;i<n;i++)group.push(P.assess12(actor,4,1.5,rng)?.days||0);
    }
    const days=groups.flat().filter(Boolean).sort((a,b)=>a-b);
    stats.push({care:care+1,fatigue,loaded,exposures:n*cohort.length,injuries:days.length,
      incidentsByRisk:groups.map(a=>[a.filter(Boolean).length,a.length]),
      medianDays:days[days.length>>1],meanDays:mean(days),maxDays:days.at(-1),severe:days.filter(d=>d>=12).length});
  }
  log('gezondheid',{stats});
  assert.ok(stats[1].injuries<stats[0].injuries&&stats[2].injuries>stats[1].injuries&&stats[3].injuries>stats[2].injuries);
  w.day=170;
  p.fit=60;H.used(w,p,40,15);H.injury(w,p,{days:225,kind:'Peesletsel'},t);
  const days=p.injuredUntil;
  H.injury(w,p,{days:225,kind:'Peesletsel'},t);
  assert.equal(p.med12.injuries.length,1);
  assert.equal(p.life20.lost,2);
  H.summer(w,p,t);
  assert.equal(p.injuredUntil,days-365);
  w.year++;w.day=p.injuredUntil;
  assert.equal(H.read(w,p).days,0);
  assert.equal(H.ready(w,t,p).rehab,1);
  const first=w.day,delta=H.recovery(t,p,first,first+12,w);
  const daily=Array.from({length:12},(_,i)=>H.recovery(t,p,first+i,first+i+1,w));
  assert.ok(Math.abs(delta-daily.reduce((a,b)=>a+b,0))<1e-8);
  w.day+=p.med12.returnSpan;
  assert.equal(H.ready(w,t,p).rehab,0);
});

test('scouting wordt éénmaal betaald en blijft reproduceerbaar en onzeker',()=>{
  const w=C.createWorld('c0',768),t=w.teams.c0,p=w.teams.c2.roster[0];
  t.facilities.scouting=0;
  const cash=t.cash,price=T.quote(w,t,'',true).price;
  const confidence=M.scouting20(w,p);
  assert.ok(T.start(w,'','aim',null,0,{},p.id));
  assert.equal(T.start(w,'','aim',null,0,{},p.id),false);
  assert.ok(Math.abs(cash-t.cash-price)<1e-6);
  assert.equal(t.flows.projects,price);assert.equal(t.flows.missions29,price);
  w.day=w.scout.due-1;T.complete(w);
  assert.equal(M.scouting20(w,p),confidence);
  w.day++;T.complete(w);T.complete(w);
  const row=w.reports15[0].rows[0];
  assert.equal(row.id,p.id);assert.equal(w.reports15.length,1);
  assert.ok(row.basis29>confidence);
  assert.deepEqual(row.outlook29,M.guess20(w,p,'potential').slice(0,2));
  assert.equal(T.start(w,'','aim',null,0,{},p.id),false);
  const saved=structuredClone(w);
  const projection=M.guess20(w,p,'potential');
  assert.deepEqual(M.guess20(saved,saved.teams.c2.roster[0],'potential'),projection);
  w.watchlist=[T.longWatch(w,t,p,w.teams.c2)];
  w.day+=30;
  assert.ok(T.tracking(w,p).gain>0);
  w.year+=3;
  assert.ok(M.scouting20(w,p)<row.basis29);
  t.cash=0;
  assert.equal(T.start(w,'','aim'),false);
  log('observatie',{price,confidence,after:row.basis29,days:w.scout.due,projection});
});

test('ook de kleinste afgesproken rol kan gemiste speeltijd signaleren, afhankelijk van geduld',()=>{
  const w=C.createWorld('c0',266);
  const a=Object.values(w.teams).map(t=>{
    // The ninth reserve no longer has a prescribed age or contract.
    // Test the same prospect role at every club, explicitly agreed here.
    const p=t.roster.at(-1);
    p.age=19;
    D.reset17(p,0,t.id,w.year);
    assert.equal(p.mood17.role,0);
    for(let i=0;i<7;i++)D.track17(w,t,p,0,90);
    assert.equal(p.mood17.state,0);
    for(let i=7;i<10;i++)D.track17(w,t,p,0,90);
    const concern=p.mood17.state>0;
    for(let i=0;i<10;i++)D.track17(w,t,p,5/90,90);
    return {concern,after:p.mood17.state};
  });
  const concerned=a.filter(x=>x.concern).length;
  log('jeugdrol',{n:a.length,concerned,stillConcerned:a.filter(x=>x.after).length});
  assert.ok(concerned>0&&concerned<a.length);
  assert.ok(a.some(x=>x.concern&&!x.after));
});

// A seed can be run in a separate Node process. The controlled experiments
// below test components, never report an isolated annual update as a season.
const seed=Number(process.env.SSL_ACADEMY_SEED||571);
function academy(){
  const w=C.createWorld('c0',seed);
  w.day=1;
  C.academy14.open(w);
  return w;
}

test('proef met een volledige en een krappe AI-selectie bij dezelfde blessure',()=>{
  const results=[];
  for(const size of [9,5]){
    const w=C.createWorld('c0',seed),t=w.teams.c2;
    w.perHalf=6;
    t.roster=t.roster.slice(0,size);
    const fixtures=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
    const selected=[];
    const out=t.roster[0];
    for(const [i,f] of fixtures.entries()){
      w.day=f.day;
      C.recover(w,t);
      if(i===2)H.injury(w,out,{days:31,kind:'Enkelbandletsel'},t,'Training');
      const [a,b]=C.matchTeams(w,f),s=f.a===t.id?1:0,eleven=[a,b][s].roster;
      assert.ok(eleven.every(p=>!(p.injuredUntil>w.day)));
      assert.equal(new Set(eleven.map(p=>p.id)).size,eleven.length);
      const before=t.roster.map(p=>p.life20.min);
      C.simulateFixture(w,f,true);
      if(f.forfeit14){
        assert.deepEqual(t.roster.map(p=>p.life20.min),before);
        continue;
      }
      assert.equal(eleven.slice(0,5).length,5);
      selected.push(eleven.slice(0,5).map(p=>p.id).sort().join(','));
    }
    const rows=t.roster.map(p=>C.usage14.summary(w,p));
    assert.equal(rows.reduce((a,r)=>a+r.starts,0),selected.length*5);
    for(const [i,p] of t.roster.entries()){
      assert.equal(p.starts,rows[i].starts);
      assert.ok(Math.abs((p.life20.min||0)-rows[i].minutes)<1e-5);
    }
    results.push({size,fixtures:fixtures.length,matches:selected.length,forfeits:fixtures.length-selected.length,
      lineups:new Set(selected).size,starts:rows.map(r=>r.starts),substitutions:rows.map(r=>r.subIn),
      minutes:rows.map(r=>Number(r.minutes.toFixed(2)))});
  }
  log('selectiediepte',{seed,results});
  assert.ok(results[1].forfeits>results[0].forfeits);
  assert.ok(results[0].lineups>1);
});

test('proef met gekoppelde varianten van training, begeleiding en speeltijd',()=>{
  const w=academy(),pool=Object.values(w.teams).flatMap(t=>T.list(w,t));
  const results=[],school=[];
  const home=Object.values(w.teams).find(t=>t.id!==w.club&&D.relations21.mentor(t,t.roster.at(-1)));
  const guide=D.relations21.mentor(home,home.roster.at(-1));
  const evaluate=(coach,mentor,facility,minutes,injured=0)=>{
    const t=structuredClone(home),delta=[];
    t.facilities.training=facility-1;
    t.boss20.craft32.youth=coach;
    for(const item of pool){
      const p=structuredClone(item);
      p.rel21={settled:80,...(mentor?{mentor:guide.id,learning:12}:{})};
      D.year20(w,t,p)[4]=minutes;
      p.life20.min=minutes;
      if(injured){p.life20.inj=1;p.life20.lost=injured}
      const row=D.develop12(w,t,p);
      assert.equal(row.minutes,minutes);
      assert.equal(D.develop12(w,t,p),row);
      delta.push(row.after-row.before);
    }
    return {coach,mentor,facility,minutes,injured,growth:mean(delta),improved:delta.filter(x=>x>0).length,
      declined:delta.filter(x=>x<0).length,stable:delta.filter(x=>!x).length};
  };
  for(const coach of [25,90])for(const mentor of [false,true])for(const facility of [1,10])
    results.push(evaluate(coach,mentor,facility,450));
  const minutes=[0,450,1350].map(m=>evaluate(65,false,5,m));
  const injured=evaluate(65,false,5,450,122);
  assert.ok(minutes[2].growth>minutes[0].growth&&minutes[0].improved>0);
  assert.ok(injured.growth<minutes[1].growth);
  assert.ok(results.at(-1).growth>results[0].growth);
  // One paired group, isolated from offers. Real academy sessions run for
  // all 172 days with the same individuals and training draw for each pair.
  for(const coach of [25,90])for(const level of [1,10]){
    const t=structuredClone(w.teams.c0),players=structuredClone(pool);
    t.academy=level-1;t.boss20.craft32.youth=coach;
    t.intake14={year:1,players};
    const scope={...w,teams:{c0:t},review29:null};
    for(let i=1;i<=172;i++){scope.day=i;C.academy14.review(scope)}
    const rows=players.map(p=>D.develop12(scope,t,p));
    assert.ok(rows.every(r=>!r.minutes&&!r.intl));
    school.push({coach,level,education:T.staff(t).education,
      growth:mean(rows.map(r=>r.after-r.before)),improved:rows.filter(r=>r.after>r.before).length,
      injured:players.filter(p=>p.med12?.injuries?.length).length});
  }
  assert.ok(school.at(-1).growth>school[0].growth);
  log('training',{seed,n:pool.length,results,minutes,injured,school});
});

test('proef met onafhankelijke inschattingen en ontwikkeling tot uitstroom',()=>{
  const w=academy(),viewer=w.teams.c0;
  const pool=Object.values(w.teams).filter(t=>t!==viewer).flatMap(t=>T.list(w,t).map(p=>({p,t})));
  const levels=[];
  for(const [network,skill] of [[1,25],[10,25],[1,90],[10,90]]){
    viewer.facilities.scouting=network-1;
    viewer.boss20.craft32.market=skill;
    const readings=[];
    for(const entry of pool){
      const {p}=entry,[min,max,estimate]=M.guess20(w,p,'rating'),value=P.overall(p);
      const forecast=D.potential12(w,viewer,p);
      (entry.projections??=[]).push(forecast);
      readings.push({error:Math.abs(estimate-value),inRange:value>=min&&value<=max});
      assert.deepEqual(M.guess20(w,p,'rating'),[min,max,estimate]);
    }
    const prospects=T.prospects(w,viewer);
    assert.ok(prospects.every(x=>T.seen(w,viewer,x.t,x.p)));
    levels.push({network,skill,n:readings.length,discovered:prospects.length,
      mae:mean(readings.map(x=>x.error)),inside:readings.filter(x=>x.inRange).length,
      mission:T.quote(w,viewer,''),annualNetwork:T.overhead(viewer).network});
  }
  assert.ok(levels[3].mae<levels[0].mae);
  // Supply an equal, explicit playing-time exposure to the development and
  // retirement functions. This is a sensitivity test, not a match simulation.
  const paths=pool.map(({p:original,t,projections})=>{
    const p=structuredClone(original),ratings=[P.overall(p)],start=p.age;
    const season={...w,day:172};
    let retired=false;
    for(let i=1;i<=38;i++){
      season.year=i;
      D.year20(season,t,p)[4]=900;p.life20.min+=900;
      ratings.push(D.develop12(season,t,p).after);
      if(D.stop12(season,t,p)){retired=true;break}
      p.age++;
    }
    const peak=Math.max(...ratings),offset=ratings.indexOf(peak);
    const first=ratings.findIndex(r=>r>=ratings[0]+5);
    return {id:p.id,start,ratings,projected:projections.map(x=>[x.low,x.estimate,x.high]),
      peak,peakAt:start+Math.max(0,offset-1),firstFive:first<0?null:start+first-1,retired};
  });
  for(const [i,level] of levels.entries()){
    const error=paths.map(x=>x.projected[i][1]-x.peak);
    level.peakMae=mean(error.map(Math.abs));level.peakBias=mean(error);
    level.peakInside=paths.filter(x=>x.peak>=x.projected[i][0]&&x.peak<=x.projected[i][2]).length;
  }
  const missed=x=>x.projected[3][1]-x.peak>=5;
  const exceeded=x=>x.peak-x.projected[3][1]>=5;
  const late=x=>x.firstFive>=25;
  const early=x=>x.peakAt<=23;
  const summary={players:paths.length,retired:paths.filter(x=>x.retired).length,early:paths.filter(early).length,
    late:paths.filter(late).length,missed:paths.filter(missed).length,exceeded:paths.filter(exceeded).length,
    stable:paths.filter(x=>x.ratings.some((r,i,a)=>i>=3&&a.slice(i-3,i).every(v=>v===r))).length,
    veteran:paths.filter(x=>x.ratings.some((r,i)=>x.start+i-1>=35&&r>=x.peak-2)).length};
  log('prognose',{seed,levels,summary,examples:[early,late,missed,exceeded].map(f=>paths.find(f))});
  if(process.env.SSL_ACADEMY_LOG)writeFileSync(process.env.SSL_ACADEMY_LOG,JSON.stringify({seed,levels,summary,paths}));
  assert.ok(summary.retired>0&&summary.late>0&&summary.early>0);
  assert.ok(paths.every(x=>x.ratings.every(r=>Number.isInteger(r)&&r>=1&&r<=99)));
});

test('proef met opeenvolgende jeugdlichtingen uit alle landen bij gelijkblijvende uitgangssituatie',()=>{
  const w=C.createWorld('c0',seed),teams=Object.values(w.teams);
  const groups={},newIds=new Set(),years=[];
  for(let i=0;i<20;i++){
    const register=B.playerRegistry(w);
    const generation={year:i+1,n:0,empty:0,highest:0,great:0};
    for(const t of teams){
      delete t.intake14;
      M.intake12(w,t,i,register);
      const intake=t.intake14.players,small=t.division>=3;
      if(!intake.length)generation.empty++;
      for(const p of intake){
        const rating=P.overall(p),relative=rating-t.prestige;
        assert.ok(!newIds.has(p.id));
        newIds.add(p.id);
        generation.n++;
        generation.highest=Math.max(generation.highest,rating);
        if(rating>=85)generation.great++;
        for(const label of [t.country,small?'lower':'upper',t.academy>=7?'highAcademy':'otherAcademy']){
          const group=groups[label]??={n:0,sum:0,min:99,max:1,great:0,aboveClub:0,exceptional:0};
          group.n++;group.sum+=rating;group.min=Math.min(group.min,rating);group.max=Math.max(group.max,rating);
          group.great+=Number(rating>=85);group.aboveClub+=Number(relative>0);group.exceptional+=Number(relative>=10);
        }
      }
    }
    years.push(generation);
  }
  for(const x of Object.values(groups))x.mean=Number((x.sum/x.n).toFixed(3));
  assert.equal(newIds.size,groups.upper.n+groups.lower.n);
  assert.ok(years.some(y=>y.empty>0));
  log('lichting',{seed,n:newIds.size,groups,years});
});

test('een kleinere club kan een echte jeugdspeler contracteren, laten debuteren en verkopen',()=>{
  const w=C.createWorld('c27',123),t=w.teams.c27;
  w.day=1;
  C.academy14.open(w);
  const p=[...T.list(w,t)].sort((a,b)=>P.overall(b)-P.overall(a))[0];
  // Cover this cohort's four-year offer and vacancies. Zero cash below
  // must still block the exact same contract.
  t.cash=2000;
  const quality=P.quality(t),initial=t.cash,q=T.ask(w,t,t,p);
  assert.ok(P.overall(p)>quality);
  t.cash=0;
  assert.equal(C.academy14.sign(w,t,p),false);
  assert.ok(T.list(w,t).includes(p));
  t.cash=initial;
  assert.ok(C.academy14.sign(w,t,p));
  assert.equal(C.academy14.sign(w,t,p),false);
  for(;w.day<=6&&!t.roster.includes(p);w.day++)C.academy14.review(w);
  assert.equal(t.roster.filter(x=>x===p).length,1);
  assert.ok(!T.list(w,t).includes(p));
  assert.equal(t.alumni29.promoted,1);
  assert.equal(t.alumni29.played,0);
  assert.equal(t.cash,initial-q.fee);
  assert.equal(t.flows.academyFee29,q.fee);
  // Controlled choices by the user: start the new signing in two real league
  // fixtures, then evaluate one incoming offer under the actual transfer rules.
  t.roster.splice(t.roster.indexOf(p),1);t.roster.unshift(p);
  w.perHalf=6;
  for(const f of w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).slice(0,2)){
    w.day=f.day;
    C.simulateFixture(w,f,true);
    assert.ok(f.sc&&!f.forfeit14);
  }
  assert.equal(p.life20.gp,2);
  assert.equal(t.alumni29.played,1);
  w.day=164;
  // A given player may prefer a different destination as the two squads
  // change. Use a buyer with a real, executable offer for this prospect.
  const buyer=Object.values(w.teams).find(b=>{
   if(b===t)return false;
   w.incoming={owner:t.id,id:p.id,until:169,buyer:b.id,price:200};
   return M.saleQuote(w,p.id)?.price===200;
  });
  assert.ok(buyer);
  const before=t.cash;
  assert.ok(M.saleQuote(w,p.id));
  assert.ok(M.sell(w,p.id));
  assert.equal(M.sell(w,p.id),false);
  assert.equal(t.alumni29.sales,200);
  assert.equal(t.cash,before+200);
  assert.equal(t.alumni29.sold,1);
  assert.ok(!t.roster.includes(p)&&buyer.roster.includes(p));
  log('doorbraak',{name:p.name,club:t.name,quality,initialRating:P.overall(p),fee:q.fee,
    games:p.life20.gp,minutes:p.life20.min,soldTo:buyer.name,alumni:t.alumni29});
});
