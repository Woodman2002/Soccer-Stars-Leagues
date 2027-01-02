import {oudeBeginstand} from './beginstand.mjs';
import {voorClubwissels49} from './clubstart49.mjs';
// H5 herhaalt het oude concrete gesprek met de toenmalige concurrentie om speelminuten.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {engine} from './bundle.mjs';
import {observePlayers44} from '../tools/players44-audit.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_abroad:B,world_international:I,world_competitions:K,
 world_recruitment:R,world_international_duty:N,world_market:M,world_loans:L,world_training:H,
 world_birthdays:Birth,core_players:P,talent29:T,data_clubs:Clubs}=await engine();
const sample=C.createWorld('c0',23901),world=()=>structuredClone(sample);
const save=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const profession=w=>B.schools42(w).flatMap(t=>t.roster.filter(p=>!p.young42).map(p=>[p,t]));

test('H1 Een afgeronde schorsing herleeft niet. Een doorlopende heeft één nieuwe einddatum',async()=>{
 const base=world(),foreign=B.employer42(base,'extBEL'),own=base.teams.c0;
 const four=[own.roster[0],foreign.roster[0],base.free[0],B.schools42(base).flatMap(t=>t.intake14.players)[0]];
 for(const p of four)p.suspended20=40;
 const old=await save(base);
 for(const [year,aug16,day] of [[1,false,172],[2,false,172],[1,true,320]]){
  const w={...old,year,aug16,day};
  const offset=(Date.UTC(2026+year,6,5)-Date.UTC(2025+year,aug16?7:6,5))/86400000;
  for(const player of four){
   const original=I.registered42(old).get(player.id);
   assert.ok(I.available42(w,original));
   for(const until of [40,day,offset-1,offset,offset+42]){
    const p={...original,suspended20:until};
    if(aug16)delete p.health21;
    const t=player===four[0]?own:player===four[2]?null:foreign;
    H.health21.summer(w,p,t);H.health21.summer(w,p,t);
    assert.equal(p.suspended20,until>offset?42:undefined);
    assert.equal(I.available42({...w,year:year+1,day:41},p),until<=offset);
    assert.ok(I.available42({...w,year:year+1,day:42},p));
   }
  }
 }
});

test('H2 Twee rollen houden hun eigen rapport en verliezen geen waarneming bij een wisseling',async()=>{
 const w=world(),buyer=w.teams.c1,source=w.teams.c0,p=source.roster[0];
 w.owner21={active:buyer.id};
 const before=D.potential12(w,buyer,p),desk=D.office42(w,buyer);
 const prior=D.potential12(w,source,p);
 desk.reports15=[{club:buyer.id,rows:[{id:p.id}],focused21:true,year:w.year}];
 const deskPeak=D.potential12(desk,buyer,p);
 assert.ok(deskPeak.confidence>before.confidence);
 assert.deepEqual(D.potential12(w,buyer,p),deskPeak);
 assert.equal(R.report9(w,buyer,p).potential,deskPeak.estimate);
 assert.deepEqual(R.report9(w,buyer,p),R.report9(desk,buyer,p));
 assert.deepEqual(D.outlook44(w,buyer,p),D.outlook44(desk,buyer,p));
 assert.deepEqual(D.potential12(desk,source,p),prior);
 const loaded=structuredClone(w),t=loaded.teams[buyer.id],q=loaded.teams[source.id].roster[0];
 assert.deepEqual(D.potential12(loaded,t,q),deskPeak);
 assert.deepEqual(D.outlook44(loaded,t,q),D.outlook44(w,buyer,p));
 console.log('Rapporten',JSON.stringify({before,deskPeak,observed:R.report9(w,buyer,p).confidence}));
});

