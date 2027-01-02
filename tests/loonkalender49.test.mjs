import {voorLoonstap49} from './startloon49.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_market:M,world_deals:D,world_abroad:B,world_player_dialogue:A}=await engine();
const id='p102v9jj-0',cadiz='c131',psg='c170';
const desk=(w,club)=>w.club===club?w:D.office42(w,w.teams[club]);
const offer=(w,club)=>desk(w,club)?.offers.find(x=>x.id===id);
const advance=w=>C.advance(w,{until:2});
function open(trainer,owner){
 const w=voorLoonstap49(trainer);
 w.teams[cadiz].cash=22000;
 const property=w.teams[owner];
 property.owner20='Consortium';
 const ask=D.shareQuote22(w,property,51).ask;
 D.payPrivate21(w,ask+6500,'Loopbaan','c1');
 D.tradeOwner21(w,property,51,ask);
 assert.equal(w.owner21.active,owner);
 // Isolate a previously held majority. The sale itself is a normal sale
 // to an available investor, with the old desk open in another view.
 w.owner21.portfolio[owner].since=w.year-1;
 // The rest of the morning has been processed. Only the two new
 // proposals may reopen it. The next click must be able to leave it.
 w.day=w.prepared=2;
 const p=w.free.find(x=>x.id===id),both=[trainer,owner];
 const bids=both.map(club=>[club,B.contract42(w,w.teams[club],null,p)]);
 for(const [club,q]of bids){
  const pay=club===cadiz?65:55;
  assert.ok(q.willing&&pay>=q.minimum);
  assert.ok(M.offer(desk(w,club),'free',id,0,q.years,0,q.role,pay,{...q.options20,sign28:q.fee},both));
 }
 assert.equal(M.decision42(w,'free',id),w.day);
 advance(w);
 const c=offer(w,cadiz),r=offer(w,psg);
 assert.equal(w.day,2);assert.equal(w.moves,0);
 assert.equal(c.state,'counter');assert.ok(c.personal17>c.week17);
 assert.equal(c.reply29,w.day);assert.equal(c.expires,w.day);
 assert.equal(A.limit42(desk(w,cadiz),'free',id),w.day);
 assert.equal(r.state,'open');assert.equal(r.expires,w.day);
 assert.equal(r.personal17,undefined);
 // The rival club can be named. Its proposal stays on its own desk.
 if(c.rival)assert.deepEqual(c.rival,{id:psg});
 const messages=w.news.filter(x=>x.msg.includes(p.name)&&x.msg.includes('per week'));
 assert.equal(messages.length,1);
 assert.equal(messages[0].office32,cadiz);
 assert.equal(!!messages[0].owner32,owner===cadiz);
 assert.ok(!messages[0].msg.includes(M.cash(r.week17)));
 assert.ok(!messages[0].msg.includes(M.cash(r.signing)));
 assert.ok(S.validWorld(w));
 return JSON.stringify(w);
}
function check(w,winner,weekly,before,fees){
 assert.equal(w.day,3);assert.equal(w.moves,1);
 assert.deepEqual(Object.values(w.teams).filter(t=>t.roster.some(p=>p.id===id)).map(t=>t.id),[winner]);
 assert.ok(!w.free.some(p=>p.id===id));
 assert.equal(w.teams[winner].roster.find(p=>p.id===id).week17,weekly);
 for(const club of [cadiz,psg]){
  const expected=before[club]-(club===winner?fees[club]:0);
  assert.equal(Math.round(w.teams[club].cash*1000),Math.round(expected*1000));
  const d=desk(w,club);
  if(d){assert.ok(!offer(w,club));assert.ok(!M.acceptCounter(d,id))}
 }
 assert.ok(S.validWorld(w));
}
for(const [trainer,owner] of [[cadiz,psg],[psg,cadiz]]){
 test('Twee kantoren op dezelfde beslisdag bij '+trainer+' als werkgever. Instemmen, laten verlopen, geen geld en geen meerderheid',()=>{
  const saved=open(trainer,owner);
  for(const action of ['sign','ignore','cash','sell']){
   const w=JSON.parse(saved);
   assert.ok(S.validWorld(w));
   const reply=offer(w,cadiz).personal17;
   const byClub=fn=>Object.fromEntries([cadiz,psg].map(club=>[club,fn(club)]));
   const fees=byClub(club=>offer(w,club).signing);
   if(action==='cash')w.teams[cadiz].cash=0;
   if(action==='sell'){
    const view=desk(w,owner),t=w.teams[owner];
    const reason=D.tradeOwner21(w,t,-1,0);
    assert.equal(D.ownerValue21(w,t).held,50,reason);
    assert.equal(D.validOffice49(view),false);
    assert.equal(M.acceptCounter(view,id),false);
   }
   const before=byClub(club=>w.teams[club].cash);
   const agree=action==='sign'||action==='sell'&&trainer===cadiz;
   if(agree||action==='cash')assert.equal(M.acceptCounter(desk(w,cadiz),id),agree);
   advance(w);
   // Loss of the competing mandate reopens the other club's bid. A
   // notification about its signature may pause the calendar once.
   if(action==='sell'&&trainer===psg&&w.day===2){
    assert.equal(w.moves,1);advance(w);
   }
   check(w,agree?cadiz:psg,agree?reply:55,before,fees);
  }
 });
}
