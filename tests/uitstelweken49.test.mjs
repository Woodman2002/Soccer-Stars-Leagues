import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_market:M,world_deals:D,world_player_dialogue:A,world_finance:F}=await engine();

const id='p168gmyz-5',team='c35',source='c16';
const desk=w=>w.club===team?w:D.office42(w,w.teams[team]);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
async function restore(w){
 const file=await S.backupFile({format:'ssl-backup-1',w});
 const copy=(await S.readBackupFile(file)).w;
 assert.ok(S.validWorld(copy));
 return copy;
}

// ADO and Manchester City. The four concurrent contacts give this player
// time to think. The first transfer window still closes on day 26.
for(const [date,due,weeks,owner,talk] of [[24,26,148,false,false],[26,26,148,true,true],
 [163,165,158,true,false],[164,166,157.75,false,true]])
 test('Bod van dag '+date+' telt het loon en tekengeld vanaf de werkelijke aansluiting op dag '+due,async()=>{
  for(const ai of [false,true]){
   let w=oudeBeginstand(23901,ai||owner?'c23':team);
   const seller=w.teams[source],buyer=w.teams[team],p=seller.roster.find(a=>a.id===id);
   if(owner&&!ai){
    buyer.owner20='Consortium';
    const ask=D.shareQuote22(w,buyer,51).ask;
    D.payPrivate21(w,ask+6500,'Loopbaan','c1');
    D.tradeOwner21(w,buyer,51,ask);
    assert.equal(w.owner21.active,team);
   }
   w.day=date;
   const parties=[team,'c39','c45','c50'];
   const q=D.negotiate20(w,buyer,p,D.proposal(w,buyer,p,seller,3,2),{sign28:3});
   assert.ok(q.willing&&q.minimum<=.9);
   if(ai){
    const deal={...q,weekly:.9};
    // An earlier career held no explicit calendar adjustment.
    if(date===163)delete deal.payOffset49;
    assert.ok(M.hold28(w,buyer,{seller,p,fee:300,deal},true,parties));
    assert.equal(w.tenders28[0].due,due);
   }else{
    const view=desk(w);
    if(talk)assert.equal(A.respond(view,buyer,p,source,'offer',A.snapshot(q,.9)).phase,'agreed');
    assert.ok(M.offer(view,source,id,300,3,0,2,.9,{sign28:3},parties));
    assert.equal(view.offers[0].due,due);
   }
   w=date===163?await restore(w):JSON.parse(JSON.stringify(w));
   const view=ai?w:desk(w),t=w.teams[team],s=w.teams[source],person=s.roster.find(a=>a.id===id);
   const settle=()=>ai?M.resolve28(w):M.settleOffers(view);
   const cost=()=>F.playerCost11(w,t,1,true).payroll;
   const prior=cost(),cash=t.cash;
   for(;w.day<due;w.day++){
    settle();
    assert.ok(s.roster.includes(person));assert.equal(t.cash,cash);
   }
   const terms=ai?M.live28(w,person):M.standing14(view,t,view.offers[0],person);
   close(D.package42(t,person,terms.best.deal).guarantee,3/weeks);
   settle();settle();
   assert.ok(t.roster.includes(person)&&!s.roster.includes(person));
   assert.equal(person.week17,.9);assert.equal(person.mood17.role,2);
   close(cash-t.cash,303);
   close(cost()-prior+52*(person.contract-1)*person.week17,.9*weeks);
   assert.ok(S.validWorld(w));
  }
 });
