import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_player_profile:UI,world_storage:S,ui_analysis:Compare,ui_shared:H}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_deals:D,world_recruitment:R,world_market:Market,world_prices:Prices,world_abroad:B,world_birthdays:Birth,world_international:I,world_loans:L,core_physics:P,core_players:U,core_match:M,core_clock:K,core_ai:A}=await engine();
const sample=C.createWorld('c0',123,['c0','c1','c2','c3']);
const person=(power,aim=power,mass=power,stamina=power)=>({age:25,fit:100,power,aim,mass,stamina});
const group=m=>m.on[0].map(i=>m.teams[0].roster[i]);
const round=n=>+n.toFixed(3);
const dir=p=>Math.round(2*Math.PI/U.angleIncrement(p));
const range=p=>P.freeRange(U.powerLimit(p));
const home=(seed=123)=>M.createMatch(sample.teams.c0,sample.teams.c1,{seed,first:0});
function set(m,near){
 const [long,,,,,fine]=m.teams[0].roster;
 Object.assign(long,person(98,40,69,69));Object.assign(fine,person(40,98,69,69));
 for(const p of group(m).slice(1))Object.assign(p,person(40,69,69,69));
 for(const p of m.teams[0].roster)p.profile=U.shape24(p);
 m.kick=false;
 const gap=near?39:90;
 const pos=[near?[230,235]:[75,240],[50,60],[120,60],[50,420],[120,420],[640,240-gap],[640,240+gap],[480,420],[600,60],[750,420],[near?535:600,240]];
 m.board.forEach((v,i)=>{[v.x,v.y]=pos[i];if(i<10)v.m=U.bodyMass(M.active(m,i))});
 for(const [i,p] of m.board.entries())for(const b of m.board.slice(i+1))assert.ok(Math.hypot(p.x-b.x,p.y-b.y)>b.r+p.r);
 return m;
}
const shot=(near,power=1)=>({slot:0,angle:near?Math.atan2(5,535-230-P.R-P.BALL):0,power});
function run(m,a){
 const copy=structuredClone(m);
 assert.equal(M.shoot(copy,a),true);
 const {vx,vy}=copy.board[a.slot];
 while(copy.phase==='rolling')M.tick(copy);
 return {goal:copy.score[0],angle:round(Math.atan2(vy,vx)*180/Math.PI),ball:['x','y'].map(k=>round(copy.board[10][k]))};
}
test('08-01, 02, 14 en N-09 · één eigenschap tegelijk op alle gehele niveaus',()=>{
 const make=(key,n,fit=100)=>({...person(69),id:'gelijk',[key]:n,fit});
 const displacement=p=>{
  const disc=P.body(200,140,P.R,U.bodyMass(p),1,0),ball=P.body(110,140,P.BALL,.68,-1,10);
  ball.vx=500;P.settle([disc,ball]);return disc.x-200;
 };
 const ten=p=>{
  p=structuredClone(p);
  for(let i=0;i<10;i++)U.exert12(p,U.kickCost12(1));
  return p.fit;
 };
 for(const key of Object.keys(U.attributes)){
  const series=Array.from({length:99},(_,i)=>make(key,i+1));
  const measure=p=>[range(p),dir(p),round(displacement(p)),round(ten(p)),U.timeContribution(p)];
  const values=series.map(measure);
  const effect={power:0,aim:1,mass:2,stamina:3}[key];
  for(let i=0;i<99;i++){
   const p=series[i],row=values[i];
   assert.equal(UI.directions(p),dir(p));
   assert.equal(U.overall(p),Math.round((69*3+i+1)/4));
   if(i)assert.ok(key==='mass'?row[effect]<=values[i-1][effect]:row[effect]>=values[i-1][effect]);
   row.forEach((v,j)=>{if(j!==effect&&!(j===4&&key==='aim'))assert.equal(v,values[0][j])});
  }
  assert.notEqual(values[0][effect],values.at(-1)[effect]);
  console.log(key,JSON.stringify({min:values[0],max:values.at(-1),distinct:values[0].map((_,i)=>new Set(values.map(r=>r[i])).size)}));
 }
 const bottom={...person(1),id:'één'},top={...person(99),id:'één'};
 for(const fit of [0,.1,1,25,77.4,99.9,100]){
  const pair=[bottom,top].map(p=>({...p,fit}));
  const seconds=pair.map(U.timeContribution);
  assert.ok(fit?seconds[1]>seconds[0]:seconds[1]===0&&seconds[0]===0);
  assert.ok(pair.every(p=>U.overall(U.effective12(p))>=1));
 }
 assert.deepEqual([bottom,top].map(U.overall),[1,99]);
});

