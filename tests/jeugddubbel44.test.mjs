import {oudeBeginstand} from './beginstand.mjs';
// De twee beslissende aanbiedingen aan Philipp Zimmermann horen bij dezelfde beide oude loonlijsten.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,talent29:T,world_recruitment:R}=await engine();
const id='p1gmrbub-1',origin='c95',manager='c83',owner='c98';
const sample=oudeBeginstand(23901,'c83');
const t=sample.teams[owner];
t.owner20='Consortium';
const price=D.shareQuote22(sample,t,51).ask;
D.payPrivate21(sample,price+6500,'Loopbaan','c1');
D.tradeOwner21(sample,t,51,price);
assert.equal(sample.owner21.active,owner);
sample.day=1;C.academy14.open(sample);
sample.day=26;
function setup(absences,reverse){
 const w=structuredClone(sample);
 if(reverse)w.teams=Object.fromEntries(Object.entries(w.teams).reverse());
 const {p,t}=T.locate(w,id);
 for(const a of w.teams[manager].roster.slice(0,absences))a.injuredUntil=w.day+3;
 for(const key of [manager,owner]){
  const team=w.teams[key],d=R.view14(w,team);
  assert.ok(T.seen(w,team,t,p));
  assert.equal(R.attention14(w,team,'jeugd'),key===owner||!!absences);
  assert.ok(T.wanted(w,team,t,p,d,R.recruitmentNeed(team,d))>0);
  assert.equal(T.blocked(w,team,t,p,T.ask(w,team,t,p,.001,1)),'');
 }
 const q=T.ask(w,t,t,p);
 assert.equal(T.offer(w,t,t,p,q.weekly,q.years,true),'');
 T.review(w);
 assert.deepEqual(w.youthReply42,[[origin,id]]);
 assert.ok(S.validWorld(w));
 return w;
}
async function reload(w){
 const {w:copy}=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 assert.ok(S.validWorld(copy));
 return copy;
}
function bid(w,key){
 const {p,t}=T.locate(w,id),buyer=w.teams[key],desk=D.office42(w,buyer)||w;
 assert.equal(desk.club,key);
 const q=T.ask(desk,buyer,t,p);
 const fee=Math.round(q.weekly*1.05*1000)/1000;
 assert.equal(T.offer(desk,buyer,t,p,fee,q.years),'');
 return p;
}
test('Twee clubs, één talent. Laatste uitnodiging wist de eerste niet, beide biedvolgordes geven dezelfde keuze',async()=>{
 const outcomes=[];
 for(const reverse of [false,true]){
  const w=setup(4,reverse),p=T.locate(w,id).p;
  const clubs=[p.race29.invited42,p.race29.also44];
  console.log({reverse,clubs,day:p.race29.due});
  assert.deepEqual(clubs,[manager,owner]);
  assert.equal(p.race29.due,26);
  assert.equal(w.news.filter(x=>x.youth29===id).length,1);
  assert.match(w.news.find(x=>x.youth29===id).msg,/Hamburger SV/);
  assert.match(w.news.find(x=>x.youth29===id).msg,/Dynamo Dresden/);
  assert.doesNotMatch(w.news.find(x=>x.youth29===id).msg,/€|Hertha/);
  for(const first of [manager,owner]){
   const second=first===manager?owner:manager;
   const a=await reload(w),cash=a.teams[first].cash,p=bid(a,first);
   assert.equal(a.teams[first].cash,cash);
   assert.equal(p.race29.due,26);
   assert.deepEqual(T.invitations44(p.race29),[second]);
   assert.deepEqual(a.youthReply42,[[origin,id]]);
   assert.ok(S.validWorld(a));
   const b=await reload(a),finished=bid(b,second);
   assert.equal(b.youthReply42,undefined);
   assert.equal(finished.race29,undefined);
   assert.equal(b.day,26);
   assert.ok(S.validWorld(b));
   assert.equal(Object.values(b.teams).flatMap(x=>x.roster).filter(x=>x.id===id).length,1);
   const state=[finished.school29[4],...[manager,owner,origin].map(k=>b.teams[k].cash)];
   console.log({reverse,first,second,state});
   outcomes.push(state);
  }
 }
 for(const s of outcomes)assert.deepEqual(s,outcomes[0]);
});
test('Geen verplichte tweede uitnodiging. Oud enkelvoudig bericht, laten verlopen en dubbele of ongeldige invoer',async()=>{
 const solo=await reload(setup(0,false)),a=T.locate(solo,id).p;
 assert.equal(a.race29.invited42,owner);
 assert.equal(a.race29.also44,undefined);
 bid(solo,owner);
 assert.equal(a.race29,undefined);
 assert.ok(S.validWorld(solo));
 const w=setup(4,false),{p}=T.locate(w,id);
 for(const x of [manager,'c99999',{},[],42,null]){
  p.race29.also44=x;
  assert.equal(S.validWorld(w),false);
 }
 p.race29.also44=owner;
 assert.ok(S.validWorld(w));
 bid(w,owner);
 assert.equal(w.day,26);
 T.finishReplies42(w);
 assert.equal(p.race29,undefined);
 assert.equal(w.youthReply42,undefined);
 assert.ok(S.validWorld(w));
 const count=w.youth;
 T.finishReplies42(w);
 assert.equal(w.youth,count);
});
