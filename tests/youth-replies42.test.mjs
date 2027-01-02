import {oudeBeginstand} from './beginstand.mjs';
// Houd bij de gepaarde blessureproeven de oorspronkelijke ploeggenoten en speelruimte van de scholier vast.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_recruitment:R,talent29:T,core_ai:A}=await engine();
const id='p1gmrbub-1',seed=23901;
function opening(team,w=C.createWorld(team,seed)){
 // Compare sporting choices while both offers are still fundable.
 w.teams.c95.cash=2479;
 w.teams.c98.cash=1720;
 w.day=1;C.academy14.open(w);
 return w;
}
const current=opening('c0');
// Isolate one real pupil and the employers being compared. Keep the actual
// calendar, reports, staff, price survey, agents and signed jobs.
function trial(day,club='c95',hamburg=true,base=current){
 const teams=Object.fromEntries(['c0','c95','c98',...(hamburg?['c83']:[])].map(key=>[key,structuredClone(base.teams[key])]));
 const w={...base,day,teams,club,news:[],globe20:{...base.globe20,nations:{}}};
 const school=teams.c95,buyer=teams.c98,p=T.list(w,school).find(x=>x.id===id);
 for(const t of Object.values(teams))if(t.intake14)t.intake14.players=t===school?[p]:[];
 return {w,p,school,buyer}
}

function choice(strength,rivalWage){
 const rows=[],initial=opening('c0',oudeBeginstand(seed));
 for(const absence of [0,172]){
  const {w,p,school,buyer}=trial(1,'c98',false,initial);
  assert.equal(D.persona20(p).minutes,1);
  // Dezelfde uitgangsploeg in elk paar. Alleen de blessure varieert.
  for(const other of school.roster)for(const attr of ['power','aim','mass','stamina'])other[attr]+=strength;
  school.roster[0].injuredUntil=absence;
  assert.equal(T.offer(w,buyer,school,p,5.986,2),'');
  T.review(w);
  const bid=p.race29.offers.find(o=>o.club===school.id);
  assert.ok(bid);
  const q=T.ask(w,school,school,p,bid.weekly,bid.years);
  const rival=T.ask(w,buyer,school,p,rivalWage,2);
  assert.ok(q.accept&&rival.accept);
  assert.equal(T.offer(w,buyer,school,p,rivalWage,2),'');
  if(p.race29){w.day=p.race29.due;T.review(w)}
  rows.push({absence,role:q.role,years:q.years,minutes:Math.round(q.minutes),ask:q.indication,bid:q.weekly,score:q.score,rival:rival.score,destination:p.school29[4]});
 }
 console.log(JSON.stringify({seed,id,strength,rivalWage,rows}));
 return rows;
}

test('Bij een vrijwel zekere basisplaats levert de blessure van een andere speler nauwelijks ruimte op',()=>{
 const [a,b]=choice(0,6.19);
 assert.equal(a.minutes,1260);
 assert.equal(a.minutes,b.minutes);
 assert.equal(a.ask,b.ask);assert.equal(a.bid,b.bid);
 assert.equal(a.role,b.role);assert.equal(a.years,b.years);
 assert.equal(a.rival,b.rival);
 assert.ok(a.score>a.rival&&b.score>b.rival);
 assert.deepEqual([a.destination,b.destination],['c95','c95']);
});

test('Bij gelijke rol en rivaliserend bod kan alleen de extra speelruimte de keuze keren',()=>{
 // Zet een gelijkwaardiger selectie tegenover dezelfde leerling. De
 // keuze van Dresden en de biedronde blijven in beide situaties gelijk.
 const rows=choice(5,6.28),[a,b]=rows;
 assert.equal(a.role,b.role);assert.equal(a.years,b.years);
 assert.ok(a.minutes<b.minutes&&a.ask>b.ask);
 // De kleinere loonvraag verandert de salaristrap van het aanbod niet.
 // Zelfs met hetzelfde weekloon maakt de extra speeltijd hier verschil.
 assert.equal(a.bid,b.bid);
 assert.equal(a.bid,5.2);
 assert.equal(a.rival,b.rival);
 assert.ok(a.score<a.rival&&b.score>b.rival);
 assert.deepEqual(rows.map(x=>x.destination),['c98','c95']);

});

test('Vroeg besluit en normale bedenktijd. Een uitnodiging blijft vertrouwelijk en de klok start niet opnieuw',()=>{
 for(const [wage,due] of [[6.5,20],[5.986,22]]){
  const {w,p,buyer,school}=trial(20);
  assert.equal(T.offer(w,buyer,school,p,wage,2,true),'');
  T.review(w);T.review(w);
  assert.equal(p.race29.due,due);
  assert.equal(p.race29.invited42,w.club);
  const messages=w.news.filter(x=>x.youth29===id);
  assert.equal(messages.length,1);
  assert.ok(!messages[0].msg.includes(buyer.name)&&!messages[0].msg.includes('€'));
  assert.equal(!!w.youthReply42,due===20);
  assert.equal(T.offer(w,school,school,p,8,2),'');
  if(p.race29){assert.equal(p.race29.due,due);w.day=due;T.review(w)}
  assert.equal(p.school29[4],school.id);
  assert.equal(w.youthReply42,undefined);
  assert.equal(school.roster.filter(x=>x.id===id).length,1);
 }
});

