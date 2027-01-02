import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_market:M,world_deals:D}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const K=M.clock346,id='pj2o5op-8',home='c0',other='c2',seller='c4';

// De trainer van PSV beheert ook Ajax als eigenaar. Alleen de eigendom en
// het tijdstip zijn opgezet. De speler, zijn zaakwaarnemer, prijscontrole,
// antwoordduur en beide clubkassen komen uit de echte startwereld.
const base=C.createWorld(home,23901);
const ajax=base.teams[other];
ajax.owner20='Consortium';
const price=D.shareQuote22(base,ajax,51).ask;
D.payPrivate21(base,price+100,'Loopbaan',home);
D.tradeOwner21(base,ajax,51,price);
assert.equal(base.owner21.active,other);
base.day=base.prepared=26;
const balances=w=>[home,other,seller].map(c=>Math.round(w.teams[c].cash*1000));
const initial=balances(base);
const holder=w=>Object.values(w.teams).filter(t=>t.roster.some(p=>p.id===id)).map(t=>t.id);
const desk=(w,club)=>club===home?w:D.office42(w,w.teams[club]);
const at=minute=>({...structuredClone(base),minute346:minute});
const step=(w,minute346)=>C.advance(w,{interactive346:true,single:true,until:w.day+1,arrive:w.day+1,minute346});

function bid(w,club,weekly,amount=245){
 const office=desk(w,club),s=w.teams[seller],p=s.roster.find(p=>p.id===id),buyer=w.teams[club];
 const q=D.negotiate20(w,buyer,p,D.proposal(w,buyer,p,s,3),{});
 assert.ok(M.offer(office,seller,id,amount,3,0,q.role,weekly,{sign28:q.fee,today14:true}));
 const offer=office.offers[0];
 K.send(office,offer);
 return offer;
}
async function reload(w){
 assert.ok(S.validWorld(w),'geldige toestand voor opslaan');
 const file=await S.backupFile({format:'ssl-backup-1',w});
 const copy=(await S.readBackupFile(file)).w;
 assert.ok(S.validWorld(copy),'geldige toestand na laden');
 return copy;
}
function closed(w,winner,cost){
 assert.equal(w.day,26);
 assert.deepEqual(holder(w),[winner]);
 assert.equal(w.moves,base.moves+1);
 assert.deepEqual(balances(w),[initial[0]-(winner===home?cost:0),initial[1]-(winner===other?cost:0),initial[2]+245000]);
 for(const club of [home,other]){
  const office=desk(w,club);
  assert.equal(office.offers.length,0);
  assert.deepEqual(office.bidLog.filter(b=>b.player346===id).map(b=>[b.minute346,b.state]),
   [[1410,club===winner?'Afgerond':'Ander aanbod']]);
 }
 assert.equal(K.next(w),undefined);
}

test('Bij een vroeg akkoord kan een te late tweede balie geen looneis of uitstel veroorzaken',async()=>{
 for(const reverse of [false,true]){
  let w=at(1350);
  const order=reverse?[other,home]:[home,other];
  for(const club of order){
   const o=bid(w,club,club===home?1.65:1.347);
   assert.equal(o.at346,club===home?1410:1440);
  }
  assert.deepEqual(balances(w),initial);
  w=await reload(w);
  step(w);
  assert.equal(w.minute346,1410);
  w=await reload(w);
  closed(w,home,248000);
  M.resolve28(w,true);K.missed(w);K.settle(w);
  closed(w,home,248000);
 }
});

test('Wanneer de eigenaar op tijd is, telt het antwoord om precies middernacht niet mee',async()=>{
 let w=at(1170);
 const o=bid(w,other,1.85);
 assert.equal(o.at346,1410);
 step(w,1380);
 assert.equal(w.minute346,1320);
 step(w,1380);
 assert.equal(w.minute346,1380);
 assert.equal(bid(w,home,1.35).at346,1440);
 w=await reload(w);
 step(w);
 closed(await reload(w),other,248000);
});

