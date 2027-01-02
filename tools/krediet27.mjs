// Extern dossier. Alleen voor vertrouwde, lokaal geproduceerde meetbestanden.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync as unzip} from 'node:zlib';
import assert from 'node:assert/strict';
import {join} from 'node:path';

const folder=process.argv[2],id='c271';
assert.ok(folder,'Geef de map met de oorspronkelijke meting van vier jaar op.');
const historical='d082b05b007693d2074cdbb9f93b58de20de595b7230af101cba09e1b7a94ba0';
const actual=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const {world_career:C,world_deals:D,world_finance:F,world_licence:V,world_market:M,world_facilities:G}=await engine();
const euro=x=>Math.round(x*1000);
const fields=(t,names)=>Object.fromEntries(names.map(k=>[k,euro(t[k]||0)]));
function archived(name,bin=false){
 const bytes=unzip(file(join(folder,name+(bin?'.v8.gz':'.json.gz'))));
 const data=bin?deserialize(bytes):JSON.parse(bytes);
 assert.equal(data.build,historical);
 assert.equal(data.seed,23901);
 return data;
}
const books=[1,2,3,4].map(year=>{
 const data=archived('season-'+year+'-cash');
 assert.equal(data.issues.length,0);
 const t=data.clubs[id],b=t.ledger;
 assert.equal(euro(b.opening)+euro(b.net),euro(b.closing));
 return {year,...fields(b,['opening','closing','net','maintenance','payroll','income','sponsor20','gate','prizes',
  'signings','fees','term20','sales','liquidation','serviceExit44','projects','writeoff22','principal20'])};
});
for(const [i,t] of books.entries())if(i>0)assert.equal(t.opening,books[i-1].closing);
const timeline=[];
for(const [year,days] of [[1,[0,17,18,22,28,168]],[2,[0,17,28,84,168]],[3,[0,17,28,84,140,164,172]],[4,[0,17,28,84,168]]]){
 for(const day of days){
  const observation=archived('wacht-'+year+'-'+(day===172?'172-slot':day));
  const t=observation.clubs.find(t=>t.id===id);
  timeline.push({year,day,...fields(t,['cash','arrears','forecast','debt']),watch:t.watch??0,ban:t.ban,players:t.contracts.length,registered:observation.registered?!t.pending:null});
 }
}
const trades=archived('season-1-players').market.filter(r=>r[4]===id||r[5]===id).reverse()
 .map(([,day,player,name,from,to,fee])=>({day,player,name,from,to,euros:euro(fee)}));
const first=trades.find(x=>x.to===id);
assert.equal(first.day,22);
assert.equal(trades.reduce((s,x)=>s+(x.to===id?x.euros:0),0),books[0].signings);
function diagnosis(){
 const {w}=archived('before-3-17',true),t=w.teams[id];
 const a=V.report11(w,t),q=a.recovery43;
 const current={...fields(a,['forecast','recurring']),line:euro(F.credit9(w,t)),rent:euro(t.site37.rent42),
  upkeep:euro(t.facilities.maintenance),savingPossible:G.setPolicy(w,t,-1),
  exitAvailable:!!G.serviceTerms44(w,t),...fields(q,['property','players','secured44','receipts']),contracts:q.contracts};
 assert.equal(current.savingPossible,false);
 assert.equal(current.exitAvailable,false);
 return current;
}
function decision(){
 const {w}=archived('before-4-17',true),h=w.history.find(h=>h.year===3).clubs[id].licence;
 const estate=w.estates22.find(x=>x.id===id&&x.year===3),r=h.review43;
 assert.equal(h.action,'bankrupt');
 assert.ok(r.failed&&r.total<r.shortfall&&r.finalCoverage44<r.finalShortfall);
 assert.equal(euro(r.finalShortfall),euro(estate.unpaid));
 assert.equal(euro(estate.unpaid),books[2].writeoff22);
 assert.equal(euro(estate.liquidation),books[2].liquidation);
 assert.equal(euro(h.loan22),books[2].principal20);
 assert.equal(books[2].closing-books[2].principal20-books[2].writeoff22,euro(r.finalCash));
 return {year:estate.year,day:estate.day,action:h.action,why:h.reason,annual:r.annual,
  ...fields(r,['cash','playerDue','coachDue','credit','near','recurring','shortfall','property','players','secured44',
   'receipts','cancel44','total','finalCash','finalShortfall','finalCoverage44']),contracts:r.contracts,overdue:r.overdue,
   successor:estate.restarted43,restartDebt:euro(h.loan22)};
}
const summarize=(w,t)=>({day:w.day,cash:euro(t.cash),players:t.roster.length,
  projected:euro(V.report11(w,t).forecast),weekly:euro(F.wagePlan10(w,t).weekly)});
function replay(){
 const {w}=archived('before-1-22',true),t=w.teams[id];
 const before=summarize(w,t);
 let replay;
 // Only the original engine can authenticate the independent decision.
 if(actual===historical){
  const copy=structuredClone(w);
  C.advance(copy,{until:copy.day,stop:false});
  assert.ok(copy.teams[id].roster.some(p=>p.id===first.player));
  replay=summarize(copy,copy.teams[id]);
 }
 // Two branches share a buyer with a mandate. The synthetic private
 // starting stake pays the previous shareholder, never the club.
 const cost=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,cost,'Testbeginsaldo',id);
 assert.match(D.tradeOwner21(w,t,51,cost),/Je bezit/);
 assert.equal(euro(t.cash),before.cash);
 const compare=sign=>{
  const db=structuredClone(w),club=db.teams[id],seller=db.teams[first.from];
  const p=seller.roster.find(p=>p.id===first.player),d=D.office42(db,club);
  const q=D.negotiate20(d,club,p,D.proposal(d,club,p,seller,3),{});
  assert.ok(q.willing);
  if(sign)assert.ok(M.offer(d,seller.id,p.id,first.euros/1000,3,0,q.role,q.weekly,{today14:true,sign28:q.fee}));
  D.ownerDay22(db);M.resolve28(db);M.resolve28(db,true);
  assert.equal(club.roster.includes(p),sign);
  const book=summarize(db,club);
  assert.equal(before.cash-book.cash,sign?first.euros+euro(q.fee):0);
  assert.equal(euro(db.private21.cash),0);
  return {...book,weeklyOffered:euro(q.weekly),feeOffered:euro(q.fee)};
 };
 return {before,replay,stake:euro(cost),withPurchase:compare(true),withoutPurchase:compare(false)};
}
console.log(JSON.stringify({seed:23901,id,historical,actual,unit:'EUR',books,trades,timeline,decision:decision(),
 currentAssessment:diagnosis(),alternative:replay()},null,2));
