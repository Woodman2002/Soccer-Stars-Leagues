import {oudeBeginstand} from './beginstand.mjs';
// Herhaal Nuno Mendes bij het oorspronkelijke loon en de toenmalige kas van Plymouth.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_competitions:K,world_abroad:B,core_random:r}=await engine();

// Use the ordinary transfer desk on day 0 only. No calendar advance,
// isolated candidate list, rigged draw, wage override or price override.
const original=oudeBeginstand(23901,null);
function ordinary(past){
 const w=structuredClone(original),t=w.teams.c67,parent=w.teams.c268;
 const p=parent.roster.find(a=>a.id==='p1rcyrpz-6');
 assert.equal(p.name,'Nuno Mendes');
 t.pending22=true;
 t.roster.splice(4);
 w.fixtures=w.fixtures.filter(f=>![f.h,f.a].includes(t.id));
 p.mood17.request='Verhuur';
 p.available20=w.year;
 // A hypothetical positive past loan, recorded in the same format as
 // settle27. No preference or index of a named player is set at the buyer.
 if(past)parent.loanLinks27={[t.id]:[0,.62,.75,1]};
 assert.ok(K.registrationOpen42(w,t));
 assert.equal(K.registrationGap42(w,t),1);
 assert.equal(t.cash,372.925);
 assert.equal(p.week17,.43);
 assert.ok(!t.search28?.[p.id]&&!t.eyes29?.[p.id]);
 for(const club of Object.values(w.teams))D.openingRecovery45(w,club);
 B.migrate42(w);B.activate42(w);B.buyers42(w);
 D.planWindow20(w);
 // Observe only the actual result of the desk call.
 const method=D.loanSearch42;
 let contact,orders;
 D.loanSearch42=function(...args){
  const desk=method(...args),shortlist=desk.shortlist;
  desk.shortlist=function(...args){
   const bids=shortlist.apply(this,args);
   const [club,,,options]=args;
   if(club===t){
    const fixed=options.choices[0],loan=bids[0];
    contact={seen:options.seen.size,permanent:fixed?.p.name,price:fixed?.fee,score:fixed?.fit,
     player:loan?.p.name,preference:loan?.player,rent:loan?.score,fee:loan?.fee,askedShare:loan?.share};
   }
   return bids;
  };
  return desk;
 };
 try{
  orders=R.recruitBetweenSeasons(w,r.random(r.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
 }finally{D.loanSearch42=method}
 L.review27(w);D.day20(w);D.careerDay21(w);D.relations21.day(w);
 const cash=t.cash;
 D.rent20(w,orders);
 const matches=w.fixtures.filter(f=>[f.h,f.a].includes(t.id)).length;
 const joined=t.roster.includes(p);
 console.log(JSON.stringify({past,...contact,chosen:orders.has(t),joined,feePaid:cash-t.cash,
  share:p.loan?.share,weekly:p.week17,players:t.roster.length,fixtures:matches,pending:!!t.pending22}));
 assert.equal(w.day,0);
 assert.ok(contact.seen>1&&contact.preference>0);
 assert.equal(contact.permanent,p.name);
 assert.equal(contact.player,p.name);
 assert.equal(orders.has(t),contact.rent>contact.score);
 if(past){
  assert.ok(orders.has(t)&&joined&&!parent.roster.includes(p));
  assert.equal(p.loan.owner,parent.id);
  assert.equal(p.loan.fee,0);
  assert.equal(t.cash,cash);
  assert.equal(p.loan.share,1);
  assert.equal(p.week17,.43);
  assert.equal(K.registrationGap42(w,t),0);
  assert.ok(!t.pending22&&matches>0);
 }else{
  assert.ok(!orders.has(t)&&!joined&&t.pending22);
  assert.equal(contact.fee,17);assert.equal(contact.askedShare,.5);
  assert.equal(t.roster.length,4);
  assert.equal(matches,0);
 }
}
test('Gewone AI-marktronde. Plymouth kan zijn vijfde speler huren of een koop nastreven, zonder gegarandeerde inschrijving',()=>{
 ordinary(false);
 ordinary(true);
});
