import {test} from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_loans:L,world_deals:D,core_players:Q}=await engine();
const {ui_desk:UI,world_storage:S,ui_transfer_terms:Forms}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c23',123);
function own(w,t){
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 const result=D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id,result);
 return D.office42(w,t);
}
function backup(w,name){
 assert.ok(S.validWorld(w));
 const raw=JSON.stringify({format:'ssl-backup-1',w});
 if(name&&process.env.SSL_BRIEF49)writeFileSync(process.env.SSL_BRIEF49+name+'.json',raw);
 const copy=JSON.parse(raw).w;
 assert.ok(S.validWorld(copy));
 return copy;
}
function morning(w,day){
 w.day=day;w.prepared=day-1;w.registered42=w.year;
 assert.ok(!C.ownPending(w));
}
function single(w){
 C.advance(w,{until:w.day+1,single:true,arrive:w.day+1});
}
function short(w,s,t){
 const p=t.roster.at(-1);
 p.contract=1;
 p.loan={owner:s.id,year:w.year,start:1,end42:L.halfLoanEnd42(w),option:null,fee:8,share:1,
  pact27:{goal:90,rights:0,refund42:'half',penalty42:2,start:Q.overall(p),home:0}};
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,1800,20,0,0,0,20,0,0,20,0,0]],recent:[]};
 p.week17=100;
 for(const club of [s,t])Object.assign(club.board20,{immediate:.9,finance:1,risk:1,patience:0});
 L.loanChange22(w);
 return p;
}
function invitation(side){
 const w=structuredClone(sample),{c0:s,c1:t}=w.teams,office=side===1?s:t;
 own(w,office);
 const p=short(w,s,t),until=p.loan.end42-1;
 morning(w,until);
 return {w,s,t,p,office,until};
}
const letters=(w,p,part)=>w.news.filter(n=>n.msg.includes(p.name)&&n.msg.includes(part));
for(const side of [1,2])test('Eén dag met een nieuw huurvoorstel voor de '+(side===1?'verhuurder':'huurder')+' stopt op de laatste antwoorddag',()=>{
 const {w,s,t,p,office,until}=invitation(side);
 backup(w);
 single(w);
 assert.equal(w.day,until);
 const [n]=letters(w,p,'in overleg');
 assert.equal(n.office32,office.id);
 assert.equal(n.owner32,true);
 assert.deepEqual(n.loan27,[p.id,office.id,1,t.id,3-side]);
 assert.deepEqual(C.calendarReplies(w).filter(x=>x.kind==='loan'),[{kind:'loan',club:office.id,id:p.id,name:p.name,day:until}]);
 assert.match(UI.letter(w,n),/Voorstel bekijken/);
 assert.match(UI.mailbox(w,'Actie nodig'),/in overleg/);
 for(const action of ['yes','no','lost','ignore']){
  const v=backup(w,action==='yes'?'antwoord'+side:null),a=v.teams[s.id],b=v.teams[t.id],x=b.roster.find(i=>i.id===p.id);
  const old=letters(v,p,'in overleg')[0];
  assert.ok(L.invitation44(v,b,x,side));
  if(action==='lost'){
   const club=v.teams[office.id],desk=D.office42(v,club);
   v.owner21.portfolio[office.id].since--;
   const result=D.tradeOwner21(v,club,-1,0);
   assert.equal(D.ownerValue21(v,club).held,50,result);
   const before=JSON.stringify([x,a.cash,b.cash,v.news]);
   assert.equal(D.validOffice49(desk),false);
   assert.equal(L.answer44(desk,b,x,side,true),false);
   assert.equal(L.answer44(v,b,x,side,true),false);
   assert.equal(L.answer44(v,b,x,side,false),false);
   assert.equal(JSON.stringify([x,a.cash,b.cash,v.news]),before);
  }else if(action==='ignore'){
   single(v);
   assert.equal(v.day,until+1);
   assert.equal(letters(v,p,'in overleg').length,1);
   assert.deepEqual(letters(v,p,'korte huur').map(i=>i.office32),[office.id]);
   assert.ok(a.roster.includes(x)&&!x.loan);
  }else{
   const yes=action==='yes';
   assert.ok(L.answer44(v,b,x,side,yes));
   assert.equal(b.cash,t.cash+(yes?4:0));assert.equal(a.cash,s.cash-(yes?4:0));
   assert.equal(a.roster.includes(x),yes);
   assert.equal(b.roster.includes(x),!yes);
   assert.equal(L.answer44(v,b,x,side,true),false);
   assert.equal(b.cash,t.cash+(yes?4:0));assert.equal(a.cash,s.cash-(yes?4:0));
  }
  assert.doesNotMatch(UI.letter(v,old),/Voorstel bekijken|contract27:/);
  assert.doesNotMatch(UI.mailbox(v,'Actie nodig'),/in overleg/);
  assert.ok(!C.calendarReplies(v).some(r=>r.kind==='loan'));
 }
});
test('Gelijktijdige terugkeer bij twee werkgevers bereikt per speler uitsluitend de juiste club',()=>{
 const {w,t,p,office}=invitation(2),job=w.teams[w.club],q=short(w,w.teams.c2,job);
 morning(w,p.loan.end42);
 C.advance(w,{arrive:w.day,until:w.day});
 for(const [x,club] of [[p,office],[q,job]]){
  assert.deepEqual(letters(w,x,'korte huur').map(n=>[n.office32,!!n.owner32]),[[club.id,club===office]]);
  assert.equal(x.loan,undefined);
 }
 assert.deepEqual(L.finishShort42(w),[]);
 assert.ok(!t.roster.includes(p)&&!job.roster.includes(q));
});
function contract(extra={}){
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 const d=own(w,t);
 assert.ok(L.borrow(d,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42:'part',split42:true,...extra}));
 return {w,s,t,p};
}
test('De bestaande koopplicht bij de eigenaarsclub wordt één keer gemeld en betaald naast een andere trainersbaan',()=>{
 const {w,t,p,s}=contract(),price=p.loan.option,{advance,later}=p.loan.purchase42;
 assert.ok(advance>0&&later>0);
 backup(w,'vooruit');
 morning(w,L.optionDay14(w));
 C.advance(w,{arrive:w.day,until:w.day});
 assert.deepEqual(letters(w,p,'koopafspraak').map(n=>[n.office32,n.owner32]),[[t.id,true]]);
 assert.ok(!p.loan&&t.roster.includes(p));
 const bills=v=>v.globe20.bills.filter(b=>b.to===t.id&&b.from===s.id&&b.name===p.name);
 assert.deepEqual(bills(w),[{year:w.year+1,day:1,to:t.id,from:s.id,amount:later,name:p.name}]);
 assert.ok(price>advance+later);
 const copy=backup(w);
 assert.equal(L.reviewLoanOptions(copy).length,0);
 assert.deepEqual(bills(copy),bills(w));
});
test('Prestatie en terugbetaling uit depot of voorschot komen na de zitting één keer bij het bevoegde loket',()=>{
 for(const security42 of ['half','part'])for(const reaches of [true,false]){
  const {w,t,s,p}=contract({trigger42:'europe',security42}),l=p.loan;
  assert.ok(!l.must28);assert.ok(l.purchase42);
  if(security42==='half'&&reaches)backup(w,'depot');
  const held=L.deposit42(l)+l.purchase42.advance,rest=L.due42(l)-l.purchase42.later;
  const initial=[t.cash,s.cash];
  w.day=L.optionDay14(w);
  assert.deepEqual(L.reviewLoanOptions(w),[]);
  assert.deepEqual(L.returnLoans(w),[]);
  w.finished=true;w.nextEntries41=[reaches?[t.id]:[],[],[]];
  L.resolve42(w,{});L.resolve42(w,{});
  assert.equal(!!p.loan,false);assert.equal(t.roster.includes(p),reaches);assert.equal(s.roster.includes(p),!reaches);
  assert.equal(t.cash,initial[0]+(reaches?-rest:held));
  assert.equal(s.cash,initial[1]+(reaches?L.deposit42(l)+rest:-l.purchase42.advance));
  const result=letters(w,p,reaches?'koopafspraak':'terug');
  assert.deepEqual(result.map(n=>[n.office32,n.owner32]),[[t.id,true]]);
  assert.equal(w.globe20.bills.filter(b=>b.name===p.name).length,reaches?1:0);
 }
});
test('De verhuurder ziet alleen de eigen afrekening, met depot, doorverkoop en latere termijn apart',()=>{
 const w=structuredClone(sample),{c0:t,c1:s,c271:old}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 const desk=own(w,s);
 p.sellOn={holder:s.id,club:old.id,price:0,percent:10};
 backup(w,'voorstel');
 assert.ok(L.lend(desk,p.id,t.id,.75,true,{rights:0,goal:0,must28:true,fee28:48,price28:3000,security42:'half',split42:true}));
 backup(w,'ontvangst');
 const view=Forms.loanPurchase49(w,p,p.loan,true);
 assert.deepEqual(view.rows,[['In depot',1500],['Voor de vorige club bij overname',300],
  ['Netto te ontvangen bij overname',1950],['Termijn op 6 jul 2027',750]]);
 assert.deepEqual(Forms.loanPurchase49(w,p,p.loan,false).rows,[
  ['In depot',1500],['Te betalen bij overname',750],['Termijn op 6 jul 2027',750]]);
 const cash=[s.cash,t.cash,old.cash];
 w.day=L.optionDay14(w);
 assert.deepEqual(L.reviewLoanOptions(w).map(n=>n.office32),[s.id]);
 assert.deepEqual(L.reviewLoanOptions(w),[]);
 assert.deepEqual([s.cash,t.cash,old.cash],[cash[0]+1950,cash[1]-750,cash[2]+300]);
 assert.equal(w.globe20.bills.filter(x=>x.from===s.id&&x.to===t.id&&x.amount===750).length,1);
});
test('Een bestaande plicht wordt bij een later belangenconflict eenmaal afgewikkeld voor beide loketten',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42:'full'}));
 own(w,s);
 assert.ok(D.linked21(w,t.id,s.id));
 // A mandatory legacy purchase with no separate fields used full escrow.
 delete p.loan.purchase42;
 const deposit=p.loan.option;
 assert.deepEqual(Forms.loanPurchase49(w,p,p.loan,false).rows,[['In depot',deposit],['Te betalen bij overname',0]]);
 const before=[t.cash,s.cash];
 w.day=L.optionDay14(w);
 const posts=L.reviewLoanOptions(w);
 assert.deepEqual(posts.map(n=>n.office32).sort(),[t.id,s.id].sort());
 assert.ok(posts.every(n=>n.msg.includes('belangenconflict')&&n.msg.includes('Depot')));
 assert.deepEqual(L.reviewLoanOptions(w),[]);
 assert.equal(t.cash,before[0]+deposit);assert.equal(s.cash,before[1]);
 assert.ok(s.roster.includes(p)&&!p.loan);
});
test('De computer kan zelf een optie op een verhuurde speler lichten of laten verlopen',()=>{
 const w=structuredClone(sample),{c0:t,c1:s,c271:old}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 const desk=own(w,s);
 p.sellOn={holder:s.id,club:old.id,price:0,percent:10};
 assert.ok(L.lend(desk,p.id,t.id,.75,true,{rights:0,goal:0,fee28:48,price28:3000}));
 for(const funded of [true,false]){
  const v=backup(w),buyer=v.teams[t.id],seller=v.teams[s.id],x=buyer.roster.find(i=>i.id===p.id);
  if(!funded)buyer.cash=-2000;
  const before=buyer.cash;
  v.day=172;
  assert.equal(L.optionPermit14(v,buyer,x).ok,funded);
  const notices=L.reviewLoanOptions(v);
  assert.deepEqual(notices.map(n=>n.office32),funded?[s.id]:[]);
  assert.deepEqual(L.reviewLoanOptions(v),[]);
  assert.deepEqual(L.returnLoans(v).map(n=>n.office32),funded?[]:[s.id]);
  assert.deepEqual(L.returnLoans(v),[]);
  assert.equal(buyer.cash,before-(funded?3000:0));
  assert.equal(seller.cash,s.cash+(funded?2700:0));
  assert.equal(v.teams[old.id].cash,old.cash+(funded?300:0));
  assert.equal(buyer.roster.includes(x),funded);assert.equal(seller.roster.includes(x),!funded);
 }
});
test('Intrekking of een failliete betrokken partij maakt een eerdere koop niet alsnog uitvoerbaar',()=>{
 const {w,s,t,p}=contract(),paid=p.loan.purchase42.advance;
 for(const id of [s.id,t.id])for(const payrollDone of [false,true]){
  const v=backup(w),seller=v.teams[s.id],buyer=v.teams[t.id];
  v.day=payrollDone?172:50;
  L.returnLoans(v,id,payrollDone);L.returnLoans(v,id,payrollDone);
  const notices=letters(v,p,'Einde huur');
  assert.deepEqual(notices.map(n=>n.office32),[t.id]);
  assert.match(notices[0].msg,/Voorschot terug/);
  assert.equal(letters(v,p,'koopafspraak').length,0);
  assert.equal(buyer.cash,t.cash+paid);assert.equal(seller.cash,s.cash-paid);
  assert.equal(seller.roster.filter(i=>i.id===p.id&&!i.loan).length,1);
  assert.ok(!v.globe20.bills.some(b=>b.name===p.name));
  v.day=L.optionDay14(v);
  assert.deepEqual(L.reviewLoanOptions(v),[]);
 }
});
test('Geladen voorschot en depot komen allebei vrij als de koopvoorwaarde uitblijft',()=>{
 const {w,s,t,p}=contract({trigger42:'europe'}),x=p.loan.purchase42;
 const part=x.advance/2;
 // Both sources together have the original total. Move half the advance
 // into escrow and mirror the entries at both clubs before saving.
 x.advance-=part;x.deposit+=part;
 D.post20(t,'term20',part);D.post20(t,'depot14',-part);D.post20(s,'term20',-part);
 assert.ok(L.valid42(p.loan));
 const v=backup(w);v.day=172;v.finished=true;v.nextEntries41=[[],[],[]];
 L.resolve42(v,{});L.resolve42(v,{});
 assert.equal(v.teams[s.id].cash,s.cash-part);
 assert.equal(v.teams[t.id].cash,t.cash+part*2);
 const refund=letters(v,p,'terug naar');
 assert.equal(refund.length,1);
 assert.match(refund[0].msg,/Depot en voorschot terug naar PSV · €\s1\.796\.000/);
});
test('Een belangenconflict blijft op de voorpagina per werkgever herkenbaar',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42:'full'}));
 own(w,s);
 morning(w,L.optionDay14(w));
 C.advance(w,{arrive:w.day,until:w.day});
 const both=letters(w,p,'belangenconflict');
 assert.deepEqual(both.map(n=>n.office32).sort(),[s.id,t.id].sort());
 backup(w,'twee');
 const sent=UI.mailbox(w,'Alles',true);
 for(const club of [s,t]){
  const office=(club===s?'Eigenaar · ':'')+club.name;
  assert.ok(sent.includes('class="office32">'+office+'</span>'),office);
 }
});
