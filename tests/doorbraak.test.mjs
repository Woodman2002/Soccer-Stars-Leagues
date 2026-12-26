import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_international:I,world_abroad:A,world_career:C,world_deals:D,world_training:T,core_players:P,talent29:Y,core_random:R}=await engine();
const H=T.health21,seed=23901,w=C.createWorld(null,seed),t=w.teams.c0;
const keys=Object.keys(P.attributes),avg=a=>a.reduce((s,n)=>s+n,0)/a.length;
const player=(id,age=25,r=76)=>({id,age,contract:3,fit:100,aim:r,power:r,mass:r,stamina:r});
const ids=Object.values(w.teams).flatMap(t=>t.roster.map(p=>p.id));
function learn(p,{minutes=0,prior=0,previous,opponent,work=[172,172,172,130],year=1}={}){
 const world={...w,year,day:172};
 D.year20(world,t,p)[4]=minutes;
 p.life20.min=prior+minutes;
 p.life20.challenge42=Array(4).fill(previous??p.aim+4);
 const c=D.cycle12(world,p);
 c.work42=work;c.measured42=minutes;
 c.test42=Array(4).fill(minutes*(opponent??p.aim+4));
 return D.develop12(world,t,p);
}

test('een vroege of late doorbraak en passende nieuwe uitdagingen blijven leerzaam',()=>{
 const rows=[];
 for(const level of [60,85,93,95]){
  const get=(minutes,prior,previous)=>avg(ids.slice(0,600).map(id=>
   avg(learn(player(id,25,level),{minutes,prior,previous,opponent:level}).delta)));
  const before=get(0,13500,level),late=get(450,0,level)-get(0,0,level);
  const same=get(450,13500,level)-before,fresh=get(450,13500,level-20)-before;
  assert.ok(late>same&&same>0&&fresh>same);
  rows.push({level,before,late,same,fresh});
 }
 console.log('Ontwikkeling 25 jaar',JSON.stringify(rows));
});

test('alleen de actuele begeleiding en afgelegde dagen tellen voor de volgende jeugdlichting',()=>{
 const copy=structuredClone(t);copy.roster=[];copy.academy=0;copy.facilities.training=0;
 const scope={...w,teams:{c0:copy},free:[]};
 const weak=Y.staff(copy).education;
 for(let day=1;day<=172;day++){
  scope.day=day;
  if(day===87){copy.academy=9;copy.facilities.training=9}
  D.instructionDay42(scope);D.instructionDay42(scope);
 }
 const strong=Y.staff(copy).education;
 assert.ok(strong>weak);
 assert.equal(copy.preAcademy42[1],172);
 assert.ok(Math.abs(Y.education42(scope,copy,1)-(strong+weak)/2)<1e-10);
 assert.equal(Y.entry42(scope,copy.id,1,weak,R.random(seed)),Y.entry42(w,copy.id,1,weak,R.random(seed)));
 assert.ok(Y.entry42(scope,copy.id,1,strong,R.random(seed))>Y.entry42(scope,copy.id,1,weak,R.random(seed)));
});

test('geschat verleden varieert binnen dezelfde huidige rol en blijft buiten de statistieken',()=>{
 const estimates=(age,role)=>ids.slice(0,250).map(id=>{
  const p={...player(id,age),mood17:{role}};
  C.startExperience42(p);const n=p.exposure42;
  p.mood17.role=4;p.age++;C.startExperience42(p);
  assert.equal(p.exposure42,n);assert.equal(p.life20,undefined);
  return n;
 });
 const recent=estimates(27,7),reserves=estimates(27,2);
 assert.ok(Math.min(...recent)<Math.max(...reserves));
 assert.ok(Math.min(...reserves)<Math.max(...estimates(22,7)));
 assert.ok(new Set(recent).size>1&&new Set(reserves).size>1);
});