test('08-03, 04, 12, 14 · afwezige en bank tellen niet mee, ook bij twee wissels en afronding',()=>{
 for(const relaxedAim of [true,false]){
  const m=home();m.relaxedAim=relaxedAim;m.kick=false;
  const t=m.teams[0];
  Object.assign(t.roster[0],person(95),{fit:23.54});
  Object.assign(t.roster[5],person(79));
  Object.assign(t.roster[6],person(87));
  const values=()=>{
   const ps=group(m),active=ps.filter(p=>!p.out21);
   const fields=UI.field49(ps,m);
   const ticks=Math.round(active.map(U.timeContribution).reduce((a,b)=>a+b,0)*(relaxedAim?180:120));
   assert.equal(K.fieldTicks(ps,relaxedAim),ticks);
   assert.equal(fields.clock,UI.seconds(ticks/P.HZ));
   for(const [key,f] of [['fixed',U.overall],['actual',p=>U.overall(U.effective12(p))]]){
    assert.equal(fields[key],UI.point(active.reduce((sum,p)=>sum+f(p),0)/active.length));
   }
   return {fields,ticks};
  };
  const full=values();t.roster[5].fit=55;assert.deepEqual(values(),full);t.roster[5].fit=100;
  t.roster[4].out21=true;m.board[4].off21=true;
  const initial=values();
  assert.ok(initial.ticks<full.ticks);assert.equal(K.turnLimit(m),initial.ticks);
  M.advanceAim(m,43);assert.ok(M.substitute(m,0,0,5));
  const swap=values();
  assert.equal(K.turnLimit(m),initial.ticks);assert.ok(swap.ticks>initial.ticks);
  assert.ok(M.substitute(m,0,1,6));assert.equal(m.clock.aim,43);
  const next=values();
  assert.equal(K.turnLimit(m),initial.ticks);assert.equal(M.substitute(m,0,0,0),false);
  assert.equal(M.substitute(m,0,2,7),false);
  for(const s of [0,1]){assert.equal(m.turn,s);M.advanceAim(m,K.turnLimit(m))}
  assert.equal(m.turn,0);assert.equal(K.turnLimit(m),next.ticks);
  console.log('Klok',JSON.stringify({relaxedAim,full,initial,swap,next}));
 }
});

