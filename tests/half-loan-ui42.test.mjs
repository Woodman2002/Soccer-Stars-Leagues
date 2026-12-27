import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:T,ui_owner:O,ui_market_filters:F,world_career:C,world_deals:D,world_loans:L,
 world_market:M,world_recruitment:R}=await engine('ui/game.js','ui/career.js');

test('Korte huur toont op beide marktschermen de terugkeer zonder koopkeuze, ook op een oude kalender',()=>{
 for(const [w,day] of [[{year:1},86],[{year:2,long16:true},160]]){
  for(const lend of [true,false])for(const prefer of [true,false]){
   const id=lend?'saleoption':'buyoption';
   const html=T.loanChoice42(w,{contract:1},lend,true,prefer);
   assert.ok(html.includes('terug op '+C.dateLabel(w,day)));
   assert.ok(html.includes('voorcontract'));
   assert.ok(html.includes('type="hidden" id="'+id+'" value="no"'));
   assert.doesNotMatch(html,/<select|value="yes"|value="must"/);
   const long=T.loanChoice42(w,{contract:2},lend,true,prefer);
   assert.ok(long.includes('<select id="'+id+'">'));
   assert.ok(long.includes('value="'+(prefer?'yes':'no')+'" selected'));
   assert.ok(long.includes('value="must"'));
   assert.doesNotMatch(long,/Korte huur/);
   assert.doesNotMatch(T.loanChoice42(w,{contract:2},lend,false,prefer),/value="yes"|value="must"/);
  }
 }
});

test('Korte huur loopt van markt en eigenaarsagenda naar een gewone voorcontractkans na terugkeer',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 let selected;
 for(const s of Object.values(w.teams).slice(1)){
  for(const p of s.roster.toReversed()){
   if(p.terms20?.extend)continue;
   const old=p.contract;
   p.contract=1;
   const quote=F.marketQuote(w,s.id,p,true);
   if(quote?.safe&&L.offer27(w,s,t,p,1,false,null,2).ok){selected={p,s,quote};break}
   p.contract=old;
  }
  if(selected)break;
 }
 assert.ok(selected);
 const {p,s,quote}=selected,day=L.halfLoanEnd42(w),date=C.dateLabel(w,day);
 assert.ok(quote.tag.includes('Korte huur tot '+date));
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.equal(T.returnDate42(w,p),date);
 const ui={dateLabel:C.dateLabel,name:id=>w.teams[id]?.name},owner=w.owner21;
 for(const club of [t,s]){
  w.owner21={active:club.id,portfolio:{[club.id]:{pct:60}}};
  const rows=O.decisions(w,club,D.office42(w,club),ui);
  assert.ok(rows.some(x=>x.title==='Einde korte huur · '+p.name&&x.day===day&&x.action==='office42:Transfers:Huur'));
 }
 w.owner21=owner;
 w.day=day;
 assert.ok(L.finishShort42(w).length);
 assert.equal(T.returnDate42(w,p),'');
 assert.ok(s.roster.includes(p)&&M.preOpen42(w,p)&&R.known42(w,t,p,s));
 assert.equal(M.agreement14(w,p),null);
});