test('buitenlandse activiteit blijft apart bij blessure, interland, overstap en afrekening',()=>{
 const world=structuredClone(w),p=world.teams.c1.roster.pop(),home=world.teams.c0;
 p.injuredUntil=3;
 const active=p.life20.min;
 for(let i=1;i<=7;i++){
  world.day=i;
  world.nationalCamp={end:6,members:{[p.id]:i===4},released42:{day:5,ids:[p.id]}};
  if(i===6)D.record20(world,{id:'nBRA'},p,{type:'intl'},null,0,0,45);
  for(let n=0;n<2;n++)D.outsideDay42(world,p,.5,10,[60,62,64,66]);
 }
 delete world.nationalCamp;
 assert.deepEqual(p.growth12.work42,[7,5,2,1]);
 assert.equal(p.growth12.outside42,20);
 home.roster.push(p);
 const scope={...world,teams:{c0:home},free:[]};
 for(let day=8;day<=172;day++){scope.day=day;D.instructionDay42(scope)}
 const outcome=D.develop12(scope,home,p);
 assert.equal(outcome.minutes,0);assert.equal(outcome.intl,45);assert.equal(outcome.outside42,20);
 assert.equal(p.life20.min,active);assert.equal(p.life20.countryMin21,45);
 assert.equal(D.develop12(scope,home,p),outcome);
 assert.equal(p.life20.outside42,20);
 assert.deepEqual(p.life20.challenge42,[60,62,64,66]);
});

test('een betaald trainingsblok telt per uitgevoerde sessie gelijk bij beide trainers',()=>{
 function block(manual){
  const world=structuredClone(w),club=world.teams.c0,p=club.roster[0];
  if(manual){delete world.unemployed20;world.club=club.id}
  const cash=club.cash;
  world.fixtures=[];world.day=0;
  assert.ok(manual?T.scheduleTraining(world,p.id,'aim'):T.bookTraining42(world,club,p,'aim'));
  assert.equal(cash-club.cash,T.trainingFee(p));
  assert.equal(T.bookTraining42(world,club,p,'aim'),false);
  const b=world.training||club.course12;
  for(let day=1;day<=28;day++){
   world.day=day;
   if(day===12)world.nationalCamp={end:12,members:{[p.id]:true}};
   if(day===28)p.injuredUntil=32;
   H.prepareBlock12(world,club,b);H.prepareBlock12(world,club,b);
  }
  assert.ok(b.trained21>0&&b.rest21>=2);
  assert.equal(b.trained21+b.rest21,7);
  assert.equal(p.growth12.extra[1],b.trained21);
  const before=p.aim;
  T.finishBlock12(world,club,b);assert.equal(T.finishBlock12(world,club,b),null);
  assert.equal(p.aim,before);
  assert.equal(p.growth12.extra[1],b.trained21);
  return [p.aim,b,club.cash,p.fit,D.develop12(world,club,p)];
 }
 assert.deepEqual(block(true),block(false));
});

test('netto-opbrengst over een heel jaar met dezelfde speler, rust en trainingsfaciliteiten',()=>{
 const rows=ids.slice(0,512).map(id=>{
  const normal=player(id,21),trained=structuredClone(normal),home={...t,roster:[trained],lastDay:0};
  const scope={...w,day:0,fixtures:[],teams:{c0:home}};
  const plan={id,attr:'aim',start21:0,due:28,trained21:0,rest21:0};
  for(let day=1;day<=28;day++){scope.day=day;H.prepareBlock12(scope,home,plan)}
  T.finishBlock12(scope,home,plan);
  const immediate=trained.aim-normal.aim;
  const a=learn(trained),b=learn(normal);
  return {immediate,net:a.delta[1]-b.delta[1],sessions:plan.trained21};
 });
 const net=avg(rows.map(x=>x.net)),immediate=avg(rows.map(x=>x.immediate));
 console.log('Trainingsblok',JSON.stringify({n:rows.length,net,immediate,sessions:avg(rows.map(x=>x.sessions))}));
 assert.ok(net>0&&net<=immediate&&rows.some(x=>x.net===0));
});

