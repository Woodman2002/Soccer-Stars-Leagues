// Huur bij twee gegadigden. De oorspronkelijke meting draait uitsluitend met 329f5983.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const hash=createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const slot=['slot','slotzomer'].includes(process.argv[2]);
if(slot)assert.equal(hash,'7a57192ce45c0c5412926ff049d9ca83e69a138fcffb92c146b153df30ff7ffc');
else assert.equal(hash,'329f59832f795bb0767ba4c7b09cac03265508d67fdb73413bb08c03f566453c');
const {world_career:C,world_market:M,world_loans:L,world_recruitment:R,world_deals:D,core_players:Q}=await engine();
const t0='c239',pid='p1hc5jsr-8',seed=23901;
const start=C.createWorld(t0,seed);
const at=(w,t=t0,id=pid)=>w.teams[t].roster.find(p=>p.id===id);
const contacts=(...ids)=>({seen:new Set(ids),discussed:new Set(ids),choices:[],pledged:new Set(),held:0,heldPay:0});


const clone=structuredClone;
function location(w,id){
 const clubs=Object.values(w.teams).filter(t=>t.roster.some(p=>p.id===id));
 assert.equal(clubs.length,1);
 return clubs[0].name;
}
function offer(w,x){
 const {p,t,buyer,share,fee,pact,player,ownerScore,score}=x;
 const {goal,rights,refund42,cause42,penalty42}=pact;
 return {player:p.name,from:t.name,to:buyer.name,fee,share,goal,rights,refund42,cause42,penalty42,option:x.option??null,
   week:Q.wage(p),salaryRelief:Math.round(1000*share*Q.wage(p)*52*L.remaining42(w,p)),
   playerScore:player,ownerScore,tenantScore:score};
}


function checkAnswer(w,r,office=w){
 const buyer=w.teams[r.buyer],owner=w.teams[r.owner],cash=[buyer.cash,owner.cash];
 assert(!L.replyRequest49(office,{...r,fee:r.fee+1},true).ok);
 assert(L.replyRequest49(office,r,true).ok);
 const p=at(w,r.buyer,r.id),l=p?.loan;
 assert(l);
 assert.deepEqual([l.fee,l.share,l.pact27.goal,l.owner],[r.fee,r.share,r.goal,r.owner]);
 assert.equal(location(w,r.id),buyer.name);
 assert.equal(L.requests49(office).filter(x=>x.id===r.id).length,0);
 assert(!L.replyRequest49(office,r,true).ok);
 const diff=[buyer.cash-cash[0],owner.cash-cash[1]].map(x=>Math.round(x*1000));
 assert.deepEqual(diff,[-1000*r.fee,1000*r.fee]);
 return {buyer:buyer.name,day:w.day,fee:r.fee,share:r.share,goal:r.goal,cashDelta:diff};
}
// Alleen de vooraf besproken namen worden meegegeven, nooit bedragen, wil of rangorde.
function simultaneous(){
 const alt='plfhgyl-8',a='c49',b='c78';
 const round=human=>{
  const w=clone(start),turns=[],original=L.matches42;
  if(!human)w.unemployed20=true;
  const buyer=x=>w.teams[x];
  for(const id of [a,b])assert(R.known42(w,buyer(id),at(w),buyer(t0)));
  const listed=D.loanSearch42(w).offers.map(x=>x.p.id);
  assert(listed.includes(alt)&&!listed.includes(pid));
  assert.equal(!!D.controls42(w,t0),human);
  L.matches42=(w,lists)=>{
   const win=original(w,lists);
   assert.deepEqual(original(w,lists.map(xs=>[...xs].reverse()).reverse()),win);
   turns.push({bids:lists.flat().map(x=>offer(w,x)),winners:win.map(x=>x.buyer.name)});
   return win;
  };
  D.rent20(w,new Map([[buyer(b),contacts(pid,alt)],[buyer(a),contacts(pid)]]));
  L.matches42=original;
  return {w,turns};
 };
 const auto=round(false),human=round(true);
 assert.deepEqual(auto.turns[0],human.turns[0]);
 assert.equal(auto.turns.length,2);assert.equal(human.turns.length,2);
 const [first,second,third]=auto.turns[0].bids;
 assert(first.playerScore>second.playerScore&&first.ownerScore>second.ownerScore);
 assert(second.tenantScore>third.tenantScore&&third.tenantScore>0);
 const where=w=>[location(w,pid),location(w,alt)];
 assert.deepEqual(where(auto.w),[first.to,second.to]);
 const signed=at(auto.w,b,alt).loan;
 assert.deepEqual([signed.fee,signed.share,signed.pact27.goal],[99,0,72]);
 const requests=L.requests49(human.w);
 assert.deepEqual(requests.map(r=>[r.buyer,r.fee,r.share,r.goal,r.until]),[[a,269,.5,82,7],[b,330,.5,72,7]]);
 const choices=requests.map(r=>{
  const v=clone(human.w),proof=checkAnswer(v,r);
  assert(!L.replyRequest49(v,requests.find(x=>x!==r),true).ok);
  assert.equal(location(v,alt),third.from);
  return {...proof,location:where(v)};
 });
 const direct=clone(start);
 direct.club=b;
 const {rights,goal,refund42,cause42,penalty42,share}=requests[1];
 assert(L.borrow(direct,t0,pid,share,false,{rights,goal,refund42,cause42,penalty42}));
 const lease=at(direct,b).loan;
 assert.deepEqual([lease.fee,lease.share,lease.pact27.goal],[330,.5,72]);
 D.rent20(direct,new Map([[direct.teams[a],contacts(pid)]]));
 assert.equal(location(direct,pid),second.to);
 return {first:human.turns[0],autoSecond:auto.turns[1],humanSecond:human.turns[1],auto:where(auto.w),open:where(human.w),choices,
  direct:{fee:lease.fee,share:lease.share,goal:lease.pact27.goal,location:where(direct)}};
}


