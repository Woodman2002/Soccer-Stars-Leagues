import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_abroad:B,world_international:I,world_career:C,world_finance:F,
 world_market:M,talent29:Y,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
const money=F.round9;
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const wages=(t,after=0)=>money(t.roster.reduce((s,p)=>s+(p.contract>after?52*Q.wage(p):0),0));
function end(w){
 w.day=172;w.finished=true;
 I.finishDepth12(w);
 B.close42(w);B.close42(w);
}
test('12-34 · Werkelijke schoolkosten en ontvangsten bij alle werkgevers. Tweemaal afsluiten boekt niets dubbel',async()=>{
 const w=await restore(structuredClone(sample));
 const clubs=B.schools42(w);
 assert.ok(clubs.some(t=>t.intake14.players.length)&&clubs.some(t=>!t.intake14.players.length));
 let cost=0,short=0;
 const employers=clubs.map(t=>{
  const before=t.cash,school=Y.overhead(t).teaching;
  assert.ok(school>0);
  assert.equal(B.tuition(t),school);
  assert.equal(t.schoolFrom,w.year);
  const due=wages(t);
  const closing=money(before+t.receipts42-school-due);
  assert.equal(B.preRoom42(w,t).closing,closing);
  assert.equal(B.preRoom42(w,t).annual,money(closing+t.receipts42-school-wages(t,1)));
  assert.equal(t.cash,before);
  cost+=school;
  if(closing<0&&closing+school>=0)short++;
  return {t,closing,school,due,revenue:t.receipts42};
 });
 end(w);
 let decisions={};
 for(const {t,closing,school,due,revenue} of employers){
  assert.equal(t.years42.length,1);
  const row=t.years42[0];
  assert.deepEqual([row.teaching,row.payroll,row.receipts,row.closing],[school,due,revenue,closing]);
  assert.equal(money(row.opening+row.receipts+row.proceeds-row.scouts-row.fees-row.payroll-row.teaching),row.closing);
  assert.equal(t.cash,money(closing-t.fees42));
  for(const [k,n] of Object.entries(row.contracts))decisions[k]=(decisions[k]||0)+n;
 }
 const exits=w.free.filter(x=>x.prior20?.year===w.year&&B.employer42(w,x.prior20.club));
 for(const k of ['funds','notNeeded','noDeal','perspective']){
  assert.equal(decisions[k],exits.filter(p=>p.prior20.exit42===k).length);
 }
 assert.ok(decisions.renewed>0&&exits.length>0);
 console.log('Externe schoolkosten en aflopende contracten',JSON.stringify({clubs:clubs.length,cost,short,decisions}));
});
test('12-34 · Bestaande loopbaan krijgt geen naheffing. Bij een nieuwe lichting is de jaarlijkse last voorzien en actief',()=>{
 const w=oudeBeginstand(23901);
 const club=B.employer42(w,'extBRA'),old=money(club.cash+club.receipts42-wages(club));
 assert.equal(B.tuition(club),0);
 assert.equal(B.preRoom42(w,club).closing,old);
 assert.equal(B.preRoom42(w,club).annual,money(old+club.receipts42-wages(club,1)-Y.overhead(club).teaching));
 I.depth21(w);assert.equal(B.tuition(club),0);
 end(w);
 assert.equal(club.years42[0].teaching,0);
 assert.equal(club.years42[0].closing,old);
 w.year++;w.finished=false;w.day=0;
 I.depth21(w);I.depth21(w);
 assert.equal(B.tuition(club),Y.overhead(club).teaching);
 assert.equal(club.schoolFrom,w.year);
 assert.equal(B.preRoom42(w,club).closing,money(club.cash+club.receipts42-wages(club)-Y.overhead(club).teaching));
 assert.equal(club.years42.length,1);
});
test('12-34 · Een externe prof zonder verleden in een speelbaar land wordt vrij en kan bij een tweede externe club tekenen',async()=>{
 const w=structuredClone(sample),source=B.employer42(w,'extURU'),id='psxu2pn-15';
 let p=source.roster.find(x=>x.id===id);
 assert.equal(p.name,'Lucas Méndez');
 assert.ok(p.origin42.initial&&p.origin42.employer===source.id&&p.contract===1);
 assert.ok(!p.life20?.events?.some(r=>w.teams[r[3]]));
 end(w);
 assert.ok(w.free.includes(p)&&!source.roster.includes(p)&&p.contract===0);
 assert.equal(p.prior20.club,source.id);
 assert.equal(p.prior20.exit42,'noDeal');
 assert.equal(p.life20.events.at(-1)[2],'Einde contract');
 // Advance only the external registration clock for this comparison.
 w.year++;w.day=0;w.finished=false;
 I.depth21(w);
 const buyer=B.employer42(w,'extESP'),deal=B.contract42(w,buyer,null,p,3);
 assert.ok(deal.willing);
 const before=buyer.cash;
 assert.ok(M.hold28(w,buyer,{p,seller:null,fee:0,deal},true));
 const pending=w.tenders28.find(x=>x.id===p.id&&x.buyer===buyer.id);
 assert.ok(pending&&pending.due>=w.day);
 if(pending.due>w.day){w.day=pending.due-1;M.resolve28(w,true);assert.ok(w.free.includes(p))}
 w.day=pending.due;M.resolve28(w,true);M.resolve28(w,true);
 assert.ok(!w.free.includes(p)&&buyer.roster.includes(p));
 assert.equal(buyer.cash,money(before-deal.fee));
 assert.equal(p.contract,3);
 assert.equal(p.mood17.club,buyer.id);
 assert.equal(p.life20.events.at(-1)[2],'Transfervrij');
 assert.ok(!p.life20.events.some(r=>w.teams[r[3]]));
 assert.equal(Y.sourceOf(w,id).p,p);
 assert.equal(B.schools42(w).flatMap(t=>t.roster).filter(x=>x.id===id).length,1);
});

test('13-16 · Alleen de vastgelegde verhuizing met familie gaat mee door export en import',async()=>{
 const pupils=w=>B.schools42(w).flatMap(t=>t.intake14.players);
 const lines=w=>pupils(w).filter(p=>p.origin42?.family49).map(p=>[p.id,p.nat,p.origin42.family49,p.origin42.code]);
 const families=lines(sample);
 assert.ok(families.length);
 for(const [,passport,family,school] of families){
  assert.notEqual(passport,family);assert.equal(family,school);
 }
 assert.ok(pupils(sample).some(p=>p.origin42?.code!==p.nat&&!p.origin42?.family49));
 const copy=await restore(structuredClone(sample));
 assert.deepEqual(lines(copy),families);
});
