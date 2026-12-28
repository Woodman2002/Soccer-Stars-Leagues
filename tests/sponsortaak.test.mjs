import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_finance:F}=await engine();
const {ui_accounts:A,world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',23714);
const copy=w=>JSON.parse(JSON.stringify(w));
function load(w){
 const after=copy(w);assert.ok(S.validWorld(after));return {w:after,t:after.teams.c0};
}
function example(buy=true){
 const w=structuredClone(sample),t=w.teams.c0;
 if(buy){
  assert.ok(D.payPrivate21(w,1000000,'Test'));t.owner20='Privé';
  assert.match(D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask),/Je bezit nu/);
  assert.ok(F.human9(w,t));
 }
 return {w,t};
}
function panel(w,t){
 const html=A.business9(w,t);
 return html.slice(html.indexOf('id="sponsors42"'),html.indexOf('</section>',html.indexOf('id="sponsors42"')));
}
function day(w,n){w.day=n;F.saleDay9(w)}
test('Alleen de eigenaar van deze club kan de sponsortaak vrijwillig overdragen',()=>{
 const {w,t}=example(false);
 assert.doesNotMatch(panel(w,t),/data-act="sponsor42:/);
 F.sponsorAction42(w,t,'delegate',t.id);
 F.sponsorAction42(w,t,'search');
 assert.ok(!t.sponsor42&&!t.policy21?.sponsorMandate);
 const {w:v,t:a}=example();
 assert.match(panel(v,a),/Je kiest zelf/);
 for(const [club,id,auto]of [[a,'c1',false],[v.teams.c1,'c1',false],[a,a.id,true],[structuredClone(a),a.id,false]])
  F.sponsorAction42(v,club,'delegate',id,0,auto);
 assert.ok(!a.policy21.sponsorMandate&&!v.teams.c1.policy21?.sponsorMandate);
 F.sponsorAction42(v,a,'search',null,0,true);
 assert.ok(!a.sponsor42);
 day(v,14);
 assert.ok(v.news.some(x=>x.msg.includes('nog geen hoofdsponsor')));
 day(v,18);assert.ok(!a.sponsor42?.signed);assert.equal(F.guaranteedSponsor11(v,a),0);
});
test('Bestuur beslist bij kaartverkoop precies als bij een zelfstandige club, zonder voortijdig geld of andere overdracht',()=>{
 let {w,t}=example();
 const {w:ai,t:club}=example(false);
 const before=copy(w),initial=F.sponsor9(w,t);
 F.sponsorAction42(w,t,'delegate',t.id);
 assert.equal(t.policy21.sponsorMandate,true);
 before.teams.c0.policy21.sponsorMandate=true;
 assert.deepEqual(copy(w),before);
 assert.match(panel(w,t),/Het bestuur kiest/);
 assert.match(panel(w,t),/één jaarcontract/);
 assert.doesNotMatch(panel(w,t),/sponsor42:(sign|search|ask)/);
 assert.match(panel(w,t),/sponsor42:revoke:c0/);
 assert.equal(F.sponsor9(w,t),initial);
 assert.equal(F.guaranteedSponsor11(w,t),0);
 F.sponsorAction42(w,t,'search',null,0,true);
 F.sponsorAction42(w,t,'search');
 assert.ok(!t.sponsor42);
 ({w,t}=load(w));
 day(w,14);day(ai,14);
 assert.ok(!w.news.some(x=>x.msg.includes('nog geen hoofdsponsor')));
 assert.ok(!t.sponsor42);
 day(w,18);day(ai,18);
 assert.ok(t.sponsor42.signed);
 assert.deepEqual(t.sponsor42,club.sponsor42);
 assert.equal(t.sponsor42.signed.day,18);
 assert.ok(w.news.some(x=>x.msg.includes(t.sponsor42.signed.name)));
 assert.equal(F.guaranteedSponsor11(w,t),F.guaranteedSponsor11(ai,club));
 assert.equal(F.paidSponsor11(w,t),0);
 const taken=F.guaranteedSponsor11(w,t);
 const cash=t.cash,priv=w.private21.cash,signed=copy(t.sponsor42);
 F.settleSponsor11(w,t,.5);
 F.settleSponsor11(w,t,.5);
 assert.equal(F.paidSponsor11(w,t),F.round9(taken*.5));
 assert.equal(t.cash,F.round9(cash+F.paidSponsor11(w,t)));assert.equal(w.private21.cash,priv);
 const after=t.cash;
 F.sponsorAction42(w,t,'revoke',t.id);
 assert.deepEqual(copy(t.sponsor42),signed);
 assert.equal(t.cash,after);
 assert.match(panel(w,t),/Je kiest zelf vanaf volgend seizoen/);
 assert.equal(load(w).t.policy21.sponsorMandate,undefined);
});
test('Intrekken vóór de beslissing geeft de voorstellen terug met behoud van het afgewezen tegenbod',()=>{
 const {w,t}=example();
 F.sponsorAction42(w,t,'search');F.sponsorAction42(w,t,'ask',0,100);
 assert.equal(F.sponsors42(w,t)[0].reply,null);
 const offers=copy(F.sponsors42(w,t));
 F.sponsorAction42(w,t,'delegate',t.id);
 F.sponsorAction42(w,t,'revoke',t.id);
 assert.deepEqual(copy(F.sponsors42(w,t)),offers);
 assert.match(panel(w,t),/sponsor42:sign:2/);
 assert.doesNotMatch(panel(w,t),/sponsor42:sign:0/);
 F.sponsorAction42(w,t,'sign',2);
 const signed=copy(t.sponsor42.signed);
 assert.equal(signed.id,2);
 F.sponsorAction42(w,t,'delegate',t.id);
 assert.match(panel(w,t),/Het bestuur kiest vanaf volgend seizoen/);
 day(w,18);
 assert.deepEqual(copy(t.sponsor42.signed),signed);
 assert.equal(t.commerce9.brand42,signed.name);
 assert.equal(load(w).t.policy21.sponsorMandate,true);
});
test('Afgewezen voorstellen blijven weg. Geen kunstmatig aanbod en geen betaling bij geweigerde inschrijving',()=>{
 for(const why of ['expired','pending','empty']){
  const {w,t}=example();
  if(why==='expired'){
   F.sponsorAction42(w,t,'search');
   for(const x of F.sponsors42(w,t))F.sponsorAction42(w,t,'ask',x.id,100);
   assert.ok(F.sponsors42(w,t).every(x=>x.reply===null));
  }else if(why==='pending')t.pending22=true;
  else t.fans9=0;
  F.sponsorAction42(w,t,'delegate',t.id);
  day(w,18);
  assert.ok(!t.sponsor42?.signed);assert.equal(F.guaranteedSponsor11(w,t),0);
  assert.equal(F.paidSponsor11(w,t),0);
  if(why==='expired')assert.deepEqual(t.sponsor42.asked,{0:100,1:100,2:100});
  if(why!=='pending')assert.ok(w.news.some(x=>x.msg.includes('geen hoofdsponsor vastleggen')));
 }
});
test('Bij een eerdere keuze via het oude prijsformulier gaat de machtiging pas daarna in',()=>{
 const {w,t}=example();
 t.pricing9={partner:'vast',ask:0,ticket:12,pass:65,shirt:25,scarf:15};
 const old=F.preview9(w,t);
 assert.ok(old.deal>0);
 F.sponsorAction42(w,t,'delegate',t.id);
 day(w,18);
 assert.ok(!t.sponsor42?.signed);
 assert.equal(t.commerce9.deal,old.deal);
 assert.equal(t.commerce9.partner,'vast');
});
test('Machtiging loopt door tot de eigenaar zijn meerderheid verliest',()=>{
 const {w,t}=example();
 F.sponsorAction42(w,t,'delegate',t.id);
 // A later financial year isolates the next decision and lifts the
 // original one-year share-sale lock, without simulating any fixtures.
 w.year++;
 assert.equal(t.policy21.sponsorMandate,true);
 day(w,18);
 assert.ok(t.sponsor42.signed);assert.equal(t.sponsor42.year,w.year);
 const signed=copy(t.sponsor42);
 assert.match(D.tradeOwner21(w,t,-50),/Verkocht voor/);
 assert.equal(w.owner21.portfolio.c0.pct,50);
 assert.ok(!t.policy21?.sponsorMandate);
 F.sponsorAction42(w,t,'delegate',t.id);
 assert.ok(!t.policy21?.sponsorMandate);
 assert.deepEqual(copy(t.sponsor42),signed);
 assert.doesNotMatch(panel(w,t),/data-act="sponsor42:/);
});