// In de echte kalender krijgt een huurder op elke dag één bekende naam.
// De spiegel zet alleen tijdens de eerste afhandeling de verhuurder op automatisch.
function delayed(inspect=null){
 const w=clone(start);w.exact=true;w.perHalf=20;
 const settle=D.rent20,match=L.matches42;
 const trace=[],results={trace},live=w=>L.requests49(w).filter(x=>x.id===pid);
 const prep=(world,d)=>{
  C.advance(world,{until:d,arrive:d,stop:false});
  assert.equal(world.day,d);assert.equal(world.prepared,d);
 };
 D.rent20=(w,orders)=>{
  const t=w.teams[t0],b=w.teams[['c49','c78'][w.day]];
  assert(!orders.has(b));
  if(at(w))assert(R.known42(w,b,at(w),t));
  orders.set(b,contacts(pid));
  if(inspect&&w.day===1)inspect(clone({w,orders}));
  const process=(w,orders,role)=>{
   L.matches42=(w,lists)=>{
    const won=match(w,lists);
    for(const x of won)if(x.p.id===pid)trace.push({day:w.day,role,...offer(w,x)});
    return won;
   };
   settle(w,orders);
   L.matches42=match;
  };
  if(!w.day){
   const {w:v,orders:copy}=clone({w,orders});
   v.unemployed20=true;
   process(v,copy,'AI');
   results.auto=location(v,pid);
  }
  process(w,orders,'mens');
 };
 prep(w,0);
 assert.equal(results.auto,'Fulham');
 const [r]=live(w);
 assert.deepEqual([r.buyer,r.fee,r.goal,r.share,r.until],['c49',583,82,0,7]);
 assert.deepEqual({...trace[0],role:'mens'},trace[1]);
 const before=clone(w);
 results.now=checkAnswer(before,r);
 prep(w,1);
 const bids=live(w);assert.deepEqual(bids[0],r);
 assert.deepEqual(bids.map(r=>[r.buyer,r.day,r.until,r.fee,r.share,r.goal]),[['c49',0,7,583,0,82],['c78',1,8,639,0,72]]);
 results.offers=bids;
 results.wait=bids.map(r=>checkAnswer(clone(w),r));
 prep(before,1);
 assert.equal(live(before).length,0);
 results.afterImmediate=location(before,pid);
 assert.equal(results.afterImmediate,'Fulham');
 D.rent20=settle;
 return results;
}