test('08-11, 12, 15 en N-07 · specialist vóór en na een echte uit- en ingelezen backup in dezelfde positie',async()=>{
 for(const near of [false,true]){
  const w=structuredClone(sample),f=w.fixtures.find(x=>x.h==='c0'&&x.a==='c1');w.day=f.day;
  const m=set(home(),near),p=M.active(m,0),q=m.teams[0].roster[5];
  assert.equal(U.overall(p),69);assert.equal(U.overall(q),69);
  const original=run(m,shot(near)),intent=A.computerShot(m),ai=run(m,intent);
  assert.equal(original.goal,Number(!near));
  const legal=(game,p)=>Array.from({length:2*Math.ceil(.2/U.angleIncrement(p))+1},(_,i)=>
   (i-Math.ceil(.2/U.angleIncrement(p)))*U.angleIncrement(p)).map(angle=>run(game,{slot:0,power:1,angle})).filter(x=>x.goal).map(x=>x.angle);
  const old=legal(m,p);
  assert.ok(M.substitute(m,0,0,5));assert.equal(M.active(m,0),q);
  const after=run(m,shot(near)),newIntent=A.computerShot(m),aiAfter=run(m,newIntent),fresh=legal(m,q);
  assert.equal(after.goal,Number(near));
  w.teams.c0.roster=structuredClone(m.teams[0].roster);
  const state={m,worldId:w.id,year:w.year,fid:f.id,controls:[0]};
  const restored=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w,match:state}))).match.m;
  assert.equal(M.active(restored,0).id,q.id);
  assert.equal(K.turnLimit(restored),K.turnLimit(m));
  assert.deepEqual(run(restored,shot(near)),after);
  assert.deepEqual(A.computerShot(restored),newIntent);
  console.log('Profielen',JSON.stringify({near,old,fresh,original,after,ai:[intent.slot,ai],aiAfter:[newIntent.slot,aiAfter]}));
 }
});
test('08-05, 06, 07, 13 · karakter, loopbaan, gesprekken en druk wijzigen keuzes, geen veldbonus',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,r=D.relations21;
 const p=t.roster[0],x=D.persona20(p),original=structuredClone(p);
 r.ensure(w,t,p);
 const first=r.leadership(p),actual=U.effective12(p);
 const m=M.createMatch(t,w.teams.c1,{seed:9302,first:0});
 const before=run(m,shot(false)),pre=K.turnLimit(m);
 p.life20.gp+=60;p.life20.countryMin21=1080;p.growth12={intl:270};
 p.life20.events.push([w.year,w.day,'Transfer']);p.life20.form=1.5;
 p.life20.marks24=[70,80,90,-70,-60,-50];
 p.life20.trust=100;p.rel21.link=20;p.rel21.learning=10;
 p.mood17.recent=Array(8).fill(0);
 p.mood17.role=7;
 const traits=D.persona20(p),e=D.evidence24(p);
 assert.ok(r.leadership(p)>first);
 assert.equal(e.knockout,6);assert.equal(e.regular,8);assert.equal(e.diff,-2);
 assert.ok(e.spread>0&&D.evidence24({life20:{marks24:[60,60,60,60,-53]}}).diff===null);
 for(const key of ['pro','minutes','loyal','patience','adapt','fight'])assert.ok(traits[key]>x[key]);
 const novice=D.persona20({...original,age:19}),veteran=D.persona20({...original,age:38});
 assert.ok(novice.ambition>veteran.ambition);
 assert.ok(veteran.money>=novice.money);
 const firstReply=r.answer(w,t,p,'pressure');
 assert.match(firstReply,/onder mijn niveau|cijfers vallen tegen/);
 p.life20.marks24=[60,60,60,-75,-75,-75];
 const secondReply=r.answer(w,t,p,'pressure');
 assert.match(secondReply,/graag|goed gedaan/);
 const plain=r.answer(w,t,p,'plain');
 assert.match(plain,/valt me tegen/);
 const oldMinutes=p.mood17.recent;p.mood17.recent=Array(8).fill(1);
 p.growth12.intl=p.life20.countryMin21=0;
 const reassured=r.answer(w,t,p,'plain');
 assert.match(reassured,/Duidelijk/);
 p.mood17.recent=oldMinutes;
 const former=r.captain(t);
 const newCaptain=t.roster.find(a=>a!==former);
 assert.ok(r.appoint(w,t,newCaptain,1));assert.equal(r.captain(t),newCaptain);
 assert.notEqual(r.captain(t,t.roster.filter(a=>a!==newCaptain)),newCaptain);
 r.speak(w,t,'demand',-1,'na-rust');
 const after=M.createMatch(t,w.teams.c1,{seed:9302,first:0});
 assert.deepEqual(run(after,shot(false)),before);assert.equal(K.turnLimit(after),pre);
 assert.deepEqual(U.effective12(p),actual);
 const contract={weekly:20,reference42:18,years:3,fee:10,role:7,share42:.9};
 const score=D.package42(t,p,contract).score;
 assert.equal(score,D.package42(t,p,{...contract,role:0,share42:0}).score);
 assert.ok(score<D.package42(t,p,{...contract,weekly:23}).score);
 assert.ok(score>D.package42(t,p,{...contract,weekly:18}).score);
 console.log('Karakter',JSON.stringify({name:p.name,first:x,traits,novice:novice.ambition,veteran:veteran.ambition,e,score}));
});