test('H3 Eenjaarsraming en echte jaarbeoordeling kunnen stijgen, dalen en afwijken',()=>{
 const w=world(),signed=[0,0,0],actual=[0,0,0],different=[0,0,0],examples={};
 w.day=172;
 for(const t of Object.values(w.teams))for(const p of t.roster){
  const old=structuredClone(p),predicted=D.outlook44(w,t,p);
  assert.deepEqual(p,old);
  assert.equal(predicted.marks.length,4);
  for(const [j,m] of predicted.marks.entries()){
   assert.equal(m.key,Object.keys(P.attributes)[j]);assert.equal(m.now,p[m.key]);
   assert.ok(1<=m.low&&m.low<=m.mid&&m.mid<=m.high&&m.high<=99);
  }
  const sign=Math.sign(predicted.mid-predicted.now)+1;
  signed[sign]++;
  const row=D.develop12(w,t,p),real=Math.sign(row.after-row.before)+1;
  actual[real]++;
  if(sign!==real)different[sign]++;
  else examples[sign]??={id:p.id,name:p.name,age:p.age,from:row.before,forecast:predicted.mid,to:row.after,delta:row.delta};
  const twin={...old,potential:1};
  assert.deepEqual(D.develop12(w,t,twin).delta,row.delta);
 }
 assert.ok([signed,actual,different].flat().every(n=>n>0));
 assert.equal(Object.keys(examples).length,3);
 console.log('Dalend, gelijk, stijgend',JSON.stringify({signed,actual,different,examples}));
});

test('H4 Een externe prognose gebruikt de geschatte kwaliteiten en geen interne trainingsreeks',()=>{
 const w=world(),buyer=w.teams.c0,source=w.teams.c1,p=source.roster[0];
 p.development=[{minutes:1000,year:1,delta:[2,2,2,2]}];
 const a=D.outlook44(w,buyer,p),old=D.outlook44(w,source,p),q=R.observation42(w,buyer,p);
 for(const m of a.marks)assert.equal(m.now,q[m.key]);
 p.development[0].delta=[-3,-3,-3,-3];p.potential=1;
 assert.deepEqual(D.outlook44(w,buyer,p),a);assert.notDeepEqual(D.outlook44(w,source,p),old);
 w.reports15=[{club:buyer.id,rows:[{id:p.id}],focused21:true,year:w.year}];
 const known=D.outlook44(w,buyer,p);
 assert.ok(known.high-known.low<a.high-a.low);
 p.med12={injuries:[{days:25,year:w.year}]};
 const hurt=D.outlook44(w,buyer,p);
 assert.match(hurt.caution,/letsel/);
 for(const i of [0,3])assert.ok(hurt.marks[i].high-hurt.marks[i].low>known.marks[i].high-known.marks[i].low);
});

