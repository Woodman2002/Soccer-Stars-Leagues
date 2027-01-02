import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {C,D,Y,office,academy} from './balie31.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const sample=C.createWorld('c23',23901);
function school(kind){
 let w,t;
 if(kind==='club'){
  w=structuredClone(sample);w.day=1;C.academy14.open(w);t=w.teams.c95;
 }else{
  ({w,t}=office());
  if(kind==='trainer')assert.ok(Y.delegate42(w,t,true));
 }
 const p=Y.list(w,t).find(x=>x.id==='p1gmrbub-1');t.cash=2479;
 return {w,t,p};
}
test('Eenzelfde eerste profcontract bij eigenaar, gemachtigde trainer en zelfstandig bestuurde club',()=>{
 for(const pay of [5.75,.001]){
  const final=[];
  for(const kind of ['eigenaar','trainer','club']){
   const {w,t,p}=school(kind),ai=kind!=='eigenaar';
   const desk=ai?w:D.office42(w,t);
   assert.equal(Y.authorized42(w,t,t),ai);
   const request=Y.ask(w,t,t,p,pay,2);
   const before=t.cash;
   assert.equal(Y.offer(desk,t,t,p,pay,2,ai),'');
   if(p.race29){
    const row=p.race29.offers[0];
    assert.equal(row.owner42,ai?undefined:true);
    assert.equal(row.coach42,kind==='trainer'?t.boss20.id:undefined);
    assert.equal(Y.approval42(w,t,row),false);
    w.day=p.race29.due;
    Y.conclude(w,t,p);
   }
   const signed=t.roster.includes(p);
   assert.equal(signed,pay===5.75);
   assert.equal(signed,request.accept);
   if(signed){
    assert.equal(p.role42.by,kind==='eigenaar'?'Eigenaar':t.boss20.name);
    assert.equal(p.role42.coach,t.boss20.id);
   }
   assert.equal(t.cash,before-(signed?request.fee:0));
   assert.equal(Y.list(w,t).includes(p),!signed);
   assert.equal(t.roster.filter(x=>x.id===p.id).length,Number(signed));
   assert.ok(S.validWorld(w));
   final.push([p.name,w.day,t.cash,p.contract,p.week17,p.school29?.[4],t.flows?.academyFee29||0,w.youth]);
  }
  assert.deepEqual(final[0],final[1]);assert.deepEqual(final[0],final[2]);
  console.log(pay,final[0]);
 }
});
function sell(w,t){
 // Isolate the legal holding period, keeping this year's cohort unchanged.
 w.owner21.portfolio[t.id].since--;
 const msg=D.tradeOwner21(w,t,-1,0);assert.equal(w.owner21.active,null,msg);
}
test('Verkoop kan een ingetrokken jeugdvoorstel niet veranderen in toestemming van de nieuwe directie',async()=>{
 for(const path of ['ingetrokken','onderbroken','verlies mandaat']){
  const {w,t,p,desk}=academy(),cash=t.cash;
  if(path!=='verlies mandaat')assert.ok(Y.delegate42(w,t,false));
  if(path==='onderbroken')assert.ok(Y.pending42(w,t,p));
  assert.ok(S.validWorld(w));
  sell(w,t);
  assert.equal(Y.authorized42(desk,t,t),false);
  assert.match(Y.offer(desk,t,t,p,5.75,2,true),/bevoegdheid/);
  assert.ok(S.validWorld(w),'Overname moet ook tijdens een onderbroken jeugdbeslissing op te slaan zijn');
  const copy=await restore(w),club=copy.teams[t.id],prospect=Y.list(copy,club).find(a=>a.id===p.id);
  if(copy.youthReply42)Y.finishReplies42(copy);
  if(prospect.race29)Y.conclude(copy,club,prospect);
  assert.ok(!club.roster.includes(prospect));
  assert.equal(club.cash,cash);
  assert.ok(!prospect.race29?.offers?.some(a=>a.club===club.id));
  assert.ok(!copy.youthReply42?.some(([,id])=>id===p.id));
  assert.ok(S.validWorld(copy));
 }
});
test('Een door de eigenaar goedgekeurd voorstel houdt na verkoop zijn voorwaarden tot de speler beslist',()=>{
 const {w,t,p}=school('eigenaar'),cash=t.cash;
 assert.equal(Y.offer(D.office42(w,t),t,t,p,5.75,2),'');
 const {weekly,years,fee}=p.race29.offers[0];
 sell(w,t);
 w.day=p.race29.due;
 assert.ok(Y.conclude(w,t,p));assert.ok(t.roster.includes(p));
 assert.equal(p.week17,weekly);assert.equal(p.contract,years);assert.equal(t.cash,cash-fee);
 assert.equal(p.role42.by,'Eigenaar');assert.equal(p.role42.coach,t.boss20.id);
 assert.ok(S.validWorld(w));
});
test('Na verkoop heeft een gewijzigd jeugdbod geen oude handtekening van de eigenaar',async()=>{
 const {w,t,p}=school('eigenaar'),cash=t.cash;
 assert.equal(Y.offer(D.office42(w,t),t,t,p,5.75,2),'');
 const due=p.race29.due;
 sell(w,t);
 assert.equal(Y.offer(w,t,t,p,5.80,2,true),'');
 const row=p.race29.offers[0];
 assert.equal(row.weekly,5.80);assert.equal(row.owner42,undefined);
 assert.ok(p.race29.due<=due);
 const copy=await restore(w),club=copy.teams[t.id],player=Y.list(copy,club).find(x=>x.id===p.id);
 copy.day=player.race29.due;
 assert.ok(Y.conclude(copy,club,player));
 assert.equal(player.week17,row.weekly);assert.equal(club.cash,cash-row.fee);
 assert.equal(player.role42.by,club.boss20.name);assert.equal(player.role42.coach,club.boss20.id);
 assert.ok(S.validWorld(copy));
});
test('Beslisser blijft herleidbaar na hervatten, ook zonder rolkenmerk in een oudere offerte',async()=>{
 for(const route of ['oud','verkocht','trainer']){
  const {w,t,p}=school(route==='trainer'?'trainer':'eigenaar');
  const trainer=route==='trainer';
  assert.equal(Y.offer(trainer?w:D.office42(w,t),t,t,p,5.75,2,trainer),'');
  const bid=p.race29.offers[0];
  if(trainer){
   bid.byOwner49=true;
   assert.equal(S.validWorld(w),false,'Een mandaat is geen persoonlijke beslissing van de eigenaar.');
   delete bid.byOwner49;
  }else if(route==='oud')delete bid.byOwner49;
  else sell(w,t);
  assert.ok(S.validWorld(w));
  const copy=await restore(w),club=copy.teams[t.id],player=Y.list(copy,club).find(x=>x.id===p.id);
  copy.day=player.race29.due;
  assert.ok(Y.conclude(copy,club,player));
  const by=trainer?club.boss20.name:'Eigenaar';
  assert.equal(player.role42.by,by);assert.equal(player.role42.coach,club.boss20.id);
  const reopened=await restore(copy),signed=reopened.teams[t.id].roster.find(x=>x.id===p.id);
  assert.deepEqual(signed.role42,player.role42);
  assert.equal(reopened.teams[t.id].cash,t.cash-bid.fee);
 }
});
test('Op de slotdag doorspoelen zonder mandaat veroorzaakt geen handtekening of afwijzing door de speler',async()=>{
 const {w,t,p}=school('trainer');w.day=26;
 assert.equal(Y.offer(w,t,t,p,5.75,2,true),'');assert.equal(p.race29.due,26);
 assert.ok(Y.delegate42(w,t,false));assert.ok(Y.pending42(w,t,p));
 assert.ok(S.validWorld(w));w.prepared=w.day;
 const copy=await restore(w),club=copy.teams[t.id],prospect=Y.list(copy,club).find(a=>a.id===p.id);
 const cash=club.cash;
 C.advance(copy,{until:26,stop:false});
 assert.equal(copy.day,27);assert.ok(!club.roster.includes(prospect));assert.ok(!prospect.race29);
 assert.equal(club.cash,cash);
 assert.equal(prospect.refusals44?.[t.id+'/2'],undefined);assert.equal(prospect.declined29,undefined);
 const note=copy.news.find(n=>n.msg?.includes(p.name));
 assert.match(note?.msg,/niet (bevestigd|goedgekeurd)/);
 assert.ok(S.validWorld(copy));
});
test('Bij een tweede aanbieder blijven zijn prijs, beslisdag en de keuze van de speler na verkoop geldig',async()=>{
 const {w,t,p}=academy(),bidder=w.teams.c98;
 bidder.cash=1720;
 const due=p.race29.due;
 assert.equal(Y.offer(w,bidder,t,p,7.5,2,true),'');
 assert.ok(Y.delegate42(w,t,false));
 assert.ok(Y.pending42(w,t,p));
 const rival=structuredClone(p.race29.offers.find(x=>x.club===bidder.id));
 assert.ok(rival);
 sell(w,t);
 assert.ok(S.validWorld(w));assert.equal(p.race29.due,due);
 assert.deepEqual(p.race29.offers,[rival]);
 const copy=await restore(w),buyer=copy.teams[bidder.id],origin=copy.teams[t.id];
 const candidate=Y.list(copy,origin).find(x=>x.id===p.id);
 const cash=buyer.cash,former=origin.cash;
 Y.finishReplies42(copy);
 assert.equal(candidate.race29,undefined);
 assert.ok(buyer.roster.includes(candidate));assert.equal(candidate.week17,rival.weekly);
 assert.equal(buyer.cash,cash-rival.fee);assert.equal(origin.cash,former);
 assert.ok(S.validWorld(copy));
});