// Zoeken naar een mogelijk gemiste tweede keuze vlak voor de sluiting.
// Alleen deze gevoeligheidsproef selecteert de twee contacten achteraf.
function deadline(w,orders,settle){
 const s=clone(w),t=s.teams[t0],p=at(s);
 const alternatives=[];
 R.withViews14(s,()=>{
  const search=D.loanSearch42(s);
  for(const buyer of Object.values(s.teams)){
   if(buyer===t||orders.has(w.teams[buyer.id])||!R.known42(s,buyer,p,t))continue;
   const depth=R.bidDepth44(s,buyer,R.view14(s,buyer)),need=R.recruitmentNeed(buyer,depth);
   const get=(...ids)=>search.shortlist(buyer,depth,need,contacts(...ids));
   const bid=get(pid)[0];
   if(bid)alternatives.push({buyer,bid,value:bid.player+bid.ownerScore,get});
  }
 });
 alternatives.sort((a,b)=>b.value-a.value);
 const lead=alternatives[0];
 if(!lead)return null;
 for(const {buyer,get} of alternatives.slice(1)){
  const offered=D.loanSearch42(s).offers;
  const alt=R.withViews14(s,()=>offered.find(({t:parent,p:q})=>{
   if([t,lead.buyer,buyer].includes(parent)||Q.overall(q)<70) return false;
   const [one,two]=get(pid,q.id);
   return one?.p.id===pid&&two?.p===q;
  }));
  if(!alt)continue;
  const id=alt.p.id;
  const run=managed=>{
   const v=clone(s),log=[];
   if(!managed)v.unemployed20=true;
   const orig=L.matches42;
   L.matches42=(v,lists)=>{
    const best=orig(v,lists);
    log.push(lists.flat().map(x=>offer(v,x)));
    return best;
   };
   settle(v,new Map([[v.teams[lead.buyer.id],contacts(pid)],[v.teams[buyer.id],contacts(pid,id)]]));
   L.matches42=orig;
   const requests=L.requests49(v,true).filter(r=>r.id===pid);
   if(managed){
    const r=requests.find(r=>r.buyer===lead.buyer.id);
    if(!r||!L.replyRequest49(v,r,true).ok)return null;
   }
   return {destinations:[location(v,pid),location(v,id)],requests,log};
  };
  const ai=run(false),human=run(true);
  if(!human||human.requests.length!==2||human.requests.some(r=>r.until!==26))continue;
  if(JSON.stringify(ai.log[0])!==JSON.stringify(human.log[0]))continue;
  if(ai.destinations[0]!==lead.buyer.name||human.destinations[0]!==lead.buyer.name||
   ai.destinations[1]!==buyer.name||human.destinations[1]!==alt.t.name)continue;
  return {day:s.day,knownBidders:alternatives.length,first:lead.buyer.name,other:buyer.name,
    alternative:alt.p.name,id,closing:!M.windowOpen({day:s.day+1}),
    offers:ai.log[0],ai:ai.destinations,human:human.destinations,requests:human.requests};
 }
 return null;
}