for(const version of ['2.46.1','actueel'])test('H5 '+version+' · Een eerdere ontbrekende aanbieding sluit een talent niet buiten op de laatste marktdagen',()=>{
 const w=version==='actueel'?C.createWorld(null,23901):oudeBeginstand(23901,null);
 w.day=1;C.academy14.open(w);
 const source=w.teams.c103,p=T.list(w,source).find(a=>a.id==='p1fd9qjy-0');
 assert.equal(P.overall(p),93);assert.equal(p.race29,undefined);assert.equal(p.declined29,undefined);
 const dates=[];
 for(w.day=164;w.day<=172;w.day++)if(T.enquiry44(w,p,source))dates.push(w.day);
 assert.deepEqual(dates,[168]);
 w.day=168;
 const desks=Object.values(w.teams).concat(B.schools42(w));
 const visible=new Set(desks.filter(t=>T.seen(w,t,source,p)).map(t=>t.id));
 assert.ok(visible.size<desks.length);
 const target=w.teams.c102,q=T.ask(w,target,source,p);
 assert.equal(T.blocked(w,target,source,p,q),'');
 const stranger=desks.find(t=>!visible.has(t.id));
 assert.match(T.blocked(w,stranger,source,p,T.ask(w,stranger,source,p)),/ontdekt/);
 // De salarisschaal hangt af van de waarneming per club. Bepaal de twee
 // voorstellen los van de uitnodiging en vóór de eerste onderhandeling.
 const expected=version==='actueel'?['c38','extPOL'].map(id=>{
  const t=desks.find(x=>x.id===id),d=R.view14(w,t);
  const proposal=T.approach42(w,t,source,p,t.outside42?{...d,wageRoom:B.room42(w,t)/52}:d);
  assert.ok(proposal?.q.weekly>0);assert.equal(proposal.q.years,3);
  return [id,proposal.q.weekly,proposal.q.years];
 }):[];
 const bids=[],request=T.offer;
 T.offer=(world,t,origin,player,...args)=>{
  if(player===p){bids.push([t.id,...args.slice(0,2)]);assert.ok(visible.has(t.id))}
  return request(world,t,origin,player,...args);
 };
 try{T.review(w);T.review(w)}finally{T.offer=request}
 assert.ok(bids.length);
 if(version==='actueel'){
  assert.deepEqual(bids,expected);
  assert.deepEqual(p.race29.offers.map(o=>[o.club,o.weekly,o.years]),expected);
  assert.equal(p.race29.due,172);assert.ok(T.list(w,source).includes(p));
  assert.equal(p.school29[4],undefined);
  // Alleen de beslisdag van de twee concrete biedingen, zonder verdere kalenderverwerking.
  w.day=p.race29.due;
  const before=w.youth;
  assert.equal(T.conclude(w,source,p),true);
  assert.equal(T.conclude(w,source,p),false);assert.equal(w.youth,before+1);
  assert.equal(p.week17,expected[0][1]);
  // Bij ondertekening op dag 172 loopt eerst het huidige seizoen af.
  assert.equal(p.contract-1,expected[0][2]);
  assert.equal(p.race29,undefined);
  assert.equal(desks.flatMap(t=>t.roster).filter(x=>x.id===p.id).length,1);
 }
 const signed=version==='actueel'?w.teams.c38:target;
 assert.equal(p.school29[4],signed.id);
 assert.equal(signed.roster.filter(x=>x.id===p.id).length,1);assert.ok(!T.list(w,source).includes(p));
 assert.equal(p.school29[6],93);
 console.log('Gesprek en ondertekening',JSON.stringify({name:p.name,day:w.day,known:visible.size,bids,signed:p.school29}));
});

test('H6 Afrekening externe werkgevers sluit aan op archief, vrije spelers en nog actieve spelers',async()=>{
 let w=world();w.day=172;
 const start=I.registered42(w),jobs=new Map(profession(w).map(([p,t])=>[p.id,t.id]));
 I.finishDepth12(w);
 for(const [p,t] of profession(w)){
  assert.equal(p.development.length,1);assert.equal(p.development[0].club,t.id);
 }
 B.close42(w);B.close42(w);
 const archive=w.globe20.retired,retired=archive.filter(r=>!JSON.parse(r[9]).outside);
 assert.ok(retired.length>0&&retired.length<archive.length);
 assert.equal(w.retired,retired.length);
 for(const row of retired){
  const a=JSON.parse(row[9]);
  assert.equal(row[8],jobs.get(row[0]));assert.equal(row[3],start.get(row[0]).age);
  assert.equal(a.end26,w.year);assert.equal(a.endDay44,w.day);
  assert.ok(!a.outside&&!a.job29);
 }
 const released=w.free.filter(p=>jobs.has(p.id));
 assert.ok(released.length>0);
 for(const p of released){assert.equal(p.prior20.club,jobs.get(p.id));assert.equal(p.free20,w.year);assert.equal(p.contract,0)}
 const remaining=profession(w).length;
 assert.equal(jobs.size,remaining+released.length+retired.length);
 console.log('Extern',JSON.stringify({begin:jobs.size,remaining,released:released.length,retired:retired.length,other:archive.length-retired.length}));
 assert.equal(start.size,I.registered42(w).size+archive.length);
 w=await save(w);
 assert.equal(w.retired,retired.length);assert.deepEqual(w.globe20.retired,archive);
});

