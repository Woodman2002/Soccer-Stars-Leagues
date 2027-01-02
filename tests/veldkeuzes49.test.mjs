// Spelkeuzes in huidige clubs, op de drie gemelde kalenderdagen.
// De personen en uitslagen van de oude jaargangen zijn niet bewaard.
// Het beslismoment wordt hier geïsoleerd van andere marktactiviteiten.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {voorDuurEnClubs49} from './clubstart49.mjs';
import {engine} from './bundle.mjs';
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
const source=process.env.SSL_PROEF49;
const season=Number(process.env.SSL_JAAR49||2);
const raw=(stem)=>unpack(read(source+'/'+stem));
const games=source&&JSON.parse(raw('duels-'+season+'.json.gz'));
const {data_clubs:Clubs,world_finance:F,world_career:C,world_deals:D,world_competitions:K,world_market:M,world_emergency:E}=await engine();
const sample=source?null:C.createWorld(null,23901);
let original;
function earlierOpening(){
 original??=voorDuurEnClubs49(C,F,Clubs);
 return structuredClone(original);
}
function start(day){
 if(!source)return structuredClone(sample);
 // Alleen onze eigen waarnemersbestanden. Dag 19 en 27 vallen na de
 // inschrijving en de eerste bekerloting. Bevries de rest van de markt.
 const a=deserialize(raw('before-'+season+'-'+(day===27?19:27)+'.v8.gz'));
 assert.equal(a.build,games.build);
 assert.equal(a.w.year,season);
 assert.ok(a.w.day<=day-7);
 return a.w;
}
const includes=(id,f)=>[f.h,f.a].includes(id);
function choose(w,t,day){
 w.day=day;
 // Vraagt een bestaand contract aan op de vrije markt. Geen garantiebod,
 // aanpassing van de clubkas of ondergrens voor de spelerskwaliteit.
 for(const p of w.free){
  if(p.injuredUntil>day||p.suspended20>day)continue;
  const deal=D.aiDeal(w,t,p,null,0);
  if(!deal)continue;
  const option=structuredClone(w),target=option.teams[t.id],player=option.free.find(x=>x.id===p.id);
  if(source){
   // Geen andere open biedingen afrekenen door de overgeslagen dagen.
   if(option.tenders28?.some(q=>q.id===player.id))continue;
   option.tenders28=[];
  }
  if(!M.hold28(option,target,{seller:null,p:player,fee:0,deal},true))continue;
  const due=M.decision42(option,'free',player.id);
  assert.ok(due>=day);
  option.day=due;
  M.resolve28(option);M.resolve28(option,true);
  if(!target.roster.some(x=>x.id===player.id))continue;
  assert.equal(Math.round(target.cash*1000),Math.round((t.cash-deal.fee)*1000));
  assert.ok(!option.free.some(x=>x.id===player.id));
  assert.deepEqual(Object.values(option.teams).filter(q=>q.roster.some(x=>x.id===player.id)).map(q=>q.id),[t.id]);
  assert.equal(player.week17,deal.weekly);
  assert.equal(option.moves,w.moves+1);
  assert.equal(option.free.length,w.free.length-1);
  return {option,day,due,deal,player};
 }
}
function check(w,id,fixture,starter){
 const f=w.fixtures.find(g=>g.id===fixture.id),club=w.teams[id],side=+(f.a===id);
 w.day=f.day;
 // Ook bij een reglementaire uitslag verstrijken de dagen sinds de
 // vorige afspraak. Scheid dat normale herstel van wedstrijdinspanning.
 for(const k of [f.h,f.a])C.recover(w,w.teams[k]);
 const available=club.roster.filter(p=>E.playable(w,club,p));
 const before=club.cash;
 const play=()=>[f.h,f.a].flatMap(k=>w.teams[k].roster.map(p=>[p.id,p.starts,p.life20?.gp,p.life20?.min,p.fit]));
 const baseline=play();
 const match=C.matchFor(w,f);
 assert.equal(available.length,starter?5:4);
 if(!starter){
  assert.equal(match.forfeit14.available[side],4);
  assert.equal(match.forfeit14.absent[side],true);
  assert.equal(match.forfeit14.absent[1-side],false);
  assert.equal(C.commitMatch(w,f,match.score,match.winner,match),true);
  assert.equal(f.winner,side?f.h:f.a);
  assert.ok(!f.stats&&!f.sales9&&!f.attendance&&!f.gate);
  assert.equal(club.cash,before);
  assert.deepEqual(play(),baseline);
 }else{
  assert.equal(match.phase,'aim');
  const starters=match.on[side].map(i=>match.teams[side].roster[i].id);
  assert.equal(new Set(starters).size,5);
  assert.ok(starters.includes(starter));
  const fifth=club.roster.find(p=>p.id===starter),played=fifth.life20?.min||0;
  C.simulateFixture(w,f,true);
  assert.ok(fifth.life20.min>played);
  assert.ok((fifth.starts||0)>0);
  assert.ok(f.stats&&f.sales9&&f.attendance);
  assert.equal(f.sales9.served+f.sales9.single,f.attendance);
  assert.equal(Math.round(f.gate*1000),f.sales9.single*f.sales9.price);
 }
 const money=[f.h,f.a].map(k=>w.teams[k].cash),end=play();
 assert.equal(C.commitMatch(w,f,match.score,match.winner,match),false);
 assert.deepEqual([f.h,f.a].map(k=>w.teams[k].cash),money);
 assert.deepEqual(play(),end);
 return [f.h,f.a,f.sc,f.attendance||0,Math.round((f.gate||0)*1000)];
}
function prepare(w,team,day,type){
 const t=Object.values(w.teams).find(x=>x.name.includes(team));
 assert.ok(t&&!t.pending22);
 const event=w.fixtures.find(g=>g.day===day&&g.type===type&&includes(t.id,g));
 if(source){
  assert.ok(event,'Geen echt duel gevonden voor '+team+' op dag '+day);
  const f=games.results.find(g=>g.id===event.id);
  assert.deepEqual([f.day,f.h,f.a,f.type],[event.day,event.h,event.a,event.type]);
  assert.equal(w.registered42,season);
  if(type==='league')assert.equal(event.code,t.country+'/'+t.division);
 }
 // Een ontbrekende loting wordt alleen als proefduel opgezet. Het is
 // geen bewering over de historische tegenstander of het programma.
 const rival=Object.values(w.teams).find(x=>x!==t&&x.country===t.country&&x.division===t.division);
 const f=event||K.fixture(w,day,t.id,rival.id,type,type==='cup'?t.country:t.country+'/'+t.division,1,type==='cup');
 const field=t.roster.filter(p=>E.playable(w,t,p));
 assert.ok(field.length>=5);
 for(const [i,p] of field.slice(4).entries())p[i%2?'suspended20':'injuredUntil']=day+1;
 return {t,f,event};
}
for(const [team,day,type] of [['FC Dordrecht',51,'cup'],['Roeselare',118,'league'],['Lommel',27,'league']]){
 // The archived sixth season has an actual transfer ban at Dordrecht.
 // Keep the free-signing tests in the opening and all three S2 copies.
 const embargo=source&&season===6&&team==='FC Dordrecht';
 const financing=source&&season===9&&team==='Lommel';
 const choice=embargo?'transferverbod en eigen speler terug':financing?
  'geen verbod, wel een betaaltoets en een eigen speler terug':'bestaande transfervrije vervanger vóór de aftrap of te laat';
 test('H-K05 · '+team+' · dag '+day+' · '+choice,()=>{
  // The earlier Roeselare desk could pay a replacement. Keep the
  // opening clubs and accounting history together, never top up cash.
  const earlier=!source&&team==='Roeselare';
  const w=earlier?earlierOpening():start(day);
  const {t,f,event}=prepare(w,team,day,type);
  if(earlier){
   const current=sample.teams[t.id];
   const squad=a=>a.roster.map(p=>[p.id,p.week17,p.contract]);
   assert.deepEqual(squad(t),squad(current));
   assert.ok(t.cash>current.cash);
  }
  if(financing){
   // The original fixture was played. Six absences only apply to the
   // two replay branches, both with the cash and contracts of day 19.
   const actual=games.results.find(x=>x.id===f.id);
   assert.deepEqual([actual.sc,actual.attendance,actual.gate],[[0,0],5238,28.763]);
   assert.equal(t.roster.length,10);
   assert.equal(t.cash,106.122);
   assert.equal(t.watch11.ban,false);
   assert.ok(M.permitBid11(w,t,0,0,0).ok);
   const before=()=>[t.cash,w.moves,t.roster.map(p=>p.id),w.free.map(p=>p.id)];
   const initial=before();
   assert.equal(choose(w,t,day-7),undefined);
   assert.equal(w.free.length,246);
   // Observe the actual funding test. Never substitute a positive
   // decision or alter the terms to manufacture a fifth starter.
   const funding=F.sustainableSigning,blocks={},reviews=[];
   try{
    F.sustainableSigning=(...args)=>{
     const result=funding(...args),assessment=F.signingAssessment49(...args);
     assert.equal(result,assessment.ok);
     if(!result)blocks[assessment.reason]=(blocks[assessment.reason]||0)+1;
     return result;
    };
    for(const years of [undefined,1,2,3,4]){
     const reasons={};
     for(const p of w.free){
      const report={};
      assert.equal(D.aiDeal(w,t,p,null,0,0,null,0,undefined,report,years),null);
      assert.ok(['budget','player','permit','wage'].includes(report.rejection));
      reasons[report.rejection]=(reasons[report.rejection]||0)+1;
     }
     reviews.push(reasons);
    }
   }finally{F.sustainableSigning=funding}
   assert.equal(Object.values(blocks).reduce((a,b)=>a+b,0),reviews.reduce((s,r)=>s+r.budget,0));
   assert.deepEqual(before(),initial);
   const fifth=t.roster.find(p=>p.injuredUntil===day+1);
   const lost=check(structuredClone(w),t.id,f,null);
   fifth.injuredUntil=day;
   const saved=check(w,t.id,f,fifth.id);
   assert.deepEqual([w.moves,...before().slice(2)],initial.slice(1));
   console.log({club:t.name,day,season,duel:f.id,build:games.build,fifth:fifth.name,reviews,blocks,lost,saved});
   return;
  }
  if(embargo){
   assert.ok(t.watch11?.ban);assert.equal(t.cash,0);
   assert.equal(t.roster.length,5);
   const fifth=t.roster.find(p=>p.injuredUntil===day+1);
   const before=()=>[t.cash,w.moves,t.roster.map(p=>p.id),w.free.map(p=>p.id)];
   const initial=before();
   assert.ok(fifth&&w.free.length);
   assert.equal(choose(w,t,day-7),undefined);
   const blocked=M.permitBid11(w,t,0,0,fifth.week17);
   assert.ok(!blocked.ok);assert.match(blocked.reason,/Transferverbod/);
   assert.deepEqual(before(),initial);
   const lost=check(structuredClone(w),t.id,f,null);
   fifth.injuredUntil=day;
   const saved=check(w,t.id,f,fifth.id);
   assert.equal(w.moves,initial[1]);
   assert.deepEqual(t.roster.map(p=>p.id),initial[2]);
   assert.deepEqual(w.free.map(p=>p.id),initial[3]);
   console.log({club:t.name,day,type,season,duel:f.id,build:games.build,fifth:fifth.name,lost,saved});
   return;
  }
  const trial=choose(w,t,day-7);
  assert.ok(trial,team+' · geen haalbaar contract');
  const {option,deal,due,player}=trial;
  assert.ok(due<day);
  const notYet=structuredClone(w);
  const lost=check(notYet,t.id,f,null);
  // Een afspraak na de wedstrijd mag de uitslag niet met terugwerkende
  // kracht omzetten. Laat de markt zelf bepalen of een ander akkoord lukt.
  const after=choose(notYet,notYet.teams[t.id],day+1);
  if(!source)assert.ok(after);
  if(after){
   const closed=after.option.fixtures.find(x=>x.id===f.id);
   assert.ok(after.due>day);
   assert.equal(closed.forfeit14.available[+(closed.a===t.id)],4);
   assert.deepEqual(closed.sc,lost[2]);
   assert.equal(C.commitMatch(after.option,closed,[1,0],0),false);
   assert.ok(!closed.stats&&!closed.sales9&&!closed.attendance);
  }
  const saved=check(structuredClone(option),t.id,f,player.id);
  const late=structuredClone(option);
  const fifth=late.teams[t.id].roster.find(p=>p.id===player.id);
  for(const reason of ['injuredUntil','suspended20']){
   fifth[reason]=day+1;
   assert.deepEqual(check(structuredClone(late),t.id,f,null),lost);
   fifth[reason]=day;
   assert.equal(C.shortage14({...late,day},late.fixtures.find(g=>g.id===f.id)),null);
  }
  console.log({club:t.name,day,type,season:w.year,duel:f.id,build:games?.build,opening:source?'waarneming':earlier?'eerdere clubs en looptijden':'actueel',fixture:event?'kalender':'proef',roster:t.roster.length,
   free:player.name,proposal:trial.day,due,fees:deal.fee,salary:deal.weekly,lost,saved,later:after&&[after.player.name,after.due]});
 });
}