function natural(closing=null){
 const w=structuredClone(start);
 w.exact=true;w.perHalf=20;
 assert(L.advertise49(w,pid,true));
 const requests=new Map(),duels=[],result={requests:[],duels};
 const settle=D.rent20,match=L.matches42;
 const observe=(w,lists)=>{
  const selected=match(w,lists),choices=lists.map(xs=>xs[0]);
  for(const best of selected){
   const rivals=choices.filter(x=>x.p===best.p);
   if(rivals.length>1)duels.push({day:w.day,name:best.p.name,id:best.p.id,owner:best.t.name,
      winner:best.buyer.name,rivals:rivals.map(x=>offer(w,x))});
  }
  return selected;
 };
 L.matches42=observe;
 D.rent20=(w,orders)=>{
  if(!closing&&w.day===26){L.matches42=match;result.deadline=deadline(w,orders,settle);L.matches42=observe;}
  if(w.day!==20)return settle(w,orders);
  const t=w.teams.c71,p=t.roster.find(p=>p.name==='Damian Malinowski');
  const listed=D.loanSearch42(w).offers.some(x=>x.p===p);
  const known=['c108','c172'].map(id=>[w.teams[id].name,R.known42(w,w.teams[id],p,t),orders.get(w.teams[id]).discussed.has(p.id)]);
  result.orders={listed,known,orders:orders.size,ownerBids:orders.has(t)};
  const {w:v,orders:originals}=structuredClone({w,orders});
  settle(w,orders);
  assert(!v.owner21?.active);
  (v.owner21??={}).active=t.id;
  const office=D.office42(v,v.teams[t.id]);
  if(listed)assert(L.advertise49(office,p.id,true));
  const trace=[];
  L.matches42=(w,lists)=>{
   const win=match(w,lists);
   for(const set of lists)for(const x of set)if(x.p.id===p.id)trace.push(offer(w,x));
   return win;
  };
  settle(v,originals);
  L.matches42=observe;
  const rr=L.requests49(office).filter(r=>r.id===p.id);
  result.auto=location(w,p.id);
  result.human={trace,requested:rr.map(r=>v.teams[r.buyer].name),answers:[]};
  for(const r of rr){
   const q=structuredClone(v),desk=D.office42(q,q.teams[t.id]);
   result.human.answers.push(checkAnswer(q,r,desk));
  }
  assert(!listed&&known.every(([,f,g])=>f&&g));
  assert.deepEqual(result.human.requested,['Real Sociedad','Monaco']);
  assert.deepEqual(trace.slice(0,2),duels.find(x=>x.id===p.id).rivals);
  assert.equal(result.auto,'Real Sociedad');
 };
 while(w.day<27){
  const d=w.day;
  if(closing&&d===26){
   const regular=D.rent20;
   D.rent20=settle;L.matches42=match;
   result.lastDay=closing(clone(w));
   D.rent20=regular;
   L.matches42=observe;
  }
  C.advance(w,{until:d,stop:false});assert.equal(w.day,d+1);
  for(const r of L.requests49(w,true))requests.set([r.id,r.buyer,r.day].join('/'),r);
 }
 D.rent20=settle;L.matches42=match;
 result.requests=[...requests.values()];
 assert.deepEqual(result.requests.map(r=>[r.buyer,r.day,r.until]),[['c176',15,20]]);
 return result;
}