test('H7 Buitenlandse huur krijgt één beoordeling bij de echte werkplek en geen fictieve officiële minuten',async()=>{
 let w=world(),t=w.teams.c0,p=t.roster[5];w.day=26;
 const {id,nat,exposure42}=p;
 assert.ok(B.lend44(w,t,p,.75,'extBEL'));B.settle42(w);
 w=await save(w);t=w.teams.c0;p=B.employer42(w,'extBEL').roster.find(a=>a.id===id);
 const expected=B.preRoom42(w,B.employer42(w,'extBEL')).closing;
 assert.equal(p.exposure42,exposure42);
 for(const day of K.leagueDays){
  w.day=day;
  if(day===34)w.nationalCamp={year:w.year,start:day,end:day,members:{[id]:true},squads:{['n'+nat]:[id]}};
  if(day===48){delete w.nationalCamp;p.suspended20=49}
  const before=p.growth12.outside42||0;
  B.day42(w);const after=p.growth12.outside42;
  B.day42(w);assert.equal(p.growth12.outside42,after);
  if(day===34||day===48)assert.equal(before,after);
 }
 const days=p.growth12.work42,estimate=p.growth12.outside42;
 assert.ok(estimate>0);assert.equal(days[0],14);assert.equal(days[2],13);
 w.day=172;I.finishDepth12(w);I.finishDepth12(w);
 const decision=p.development[0];
 assert.equal(decision.club,'extBEL');assert.equal(decision.loan,'extBEL');
 assert.equal(decision.outside42,estimate);assert.equal(decision.minutes,0);assert.equal(decision.loanMinutes,0);
 L.returnLoans(w);L.returnLoans(w);
 assert.ok(t.roster.includes(p));assert.equal(p.nat,nat);
 assert.equal(D.develop12(w,t,p),decision);assert.equal(p.development.length,1);
 assert.equal(p.life20.outside42,estimate);assert.equal(p.life20.min,0);
 assert.equal(p.exposure42,exposure42);
 assert.equal(B.preRoom42(w,B.employer42(w,'extBEL')).closing,expected);
 console.log('Buitenlandse huur',JSON.stringify({id,estimate,days,decision}));
});

