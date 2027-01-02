import {test} from 'node:test';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_loans:L,world_market:M,world_recruitment:R,world_prices:P,core_players:Q}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {ui_desk:UI,world_storage:S}=await engine('ui/game.js','ui/month.js');
const start=C.createWorld(null,23901);
const auto=()=>structuredClone(start);
const find=(t,id)=>t.roster.find(p=>p.id===id);
const desk=(w,s='c24',b='c31')=>({w,t:w.teams[s],b:w.teams[b]});
function observe({w,t,b}){
 // Only the lender has looked at the other squad.
 P.follow28(w,t,b.roster[0],R.view14(w,t).plan,1);
}
function propose(w){
 return R.withViews14(w,()=>{
  const search=D.loanSearch42(w);
  search.propose49(v=>D.controls42(w,v));
  return search;
 });
}
function order(id,direct49){
 return {direct49,seen:new Set([id]),choices:[],pledged:new Set(),held:0,heldPay:0,discussed:new Set([id])};
}
function bids(w,search,b,options){
 const d=R.bidDepth44(w,b,R.view14(w,b));
 return search.shortlist(b,d,R.recruitmentNeed(b,d),options);
}
function hidden(){
 const f=desk(auto(),'c49','c89'),{w,t,b}=f,p=find(t,'p9c8m0e-6');
 // Regular past minutes keep him off the public list. His projected
 // chances in the current group remain those of the genuine worker.
 p.mood17.recent=[1,1,1,1];
 assert(!D.listedLoan49(w,t,p)&&!R.known42(w,b,p,t)&&!M.partners49.mutual49(w,t,b));
 observe(f);
 return {...f,p};
}
function received(){
 const f=desk(auto());
 f.w.unemployed20=false;f.w.club=f.b.id;
 observe(f);
 propose(f.w);
 const [r]=L.requests49(f.w);
 assert.equal(r?.named49,'trainer');
 return {...f,r,p:find(f.t,r.id)};
}
test('Zonder eigen contact, met alleen andermans interesse of zonder vervanger volgt geen gerichte aanbieding',()=>{
 const f=hidden(),{w,t,b,p}=f;
 delete w.follow28;
 propose(w);
 assert(!w.rentRequests49?.length);
 P.follow28(w,b,p,R.view14(w,b).plan,1);
 propose(w);
 assert(!w.rentRequests49?.some(r=>r.owner===t.id));
 observe(f);
 for(const q of t.roster.filter(q=>q!==p).slice(4))q.suspended20=10;
 propose(w);
 assert(!w.rentRequests49?.some(r=>r.owner===t.id));
 const second=hidden();
 second.b.cash=0;
 propose(second.w);
 assert(!second.w.rentRequests49?.length);
 const human=hidden();
 human.w.club=human.t.id;human.w.unemployed20=false;
 propose(human.w);
 assert(!human.w.rentRequests49?.length);
});
test('Een onbekende huurling krijgt één gericht aanbod zonder advertentie, permanente kennis, korting of extra gesprek',()=>{
 const {w,t,b,p}=hidden();
 const money=[t.cash,b.cash],watch=JSON.stringify(w.follow28);
 const search=propose(w);
 const [r]=w.rentRequests49;
 assert.equal(r.id,p.id);
 assert.equal(r.named49,'auto');
 assert.equal(search.direct49(b,60),r);
 assert(!search.direct49(w.teams.c0,60));
 assert.equal(r.fee,L.loanFee12(w,p,r.share,false,t,b));
 assert(r.fee>0);
 assert.equal(r.weekly,Q.wage(p));
 assert.equal(w.rentRequests49.length,1);
 propose(w);
 assert.equal(w.rentRequests49.length,1);
 assert.deepEqual(L.requests49(w,true),[]);
 assert.deepEqual([t.cash,b.cash],money);
 assert(!D.listedLoan49(w,t,p)&&!R.known42(w,b,p,t));
 assert(!search.offers.some(x=>x.p===p));
 assert.equal(JSON.stringify(w.follow28),watch);
 assert.deepEqual(bids(w,search,b,order(p.id)),[]);
 const contact=order(p.id,r);
 assert.deepEqual(bids(w,search,b,{...contact,seen:new Set()}),[]);
 assert.deepEqual(bids(w,search,b,order(p.id,{...r})),[]);
 const [candidate]=bids(w,search,b,contact);
 assert.equal(candidate.held49,r);
 assert.deepEqual([candidate.fee,candidate.share,candidate.pact.goal],[r.fee,r.share,r.goal]);
 D.rent20(w,new Map([[b,contact]]));
 assert.equal(find(b,p.id),p);
 assert.equal(p.loan.owner,t.id);
 assert.deepEqual([p.loan.fee,p.loan.share,p.loan.pact27.goal],[r.fee,r.share,r.goal]);
 assert.deepEqual([t.cash,b.cash],[money[0]+r.fee,money[1]-r.fee]);
 assert(!w.rentRequests49?.length);
});
test('Eenzelfde bod van een handmatige verhuurder en van de AI geeft bij instemming dezelfde rechten en kas',()=>{
 const {w,t,b,p}=hidden();
 const own=structuredClone(w);
 own.unemployed20=false;own.club=t.id;
 propose(w);
 const [r]=w.rentRequests49;
 const terms={rights:r.rights,goal:r.goal,refund42:r.refund42,cause42:r.cause42,penalty42:r.penalty42,fee28:r.fee};
 assert(L.lend(own,p.id,b.id,r.share,false,terms));
 D.rent20(w,new Map([[b,order(p.id,r)]]));
 const u=find(own.teams[b.id],p.id);
 assert.deepEqual([p.loan.fee,p.loan.share,p.loan.pact27,b.cash,t.cash],
  [u.loan.fee,u.loan.share,u.loan.pact27,own.teams[b.id].cash,own.teams[t.id].cash]);
});
test('Een echte nulhuur is mogelijk op de gewone prijs en een AI-huurder kan een betaalbaar voorstel laten liggen',()=>{
 for(const [a,d,ok] of [['c154','c224',true],['c243','c253',false]]){
  const f=desk(auto(),a,d),{w,t,b}=f;
  observe(f);propose(w);
  const [r]=w.rentRequests49;
  const p=find(t,r.id);
  assert.equal(r.fee,L.loanFee12(w,p,r.share,false,t,b));
  assert.equal(r.share,ok?.5:0);
  assert.equal(r.fee===0,ok);
  const money=[t.cash,b.cash];
  assert(L.loanPermit11(w,b,p,r).ok);
  D.rent20(w,new Map([[b,order(p.id,r)]]));
  assert.deepEqual([t.cash,b.cash],money);
  if(ok){
   assert.equal(find(b,p.id),p);
   assert.equal(p.loan.share,.5);
  }else{
   assert.equal(find(t,p.id),p);
   assert(!p.loan);
   assert.equal(r.closed,26);
  }
 }
});
test('Een concurrerende gewone huur kan voorrang verdienen, ongeacht de volgorde. Ook een mens krijgt geen reservering',()=>{
 for(const mode of ['direct','reverse','human']){
  const {w,t,b,p}=hidden(),other=w.teams.c82;
  if(mode==='human'){w.club=b.id;w.unemployed20=false}
  propose(w);
  const [r]=w.rentRequests49;
  const before=b.cash;
  const rows=[[other,order(p.id)]];
  if(mode!=='human')rows.push([b,order(p.id,r)]);
  D.rent20(w,new Map(mode==='reverse'?rows.reverse():rows));
  assert.equal(p.loan?.owner,t.id);
  assert.equal(find(other,p.id),p);
  assert.equal(b.cash,before);
  assert(!w.rentRequests49?.length);
  assert(!L.replyRequest49(w,r,true).ok);
 }
});
test('Speler, verhuurder en huurder beoordelen opnieuw. Slechtere dekking of onvoldoende geld blokkeert ook de AI',()=>{
 for(const mode of ['injury','pay','gap','cash']){
  const {w,t,b,p}=hidden();
  propose(w);
  const [r]=w.rentRequests49;
  if(mode==='injury')p.injuredUntil=w.day+8;
  if(mode==='pay')p.week17=2*r.weekly+1;
  if(mode==='gap')for(const q of t.roster.filter(q=>q!==p).slice(2))q.suspended20=w.day+8;
  if(mode==='cash')b.cash=0;
  const money=[t.cash,b.cash];
  D.rent20(w,new Map([[b,order(p.id,r)]]));
  assert.equal(find(t,p.id),p,mode);
  assert(!p.loan);
  assert.deepEqual([t.cash,b.cash],money);
  assert.equal(r.closed,26);
 }
});
test('Dezelfde voorwaarden bij beide kantoren, weigeren of laten verlopen zonder geld, herhaling of blokkade van een eigen aanvraag',()=>{
 for(const mode of ['refuse','timeout']){
  const {w,t,b,p,r}=received();
  const money=[t.cash,b.cash];
  assert.equal(w.news.filter(n=>n.office32===b.id&&n.rentRequest49?.[0]===t.id).length,1);
  assert.deepEqual(C.calendarReplies(w,true).filter(x=>x.kind==='rentRequest').map(x=>[x.club,x.lender49,x.day]),[[b.id,t.id,r.until]]);
  if(mode==='refuse')assert(L.replyRequest49(w,r,false).ok);
  else{
   w.day=r.until;
   L.pruneRequests49(w);
   assert.equal(L.requests49(w).length,1);
   w.day++;
   L.pruneRequests49(w);
  }
  observe({w,t,b});
  propose(w);
  assert.equal(w.rentRequests49.length,1);
  assert.equal(w.rentRequests49[0].closed,26);
  assert(L.validRequests49(w));
  assert(!L.replyRequest49(w,r,true).ok);
  assert.deepEqual(L.requests49(w),[]);
  assert(!C.calendarReplies(w,true).some(x=>x.kind==='rentRequest'));
  assert.equal(find(t,p.id),p);
  assert.deepEqual([t.cash,b.cash],money);
  if(mode==='refuse'){
   assert(L.borrow(w,t.id,p.id,r.share,false));
   assert.equal(find(b,p.id),p);
  }else{
   w.day=27;L.pruneRequests49(w);
   assert(!w.rentRequests49);
  }
 }
});
test('Ontbinding tijdens de reactietermijn laat geen open voorstel voor een transfervrije speler achter',async()=>{
 const f=desk(auto(),'c218','c16'),{w,t}=f,p=find(t,'pvsflrp-5');
 // Controlled calendar. Same rosters as before, with a market visit
 // today and a contract review on day three. No decision is supplied.
 w.seed=23912;
 t.board20.patience=.03;
 observe(f);propose(w);
 const [r]=w.rentRequests49;
 assert.equal(r.id,p.id);
 assert.equal(r.until,3);
 p.available20=w.year;
 p.recovery43={year:w.year,day:0,club:t.id};
 Object.assign(p.mood17,{state:3,request:'Transfer',recent:Array(8).fill(0)});
 w.day=3;
 L.pruneRequests49(w);
 assert(L.offered49(w,r)&&S.validWorld(w));
 D.planWindow20(w);
 assert(w.free.includes(p));
 assert(!w.rentRequests49?.some(x=>x.id===p.id));
 assert(S.validWorld(w));
 const restored=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 assert(S.validWorld(restored.w)&&restored.w.free.some(q=>q.id===p.id));
});
test('Opslaan, brief, gewijzigde voorwaarden en eenmalige boeking bij de menselijke huurclub',async()=>{
 const f=desk(C.createWorld('c31',23901));
 observe(f);propose(f.w);
 const [sent]=L.requests49(f.w);
 const note=f.w.news.find(n=>n.office32===f.b.id&&n.rentRequest49?.[1]===sent.id);
 assert.match(UI.letter(f.w,note),/Huurvoorstel bekijken/);
 const restored=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:f.w}));
 const {w,t,b}=desk(restored.w),[r]=L.requests49(w);
 assert(S.validWorld(w));
 assert.deepEqual(r,sent);
 for(const key of [{named49:'trainer2'},{review49:1},{option:500},{until:12}]){
  const copy={...w,rentRequests49:[{...r,...key}]};
  assert(!L.validRequests49(copy));
 }
 const before=[b.cash,t.cash];
 assert(!L.replyRequest49(w,{...sent,fee:sent.fee-1},true).ok);
 b.cash=0;
 assert(!L.replyRequest49(w,r,true).ok);
 b.cash=before[0];
 assert.equal(t.cash,before[1]);
 assert(L.replyRequest49(w,r,true).ok);
 assert(!L.replyRequest49(w,r,true).ok);
 assert.deepEqual([b.cash,t.cash],[before[0]-r.fee,before[1]+r.fee]);
 assert.equal(find(b,r.id).loan.owner,t.id);
 assert(S.validWorld(w));
 const changed=received();
 changed.w.unemployed20=true;
 assert(!L.replyRequest49(changed.w,changed.r,true).ok);
 L.pruneRequests49(changed.w);
 assert(!changed.w.rentRequests49?.length);
});