test('08-09 · onvolledig dossier, vergelijker gebruikt de waarneming, huurkaart vermeldt beide clubs',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,b=w.teams.c1;
 const p=b.roster.find(p=>p.profile!==R.report9(w,t,p).profile&&U.value(p)!==U.value(R.report9(w,t,p)));
 assert.ok(p);
 const holder={},select={},stats={};
 globalThis.document.querySelector=q=>({'#compareplayer':holder,'#comparewith':select,'#comparestats':stats})[q];
 const visible=R.report9(w,t,p),page=UI.playerDetails(p,w);
 assert.ok(page.includes('Speelt bij '+H.esc(b.name)));
 assert.ok(page.includes(visible.profile)&&!page.includes(H.cash(U.value(visible))));
 assert.ok(!page.includes(H.cash(U.value(p))));
 Compare.playerComparator(p,t.roster,w);
 assert.ok(stats.innerHTML.includes('<th scope="row">Profiel</th><td>'+visible.profile+'</td>'));
 assert.ok(!stats.innerHTML.includes('<th scope="row">Waarde</th>'));
 const staff=D.contractQuote(visible,3),fee=Prices.publicAsk42(w,b,p)??U.value(visible);
 const cell=(title,n)=>'<th scope="row">'+title+'</th><td>'+H.cash(n)+'</td>';
 assert.ok(stats.innerHTML.includes('<th scope="row">Voorstel</th><td>Voorstel van de staf</td>'));
 assert.ok(stats.innerHTML.includes(cell('Transfersom',fee)));
 assert.ok(stats.innerHTML.includes(cell('Weekloon',staff.weekly)));
 assert.ok(stats.innerHTML.includes(cell('Totaal bij volle seizoenen',fee+staff.fee+staff.weekly*156)));
 const loan=t.roster[0];
 loan.loan={owner:b.id,share:.5};
 const mine=UI.playerDetails(loan,w);
 assert.ok(mine.includes('Speelt bij '+H.esc(t.name)+' · Onder contract bij '+H.esc(b.name)));
 const {low,high}=D.potential12(w,t,p);
 console.log('Scout',JSON.stringify({name:p.name,estimate:visible.profile,profile:p.profile,confidence:visible.confidence,low,high}));
});

test('08-10, 09-01, H-082 en H-P07 · doorbraak meteen, in jaar vijf of blijvend op de bank',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,keys=Object.keys(U.attributes);
 const players=Object.values(w.teams).flatMap(t=>t.roster).filter(p=>p.id&&!p.loan).slice(0,200);
 const quality=p=>keys.map(k=>U.ability12(p,k));
 const profiles=players.map(p=>({id:p.id,apt:quality(p)}));
 const mean=xs=>xs.reduce((a,b)=>a+b)/xs.length;
 const spread=a=>Math.max(...a.apt)-Math.min(...a.apt);
 const pair=[profiles.toSorted((a,b)=>spread(b)-spread(a))[0],profiles.toSorted((a,b)=>mean(b.apt)-mean(a.apt))[0]];
 const examine=(a,start,extra)=>{
  const p={...person(69),age:18,id:a.id,contract:3},ratings=[69],training=[],development=[];
  for(let year=1;year<=16;year++,p.age++){
   const scope={...w,day:172,year},minutes=year>=start?900:0;
   D.year20(scope,t,p)[4]=minutes;p.life20.min+=minutes;
   const c=D.cycle12(scope,p);
   c.work42=[172,172,172,129];c.measured42=minutes;
   c.test42=keys.map(k=>minutes*Math.min(99,p[k]+4));
   const gain=extra?D.practice12(scope,t,p,'aim',7):0;
   const row=D.develop12(scope,t,p);
   assert.deepEqual(quality(p),a.apt);
   assert.equal(row.before,ratings.at(-1));assert.equal(U.overall(p),row.after);
   assert.equal(row.minutes,minutes);
   assert.ok(row.attrs.every(n=>n>=1&&n<=99));
   ratings.push(row.after);training.push(gain);development.push(row.attrs);
  }
  return {start,extra,training:training.reduce((a,b)=>a+b),ratings,attrs:development.at(-1)};
 };
 for(const a of pair){
  const paths=[1,5,17].flatMap(start=>[false,true].map(extra=>examine(a,start,extra)));
  assert.ok(new Set(paths.map(p=>p.ratings.join())).size>1);
  console.log('Ontwikkeling',JSON.stringify({id:a.id,apt:a.apt.map(round),paths}));
 }
});