test('H8 Twee WK-lotingen, late uitval, echte vervanging, reglementaire stand en kwalificatie',async context=>{
 // Isolate only one actual group of each draw. Other matches and years
 // are not simulated. The game decides every result of the selected group.
 for(const year of [4,8]){
  const bundle=await engine();
  const {world_career:C,world_abroad:B,world_international:I,world_competitions:K,
   world_international_duty:N,world_deals:D,talent29:Y,core_players:Q}=bundle;
  const w=world();w.year=year;w.fixtures=[];I.setupInternational(w);
  const title='Wereldkampioenschap',tour=w.tournaments.find(t=>t.title===title);
  const countries=w.natGroups.flat(),all=Object.keys(w.globe20.nations).sort();
  assert.equal(tour.places,32);assert.deepEqual(countries.slice().sort(),all);
  const initial=['nNCL','nJOR','nPER'].map(id=>I.eligibleNationals(w,id).length);
  const id='nNCL',at=w.natGroups.findIndex(g=>g.includes(id)),group=w.natGroups[at];
  const games=w.fixtures.filter(f=>f.group===at);
  const ours=games.filter(f=>f.h===id||f.a===id);assert.equal(ours.length,4);
  const selected=I.eligibleNationals(w,id),length=I.registered42(w).size;
  // A known absence at admission in S8, same lack of staff only after
  // call-up in S4. Do not remove any registration or edit a passport.
  const unavailable=()=>{
   selected[0].suspended20=98;
   for(const p of selected.slice(4))p.injuredUntil=98;
  };
  if(year===8)unavailable();
  const atAdmission=I.eligibleNationals(w,id).length;
  w.tournaments=[{...tour,start:0,count:1,places:2}];w.natGroups=[group];
  w.fixtures=games;for(const f of games)f.group=0;
  const dir=mkdtempSync('dist/landproef-');
  context.after(()=>rmSync(dir,{recursive:true,force:true}));
  const audit=observePlayers44({international:I,youth:Y,deals:D,abroad:B,players:Q},w,dir);
  const first=ours[0],opponent=first.h===id?first.a:first.h;
  let before,late,bench;
  for(const day of [39,40,43,68,69,72,96,97]){
   w.day=day;
   if(day===40){
    if(year===4)unavailable();
    const available=I.registered42(w);
    const old=w.nationalCamp.squads[opponent][0];
    available.get(old).injuredUntil=41;late=old;
   }
   N.prepareDuty(w);N.prepareDuty(w);
   if(day===39){before=w.nationalCamp.squads[id].length;bench=w.nationalCamp.squads[opponent].slice()}
   if(day===40){
    assert.ok(!w.nationalCamp.members[late]);
    const changes=w.nationalCamp.squads[opponent].filter(p=>!bench.includes(p));
    if(I.eligibleNationals(w,opponent).length>=9)assert.equal(changes.length,1);
   }
   B.settle42(w);
   const pool=I.callups(w);
   for(const f of w.fixtures.filter(f=>f.day===day)){
    assert.ok(C.simulateFixture(w,f,true,pool));
    if(ours.includes(f)){
     assert.ok(f.forfeit14);assert.deepEqual(f.sc,f.h===id?[0,3]:[3,0]);
     assert.equal(f.forfeit14.available[Number(f.a===id)],3);
     assert.equal(f.winner,f.a===id?f.h:f.a);
    }
   }
   if(day===97)I.afterInternational(w,day);
   B.day42(w);
  }
  assert.equal(before,atAdmission);
  assert.equal(I.registered42(w).size,length);
  const row=K.table(group, games.filter(f=>!f.ko),{}).find(r=>r.id===id);
  assert.deepEqual([row.gp,row.l,row.gf,row.ga,row.pts],[4,4,0,12,0]);
  for(const p of selected)assert.equal(p.caps15||0,0);
  for(const day of [106,109,113,116,119,123,126,130]){
   const matches=w.fixtures.filter(f=>f.tie21&&f.day===day);
   if(!matches.length)continue;
   w.day=day;N.prepareDuty(w);B.settle42(w);
   for(const f of matches)C.simulateFixture(w,f,true,I.callups(w));
   K.settle21(w);I.afterInternational(w,day);B.day42(w);
  }
  const finals=w.fixtures.filter(f=>f.ko&&!f.tie21);
  assert.equal(finals.length,1);assert.ok(![finals[0].h,finals[0].a].includes(id));
  audit.flush();
  const rows=readdirSync(dir).flatMap(file=>gunzipSync(readFileSync(join(dir,file))).toString().trim().split('\n').map(line=>JSON.parse(line)));
  const selectedFor=rows.filter(r=>r[2]==='plaatsing'&&r[6].some(x=>x[0]===finals[0].id));
  assert.equal(selectedFor.length,2);
  assert.equal(rows.filter(r=>r[2]==='interland'&&r[4]===id).length,0);
  assert.equal(rows.find(r=>r[2]==='opening'&&r[3]===id)[4].filter(p=>!p[2]).length,atAdmission);
  assert.equal(rows.find(r=>r[1]===40&&r[2]==='kamp'&&r[3]===id)[5].length,3);
  assert.ok(rows.some(r=>r[2]==='interland'&&r[7]>0));
  console.log('Afzonderlijke WK-groep',JSON.stringify({year,initial,atAdmission,before,opponent,late,
   round:ours.map(f=>[f.day,f.h,f.a,f.sc]),row,qualifiers:selectedFor.map(r=>[r[1],r[3],r[4].filter(p=>!p[2]).length])}));
 }
});

