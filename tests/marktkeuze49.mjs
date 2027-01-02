import {voorDuurEnClubs49} from './clubstart49.mjs';
// KV-09. One real opening squad. Financial observations isolate the
// payroll calendar from gate receipts and other market decisions.
import {voorKasduur49} from './startkas49.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
export const {data_clubs:K,world_career:C,world_abroad:B,world_market:M,world_deals:D,world_loans:L,
 world_finance:F,world_recruitment:R,core_players:Q,core_match:G}=await engine();
export const ado='c16',seller='c11',player='p1maef6r-6';
const initial=C.createWorld(ado,23901);
export function start(){return structuredClone(initial)}
export function pay(w,week){
 w.day=w.prepared=D.payDay11(w,week);
 F.month11(w,week/52);D.payroll21(w,week/52);
}
// The real 23901 starts from before the wage steps retain enough room
// for the loan. No cash, salary or board values are edited at signing.
export function desk49(owner=false,current=false){
 const club=owner?'c23':ado;
 const w=current==='beide'?voorDuurEnClubs49(C,F,K,club):current==='voorDuur'?voorKasduur49(C,F,club):current?(owner?C.createWorld(club,23901):start()):voorLoonstap49(club);
 const t=w.teams[ado],s=w.teams[seller];
 if(owner){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 const desk=owner?D.office42(w,t):w;
 const p=s.roster.find(a=>a.id===player);
 return {w,t,s,p,desk};
}
export function rent(owner=false,current=false){
 const entry=desk49(owner,current),{t,s,p,desk}=entry;
 const before=t.cash,parent=s.cash;
 assert.ok(L.borrow(desk,s.id,p.id,.75,true));
 assert.equal(F.round9(t.cash+p.loan.fee),before);
 assert.equal(F.round9(s.cash-p.loan.fee),parent);
 return entry;
}
export function due(owner=false,extra=600,current=false){
 const entry=rent(owner,current),{w,t}=entry;
 for(let week=1;week<=49;week++)pay(w,week);
 w.day=w.prepared=L.optionDay14(w);
 // Test capital after the last paid week. The second fixture omits it.
 t.cash=F.round9(t.cash+extra);
 return entry;
}
export function option(w,t,p){
 const {weekly,years}=p.loan.agreed17;
 const price=p.loan.option;
 const now=F.shortTerm42(w,t);
 const weeks=52*(years+1-D.portion11(w));
 const total=F.round9(price+weekly*weeks);
 const result={id:p.id,naam:p.name,prijs:price,bron:p.loan.owner,week:weekly,jaren:years,datum:w.day,
  vast:total,kas:t.cash,kasNa:F.round9(t.cash-price),volgende:now.day,loonVoor:now.players};
 assert.ok(L.buyLoan(w,p.id));
 const next=F.shortTerm42(w,t);
 return {...result,loonNa:next.players,eind:p.contract};
}
if(process.argv[2]==='--cases'){
 const cases=[['trainer',false,600],['eigenaar',true,600],['tekort',false,0]];
 if(process.argv[4]!=='--baseline'){
  cases.push(['eigenaar-nu',true,600,true]);
  const {w,t,p,s}=desk49(false,'voorDuur');
  const offer=L.loanTerms(w,s.id,p.id,.75,true);
  const check=L.loanPermit11(w,t,p,offer);
  assert.equal(check.ok,false);
  const target=process.argv[3]+'/geweigerd';
  writeFileSync(target+'.json',JSON.stringify({format:'ssl-backup-1',w}));
  writeFileSync(target+'-controle.json',JSON.stringify({id:p.id,naam:p.name,bron:s.id,reden:check.reason,prijs:offer.option,huur:offer.fee}));
 }
 for(const [name,owner,extra,current] of cases){
  const {w,t,p,desk}=due(owner,extra,current);
  const target=process.argv[3]+'/'+name;
  writeFileSync(target+'.json',JSON.stringify({format:'ssl-backup-1',w}));
  const q=L.optionPermit14(desk,t,p);
  assert.equal(q.ok,extra>0,q.reason);
  const view=q.ok?option(desk,t,p):{id:p.id,naam:p.name,reden:q.reason};
  writeFileSync(target+'-controle.json',JSON.stringify(view));
 }
}
