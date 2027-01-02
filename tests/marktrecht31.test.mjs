import {test} from 'node:test';
import assert from 'node:assert/strict';
import {C,D,M,I,B,J,F,L,T,office} from './balie31.mjs';

function opening(id){
 const entry=office(id);
 // Move only the holding period past the year of purchase.
 entry.w.year++;entry.w.day=1;
 return entry;
}
function lose(w,t,desk){
 const result=D.tradeOwner21(w,t,-1,0);
 assert.equal(D.ownerValue21(w,t).held,50,result);
 assert.equal(D.validOffice49(desk),false);
}
function freeze(w,...teams){
 const read=()=>JSON.stringify([w.deals,w.crossBids42,w.preBids42,w.expiring42,w.offers,w.bidLog,w.news,w.globe20.bills,
  ...teams.map(t=>[t.cash,t.flows,t.offers22,t.desk42,t.roster])]);
 const before=read();
 return ()=>assert.ok(read()===before,'Een geweigerd besluit heeft toch gegevens van een van beide clubs gewijzigd');
}
function loan(){
 const {w,t,desk}=opening('c0'),s=w.teams.c1,p=s.roster.find(q=>q.id==='p10dn6k-6');
 p.contract=3;p.available20=w.year;t.cash=8766.396;t.roster.splice(4);
 const sign=()=>L.borrow(desk,s.id,p.id,.75,true,{goal:55,rights:3,refund42:'rest',penalty42:2});
 return {w,t,desk,s,p,sign};
}
test('Na 51 naar 50% kan de oude eigenaar geen huurder meer inschrijven',()=>{
 for(const expired of [false,true]){
  const {w,t,desk,s,p,sign}=loan();
  if(expired)lose(w,t,desk);
  const check=freeze(w,t,s);
  assert.equal(sign(),!expired);
  assert.equal(t.roster.includes(p),!expired);assert.equal(s.roster.includes(p),expired);
  if(expired)check();else assert.equal(p.loan.owner,s.id);
 }
});
test('Na 51 naar 50% kan de oude eigenaar geen eigen speler meer verhuren',()=>{
 for(const expired of [false,true]){
  const {w,t,desk}=opening('c34'),p=t.roster.find(q=>q.id==='pj229z1-7');
  if(expired)lose(w,t,desk);
  const tenant=L.loanDestinations(desk,p.id,1,false)[0]?.t;
  assert.ok(tenant);
  const check=freeze(w,t,tenant);
  assert.equal(L.lend(desk,p.id,tenant.id,1,false),!expired);
  assert.equal(t.roster.includes(p),expired);
  if(expired)check();else assert.equal(p.loan.owner,t.id);
 }
});
for(const choice of ['terugsturen','optie lichten','speeltijd bespreken']){
 test('Bestaande huur blijft na overdracht in stand, verlopen kantoor kan niet meer '+choice,()=>{
  for(const expired of [false,true]){
   const {w,t,desk,s,p,sign}=loan();
   assert.ok(sign());w.day=choice==='optie lichten'?L.optionDay14(w):85;
   if(expired)lose(w,t,desk);
   const check=freeze(w,s,t);
   const done=choice==='optie lichten'?L.buyLoan(desk,p.id):choice==='terugsturen'?L.end27(desk,t,p,2):L.talk27(desk,t,p,2,'honest');
   assert.equal(!!done,!expired);
   if(expired)check();
   else if(choice==='terugsturen')assert.ok(!p.loan&&s.roster.includes(p));
   else if(choice==='optie lichten')assert.ok(!p.loan&&t.roster.includes(p));
  }
 });
}
test('Buitenlandse huurcontrole gaat vóór het openen van de gedeelde spelwereld',()=>{
 for(const expired of [false,true]){
  const {w,t,desk}=opening('c0'),s=B.employer42(w,'extESP'),p=s.roster.find(x=>x.id==='p1s636f3-0');
  if(expired)lose(w,t,desk);
  const q=B.quote42(w,s,p,t,true,1);assert.equal(q.reason,'');
  const check=freeze(w,s,t);
  const result=B.submit42(desk,t,s,p,{loan:true,share:1,fee:q.ask});
  assert.equal(!result.reason,!expired);
  if(expired)check();else assert.equal(w.crossBids42[0].to,t.id);
 }
});
test('Geen voorcontract indienen of verwijderen met verkochte zeggenschap',()=>{
 for(const route of ['nieuw','intrekken','geldig']){
  const {w,t,desk}=opening('c35'),s=w.teams.c0,p=s.roster.find(a=>a.id==='p11iec7e-1');
  p.contract=1;w.day=86;
  if(route==='nieuw')lose(w,t,desk);
  const q=B.contract42(w,t,null,p,3);assert.ok(q.willing);
  const bid={role:q.role,years:q.years,weekly:F.round9(q.weekly),sign:q.fee},check=freeze(w,s,t);
  const result=M.preBid42(desk,t,s,p,bid);
  if(route==='nieuw'){assert.ok(result.reason);check();continue}
  assert.equal(result.reason,'');assert.equal(w.preBids42.length,1);
  if(route==='intrekken')lose(w,t,desk);
  const retained=freeze(w,s,t);
  assert.equal(M.preDrop42(desk,t,p.id),route==='geldig');
  if(route==='intrekken')retained();
 }
});
test('Werkloos is geen volmacht voor de vorige werkgever, onafhankelijk van open contractvoorwaarden',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 p.available20=w.year;p.contract=3;
 const dismissed=T.dismissNow(w,'Arbeidsovereenkomst beëindigd.');assert.ok(dismissed);
 t.cash=8766.396;t.roster.splice(4);
 const check=freeze(w,t,s);
 assert.equal(L.borrow(w,s.id,p.id,.75,false,{goal:55,rights:3,refund42:'rest',penalty42:2}),false);
 check();
});
test('Het eigenaarskantoor herkent de huidige werkgever bij sollicitatie, ontslag en indiensttreding',()=>{
 const {w,t,desk}=office(),from=w.teams[w.club],to=w.teams.c34;
 assert.equal(t.id,desk.club);assert.ok(D.linked21(desk,t.id,from.id));
 assert.equal(T.apply(w,t.id),false);
 assert.ok(T.dismissNow(w,'Arbeidsovereenkomst beëindigd.'));
 assert.equal(D.controls42(desk,from),false);
 assert.equal(desk.otherBids14,null);
 assert.equal(D.linked21(desk,t.id,from.id),false);
 J.cover(w,to);assert.ok(T.apply(w,to.id));
 assert.equal(T.current(w,to.id).state,'In behandeling');
 assert.equal(D.controls42(desk,to),false);
 // Process the subsequent handover separately from the selection outcome.
 J.changeEmployer(w,to.id,false,true);
 assert.equal(to.id,w.club);assert.equal(t.id,desk.club);
 assert.equal(desk.otherBids14.club,to.id);
 assert.equal(desk.otherBids14.offers,w.offers);
 assert.equal(D.controls42(desk,from),false);assert.equal(D.controls42(desk,to),true);
 assert.equal(D.linked21(desk,t.id,to.id),true);assert.equal(D.linked21(desk,t.id,from.id),false);
 assert.notEqual(t.boss20.id,'me');assert.equal(to.boss20.id,'me');
});
test('Een bod dat al verlopen is mag niet als een afwijzing worden geboekt',()=>{
 const {w,t,desk}=office(),p=t.roster.at(-1),buyer=w.teams.c83;
 I.submit28(w,buyer,{p,seller:t,deal:D.proposal(w,buyer,p,t,2),fee:114});
 w.day=desk.incoming.until+1;
 const check=freeze(w,t,buyer);
 assert.equal(I.decline42(desk),false);check();
});
test('Bij herovername krijgt alleen het nieuwe kantoor een geldige volmacht',()=>{
 const {w,t,desk}=opening('c95');
 lose(w,t,desk);w.year++;
 const quote=D.shareQuote22(w,t,1).ask;
 assert.ok(D.payPrivate21(w,quote,'Loopbaan',w.club));
 const result=D.tradeOwner21(w,t,1,quote);
 assert.equal(w.owner21.active,t.id,result);
 const next=D.office42(w,t);
 assert.ok(D.validOffice49(next));
 assert.ok(!D.validOffice49(desk));
 const p=t.roster.at(-1),buyer=w.teams.c83;
 I.submit28(w,buyer,{p,seller:t,deal:D.proposal(w,buyer,p,t,2),fee:114});
 assert.ok(next.incoming);assert.equal(desk.incoming,null);
 const check=freeze(w,t,buyer);
 assert.equal(I.decline42(desk),false);check();
 assert.equal(I.decline42(next),true);
});