test('H9 Buitenlandse werkgever bewaart echte basisbeurten alleen in het gespeelde jaar, ook na laden',async()=>{
 let w=world(),ext=B.employer42(w,'extGER'),p=ext.roster.find(a=>!a.young42&&a.contract>1);
 const id=p.id;
 p.starts=3;p.seasonStats={year:1,minutes:270,games:3};
 w.day=172;I.finishDepth12(w);B.close42(w);
 assert.equal(p.development[0].starts,3);
 assert.equal(p.starts,0);
 assert.equal(p.seasonStats.year,1);
 w=await save(w);w.year++;
 p=B.employer42(w,'extGER').roster.find(a=>a.id===id);
 // Import the previous storage pattern on top of the same annual record.
 p.starts=3;
 I.finishDepth12(w);
 assert.equal(p.development[1].starts,0);
 assert.equal(p.seasonStats.minutes,270);
});

const team=(w,id)=>w.teams[id]||B.employer42(w,id);
const release=(w,s,p)=>{
 const from=s.roster.indexOf(p);assert.ok(from>=0);s.roster.splice(from,1);
 p.prior20=D.previous42(w,s,p);p.free20=w.year;p.contract=0;
 delete p.mood17;delete p.week17;delete p.terms20;w.free.push(p);
};
const call=(w,p)=>{
 const id=w.coach='n'+p.nat;
 const chosen=[p,...I.eligibleNationals(w,id).filter(q=>q!==p)].slice(0,9);
 assert.ok(I.chooseNationals(w,id,chosen.map(q=>q.id)));return id;
};
test('H10 Beide richtingen van een voorcontract betalen één premie en behouden de nationale keuze',async()=>{
 for(const [from,to,id] of [['c0','extGER','p11iec7e-1'],['extBRA','c0','p5bjffl-0']]){
  let w=world(),s=team(w,from),t=team(w,to),p=s.roster.find(q=>q.id===id);
  if(!s.outside42)p.contract=1;
  if(!t.outside42)t.cash=500000;
  w.day=172;const nat=call(w,p),prior=t.cash;
  const q=B.contract42(w,t,null,p,3);assert.ok(q?.willing);
  const x={role:q.role,years:q.years,weekly:q.weekly+3,sign:q.fee};
  const reply=M.preBid42(w,t,s,p,x);assert.equal(reply.reason,'');
  M.resolvePre42(w);
  assert.equal(M.agreement14(w,p).to,to);
  assert.equal(t.cash,+(prior-q.fee).toFixed(3));assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
  w=await save(w);t=team(w,to);s=team(w,from);p=s.roster.find(a=>a.id===id);
  assert.equal(I.callups(w)[nat].roster[0],p);
  // Isolate normal expiry from the rest of the summer calendar.
  release(w,s,p);w.year++;w.day=0;
  M.arrivePre42(w);M.arrivePre42(w);
  assert.ok(t.roster.includes(p));assert.ok(!w.free.includes(p));
  assert.equal(t.cash,+(prior-q.fee).toFixed(3));assert.equal(p.week17,x.weekly);assert.equal(p.contract,3);
  assert.equal(I.callups(w)[nat].roster[0],p);
  assert.equal(I.registered42(w).size,I.registered42(sample).size);
  console.log('Overeenkomst in de zomer',JSON.stringify({name:p.name,from,to,nat,x}));
 }
});