test('Trainer van een andere club, eigenaar met of zonder trainerstaak en werkloze hebben een eigen bevoegdheid',()=>{
 const external=trial(26,'c83');
 const {w,p,school,buyer}=external;
 assert.ok(T.seen(w,w.teams.c83,school,p));
 assert.equal(T.offer(w,buyer,school,p,5.986,2,true),'');T.review(w);
 assert.equal(p.race29.invited42,'c83');
 assert.ok(p.race29.offers.some(o=>o.club==='c95'));
 assert.equal(T.offer(w,w.teams.c83,school,p,8,2),'');
 assert.equal(p.school29[4],'c83');
 for(const [owner,unemployed,pending] of [[true,false,true],[true,true,false],[true,true,true],[false,true,false]]){
  const {w,p,school,buyer}=trial(26);
  if(owner)w.owner21={active:w.club};
  if(unemployed)w.unemployed20={year:1};
  if(pending)school.pending22=true;
  assert.equal(T.offer(w,buyer,school,p,5.986,2,true),'');
  T.review(w);
  if(unemployed&&!owner){
   assert.equal(w.youthReply42,undefined);assert.equal(p.race29,undefined);
   assert.equal(p.school29[4],pending?'c98':'c95');
   assert.match(T.offer(w,school,school,p,8,2),/bevoegdheid/);
  }else{
   assert.equal(R.mandate14(w,school),false);
   assert.equal(p.race29.invited42,w.club);
   assert.deepEqual(w.youthReply42,[[school.id,id]]);
  }
 }
});

test('De deadline overleeft een back-up. Doorgaan en antwoorden verwerken dag en contract één keer',async()=>{
 const w=opening('c95');w.day=26;
 const school=w.teams.c95,p=T.list(w,school).find(x=>x.id===id);
 assert.equal(T.offer(w,w.teams.c98,school,p,7.5,2,true),'');
 C.advance(w,{until:26,single:true});
 assert.equal(w.day,26);assert.equal(w.prepared,26);assert.equal(p.school29[4],undefined);
 assert.ok(S.validWorld(w));assert.deepEqual(w.youthReply42,[[school.id,id]]);
 const backup=await S.backupFile({format:'ssl-backup-1',w});
 const copy=(await S.readBackupFile(backup)).w;
 assert.ok(S.validWorld(copy));
 for(const invalid of [[['c95','missing']],[['c95',id],['c95',id]],[['c98',id]],[]])
  assert.equal(S.validWorld({...copy,youthReply42:invalid}),false);
 const x=T.locate(copy,id),cash=x.t.cash,quote=T.ask(copy,x.t,x.t,x.p,8,2);
 assert.equal(T.offer(copy,x.t,x.t,x.p,8,2),'');
 assert.equal(copy.youthReply42,undefined);assert.equal(x.p.school29[4],x.t.id);
 assert.equal(x.t.cash,Math.round((cash-quote.fee)*1000)/1000);
 assert.ok(S.validWorld(copy));
 assert.match(T.offer(copy,x.t,x.t,x.p,8,2),/beschikbaar/);
 const batched=structuredClone(w),settings={until:26,stop:false};
 C.advance(w,settings);
 await C.advanceInBatches(batched,settings,async list=>list.map(m=>A.simulate(m)));
 assert.equal(w.day,27);assert.equal(p.school29[4],'c98');
 assert.equal(w.youthReply42,undefined);assert.equal(p.race29,undefined);
 assert.ok(S.validWorld(w));assert.deepEqual(batched,w);
});

test('Ook op de laatste seizoensdag beslist hij vóór afsluiting en blijft hij na de jaarwisseling vindbaar',()=>{
 const w=opening('c95');w.day=172;
 w.teams.c98.cash=15000; // De volledige seizoensafrekening komt nog voor rekening van de koper.
 const school=w.teams.c95,p=T.list(w,school).find(x=>x.id===id);
 assert.equal(T.offer(w,w.teams.c98,school,p,7.5,2,true),'');
 // Controlled scores and standings isolate the boundary from an entire
 // simulated season. The normal end-of-day and year routines still run.
 for(const f of w.fixtures)f.sc=[0,0];
 C.advance(w,{until:172,single:true});
 assert.equal(w.finished,false);assert.deepEqual(w.youthReply42,[[school.id,id]]);
 assert.ok(S.validWorld(w));
 C.advance(w,{until:172,single:true});
 assert.ok(w.finished&&S.validWorld(w));
 assert.equal(p.school29[4],'c98');assert.equal(p.race29,undefined);
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[country,w.strength[country].map((_,d)=>
   Object.values(w.teams).filter(t=>t.country===country&&t.division===d&&!t.pending22).map(t=>t.id))]));
 assert.ok(C.newSeason(w));
 assert.equal(w.year,2);assert.equal(w.day,0);assert.equal(w.youthReply42,undefined);
 assert.ok(S.validWorld(w));
 assert.equal(Object.values(w.teams).flatMap(t=>t.roster).filter(x=>x.id===id).length,1);
});

test('Een direct aanbod op de inschrijfdag kan nog een vijfde inzetbare speler opleveren',()=>{
 const w=opening('c95');w.day=17;
 const school=w.teams.c95,p=T.list(w,school).find(x=>x.id===id),division=school.division;
 for(const other of school.roster.slice(4))other.injuredUntil=80;
 assert.ok(division<4);
 assert.equal(T.offer(w,w.teams.c98,school,p,6.5,2,true),'');
 assert.equal(p.race29.due,w.day);
 C.advance(w,{until:17,single:true});
 assert.equal(w.day,17);assert.deepEqual(w.youthReply42,[[school.id,id]]);
 assert.equal(school.division,division);
 const noReply=structuredClone(w);
 C.advance(noReply,{until:17,single:true});
 assert.equal(noReply.teams.c95.division,4);
 assert.equal(T.offer(w,school,school,p,9,2),'');
 assert.equal(p.school29[4],school.id);
 C.advance(w,{until:17,single:true});
 assert.equal(w.day,18);assert.equal(school.division,division);
 assert.equal(w.youthReply42,undefined);assert.ok(S.validWorld(w));
});
