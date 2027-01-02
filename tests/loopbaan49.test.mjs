import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.localStorage={getItem:()=>null};
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,talent29:Y,world_loans:L,world_training:T,world_coach_talk:Coach,world_player_dialogue:A,core_match:M}=await engine();
const sample=C.createWorld('c0',23901),world=()=>structuredClone(sample),R=D.relations21;
const afterSave=async w=> (await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const line=(year,club,kind,t,a,g=1)=>[year,club,kind,0,g,0,0,t,a,1,g,0,0,0,0,0,0,0,0];
test('S-037 · minuten gewogen over twee clubs en twee seizoenen, ook met uitval en oudere duels',()=>{
 const w=world(),p=w.teams.c0.roster[5];
 w.year=2;
 p.usage14={rows:[line(1,'c0','*',30,90),line(1,'c0','Competitie',30,90),line(1,'c1','*',87,120),
  line(1,'nNED','Interland · Oranje',90,90),line(1,'c0','Oefenwedstrijd',90,90),line(2,'c0','*',20,30)],recent:[]};
 const u=()=>C.usage14.report49(w,p,null);
 assert.ok(C.usage14.valid(p));
 const prior=C.usage14.report49(w,p,1);
 assert.equal(prior.share,117/210);assert.equal(C.usage14.report49(w,p,1,'c0').share,1/3);
 assert.deepEqual(u().years,[2,1]);assert.equal(u().available,240);assert.equal(u().minutes,137);
 assert.equal(u().share,137/240);
 const priorRow=[1,'c4',78,1,39.9375,0];
 Object.assign(p.life20,{gp:4,min:176.9375,years:[priorRow,[1,'c0',77,1,30,0],[1,'c1',77,1,87,0],[2,'c0',77,1,20,0]]});
 assert.equal(u().share,null);assert.equal(u().available,null);assert.equal(u().minutes,176.9375);assert.equal(u().starts,null);
 p.life20.detail21=[[1,'c4','league/1',1,1,399.375,0]];
 assert.equal(C.usage14.report49(w,p,1,'c4').starts,1);
 assert.equal(C.usage14.report49(w,p,1,'c4').available,null);
 assert.equal(C.usage14.report49(w,p,1,'c4').minutes,39.9375);
 assert.equal(C.usage14.report49(w,p,1,'c8').available,0);
 assert.equal(C.usage14.report49(w,p,1,'c8').share,null);
 console.log('S037',prior.minutes,prior.available,'werkelijk totaal 137 / 240, oud',u().minutes,u().available);
});
test('10-13 · twee definitieve transfers, drie echte wedstrijdklokken en één seizoen',async()=>{
 const w=world(),teams=[w.teams.c0,w.teams.c2,w.teams.c3],opp=w.teams.c1,p=teams[0].roster[0];
 for(const [j,t] of teams.entries()){
  w.day+=4;
  if(j){
   const old=teams[j-1];
   assert.equal(old.roster.shift(),p);t.roster.unshift(p);
   D.recordDeal(w,p,old.id,t.id,45*j,'Transfer');D.sign17(p,t,w,{years:2,weekly:3,role:4,options20:{}});
  }
  const m=M.createMatch(t,opp,{perHalf:6,first:0});
  m.clock.elapsed=[1599,2321,4001][j];if(j===2)m.half=2;
  assert.ok(M.substitute(m,0,0,5));m.clock.elapsed=m.clock.regular;
  const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id&&!x.sc);f.a=opp.id;
  assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[t,opp]));
 }
 const loaded=await afterSave(w),q=loaded.teams.c3.roster.find(a=>a.id===p.id),l=q.life20;
 assert.deepEqual(l.events.filter(e=>e[2]==='Transfer').map(e=>[e[5],e[3],e[4],e[1]]),[['c0','c2',45,8],['c2','c3',90,12]]);
 assert.deepEqual(l.years.map(r=>[r[1],r[4]]),[['c0',1599/80],['c2',2321/80],['c3',4001/80]]);
 const u=C.usage14.report49(loaded,q,null);
 assert.equal(u.games,3);assert.equal(u.available,270);assert.equal(u.minutes,7921/80);assert.equal(u.minutes,l.min);
 assert.deepEqual(u.years,[1]);assert.equal(u.share,u.minutes/270);
 console.log('10-13',q.name,l.years.map(r=>r.slice(0,5)),l.gp,l.min,u.share);
});
test('10-05/06 · beschikbare duels en werkelijk gemeten minuten bepalen samen de afspraak',async()=>{
 let w=world(),t=w.teams.c0,p=t.roster[8];
 assert.ok(R.pact(w,t,p,'minutes'));
 const a=p.mood17.promise20;
 D.track17(w,t,p,.125,90,false,true);assert.equal(a.total,0);assert.equal(a.left,3);assert.equal(a.available49,0);
 D.track17(w,t,p,0,90,false,false);assert.equal(a.left,2);assert.equal(a.total,0);assert.equal(a.available49,90);
 D.track17(w,t,p,.5,120,false,false);assert.equal(a.total,60);assert.equal(a.available49,210);
 assert.match(R.commitment(w,t,p).progress,/210 min beschikbaar/);
 assert.ok(S.validWorld(w));a.available49=-1;assert.equal(S.validWorld(w),false);a.available49=210;
 w=await afterSave(w);t=w.teams.c0;p=t.roster[8];
 D.track17(w,t,p,.25,90,false,false);
 const last=p.life20.pacts34[0];
 assert.equal(last.available49,300);assert.equal(last.total49,82.5);assert.equal(last.games49,3);
 assert.equal(last.kept,82.5>=last.goal);assert.equal(last.interrupted14,true);
 assert.equal(p.mood17.promise20,undefined);
 const old=t.roster[5];
 assert.ok(R.pact(w,t,old,'minutes'));delete old.mood17.promise20.available49;delete old.mood17.promise20.games49;
 D.track17(w,t,old,0,90);assert.match(R.commitment(w,t,old).progress,/niet bijgehouden/);
 assert.ok(S.validWorld(w));console.log('10-06',last);
});
test('10-06 · blessure, schorsing, oproep en gepasseerde bankspeler in dezelfde wedstrijd',()=>{
 const w=world(),t=w.teams.c0,[injured,banned,away,bench]=t.roster.slice(5,9),opp=w.teams.c1;
 const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id);w.day=f.day;f.a=opp.id;
 for(const p of [injured,banned,away,bench])assert.ok(R.pact(w,t,p,'minutes'));
 injured.injuredUntil=w.day+8;banned.suspended20=w.day+8;w.nationalCamp={end:w.day+5,members:{[away.id]:true}};
 const side={...t,roster:t.roster.slice(0,5).concat(bench)},m=M.createMatch(side,opp,{perHalf:6,first:0});
 m.clock.elapsed=m.clock.regular;
 assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[side,opp]));
 const rows=[injured,banned,away,bench].map(p=>{const u=C.usage14.report49(w,p);return [u.recent[0].reason,u.minutes,u.available,p.mood17.promise20.left]});
 console.log('10-06 oorzaken',rows);
 assert.deepEqual(rows,[['Blessure',0,0,3],['Geschorst',0,0,3],['Interland',0,0,3],['Tactische keuze',0,90,2]]);
});
test('H-071 en 10-07 · persoonlijke afspraak vervalt exact eenmaal, clubafspraak behoudt ondertekenaar',async()=>{
 for(const handover of [true,false]){
  const w=world(),t=w.teams.c0,a=t.roster[8],b=t.roster[6];
  b.contract=1;
  assert.ok(R.pact(w,t,a,'minutes'));assert.ok(R.pact(w,t,b,'extend'));
  D.track17(w,t,a,.5,90);const by=t.boss20.name;
  w.day+=4;t.boss20={...t.boss20,id:'volgende',name:'Interim'};
  if(handover)A.handover(w,t);
  R.ensure(w,t,b);R.ensure(w,t,a);A.handover(w,t);
  assert.equal(a.mood17.promise20,undefined);
  assert.equal(a.life20.pacts34.length,1);const row=a.life20.pacts34[0];
  assert.equal(row.total49,45);assert.equal(row.available49,90);assert.equal(row.games49,1);assert.equal(row.term49,3);
  assert.equal(row.reason,'Trainerswissel');assert.equal(row.coach,'me');assert.equal(row.by42,by);assert.equal(row.cancelled,true);
  assert.equal(b.mood17.promise20.coach,'volgende');assert.equal(b.mood17.promise20.signatory42,'me');
  assert.equal(b.life20.pacts34,undefined);
  D.sign17(b,t,w,{weekly:b.week17,role:b.mood17.role,years:3,renew:true,options20:{goal28:3}});
  const signed=b.life20.pacts34[0];
  assert.equal(signed.coach,'me');assert.equal(signed.by42,by);assert.equal(signed.binding49,true);assert.equal(signed.kept,true);
  assert.equal(b.terms20.goal28,3);assert.equal(b.contract,3);
  const loaded=await afterSave(w);
  assert.equal(loaded.teams.c0.roster[6].terms20.goal28,3);
 }
});
test('10-03/04/08/09 · aangeven, weigeren, uitstellen en samen een concept aanpassen',()=>{
 const answers=[];
 for(const action of ['explain','refuse','reviewLater34','counter34']){
  const w=world(),t=w.teams.c0,p=t.roster[8],kind=action==='refuse'?'loan':'minutes';
  R.request(w,t,p,kind);assert.equal(p.rel21.ask,kind);
  if(action==='counter34')assert.ok(R.answer(w,t,p,'minutes34'));
  assert.ok(R.answer(w,t,p,action));assert.ok(!p.mood17.promise20);
  if(action==='counter34'){
   const q=R.minutesPlan(w,t,p);
   assert.ok(q);assert.ok(R.answer(w,t,p,'confirm34'));assert.equal(p.mood17.promise20.goal,q.goal);
  }
  if(action==='reviewLater34')assert.ok(p.rel21.later34.day>w.day);
  if(action==='refuse'||action==='explain')assert.equal(p.rel21.ask,undefined);
  answers.push([action,p.rel21.ask,p.rel21.later34?.day,p.mood17.promise20?.goal,p.life20.trust,p.rel21.feel]);
 }
 console.log('10-04',answers);
 assert.equal(new Set(answers.map(a=>String(a.slice(1)))).size,4);
});
test('X-08 · jonge reserve, training, gemiste belofte, verhuur, trainerswissel, terugkeer en eerste goal',async()=>{
 const w=world(),t=w.teams.c0,p=t.roster[8],slot=p.id;assert.ok(p.age<=21);
 R.request(w,t,p,'minutes');assert.ok(R.answer(w,t,p,'minutes34'));assert.ok(R.answer(w,t,p,'confirm34'));
 const trust=p.life20.trust;
 assert.ok(T.scheduleTraining(w,p.id,'aim'));const plan=w.training;
 for(w.day=1;w.day<=16;w.day++){
  C.recover(w,t);T.health21.prepareBlock12(w,t,plan);
  if([3,8,14].includes(w.day))D.track17(w,t,p,0,90,false,false);
 }
 const last=p.life20.pacts34[0];assert.equal(last.kept,false);assert.equal(last.coach,'me');
 assert.equal(last.available49,270);assert.ok(trust>p.life20.trust);assert.ok(plan.trained21>0);
 assert.ok(R.answer(w,t,p,'review'));
 const borrower=L.loanDestinations(w,p.id)[0].t;
 assert.ok(R.pact(w,t,p,'loan'));assert.ok(L.lend(w,p.id,borrower.id));assert.equal(p.loan.owner,t.id);
 assert.equal(p.life20.pacts34[0].kept,true);assert.equal(p.life20.pacts34[0].kind,'loan');
 w.day=28;T.completeTraining(w);assert.ok(!w.training);assert.match(w.news[0].msg,/vertrokken/);
 assert.ok(Coach.leave(w));assert.notEqual(t.boss20.id,'me');
 w.day=172;L.returnLoans(w);
 assert.ok(t.roster.includes(p)&&!borrower.roster.includes(p));assert.equal(p.id,slot);
 assert.equal(p.loan,undefined);assert.equal(p.life20.goals,0);assert.equal(R.answer(w,t,p,'return34'),null);assert.equal(p.rel21.boss,t.boss20.id);
 const m=M.createMatch({...t,roster:[p,...t.roster.filter(x=>x!==p)]},w.teams.c1,{perHalf:6,first:0});
 m.playerEvents[0][0]={goals:1};
 D.record20(w,t,p,{type:'league',sc:[1,0]},m,0,0,90);
 assert.equal(p.life20.goals,1);assert.equal(p.life20.years.at(-1)[1],t.id);
 assert.equal(p.life20.pacts34.length,2);
 const resumed=await afterSave(w),again=resumed.teams.c0.roster.find(q=>q.id===slot);
 assert.equal(again.life20.goals,1);assert.equal(again.life20.pacts34[1].kept,false);
 console.log('X-08',p.name,p.age,plan.trained21,borrower.name,t.boss20.name,p.life20.events,p.life20.goals);
});
test('10-12 en 10-16 · afgewezen jeugdaanbod, buitenlandse opleiding, huur, interland, zonder club en terug',async()=>{
 const w=world(),m=w.teams.c0;w.day=1;C.academy14.open(w);
 const id='pwajnc2-2',{t,p}=Y.locate(w,id);
 assert.equal(t.id,'extFRA');assert.equal(p.age,17);assert.ok(p.young42);
 const origin=structuredClone(p.origin42),school=p.school29[0];
 // One observed pupil. Both offers must pass the usual club checks.
 (m.eyes29??={})[id]=[1,0,0,52];
 const iq=Y.ask(w,m,t,p,undefined,2);
 const q=Y.ask(w,m,t,p,+(iq.weekly*1.5).toFixed(3),2);
 assert.equal(Y.offer(w,m,t,p,.001,2),'');
 w.day=p.race29.due;
 assert.equal(Y.conclude(w,t,p),false);assert.equal(p.declined29,w.day);assert.ok(t.roster.includes(p));
 assert.equal(p.life20.events[0][2],'Jeugdaanbod afgewezen');assert.equal(p.life20.first,t.id);
 w.day++;
 assert.equal(Y.offer(w,m,t,p,q.weekly,2),'');
 if(p.race29){w.day=p.race29.due;assert.ok(Y.conclude(w,t,p))}
 assert.equal(p.school29[4],m.id);assert.ok(!t.roster.includes(p)&&m.roster.includes(p));
 const borrower=L.loanDestinations(w,p.id)[0].t;
 w.day++;assert.ok(L.lend(w,p.id,borrower.id));assert.equal(p.loan.owner,m.id);
 w.day=40;p.caps15=1;
 D.record20(w,{id:'n'+p.nat},p,{type:'intl'},null,0,0,34.75);
 assert.equal(p.life20.countryMin21,34.75);assert.equal(p.life20.gp,0);
 w.day=172;L.returnLoans(w);
 assert.equal(p.loan,undefined);assert.ok(m.roster.includes(p));
 // Isolate the termination and registration steps. No artificial season
 // conclusion, market interest or parallel registration.
 w.year=2;w.day=172;
 p.prior20=D.previous42(w,m,p);p.prior20.exit42='noDeal';
 R.exit(w,m,p,false);m.roster.splice(m.roster.indexOf(p),1);
 D.log20(w,p,'Contract afgelopen',m.id);w.free.push(p);p.free20=w.year;
 assert.equal(w.free.filter(x=>x.id===id).length,1);
 w.year=3;w.day=1;
 w.free.splice(w.free.indexOf(p),1);
 const back=w.teams.c1;
 D.sign17(p,back,w,{weekly:2,years:1,role:2,options20:{}});back.roster.push(p);
 D.recordDeal(w,p,'free',back.id,0,'Transfervrij');
 const saved=await afterSave(w),z=saved.teams.c1.roster.find(a=>a.id===id);
 assert.equal(saved.free.filter(x=>x.id===id).length,0);
 assert.equal(Object.values(saved.teams).flatMap(t=>t.roster).filter(x=>x.id===id).length,1);
 assert.equal(z.school29[0],school);assert.equal(z.school29[4],m.id);assert.deepEqual(z.origin42,origin);
 assert.deepEqual(z.life20.firstCap26,[1,40,'n'+p.nat]);assert.equal(z.life20.countryMin21,34.75);
 const events=z.life20.events;
 assert.deepEqual(events.map(e=>e[2]),['Jeugdaanbod afgewezen','Contract','Jeugdcontract','Verhuur','Terug na huur','Contract afgelopen','Contract','Transfervrij']);
 assert.deepEqual(events.map(e=>e[0]*400+e[1]),events.map(e=>e[0]*400+e[1]).sort((a,b)=>a-b));
 assert.equal(events.at(-3)[6],'noDeal');assert.equal(z.prior20,undefined);
 console.log('10-12',p.name,z.origin42,events.map(e=>e.slice(0,4)));
});
test('10-10/15 · clubicoon vanaf 88 duels bij dezelfde club, prijzen alleen voor deelnemers',async()=>{
 const w=world(),t=w.teams.c0,[p,q]=t.roster;
 const {world_season_record:H,world_competitions:K,core_players:P}=await engine();
 w.day=172;w.finished=true;
 const tiers=w.pyramid[t.country]=Array.from({length:5},(_,i)=>K.division(w,t.country,i));
 const order=tiers[0];order.splice(order.indexOf(t.id),1);order.unshift(t.id);
 const clubs=H.clubSeasonRecords(w);
 w.history=[{year:w.year,clubs,board:{trust:50},winners:{}}];
 const attach=(player,n)=>{
  const y=D.year20(w,t,player);y[3]=n;y[4]=n*62;
  Object.assign(player.life20,{gp:n,min:n*62});
 };
 attach(p,88);attach(q,87);
 q.life20.gp+=30;q.life20.years.unshift([1,'c2',71,30,1560,0]);
 const stat=(team,key)=>[1,team,key,10,9,6300,0,...Array(30).fill(0)];
 p.life20.detail21=[stat(t.id,'league/'+t.country+'/0')];
 q.life20.detail21=[stat(t.id,'cup/'+t.country),stat('c2','league/'+t.country+'/0')];
 const ratings=[P.quality(t),P.overall(p)];
 D.season20(w,Object.fromEntries(order.map(id=>[id,clubs[id]])));
 assert.deepEqual(w.globe20.icons[p.id],[p.name,t.id,w.year]);assert.equal(w.globe20.icons[q.id],undefined);
 assert.ok(p.life20.events.some(e=>e[2]==='Prijs'&&e[3]===t.id&&e[5]==='Landskampioen'));
 assert.ok(!q.life20.events.some(e=>e[2]==='Prijs'&&e[3]===t.id));
 assert.deepEqual([P.quality(t),P.overall(p)],ratings);
 console.log('10-15',w.globe20.icons[p.id],q.name,ratings);
});
test('10-03/08/09 · na verhuur kan de speler zelf een gesprek openen, zonder dagelijks aandringen',async()=>{
 for(const share of [.618,.62,1]){
  const w=world(),t=w.teams.c0,p=t.roster[8],borrower=L.loanDestinations(w,p.id).find(d=>d.t.id==='c157').t;
  assert.equal(borrower.name,'Cremonese');
  assert.ok(L.lend(w,p.id,borrower.id));assert.equal(p.loan.pact27.goal,62);
  p.usage14={rows:[line(1,borrower.id,'*',share*100,100)],recent:[]};
  w.day=172;L.returnLoans(w);
  const s=p.life20.events.at(-1)[6];assert.equal(s[1],share*100);assert.equal(s[2],100);
  w.year++;w.day=0;
  R.day(w);
  const question=p.rel21?.ask,news=w.news.filter(n=>n.msg.includes('Nu ik terug ben'));
  assert.equal(!!question,share<.62);
  if(question){
   assert.equal(question,'return34');assert.equal(news.length,1);
   const answer=R.answer(w,t,p,'return34');
   assert.match(answer,/net geen 62% van de beschikbare minuten/);assert.match(answer,/minder dan/);
   assert.equal(p.mood17.promise20,undefined);
   console.log('10-03',news[0].msg,answer);
  }
  w.day=1;R.day(w);assert.equal(p.rel21?.ask,undefined);
  assert.equal(w.news.filter(n=>n.msg.includes('Nu ik terug ben')).length,news.length);
 }
});
test('10-03 · na buitenlandse huur is een schatting geen officiële belofte',async()=>{
 const {world_abroad:B}=await engine();
 const w=world(),t=w.teams.c0,p=t.roster[5];
 w.day=26;assert.ok(B.lend44(w,t,p,.75,'extBEL'));B.settle42(w);
 const b=B.employer42(w,'extBEL');assert.ok(b.roster.includes(p));
 w.day++;B.day42(w);w.day=172;L.returnLoans(w);
 assert.ok(t.roster.includes(p));assert.equal(p.loan,undefined);
 const answer=R.answer(w,t,p,'return34');
 assert.match(answer,/alleen geschat/);assert.doesNotMatch(answer,/%|afgesproken/);
});
test('10-03 en 10-09 · persoonlijkheid en omstandigheden sturen het eerste initiatief',()=>{
 for(const ask of ['loan','sale','minutes','trust','extend','pay']){
  const w=world(),t=w.teams.c0;
  const p=t.roster.find(a=>{
   const u=D.persona20(a);
   return ask==='minutes'?u.minutes+.35*u.ambition>.48:ask==='trust'?u.security>u.risk:
    ask==='extend'?u.security>.56:ask==='pay'?u.money>.67:true;
  });
  const m=p.mood17;assert.ok(m);
  if(ask==='loan'||ask==='sale')m.request=ask==='loan'?'Verhuur':'Verkoop';
  if(ask==='minutes'){m.state=1;m.run=6}
  if(ask==='trust')p.life20.trust=32;
  if(ask==='extend'){w.day=135;p.contract=1}
  if(ask==='pay'){m.recent=Array(6).fill(1);m.eligible=6;m.minutes=6;p.week17=.001}
  const fixture={h:t.id,a:w.teams.c1.id,sc:[1,1],type:'league'};
  R.after(w,fixture);
  console.log(ask,p.name,p.rel21.ask,D.agent28(w,t,p).priority);
  assert.equal(p.rel21.ask,ask);
  R.after(w,fixture);assert.equal(p.rel21.ask,ask);
  assert.equal(w.news.filter(x=>x.msg.includes(p.name+' · '+R.issues[ask])).length,1);
 }
});
test('10-07 · meerderheidsbelang verwerven en verkopen verandert geen toezegging of getekende voorwaarde',()=>{
 const w=C.createWorld(null,123),t=w.teams.c1,[a,b,c,other]=t.roster;
 const ask=D.shareQuote22(w,t,100).ask;
 D.payPrivate21(w,ask+50,'Spaartegoed voor de proef');
 b.contract=1;other.contract=1;
 assert.ok(R.pact(w,t,a,'minutes'));assert.ok(R.pact(w,t,b,'extend'));
 D.sign17(c,t,w,{years:3,weekly:c.week17,role:c.mood17.role,renew:true,options20:{goal28:3}});
 const facts=()=>[a.mood17.promise20,b.mood17.promise20,c.terms20,c.week17,c.contract];
 const before=structuredClone(facts());
 D.tradeOwner21(w,t,100,ask);assert.equal(w.owner21.active,t.id);
 assert.deepEqual(facts(),before);assert.equal(R.pact(w,t,other,'extend'),false);
 w.year++;const offer=D.takeover42(w,t);
 assert.ok(offer?.sale>0);
 D.sellControl42(w,t,offer.sale);assert.equal(w.owner21.active,null);
 assert.deepEqual(facts(),before);assert.equal(c.terms20.goal28,3);
 console.log('10-07',t.name,before[0].coach,before[1].kind,offer.sale);
});