test('H11 Vrije registratie naar een buitenlandse baan doorloopt de publieke bieding en hercontrole',async()=>{
 let w=world(),s=w.teams.c0,p=s.roster[1],t=team(w,'extESP');
 const id=p.id,nat=call(w,p);
 release(w,s,p);w.day=26;
 const q=B.contract42(w,t,null,p,2),prior=t.cash;assert.ok(q.willing);
 assert.ok(B.canHire42(w,t,q));assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal:q},true));
 const tender=w.tenders28[0];assert.equal(tender.owner,'free');assert.equal(tender.fee,0);
 w=await save(w);t=team(w,'extESP');p=w.free.find(x=>x.id===id);
 w.day=tender.due;
 t.cash=0;assert.equal(M.tender28(w,tender),undefined);
 t.cash=prior;assert.ok(M.tender28(w,tender));
 M.resolve28(w,true);M.resolve28(w,true);
 assert.ok(t.roster.includes(p)&&!w.free.includes(p));
 assert.equal(t.cash,+(prior-q.fee).toFixed(3));assert.equal(p.week17,q.weekly);
 w=await save(w);t=team(w,'extESP');
 const x=t.roster.filter(x=>x.id===id);assert.equal(x.length,1);
 assert.equal(I.callups(w)[nat].roster[0],x[0]);
 console.log('Vrije overstap',JSON.stringify({id,club:t.id,weekly:q.weekly,signing:q.fee,nat}));
});

test('H12 Zelfde leeftijd, rating, inzet en begeleiding bij vier specialismen en de grens 99',()=>{
 const w=world(),school=w.teams.c0,keys=Object.keys(P.attributes);w.day=172;
 const ids=Object.values(w.teams).flatMap(t=>t.roster.map(p=>p.id)).slice(0,320);
 const trial=(id,age,level,minutes,special,extra)=>{
  const p={id,age,contract:3,fit:100,aim:level,power:level,mass:level,stamina:level};
  if(special!=null){
   for(const k of keys)p[k]-=3;
   p[keys[special]]+=12;
  }
  assert.equal(P.overall(p),level);
  D.year20(w,school,p)[4]=minutes;p.life20.min=minutes;
  const c=D.cycle12(w,p);c.work42=[172,172,172,129];
  c.measured42=minutes;c.test42=keys.map(k=>minutes*p[k]);
  const start=[...c.base],initial=keys.map(k=>D.practice12(w,school,p,k,extra));
  const row=D.develop12(w,school,p);
  assert.deepEqual(row.delta,row.attrs.map((v,i)=>v-start[i]));
  assert.ok(row.attrs.every(v=>v>=1&&v<=99));
  return {initial,row};
 };
 const means=[];
 for(const age of [20,35])for(const minutes of [0,900]){
  const average=keys.map((_,j)=>ids.reduce((sum,id)=>sum+trial(id,age,75,minutes,j,0).row.delta[j],0)/ids.length);
  means.push({age,minutes,average});
 }
 for(const [j,key] of keys.entries()){
  assert.ok(means[1].average[j]>means[3].average[j],key);
  assert.ok(means[1].average[j]>means[0].average[j],key);
 }
 assert.ok(means[3].average[1]>means[3].average[0]&&means[3].average[1]>means[3].average[3]);
 const high=[];
 for(const level of [93,95,98,99]){
  let direct=0,net=0,drop=0,back=0;
  for(const id of ids){
   const {initial,row}=trial(id,20,level,900,null,7);
   direct+=initial.reduce((x,y)=>x+y,0);net+=row.after-row.before;
   const older=trial(id,37,level,900,null,7).row;
   if(older.after<older.before)drop++;
   const p={id,age:37,contract:2,fit:100,...Object.fromEntries(keys.map((k,i)=>[k,older.attrs[i]]))};
   for(const k of keys)if(D.practice12({...w,year:2},school,p,k,7)>0)back++;
  }
  high.push({level,direct,net,drop,back});
  if(level===99)assert.equal(direct,0);
  else assert.ok(direct>0&&net>0);
  assert.ok(drop>0&&back>0);
 }
 console.log('Specialisten, volgorde kracht, precisie, massa en conditie',JSON.stringify({n:ids.length,means,high}));
});