// In dezelfde dagstand alleen de afhandeling van de huurvergelijking wisselen.
// De referentie is de laatste bewaarde worker vóór de nieuwe beslisrondes.
const previousHash='5754cbaf8eeb40ea87b7ee444b1f75a64530dceff54105834da598485f735085';
const current={D,L,R,settle:D.rent20};
async function before(){
 const site=process.env.SSL_SITE||'dist/site';
 const old=process.env.SSL_BEFORE;
 assert(old,'Stel SSL_BEFORE in op de site met worker 5754cbaf.');
 assert.equal(createHash('sha256').update(file(old+'/world/game-worker.js')).digest('hex'),previousHash);
 process.env.SSL_SITE=old;
 try{
  const {world_deals:D,world_loans:L,world_recruitment:R}=await engine();
  return {D,L,R,settle:D.rent20};
 }finally{process.env.SSL_SITE=site}
}
function monitor(api,w,orders,ids){
 const logged=[],match=api.L.matches42;
 api.L.matches42=(w,lists)=>{
  const winners=match(w,lists);
  const records=lists.flat().filter(x=>ids.includes(x.p.id)).map(x=>({...offer(w,x),won:winners.includes(x),standby:x.pact.standby}));
  if(records.length)logged.push(records);
  return winners;
 };
 try{api.settle(w,orders)}finally{api.L.matches42=match}
 return logged;
}
function slotCase(w,orders,api,managed,a,b,other,third=null){
 if(!managed)w.unemployed20=true;
 const known=id=>api.R.known42(w,w.teams[id],at(w),w.teams[t0]);
 assert(known(a)&&known(b));
 for(const id of [a,b,...(third?[third]:[])])assert(!orders.has(w.teams[id]));
 orders.set(w.teams[a],contacts(pid));
 orders.set(w.teams[b],other?contacts(pid,other):contacts(pid));
 if(third)orders.set(w.teams[third],contacts(pid,other));
 const rounds=monitor(api,w,orders,[pid,other]);
 const requests=api.L.requests49(w).filter(r=>r.id===pid);
 const destinations=()=>[location(w,pid),...(other?[location(w,other)]:[])];
 const initial=destinations();
 if(managed){
  const best=requests.find(r=>r.buyer===a);
  assert(best&&api.L.replyRequest49(w,best,true).ok);
  for(const r of requests)assert(!api.L.replyRequest49(w,r,true).ok);
 }
 return {rounds,requests:requests.map(r=>[r.buyer,r.day,r.until]),initial,final:destinations()};
}
function mirrored(w,orders,older,a,b,other,third=null){
 const run=(api,managed)=>{
  const {w:v,orders:copy}=clone({w,orders});
  return slotCase(v,copy,api,managed,a,b,other,third);
 };
 const automatic=run(current,false),human=run(current,true),former=run(older,true);
 assert.deepEqual(human.rounds[0],former.rounds[0]);
 assert.deepEqual(human.final,automatic.final);
 return {automatic,human,former};
}
function liveClosing(w,earlier){
 const a='c49',b='c173',other='p14a20eg-7';
 const regular=D.rent20;
 let comparison;
 D.rent20=(w,orders)=>{
  assert.equal(w.day,26);
  comparison=mirrored(w,orders,earlier,a,b,other);
  // Een trainer ziet op deze dag mogelijk een lopend bod op een teamgenoot.
  // Een werkloos gemaakte trainer heeft geen actieve inbox meer.
  const source=clone(w),t=source.teams[t0];
  const view=()=>{
   const d=R.view14(source,t),p=at(source);
   const {needNow}=L.review42(source,t,source.teams[a],p).pathway;
   return {pressure:d.pressure,future:d.future,needNow,loss:d.loss};
  };
  const names=[source.incoming,...source.inbox28||[]].filter(x=>x&&x.until>=source.day&&x.owner===t.id)
    .map(x=>[x.id,at(source,t0,x.id)?.name,x.until]);
  const active=view();
  source.unemployed20=true;
  const unemployed=view();
  delete source.unemployed20;source.incoming=null;source.inbox28=[];
  const empty=view();
  const cleared=slotCase(source,clone(new Map()),current,true,a,b,other);
  comparison.visibility={names,active,unemployed,empty,cleared:cleared.rounds[0]};
  const human=comparison.human,auto=comparison.automatic;
  const terms=xs=>xs.map(({ownerScore,standby,...rest})=>rest);
  assert.deepEqual(terms(human.rounds[0]),terms(auto.rounds[0]));
  assert.deepEqual(human.requests,[[a,26,26]]);
  assert.deepEqual(human.final,['Fulham','Lyon']);
  assert.deepEqual(comparison.former.requests,[[a,26,26],[b,26,26]]);
  assert.notDeepEqual(human.final,comparison.former.final);
  orders.set(w.teams[a],contacts(pid));
  orders.set(w.teams[b],contacts(pid,other));
  regular(w,orders);
 };
 try{C.advance(w,{until:26,stop:true,single:true})}finally{D.rent20=regular}
 assert.equal(w.day,26);assert.equal(w.prepared,26);
 const rr=L.requests49(w).filter(r=>r.id===pid);
 assert.deepEqual(rr.map(r=>[r.buyer,r.day,r.until]),[[a,26,26]]);
 assert.equal(location(w,other),'Lyon');
 const receipt=checkAnswer(w,rr[0]);
 C.advance(w,{until:26,stop:false});
 assert.equal(w.day,27);assert(!M.windowOpen(w));
 const destinations=[location(w,pid),location(w,other)];
 assert.deepEqual(destinations,['Fulham','Lyon']);
 return {comparison,receipt,day:w.day,destinations};
}