test('N-08 en N-09 · laat in het duel, bank zonder passend profiel en herhaalde belasting',()=>{
 const m=set(home(),true);m.half=2;m.clock.elapsed=m.clock.regular-20*P.HZ;
 const p=M.active(m,0);
 Object.assign(p,person(95),{fit:12});m.board[0].m=U.bodyMass(p);
 const weak=structuredClone(m),starter=run(m,shot(true)),clocks=[];
 Object.assign(weak.teams[0].roster[5],person(98,40,69,69));
 assert.deepEqual(run(weak,shot(true)),starter);
 assert.equal(K.turnLimit(weak),K.turnLimit(m));
 assert.ok(M.substitute(m,0,0,5)&&M.substitute(weak,0,0,5));
 assert.equal(run(m,shot(true)).goal,1);assert.equal(run(weak,shot(true)).goal,0);
 assert.equal(starter.goal,0);
 for(const stamina of [1,99]){
  const trial=home(),disc=M.active(trial,0);disc.stamina=stamina;trial.kick=false;
  const sequence=[K.turnLimit(trial)];
  for(let i=0;i<4;i++){
   // Keep the board and launch direction the same each time, allowing
   // just the player's current reserves to evolve across the turns.
   const a=trial.board[0];Object.assign(a,{x:40,y:200});
   assert.ok(M.shoot(trial,{slot:0,angle:Math.PI,power:.5}));
   while(trial.phase==='rolling')M.tick(trial);
   assert.equal(trial.turn,1);M.advanceAim(trial,K.turnLimit(trial));
   assert.equal(trial.turn,0);sequence.push(K.turnLimit(trial));
  }
  clocks.push({stamina,sequence,fit:round(disc.fit)});
 }
 assert.ok(clocks[1].fit>clocks[0].fit);
 assert.ok(clocks[1].sequence.at(-1)>clocks[0].sequence.at(-1));
 console.log('Laat',JSON.stringify({starter,after:run(m,shot(true)),clocks}));
});
test('N-06 · identiek bord voor teams van niveau 67, 69, 70 en 73, ook bij identiek niveau',()=>{
 const results=[];
 for(const [n,other] of [[67,70],[69,70],[70,70],[73,70],[73,67],[67,73]]){
  const m=set(home(),false);
  for(const [s,t] of m.teams.entries()){
   for(const p of t.roster)Object.assign(p,person(s===1?other:n));
   for(const i of m.on[s])m.board[s*5+i].m=U.bodyMass(t.roster[i]);
  }
  assert.equal(U.quality(m.teams[0]),n);
  const a=shot(false,.9),out=run(m,a),decisions=[];
  const percentages=Array.from({length:97},(_,i)=>i+4).filter(i=>run(m,shot(false,i/100)).goal);
  for(let seed=1;seed<=12;seed++){
   m.seed=seed;
   const move=A.computerShot(m);
   decisions.push(run(m,move).goal);
   assert.equal(run(m,a).goal,out.goal);
  }
  results.push({levels:[n,other],first:percentages[0],count:percentages.length,range:range(M.active(m,0)),directions:dir(M.active(m,0)),out,ai:decisions.reduce((a,b)=>a+b)});
 }
 assert.ok(results[0].first>results[3].first&&results.at(-1).first>results.at(-2).first);
 console.log('N-06',JSON.stringify(results));
});
test('08-08 · naam, geboortedatum, land en identiteit bij huur, overstap naar het buitenland en pensioen',async()=>{
 const basis=C.createWorld('c0',23901);
 const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 const identity=(w,p)=>[p.id,p.name,p.nat,Birth.birthLabel(w,p)];
 for(const loan of [true,false]){
  let w=structuredClone(basis),t=w.teams.c0;
  let p=loan?t.roster[5]:t.roster.find(a=>a.id==='p11iec7e-1');
  const id=p.id,initial=identity(w,p);
  if(loan){
   w.day=26;assert.ok(B.lend44(w,t,p,.75,'extBEL'));B.settle42(w);
   w=await reload(w);t=w.teams.c0;
   const employer=B.employer42(w,'extBEL');
   p=employer.roster.find(a=>a.id===id);
   assert.deepEqual(identity(w,p),initial);
   assert.equal(p.loan.owner,t.id);assert.ok(!t.roster.includes(p));
   assert.ok(UI.playerDetails(p,w).includes('Speelt bij '+H.esc(employer.name)+' · Onder contract bij '+H.esc(t.name)));
   w.day=172;I.finishDepth12(w);L.returnLoans(w);
   assert.ok(t.roster.includes(p));assert.ok(!p.loan);
  }else{
   w.day=172;p.contract=1;
   const buyer=B.employer42(w,'extGER'),q=B.contract42(w,buyer,null,p,3);
   assert.ok(q.willing);
   assert.equal(Market.preBid42(w,buyer,t,p,{role:q.role,years:q.years,weekly:q.weekly+3,sign:q.fee}).reason,'');
   Market.resolvePre42(w);assert.equal(Market.agreement14(w,p).to,buyer.id);
   w=await reload(w);t=w.teams.c0;p=t.roster.find(a=>a.id===id);
   // Isolate normal expiry from the rest of the summer calendar.
   t.roster.splice(t.roster.indexOf(p),1);p.prior20=D.previous42(w,t,p);
   p.free20=w.year;p.contract=0;delete p.mood17;delete p.week17;delete p.terms20;w.free.push(p);
   w.year++;w.day=0;Market.arrivePre42(w);
   t=B.employer42(w,'extGER');assert.ok(t.roster.includes(p));
   assert.ok(UI.playerDetails(p,w).includes('Speelt bij '+H.esc(t.name)));
  }
  assert.deepEqual(identity(w,p),initial);
  const old=structuredClone(p.birth);
  t.roster.splice(t.roster.indexOf(p),1);D.retire20(w,p,t);
  const entry=w.globe20.retired.find(a=>a[0]===id),life=JSON.parse(entry[9]);
  assert.deepEqual(life.birth,old);
  assert.deepEqual([...entry.slice(0,3),Birth.birthLabel(w,life)],initial);
  assert.equal(entry[8],t.id);
  if(loan){
   const saved=await reload(w);
   assert.deepEqual(saved.globe20.retired.find(a=>a[0]===id),entry);
  }
  console.log('Identiteit',JSON.stringify({loan,initial,last:entry[8]}));
 }
});
test('N-07, N-08 · echte aankoop op de bank, dezelfde opening voor en na hervatten',async()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,s=w.teams.c1,p=s.roster.at(-1),former=t.roster[0];
 for(const [x,power,aim] of [[former,98,40],[p,40,98]]){
  Object.assign(x,{power,aim,mass:69,stamina:69,fit:100,potential:70});
  x.profile=U.shape24(x);
 }
 const first=t.roster.slice(0,5).map(x=>x.id),previous=UI.field49(t.roster.slice(0,5));
 const fee=Prices.askingPrice(w,s,p,0,t);
 assert.ok(Market.offer(w,s.id,p.id,fee,3,0,undefined,undefined,{today14:true}));
 Market.settleOffers(w);Market.resolve28(w,true);
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(w.moves,1);
 assert.deepEqual(t.roster.slice(0,5).map(x=>x.id),first);
 assert.deepEqual(UI.field49(t.roster.slice(0,5)),previous);
 const f=w.fixtures.find(x=>x.type==='league'&&x.h==='c0');
 w.day=w.prepared=f.day;
 const trial=C.matchFor(w,f);
 assert.equal(M.active(trial,0).id,former.id);
 const index=trial.teams[0].roster.findIndex(x=>x.id===p.id);
 assert.ok(index>=5);
 for(const near of [true,false]){
  const m=structuredClone(trial);
  m.kick=false;m.turn=0;
  set(home(),near).board.forEach(({x,y},i)=>Object.assign(m.board[i],{x,y}));
  const initial=run(m,shot(near));
  assert.equal(initial.goal,+!near);
  assert.ok(M.substitute(m,0,0,index));
  const result=run(m,shot(near));
  assert.equal(result.goal,+near);
  const match={m,worldId:w.id,year:w.year,fid:f.id,controls:[0]};
  const loaded=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w,match}));
  assert.equal(M.active(loaded.match.m,0).id,p.id);
  assert.equal(loaded.w.teams.c0.roster.filter(x=>x.id===p.id).length,1);
  assert.deepEqual(run(loaded.match.m,shot(near)),result);
  console.log('Aankoop',JSON.stringify({name:p.name,fee,former:former.name,near,index,initial,result}));
 }
});

test('Fitheid zegt pas 100 bij volledig herstel en pas 0 bij uitputting',()=>{
 for(const [fit,label] of [[0,'0'],[.01,'<1'],[1,'1'],[71.9,'72'],[99,'99'],[99.8,'>99'],[99.9999999999,'>99'],[100,'100'],[undefined,'–']]){
  assert.equal(H.fitness49(fit),label);
 }
});