for(const [version,count] of [['2.46.1',2448],['voor clubwissels',2397],['actueel',2399]])test('H13 '+version+' · Eerste vijf, bank, leeftijden, contract en geschat verleden blijven per identiteit na import',async()=>{
 const w=version==='actueel'?world():version==='voor clubwissels'?voorClubwissels49(C,Clubs):oudeBeginstand(23901);
 assert.equal(Object.keys(w.teams).length,272);
 if(version==='voor clubwissels'){
  const replaced=['c66','c67','c133'];
  assert.deepEqual(replaced.map(id=>w.teams[id].roster.length),[8,8,9]);
  assert.deepEqual(['c900066','c900067','c900133'].map(id=>sample.teams[id].roster.length),[7,10,10]);
  for(const [id,t] of Object.entries(w.teams))if(!replaced.includes(id))assert.equal(sample.teams[id].roster.length,t.roster.length,id);
 }
 const rows=v=>Object.values(v.teams).flatMap(t=>t.roster.slice().sort((a,b)=>P.overall(b)-P.overall(a)||a.id.localeCompare(b.id,'en'))
  .map((p,i)=>[t.id,i<5,p.id,p.age,p.contract,p.exposure42,P.overall(p)]));
 const original=rows(w);
 assert.equal(new Set(original.map(row=>row[2])).size,count);
 const old=w.teams.c0.roster[0];delete old.exposure42;
 const saved=await save(w);D.init17(saved);D.init20(saved);
 assert.equal(saved.teams.c0.roster[0].exposure42,undefined);assert.deepEqual(rows(saved),rows(w));
 const groups=[true,false].map(first=>{
  const players=original.filter(a=>a[1]===first),values=i=>players.map(a=>a[i]);
  return {first,n:players.length,young:values(3).filter(a=>a<21).length,
   age:values(3).reduce((a,b)=>a+b)/players.length,terms:[1,2,3,4].map(y=>values(4).filter(a=>a===y).length),
   minutes:[Math.min(...values(5)),Math.max(...values(5))]};
 });
 assert.equal(original.length,count);assert.ok(groups.every(g=>g.terms.every(n=>n>0)));
 console.log('Basis en bank',JSON.stringify(groups));
});

test('H-P12 · vrije speler van een externe werkgever tekent bij een competitieteam met behoud van oproep',async()=>{
 let w=world(),s=team(w,'extBRA'),t=w.teams.c1,p=s.roster.find(a=>!a.young42);
 const id=p.id,nat=call(w,p),prior=t.cash,abroad=s.cash;
 release(w,s,p);w.day=26;
 assert.equal(p.prior20.club,s.id);
 const deal=B.contract42(w,t,null,p,3);
 assert.ok(deal.willing);
 assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal},true));
 w=await save(w);t=w.teams.c1;
 const offer=w.tenders28.find(a=>a.id===id);
 assert.equal(offer.owner,'free');assert.equal(offer.fee,0);
 w.day=offer.due;
 t.cash=0;assert.equal(M.tender28(w,offer),undefined);
 t.cash=prior;assert.ok(M.tender28(w,offer));
 M.resolve28(w,true);
 w=await save(w);M.resolve28(w,true);t=w.teams.c1;
 const rows=t.roster.filter(a=>a.id===id);assert.equal(rows.length,1);
 assert.ok(!w.free.some(a=>a.id===id));
 assert.equal(team(w,'extBRA').cash,abroad);
 assert.equal(t.cash,+(prior-deal.fee).toFixed(3));
 assert.equal(rows[0].week17,deal.weekly);
 assert.equal(I.callups(w)[nat].roster[0],rows[0]);
 assert.equal(w.hall32.buys[t.id+'|'+id].signing,deal.fee);
 console.log('Vrij naar de competitie',JSON.stringify({id,club:t.id,weekly:deal.weekly,signing:deal.fee,nat}));
});
