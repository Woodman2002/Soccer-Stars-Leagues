import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return null}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_loans:L,world_deals:D,world_storage:S,world_incoming:I}=await engine('ui/game.js','ui/month.js');
const start=C.createWorld('c239',23901),id='p1hc5jsr-8';
function scenario(w=structuredClone(start)){
 const t=w.teams.c239,b=w.teams.c0,p=t.roster.find(q=>q.id===id);
 const place=()=>{
  const seen=new Set([id]),order={seen,choices:[],pledged:new Set(),held:0,heldPay:0,discussed:seen};
  D.rent20(w,new Map([[b,order]]));
  return L.requests49(w,true);
 };
 return {w,t,b,p,place};
}
function fixtures(w){
 return C.calendarReplies(w,true).filter(x=>x.kind==='rentRequest');
}
test('Alleen expliciet aanbieden maakt de speler publiek. Intrekken annuleert geen geldig ontvangen bod',()=>{
 const {w,t,b,p,place}=scenario();
 const published=()=>D.loanSearch42(w).offers.filter(x=>x.p.id===id).length;
 assert.equal(published(),0);
 assert.ok(!L.advertise49(w,b.roster[0].id,true));
 assert.ok(!L.advertise49(w,id,'ja'));
 assert.ok(L.advertise49(w,id,true)&&L.advertise49(w,id,true)&&L.advertised49(w,t,p));
 assert.equal(published(),1);
 assert.ok(S.validWorld(w));
 const [r]=place();
 assert.ok(r&&L.advertise49(w,id,false));
 assert.equal(published(),0);
 assert.deepEqual(L.requests49(w),[r]);
 assert.ok(!L.advertise49(w,id,false)&&L.advertise49(w,id,true));
 w.day=30;
 assert.ok(L.advertised49(w,t,p)&&L.advertise49(w,id,false));
 assert.equal(L.advertise49(w,id,true),false);
 assert.ok(!L.advertised49(w,t,p));
});
test('Eén huuraanvraag na herhaald contact. Herladen, actuele prijs, wederzijdse boeking en afwijzen van een dubbel antwoord',async()=>{
 const a=scenario(),cash=[a.t.cash,a.b.cash];
 assert.ok(L.advertise49(a.w,id,true));
 const [offer]=a.place();
 assert.deepEqual(a.place(),[offer]);
 assert.deepEqual([a.t.cash,a.b.cash],cash);
 assert.ok(!a.p.loan&&a.t.roster.includes(a.p));
 assert.equal(a.w.news.filter(n=>n.rentRequest49).length,1);
 assert.deepEqual(fixtures(a.w).map(x=>[x.club,x.buyer,x.id,x.day]),[[a.t.id,a.b.id,id,offer.until]]);
 const data=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:a.w}));
 const {w,t,b,p}=scenario(data.w);
 assert.ok(S.validWorld(w));
 const [r]=L.requests49(w);
 assert.deepEqual(r,offer);
 r.fee++;
 assert.ok(!L.replyRequest49(w,r,true).ok);
 assert.deepEqual(L.requests49(w),[offer]);
 assert.deepEqual([t.cash,b.cash],cash);
 assert.ok(L.replyRequest49(w,offer,true).ok);
 assert.ok(!L.replyRequest49(w,offer,true).ok&&!L.replyRequest49(w,offer,false).ok);
 assert.deepEqual([t.cash,b.cash],[cash[0]+offer.fee,cash[1]-offer.fee]);
 assert.ok(!t.roster.includes(p)&&b.roster.includes(p)&&!p.rentList49);
 assert.deepEqual([p.loan.owner,p.loan.fee,p.loan.share,p.loan.pact27.goal,p.loan.pact27.rights],
  [t.id,offer.fee,offer.share,offer.goal,offer.rights]);
 assert.equal(w.globe20.transfers.filter(x=>x[2]===id&&x[7]==='Verhuur').length,1);
 assert.deepEqual([fixtures(w),L.requests49(w)],[[],[]]);
 assert.ok(S.validWorld(w));
});
test('Alleen het juiste kantoor kan antwoorden. Verlies van het mandaat maakt een geopend voorstel ongeldig',()=>{
 const w=C.createWorld('c13',23901),{t,p,place}=scenario(w);
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,t,51,price);
 const [r]=place();
 assert.ok(r&&!L.requests49(w).length&&!L.replyRequest49(w,r,true).ok);
 const office=D.office42(w,t);
 assert.ok(L.advertise49(office,id,true));
 assert.deepEqual(L.requests49(office),[r]);
 w.owner21.active=null;
 assert.ok(!L.replyRequest49(office,r,true).ok&&!L.advertise49(office,id,false));
 assert.deepEqual(L.requests49(office),[]);
 L.pruneRequests49(w);
 assert.ok(!w.rentRequests49&&!p.loan&&!L.advertised49(w,t,p));
});
test('Afwijzen en stil laten verlopen geven geen automatische overeenkomst of onmiddellijke herhaling',()=>{
 for(const reject of [true,false]){
  const {w,t,b,p,place}=scenario(),before=[t.cash,b.cash];
  const [r]=place();
  if(reject)assert.ok(L.replyRequest49(w,r,false).ok);
  else{
   w.day=r.until;
   assert.deepEqual(fixtures(w).map(x=>x.day),[r.until]);
   w.day++;
  }
  L.pruneRequests49(w);
  assert.ok(L.requested49(w,t,b,p)&&S.validWorld(w));
  assert.ok(!L.replyRequest49(w,r,true).ok);
  assert.deepEqual([place(),fixtures(w)],[[],[]]);
  assert.ok(t.roster.includes(p)&&!p.loan);
  assert.deepEqual([t.cash,b.cash],before);
  w.day=r.until+(r.until-r.day)+1;
  L.pruneRequests49(w);
  assert.ok(!L.requested49(w,t,b,p)&&!w.rentRequests49);
 }
});
test('Een blessure, verbod, contractwijziging, onbetaalbare huursom of verkoop verhindert achterhaald akkoord',()=>{
 const a=scenario(),[r]=a.place();
 for(const change of [
  ({p})=>{p.injuredUntil=2},
  ({b})=>{b.watch11={level:6,ban:true}},
  ({p})=>{p.contract=1},
  ({b})=>{b.cash=-5000},
  ({t,p})=>{t.roster.splice(t.roster.indexOf(p),1)},
  ({w,t,b,p})=>I.submit28(w,b,{seller:t,p,fee:200,deal:{}})
 ]){
  const v=scenario(structuredClone(a.w)),{w,p,b,t}=v;
  change(v);
  const cash=[b.cash,t.cash];
  assert.ok(!L.replyRequest49(w,r,true).ok,String(change));
  assert.deepEqual([b.cash,t.cash],cash);
  assert.ok(!p.loan);
  L.pruneRequests49(w);
  assert.deepEqual(fixtures(w),[]);
 }
});
test('Na verhuur verdwijnen concurrerende koopbiedingen voor die speler. Andere biedingen blijven staan',()=>{
 const {w,t,p,place}=scenario(),[r]=place();
 const other=t.roster.find(q=>q!==p);
 for(const [club,player] of [['c3',other],['c4',p],['c5',p]])
  I.submit28(w,w.teams[club],{seller:t,p:player,fee:2300,deal:{}});
 assert.equal(I.all28(w).length,3);
 assert.ok(L.replyRequest49(w,r,true).ok);
 assert.deepEqual(I.all28(w).map(x=>x.id),[other.id]);
 assert.equal(w.bidLog.filter(x=>x.state==='Ingetrokken'&&x.name===p.name).length,2);
});
test('Beschadigde brieven, gewijzigde clubnummers en ongeldige prijzen worden vóór opslag geweigerd',()=>{
 const a=scenario();
 a.place();
 assert.ok(S.validWorld(a.w));
 for(const item of [{owner:['c239']},{owner:'constructor'},{buyer:'c239'},{year:0},{day:2},
  {until:8},{until:NaN},{fee:-1},{share:.55},{weekly:Infinity},{rights:4},{goal:101},{penalty42:500},
  {refund42:['legacy']},{option:10,must28:true},{purchase42:{}},{end42:12}]){
  const w=structuredClone(a.w);
  Object.assign(w.rentRequests49[0],item);
  assert.ok(!S.validWorld(w),JSON.stringify(item));
 }
 const n=a.w.news.find(n=>n.rentRequest49);
 for(const value of [{},[id],['c0',42],['c0',id+':geldig'],true]){
  n.rentRequest49=value;
  assert.ok(!S.validWorld(a.w));
 }
 n.rentRequest49=['c0',id];
 a.w.rentRequests49.push({...a.w.rentRequests49[0]});
 assert.ok(!S.validWorld(a.w));
});
test('Zonder eerdere waarneming kan Liverpool via een advertentie bieden. De koopoptie blijft een recht',()=>{
 const w=C.createWorld('c35',23901),t=w.teams.c35,b=w.teams.c36,p=t.roster.find(x=>x.id==='pf4wlmi-3');
 const team=()=>D.rent20(w,new Map([[b,{seen:new Set([p.id]),discussed:new Set([p.id]),choices:[],pledged:new Set(),held:0,heldPay:0}]]));
 team();
 assert.deepEqual(L.requests49(w),[]);
 assert.ok(L.advertise49(w,p.id,true));
 team();
 const [r]=L.requests49(w),before=[t.cash,b.cash];
 assert.ok(r.option>r.fee&&r.fee>0&&!r.purchase42&&!r.must28&&S.validWorld(w));
 assert.ok(!L.replyRequest49(w,{...r,option:r.option-1},true).ok);
 assert.ok(L.replyRequest49(w,r,true).ok);
 assert.ok(b.roster.includes(p)&&L.optionalPurchase49(w,p));
 assert.deepEqual([p.loan.fee,p.loan.option,p.loan.pact27.goal],[r.fee,r.option,r.goal]);
 assert.deepEqual([t.cash,b.cash],[before[0]+r.fee,before[1]-r.fee]);
 assert.ok(S.validWorld(w));
});
test('Na 51 naar 50 procent en terug herleven een oude aankondiging en een verlopen mandaat niet',()=>{
 const w=C.createWorld('c13',23901),{t,p,place}=scenario(w);
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price*2,'Loopbaan',w.club);
 D.tradeOwner21(w,t,51,price);
 const old=D.office42(w,t);
 assert.ok(L.advertise49(old,id,true));
 const [r]=place();
 assert.ok(r);
 assert.match(D.tradeOwner21(w,t,-1),/vol seizoen/);
 assert.equal(w.owner21.active,t.id);
 // Same loan market, with the shares held for a full season.
 w.owner21.portfolio[t.id].since=w.year-1;
 assert.match(D.tradeOwner21(w,t,-1),/^Verkocht/);
 assert.ok(!w.owner21.active&&!w.rentRequests49&&!p.rentList49);
 // A sale closes further talks for the rest of the year.
 w.year++;
 D.tradeOwner21(w,t,1,D.shareQuote22(w,t,1).ask);
 const fresh=D.office42(w,t);
 assert.ok(fresh&&!L.advertised49(fresh,t,p)&&!L.requests49(fresh).length);
 assert.ok(!L.advertise49(old,id,true)&&!L.replyRequest49(old,r,true).ok);
 assert.ok(L.advertise49(fresh,id,true));
});
test('Ook bij een afwijkende kalender eindigt een huurvoorstel uiterlijk op de laatste mogelijke speeldag',()=>{
 for(const last of [164,165,169]){
  const {w,b,p,place}=scenario();
  w.day=164;
  const game={day:last,type:'cup',h:b.id,a:'c2',code:b.country,stage:5,id:'cupfinal'};
  w.fixtures=[game,{...game,day:172,id:'geschrapt',withdrawn22:true},
   {...game,day:172,id:'interland',type:'intl'}];
  assert.ok(L.advertise49(w,p.id,true));
  const [r]=place();
  assert.ok(r);
  assert.equal(r.until,last);
  assert.deepEqual(fixtures(w).map(x=>x.day),[last]);
  w.day=last;
  assert.equal(L.requests49(w).length,1);
  game.sc=[1,0];
  assert.equal(L.requests49(w).length,0);
  assert.ok(!L.replyRequest49(w,r,true).ok);
 }
});