test('Twee gemiste termijnen geven geen bindend aanbod en verlopen zonder betaling',async()=>{
 let w=at(1439);
 for(const club of [home,other]){
  assert.equal(bid(w,club,1.85).at346,1440);
  assert.equal(M.decision42(w,seller,id),undefined);
 }
 w=await reload(w);
 step(w);
 assert.equal(w.minute346,1439);
 assert.deepEqual(holder(w),[seller]);
 assert.deepEqual(balances(w),initial);
 for(const club of [home,other]){
  const office=desk(w,club);
  assert.equal(office.offers.length,0);
  assert.deepEqual(office.bidLog.map(b=>b.state),['Verlopen']);
 }
 assert.equal(K.next(await reload(w)),undefined);
});

test('Een echte looneis op het op tijd ontvangen bod overleeft het verstrijken van de andere termijn',async()=>{
 let w=at(1350);
 bid(w,home,1.35);bid(w,other,1.85);
 step(w);
 assert.equal(w.minute346,1410);
 assert.equal(w.offers[0].state,'counter');
 assert.equal(w.offers[0].at346,undefined);
 assert.ok(w.offers[0].personal17>1.35);
 assert.equal(K.next(w),1440);
 const amount=w.offers[0].personal17;
 w=await reload(w);
 step(w);
 assert.equal(w.minute346,1439);
 assert.equal(w.offers[0].personal17,amount);
 assert.deepEqual(desk(w,other).bidLog.map(b=>b.state),['Verlopen']);
 assert.deepEqual(balances(w),initial);
 assert.ok(M.acceptCounter(w,id));
 assert.deepEqual(holder(await reload(w)),[home]);
});

test('Twee tijdige biedingen worden wel gezamenlijk besproken, ook na apart wachten en laden',async()=>{
 let w=at(1140);
 const a=bid(w,home,1.65),b=bid(w,other,1.347);
 assert.equal(a.at346,1380);assert.equal(b.at346,1380);
 step(w,1200);
 assert.equal(w.minute346,1200);
 w=await reload(w);
 step(w);
 assert.equal(w.minute346,1320);
 assert.deepEqual(balances(w),initial);
 step(w);
 assert.equal(w.minute346,1380);
 w=await reload(w);
 const counter=desk(w,other).offers[0];
 assert.equal(w.offers[0].wait20,'Wacht op andere reactie');
 assert.equal(counter.state,'counter');
 assert.equal(counter.at346,undefined);
 assert.ok(counter.personal17>1.347);
 assert.deepEqual(balances(w),initial);
});

test('Een direct beslissende speler kan op een gewone werkdag ook de volgende ochtend antwoorden',async()=>{
 let w=at(1439);
 w.day=w.prepared=4;
 const first=bid(w,home,1.32,470);
 assert.equal(first.due,5);
 const next=bid(w,other,1.85,470);
 assert.equal(next.at346,undefined);
 assert.equal(M.decision42(w,seller,id),5);
 assert.equal(first.due,5);
 assert.equal(next.due,5);
 assert.equal(K.next(w),undefined);
 assert.deepEqual(balances(w),initial);
 w=await reload(w);
 step(w);
 assert.equal(w.day,5);
 assert.equal(K.now(w),K.start);
 assert.equal(w.prepared,5);
 assert.equal(w.offers[0].state,'counter');
 assert.equal(w.offers[0].reply29,5);
 assert.equal(desk(w,other).offers[0].wait20,'Wacht op andere reactie');
 assert.equal(w.news.filter(n=>n.msg.includes('Teun Bos')&&n.day===5&&n.minute346===540).length,1);
 assert.deepEqual(holder(await reload(w)),[seller]);
});

test('Een eerdere echte beslistermijn blijft óók buiten Deadline Day bindend',async()=>{
 let w=at(1260);
 w.day=w.prepared=4;
 const first=bid(w,home,1.85,470);
 assert.equal(first.at346,1380);
 assert.equal(M.decision42(w,seller,id),4);
 assert.equal(bid(w,other,1.32,470).at346,1440);
 w=await reload(w);
 step(w);
 assert.equal(w.day,4);
 assert.equal(w.minute346,1380);
 assert.deepEqual(holder(await reload(w)),[home]);
 assert.equal(w.offers.length+desk(w,other).offers.length,0);
 assert.deepEqual(desk(w,other).bidLog.map(b=>b.state),['Ander aanbod']);
});
