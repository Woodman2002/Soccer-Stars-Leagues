// Ex ante vergelijking op de onveranderde S1-dag-3-stand van poging 3.
// node tools/loonpiek44.mjs pad/naar/before-1-3.v8.gz > loonpiek.json
// SSL_SITE kan naar de uitgepakte site van vóór of na de reparatie wijzen.
// Alleen vertrouwde lokale V8-bestanden. Geen loopbaandag of nieuwe wereld.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const sha=data=>createHash('sha256').update(data).digest('hex');
const bytes=readFileSync(process.argv[2]||'../Onderzoek-2.44/poging3/sim-23901-20/before-1-3.v8.gz');
const input=sha(bytes);
assert.equal(input,'2b4b62523f2eb72e943d93b70ca0131c78701d93d9882fa2f01e1782705ee88a',
 'Deze onafhankelijke rekenproef geldt alleen voor de onderzochte stand van poging 3.');
const {build:source,w:base}=deserialize(gunzipSync(bytes));
const worker=sha(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const {world_finance:F,world_deals:D}=await engine();
const eur=x=>Math.round(x*1000);
assert.deepEqual([base.year,base.day,base.seed,base.perHalf],[1,3,23901,20]);
assert.equal(base.forward14?.length||0,0);
assert.ok(base.globe20.bills.every(x=>x.year>1));
const clubs=Object.values(base.teams),loans=clubs.flatMap(t=>t.roster.filter(p=>p.loan));
const rows=[];
for(const original of clubs){
 if(original.cash>=0)continue;
 const w=structuredClone(base),t=w.teams[original.id];
 assert.equal(t.licenceYear9,1);
 assert.ok(!t.salaryDue22&&!t.playerDue11&&!t.flows?.playerCost11&&!t.flows?.fixed11&&!t.debt20);
 assert.ok(!t.payAdjustment&&!t.pending22&&!t.roster.some(p=>p.loan||!(p.week17>0)));
 const out=loans.filter(p=>p.loan.owner===t.id);
 assert.ok(out.every(p=>[0,1].includes(p.loan.start)&&!(p.loan.end42<=17)));
 const {rights,wageAid42}=F.settlement(w,t);
 assert.equal(wageAid42,0);
 const lease=t.site37.letting42,field=t.site37.field44,coach=t.boss20.deal21;
 for(const x of [lease,field])assert.deepEqual([x.year,x.start,x.end],[1,0,1]);
 assert.ok(coach.club===t.id&&!coach.paid);
 // De werkdagen van deze stand liggen op 3, 7, 10, 13 en 17.
 // Bereken in euro's uit de getekende tarieven en de loonverdeling.
 // De eerste loonweek telt drie kalenderdagen. Uitleen vanaf dag 1
 // verplaatst daardoor slechts twee derde van die week naar de huurder.
 const cash=eur(t.cash),weekly=t.roster.reduce((s,p)=>s+eur(p.week17),0);
 const weeks=[3,7,10,13,17].map((day,i)=>{
  const n=i+1;
  const supplied=Math.floor(n*field.hours/52);
  const receipts=Math.round((eur(rights)+eur(lease.rate))*n/52)+supplied*(field.rate-field.cost);
  const share=out.reduce((s,p)=>s+eur(p.week17)*(n-(n-p.loan.start/3)*p.loan.share),0);
  const players=Math.round(n*weekly+share);
  const manager=Math.round(eur(coach.pay)*n/52);
  const gap=players+manager-receipts-cash;
  return {day,receipts,players,manager,gap};
 });
 const highest=weeks.reduce((a,b)=>a.gap>=b.gap?a:b);
 const target=1000*Math.ceil(Math.max(0,highest.gap)/1000);
 const quote=amount=>{
  if(!amount)return null;
  const q=F.loanQuote44(w,t,amount/1000);
  return {amount,limit:eur(q.limit),allowed:!!q.serviceable,reason:q.reason,
   interest:q.ok?eur(q.totalInterest):null,minimum:q.ok?eur(q.bankLow):null,
   warning:q.peak44==null?null:eur(q.peak44),day:q.peakDay44??null};
 };
 const exact=quote(target),shorter=quote(1000*Math.ceil(Math.max(0,weeks[0].gap,weeks[1].gap)/1000));
 const accepted=F.workingCapital44(w,t),loan=eur(t.flows.principal20||0);
 assert.equal(accepted,loan>0);
 assert.equal(eur(t.cash),cash+loan);
 assert.equal(eur(t.debt20||0),loan);
 if(accepted){
  assert.equal(F.workingCapital44(w,t),false);
  assert.equal(F.takeLoan44(w,t,1,true),false);
  assert.equal(eur(t.flows.principal20),loan);
  // Verify the independent projection against the actual posting routines.
  // Select only the accounting dates, never call a day or market engine.
  for(const [i,x] of weeks.entries()){
   w.day=x.day;
   F.month11(w,(i+1)/52);
   D.payroll21(w,(i+1)/52,t);
   x.cash=eur(t.cash);
   x.late=eur(t.playerDue11||0)+eur(t.salaryDue22||0);
   assert.equal(x.cash-x.late,loan-x.gap,t.name+' dag '+x.day);
  }
 }
 rows.push({id:t.id,name:t.name,cash,weekly,loan,peak:highest.gap,day:highest.day,
  exposed:Math.max(0,highest.gap-loan),exact,shorter,weeks});
}
const borrowed=rows.filter(x=>x.loan);
console.log(JSON.stringify({input,source,worker,seed:base.seed,clubs:clubs.length,
 method:'Kopie vóór dag 3, uitsluitend clubs met negatief saldo. Bedragen in hele euro’s. Vijf cumulatieve loonronden, zonder marktdagen, uitslagen, abonnementen, nieuwe contracten of sponsorgeld. Aanspraak op de reguliere vaste afrekening zolang de club deelneemt. Geen simulatie.',
 negative:rows.length,borrowers:borrowed.length,exposed:borrowed.filter(x=>x.exposed).map(x=>x.id),rows},null,2));