// A fresh opening no longer funds a fifth player on this isolated
// calendar. Exercise the actual refusals as well as the match outcome.
if(!source)test('H-K05 · Roeselare · actuele kas, een ontoereikend budget en vier spelers op dag 118',()=>{
 const day=118,w=start(day),{t,f}=prepare(w,'Roeselare',day,'league');
 const before=()=>[t.cash,w.moves,t.roster.map(p=>p.id),w.free.map(p=>p.id)];
 const initial=before();
 assert.equal(choose(w,t,day-7),undefined);
 assert.deepEqual(before(),initial);
 const candidates=w.free.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day));
 const old=earlierOpening(),former=prepare(old,'Roeselare',day,'league').t;
 old.day=w.day;
 const counts={};
 let comparable;
 for(const p of candidates){
  const review={};
  assert.equal(D.aiDeal(w,t,p,null,0,0,null,0,undefined,review),null);
  const {rejection,proposedSigning,proposedWeekly}=review;
  assert.ok(rejection);
  counts[rejection]=(counts[rejection]||0)+1;
  if(comparable||rejection!=='budget'||proposedSigning!==0)continue;
  const prior=old.free.find(x=>x.id===p.id&&x.name===p.name);
  const offer=prior&&D.aiDeal(old,former,prior,null,0);
  if(offer&&offer.weekly===proposedWeekly&&offer.fee===0&&offer.years===review.duration)
   comparable={player:p.name,weekly:proposedWeekly,years:offer.years};
 }
 // A player would discuss the same wage and term with no signing fee
 // in either opening. Only the earlier budget allows this proposal.
 assert.ok(comparable);
 for(const tag of ['player','permit','budget'])assert.ok(counts[tag],tag);
 const lost=check(w,t.id,f,null);
 assert.deepEqual(before(),initial);
 console.log({club:t.name,day,opening:'actueel',kas:t.cash,eerdereKas:former.cash,afwijzingen:counts,comparable,lost});
});