function slotShort(earlier){
 const a='c49',b='c78',other='plfhgyl-8';
 const usual=mirrored(start,new Map(),earlier,a,b,other);
 assert.deepEqual(usual.automatic.rounds,usual.human.rounds);
 assert.deepEqual(usual.human.requests,[[a,0,7]]);
 assert.deepEqual(usual.former.requests,[[a,0,7],[b,0,7]]);
 const old=JSON.parse(file('docs/meting-3.0/duur327/reactie/kort.json'));
 assert.deepEqual(usual.human.final,old.simultaneous.auto);
 assert.deepEqual(usual.former.final,old.simultaneous.choices[0].location);
 const third=mirrored(start,new Map(),earlier,a,b,other,'c6');
 assert.deepEqual(third.human.final,['Fulham','FC Utrecht']);
 assert.deepEqual(third.human.requests,[[a,0,7],[b,0,7]]);
 assert.deepEqual(third.human.rounds.map(xs=>xs.filter(x=>x.won).map(x=>x.to)),[['Fulham'],['FC Utrecht'],['Borussia Mönchengladbach']]);
 const v=clone(start);
 v.day=26;
 assert(L.advertise49(v,pid,true));
 const frozen=mirrored(v,new Map(),earlier,'c173','c172',old.frozen.id);
 assert.deepEqual(frozen.human.requests,[['c173',26,26]]);
 assert.deepEqual(frozen.former.final,old.frozen.human);
 assert.deepEqual(frozen.human.final,old.frozen.ai);
 const bare=clone(start);
 D.rent20(bare,new Map([a,b].map(id=>[bare.teams[id],contacts(pid)])));
 const rr=L.requests49(bare);
 assert.deepEqual(rr.map(r=>r.buyer),[a,b]);
 const answers=rr.map(r=>checkAnswer(clone(bare),r));
 const direct=clone(start);
 direct.club=b;
 const {rights,goal,refund42,cause42,penalty42,share}=rr[1];
 assert(L.borrow(direct,t0,pid,share,false,{rights,goal,refund42,cause42,penalty42}));
 const lease=at(direct,b).loan;
 assert.deepEqual([lease.fee,lease.share,lease.pact27.goal],[330,.5,72]);
 D.rent20(direct,new Map([[direct.teams[a],contacts(pid)]]));
 assert.equal(location(direct,pid),'Borussia Mönchengladbach');
 let next,after;
 const later=delayed(({w,orders})=>{
  orders.set(w.teams[b],contacts(pid,other));
  const before=!!at(w);
  const rounds=monitor(current,w,orders,[pid,other]);
  if(!before){
   after={rounds,alternative:location(w,other)};
   return;
  }
  const open=L.requests49(w).filter(r=>r.id===pid);
  next={rounds,requests:open.map(r=>[r.buyer,r.day,r.until]),alternative:location(w,other)};
  const request=open.find(r=>r.buyer===a);
  if(request)next.answer=checkAnswer(w,request);
  next.final=location(w,other);
 });
 assert.deepEqual(later,old.delayed);
 return {usual,third,frozen,answers,direct:location(direct,pid),later,next,after};
}
// Afzonderlijke grensproef met de selectie van dag 0. De echte ochtend
// uit de zomerproef blijft apart, ook als daar geen vergelijkbaar paar is.
function frozen(){
 const w=clone(start);
 w.day=26;
 assert(L.advertise49(w,pid,true));
 const sample=deadline(w,new Map(),D.rent20);
 assert(sample?.closing);
 assert.deepEqual(sample.ai,['Lyon','Monaco']);
 assert.deepEqual(sample.human,['Lyon','Marseille']);
 assert(sample.requests.every(r=>r.day===26&&r.until===26));
 return sample;
}
const part=process.argv[2]||'kort';
assert(slot||['kort','zomer'].includes(part));
const earlier=slot?await before():null;
const data=slot?{previousHash,...(part==='slot'?slotShort(earlier):natural(w=>liveClosing(w,earlier)))}:
 part==='kort'?{simultaneous:simultaneous(),delayed:delayed(),frozen:frozen()}:natural();
console.log(JSON.stringify({hash,seed,node:process.versions.node,...data},null,2));