test('een diagnose kan blijvend doorwerken zonder alle zware blessures permanent af te straffen',()=>{
 let full=0,loss=0;
 for(const id of ids.slice(0,256)){
  const assess=(days,year=1)=>{
   const p=player(id,23);p.med12={injuries:[{days,year}]};
   return learn(p,{work:[172,72,72,48]}).attrs;
  };
  const clean=assess(0);
  assert.deepEqual(assess(8),clean);
  assert.deepEqual(assess(120,0),clean);
  if(assess(120).some((n,i)=>n<clean[i]))loss++;else full++;
 }
 assert.ok(full&&loss);
 console.log('Zwaar letsel bij gelijke gemiste dagen',JSON.stringify({full,loss}));
});

test('jonge en late verbetering, stagnatie en langdurig topniveau zonder carrièreprofiel',()=>{
 const examples={};
 for(const id of ids){
  const at28=learn(player(id,28,76),{minutes:1500,prior:8800,previous:57});
  if(at28.after>at28.before)examples.late??=id;
  const at20=learn(player(id,20,76),{minutes:1500,work:[172,172,172,172]});
  if(at20.after===at20.before)examples.stable??=id;
  const star=player(id,27,93),path=[];
  for(let year=1;year<=5;year++,star.age++)path.push(learn(star,{year,minutes:1200,prior:9000+1200*(year-1)}).after);
  if(path.every(n=>n>=93))examples.top??={id,path};
  if(Object.keys(examples).length===3)break;
 }
 console.log('Voorbeelden van bereikbare ontwikkeling',JSON.stringify(examples));
 assert.equal(Object.keys(examples).length,3);
});

test('na de buitenlandse opleiding is iedere jongere eenmaal herleidbaar, ook na herladen',()=>{
 const world=structuredClone(w),school=A.schools42(world).find(t=>t.intake14.players.length);
 const n=world.globe20.nations['n'+school.code];
 world.globe20.nations={['n'+school.code]:n};
 const model=school.intake14.players[0];
 const pupils=ids.slice(0,160).map((id,i)=>{
  const p={...structuredClone(model),...player(id+'-pupil',17+i%5,35+i%50),contract:0};
  p.school29=[school.id,1,P.overall(p)];
  return p;
 });
 n.depth21=pupils.slice();
 function resolve(scope){
  const first=scope.free.length,last=scope.globe20.retired.length;
  I.finishDepth12(scope);
  A.close42(scope);A.close42(scope);
  const kept=A.schools42(scope)[0].intake14.players;
  const released=scope.free.slice(first),archived=scope.globe20.retired.slice(last);
  const rows=[kept.map(p=>p.id),released.map(p=>p.id),archived.map(p=>p[0])];
  assert.ok(rows.every(a=>a.length));
  assert.deepEqual(rows.flat().sort(),pupils.map(p=>p.id).sort());
  assert.ok([...kept,...released].every(p=>p.development.length===1&&p.school29[0]===school.id));
  assert.ok(released.every(p=>!p.young42&&p.free20===scope.year+1&&p.contract===0));
  assert.ok(archived.every(p=>JSON.parse(p[9]).origin42.employer===school.id&&JSON.parse(p[9]).outside));
  return rows.map(a=>a.sort());
 }
 const saved=structuredClone(world);
 assert.deepEqual(resolve(saved),resolve(world));
});

test('een lage beginwaarde kan met langdurig gunstige omstandigheden door 90 komen',()=>{
 // This identity was selected as a witness from the opening cohort. This
 // checks reachability, not the frequency of such a career in an actual game.
 const p=player('psanili-1',17,60),world={...w,day:172},path=[60];
 assert.ok(ids.includes(p.id));p.potential=61;
 for(let year=1;year<=10;year++,p.age++){
  world.year=year;D.year20(world,t,p)[4]=1350;
  p.life20.min=1350*year;
  const c=D.cycle12(world,p);
  c.work42=[172,172,172,160];c.measured42=1350;
  c.test42=Array(4).fill(1350*Math.min(99,P.overall(p)+4));
  const attr=keys.slice().sort((a,b)=>p[a]-p[b])[0];
  for(let n=0;n<7;n++)D.practice12(world,t,p,attr,1);
  path.push(D.develop12(world,t,p).after);
 }
 console.log('Bereikbaarheid bij gunstige omstandigheden',path.join(' → '));
 assert.ok(Math.max(...path)>=90);
});
