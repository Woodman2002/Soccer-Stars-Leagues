import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorClubwissels49} from './clubstart49.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {data_clubs:K,world_career:C,world_deals:D,world_player_dialogue:A,world_market:M,world_prices:P,world_incoming:I,
 world_coach_talk:Coach,world_recruitment:R,core_players:U,core_random:X}=await engine();
const sample=C.createWorld('c23',123),reload=w=>JSON.parse(JSON.stringify(w));
function owner(){
 const w=structuredClone(sample),t=w.teams.c0;
 t.owner20='Consortium';
 const ask=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,ask+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,ask);
 assert.equal(w.owner21.active,t.id);
 w.owner21.portfolio[t.id].since=w.year-1;
 return {w,t,desk:D.office42(w,t)};
}
function proposal(w,t,p,source=t,years=3,flags={}){
 return D.negotiate20(w,t,p,D.proposal(w,t,p,source,years,D.fitRole(t,p)),flags);
}
function rival(w,t,p){
 const buyer=w.teams.c1;buyer.cash=7925.013;
 const deal=proposal(w,buyer,p,t),fee=P.askingPrice(w,t,p,0,buyer);
 assert.ok(deal.willing);
 I.submit28(w,buyer,{p,seller:t,fee,deal});
 assert.equal(D.agent28(w,t,p).offers,1);
 return deal;
}
function opening(w,t,desk){
 const p=t.roster.find(a=>a.id==='plyrtrc-6');p.contract=1;
 const deal=rival(w,t,p),q=proposal(desk,t,p,t,4);
 const a=A.respond(desk,t,p,t.id,'offer',A.snapshot(q,D.euros17(.93*q.minimum)));
 assert.equal(a.phase,'wait');
 return {p,a,deal};
}
test('Speler kan vertrekken of blijven zonder de private rol en loonafspraak van de bieder door te geven',()=>{
 const w=C.createWorld('c0',123),t=w.teams.c0;
 const {p,deal}=opening(w,t,w);
 const msg=D.relations21.answer(w,t,p,'interest34');
 assert.ok(msg);
 assert.ok(!msg.includes(M.cash(deal.weekly)),msg);
 assert.ok(!msg.toLowerCase().includes(D.roles17[deal.role].toLowerCase()),msg);
});
test('Na verkoop van één procent mag het oude kantoor geen gespreksdossier meer lezen of wijzigen',()=>{
 const {w,t,desk}=owner(),{p,a}=opening(w,t,desk);
 assert.equal(A.find(desk,t,p,t.id),a);
 D.tradeOwner21(w,t,-1,0);
 assert.equal(D.ownerValue21(w,t).held,50);
 const before=JSON.stringify(t.playerTalk34);
 assert.equal(A.respond(desk,t,p,t.id,'pause')?.phase,undefined);
 assert.ok(!A.find(desk,t,p,t.id));
 assert.equal(JSON.stringify(t.playerTalk34),before);
 assert.ok(!t.playerTalk34);
 assert.ok(!C.calendarReplies(w,true).some(x=>x.id===p.id));
});
test('Afspraak bij de andere club blijft na laden zichtbaar, met één terugbelbericht en zonder verouderd alternatief',()=>{
 const {w,t,desk}=owner(),{p,a}=opening(w,t,desk);
 const calendar=C.calendarReplies(w,true).filter(x=>x.id===p.id);
 assert.deepEqual(calendar.map(x=>[x.kind,x.club,x.day,x.callback]),[['terms',t.id,a.until,a.next]]);
 assert.ok(S.validWorld(w));
 const z=reload(w),u=z.teams[t.id],player=u.roster.find(x=>x.id===p.id);
 z.teams.c1.insolvent22=true;
 z.day=a.next;
 assert.equal(D.agent28(z,u,player).offers,0);
 const n=z.news.length;
 A.day(z,u);A.day(z,u);
 const next=A.find(D.office42(z,u),u,player,u.id);
 assert.equal(next.phase,'counter');
 assert.match(next.reply,/vervallen/);
 assert.equal(z.news.length,n+1);
 assert.equal(z.news[0].office32,t.id);
 assert.equal(z.news[0].owner32,true);
 assert.ok(z.alert16);
});
for(const free of [false,true])test('Laatste reactiedag van de eigenaar werkt '+(free?'na ontslag':'naast een baan')+' met doorspoelen en hervatten',()=>{
 const {w,t,desk}=owner();
 w.day=30;delete w.invitation;
 if(free)assert.ok(Coach.dismissNow(w,'Bestuursbesluit'));
 const p=t.roster[0];p.contract=1;t.cash=8766.396;
 const q=proposal(desk,t,p,t,3,{goal28:12,appearance:4,europe28:31,title28:89,adjust:true,sign28:7,buyout:true,releasePrice28:9000});
 const a=A.respond(desk,t,p,t.id,'offer',A.snapshot(q,D.euros17(.93*q.minimum)),'bonus');
 assert.equal(a.phase,'counter');
 w.day=w.prepared=a.until-1;
 for(const f of w.fixtures)if(f.day<a.until)f.sc=[0,0];
 const z=reload(w);
 assert.ok(C.calendarReplies(z,true).some(x=>x.kind==='terms'&&x.club===t.id&&x.day===a.until));
 C.advance(z,{until:a.until+1});
 assert.equal(z.day,a.until);
 const u=z.teams[t.id],view=D.office42(z,u),player=u.roster.find(x=>x.id===p.id);
 assert.ok(C.calendarReplies(z).some(x=>x.id===p.id));
 const x=a.counter;
 assert.equal(A.respond(view,u,player,u.id,'offer',x).phase,'agreed');
 assert.ok(M.renew(view,p.id,x.years,x.role,x.weekly,x.flags));
 assert.ok(!C.calendarReplies(z).some(x=>x.id===p.id));
});
function competitor(w,id){
 const p=w.free.find(x=>x.id===id),t=w.teams.c0;
 assert.ok(p,id+' is bij deze start geen vrije speler');
 const deal=D.aiDeal(w,t,p,null,0);
 assert.ok(deal);
 assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal},true,[t.id,'c25','c35','c45']));
 return p;
}
// The reports are the two observed scouting records from the previous
// worker (dc6862b3…22d3c). Replay them as observations only. Prices,
// responses, alternatives, willingness and authority are calculated anew.
function previousReport(w,t,p){
 const [power,aim,mass,stamina]=({c0:[58,52,51,68],c47:[59,49,45,65]})[t.id];
 const r={...R.report9(w,t,p),power,aim,mass,stamina};
 return {...r,profile:U.shape24(r),week17:U.scale11(U.overall(r))};
}
// De clubwissels veranderen de vrije markt bij de start. Hieronder
// blijven de eerdere waarnemingen gekoppeld aan Hugo Romero.
const romero=voorClubwissels49(C,K,null);
assert.equal(romero.free.find(p=>p.id==='p1e9qbgk-0')?.name,'Hugo Romero');
test('De eigen waarneming kan de eerste reactie veranderen, ook bij exact hetzelfde andere bod',()=>{
 const base=structuredClone(romero);base.day=2;
 for(const previous of [true,false]){
  const w=reload(base),t=w.teams.c47,u=w.teams.c0,p=w.free.find(x=>x.id==='p1e9qbgk-0');
  const q=D.aiDeal(w,u,p,null,0,0,null,0,previous?previousReport(w,u,p):undefined);
  assert.ok(q&&M.hold28(w,u,{seller:null,p,fee:0,deal:q},true,[u.id,'c25','c35','c45']));
  const active=JSON.stringify(w.tenders28),cash=t.cash;
  const before=previousReport(w,t,p),now=R.report9(w,t,p),old={},current={};
  assert.notEqual(U.overall(before),U.overall(now));
  assert.equal(D.aiDeal(w,t,p,null,0,0,null,0,before,old),null);
  assert.equal(old.contact49?.phase,'wait');
  const d=D.aiDeal(w,t,p,null,0,0,null,0,undefined,current);
  assert.ok(d?.willing&&d.weekly>0&&d.weekly===d.opening42);
  assert.ok(!current.contact49&&!t.agentReply49);
  assert.equal(t.cash,cash);
  assert.equal(JSON.stringify(w.tenders28),active);
  assert.ok(w.free.includes(p));
  console.log('PSV',q.weekly,'Nottingham',U.overall(before),old.contact49.phase,U.overall(now),d.weekly);
 }
});
test('Een actuele terugbelafspraak kan na herladen slagen en bij dezelfde speler toch op het budget stuklopen',()=>{
 const w=structuredClone(romero);w.day=2;
 const p=competitor(w,'p1e9qbgk-0'),t=w.teams.c207,a={};
 assert.equal(D.aiDeal(w,t,p,null,0,0,null,0,undefined,a),null);
 assert.equal(a.contact49?.phase,'wait');
 A.remember49(t,a.contact49);
 for(const empty of [false,true]){
  const z=reload(w),u=z.teams[t.id],player=z.free.find(x=>x.id===p.id);
  z.day=a.contact49.next;
  if(empty)u.cash=0;
  assert.equal(R.responses42(z).get(t.id).filter(x=>x===player).length,1);
  const review={},q=D.aiDeal(z,u,player,null,0,0,null,0,undefined,review);
  if(empty){
   assert.equal(q,null);assert.equal(review.rejection,'budget');
  }else assert.ok(q?.willing&&q.weekly>0);
  assert.notEqual(review.contact49?.phase,'wait');
  A.day(z,u);
  assert.ok(!u.agentReply49);
  console.log('Genk',u.cash,review.rejection??q.weekly);
 }
});
test('Met de eerdere waarneming volgt de AI de beloofde reactie op. Alleen de echte onderhandeling bewaart de datum. Geld en beschikbaarheid blijven bepalend',()=>{
 const w=structuredClone(romero);w.day=2;
 const p=competitor(w,'p1e9qbgk-0'),t=w.teams.c47;
 const review={},report=previousReport(w,t,p);
 assert.equal(D.aiDeal(w,t,p,null,0,0,null,0,report,review),null);
 assert.ok(!t.agentReply49);
 assert.deepEqual(review.contact49,{id:p.id,boss:t.boss20.id,year:w.year,owner:'free',phase:'wait',next:3});
 A.remember49(t,review.contact49);A.remember49(t,review.contact49);
 assert.equal(t.agentReply49.length,1);
 assert.ok(!D.aiDeal(w,t,p,null,0));
 assert.ok(!R.responses42(w).get(t.id)?.includes(p));
 assert.ok(S.validWorld(w));
 for(const scenario of ['live','zero','arrears','mandate','gone','coach','invalid']){
  const z=reload(w),u=z.teams[t.id],player=z.free.find(x=>x.id===p.id);
  if(scenario==='invalid'){
   u.agentReply49[0].next=-1;assert.ok(!S.validWorld(z));continue;
  }
  z.day++;
  // A free player's first payment can be zero. A zero bank balance
  // alone is no veto when the wage fits and no debt is due today.
  if(['zero','arrears'].includes(scenario))u.cash=0;
  if(scenario==='arrears')u.salaryDue22=1;
  if(scenario==='mandate')u.policy21={...u.policy21,cap:0};
  if(scenario==='gone')z.free=z.free.filter(x=>x!==player);
  if(scenario==='coach')u.boss20.id+='-nieuw';
  const hints=new Map(),rows=R.responses42(z,false,hints).get(u.id)||[];
  assert.ok(!hints.get(u.id)?.has(player));
  if(['gone','coach'].includes(scenario))assert.ok(!rows.includes(player));
  else{
   assert.equal(rows.filter(x=>x===player).length,1);
   const feedback={},deal=D.aiDeal(z,u,player,null,0,0,null,0,report,feedback);
   if(scenario==='live'||scenario==='zero'){
    assert.ok(deal?.weekly>0);assert.equal(deal.fee,0);
    console.log('Nottingham na beraad',scenario,deal.opening42,deal.weekly);
   }else{
    assert.equal(deal,null);
    assert.equal(feedback.rejection,scenario==='arrears'?'permit':'owner');
   }
  }
  A.day(z,u);
  assert.ok(!u.agentReply49);
  assert.ok(!R.responses42(z).get(u.id)?.includes(player));
 }
});
for(const [opening,first] of [[romero,'p1e9qbgk-0'],[C.createWorld(null,23901),'p1rgw0vq-0']]){
test(first+' · De dagelijkse werving legt echte terugbelafspraken vast, ook op een beslisdag. Afwijzen blijft mogelijk',()=>{
 const w=structuredClone(opening);w.day=2;
 const ids=[first,'pwnc13l-0'];
 for(const id of ids)competitor(w,id);
 const recruiting=z=>R.recruitBetweenSeasons(z,X.random(X.hash([z.seed,z.year,z.day,'transfers'].join('/'))),true);
 recruiting(w);
 D.relations21.day(w);
 const agreed=Object.values(w.teams).flatMap(t=>(t.agentReply49||[]).filter(a=>a.phase==='wait').map(a=>[t.id,a]));
 const due=agreed.filter(([,a])=>ids.includes(a.id)&&a.next===M.decision42(w,a.owner,a.id));
 assert.ok(due.length);
 const blocked=Object.values(w.teams).flatMap(t=>(t.agentReply49||[]).filter(a=>a.phase==='closed').map(a=>[t.id,a]));
 assert.ok(blocked.some(([,a])=>a.next>w.day));
 const z=reload(w);z.day++;
 const calls=R.responses42(z),asked=new Set(),ai=D.aiDeal;
 for(const [club,a] of agreed)assert.equal(calls.get(club).filter(p=>p.id===a.id).length,1);
 // Observe only. The original routines determine whether to continue and
 // whether a fresh quote, role and price fit this club's current decision.
 D.aiDeal=(wh,t,p,...args)=>{
  const result=ai(wh,t,p,...args);
  if(agreed.some(([club,a])=>club===t.id&&a.id===p.id)){
   asked.add(t.id+'/'+p.id);assert.notEqual(args[6]?.contact49?.phase,'wait');
  }
  return result;
 };
 try{recruiting(z)}finally{D.aiDeal=ai}
 D.relations21.day(z);
 assert.ok(due.some(([club,a])=>asked.has(club+'/'+a.id)));
 for(const [club,a] of agreed)
  assert.ok(!z.teams[club].agentReply49?.some(x=>x.id===a.id&&x.next===a.next));
 console.log('Terugbelafspraken',agreed.length,'opnieuw beoordeeld',asked.size,'afkoelperioden',blocked.length);
});
}
test('Een later bod op dezelfde vrije speler schuift de laatste dag van het gesprek naar voren, ook na laden',()=>{
 const w=voorClubwissels49(C,K,'c47');w.day=2;
 const t=w.teams.c47,p=w.free.find(x=>x.id==='p1e9qbgk-0');
 const first=proposal(w,t,p,null);
 assert.ok(first.willing);
 const a=A.respond(w,t,p,'free','offer',A.snapshot(first,first.weekly));
 assert.equal(a.phase,'agreed');
 assert.equal(C.calendarReplies(w,true).find(x=>x.id===p.id).day,a.until);
 competitor(w,p.id);
 const due=M.decision42(w,'free',p.id);
 assert.ok(due>w.day&&due<a.until);
 const z=reload(w);z.day=due-1;
 const last=C.calendarReplies(z).find(x=>x.id===p.id);
 assert.equal(last?.day,A.limit42(z,'free',p.id));
 assert.equal(last?.day,due-1);
 assert.equal(last?.club,t.id);
});
test('Na beraad volgt een antwoord. Hetzelfde voorstel zet de zaakwaarnemer niet opnieuw aan het wachten',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,b=w.teams.c1;
 const p=t.roster.find(a=>a.id==='p118eqif-2');
 p.contract=1;b.cash=1e5;
 const fee=P.askingPrice(w,t,p,0,b),deal=proposal(w,b,p,t);
 assert.ok(deal.willing);
 deal.weekly=D.euros17(1.5*deal.weekly);
 I.submit28(w,b,{seller:t,p,fee,deal});
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,p.mood17.role),{});
 const a=A.respond(w,t,p,t.id,'offer',A.snapshot(q,q.weekly));
 assert.equal(a.phase,'wait');assert.equal(a.next,w.day+1);
 assert.ok(!a.counter);
 const z=reload(w),u=z.teams[t.id],player=u.roster.find(x=>x.id===p.id);
 z.day=a.next;
 A.day(z,u);
 const reply=A.find(z,u,player,u.id);
 assert.equal(reply.phase,'counter');
 assert.match(reply.reply,/voorkeur aan het andere aanbod/);
 assert.equal(A.respond(z,u,player,u.id,'offer',reply.offer).phase,'counter');
 assert.equal(reply.next,z.day);
 assert.match(reply.reply,/voorkeur aan het andere aanbod/);
 assert.ok(!reply.reply.includes(M.cash(deal.weekly)));
});
