// Meet de ongewijzigde route tot de tweede contractafrekening en een
// afzonderlijke vierwekenperiode met de gekozen, vertrouwde spelbundel.
// Gebruik SSL_SITE=/eigen/controle/dist/site node tools/kasboekstand49.mjs
// Bedragen staan in de opslageenheid van het spel, duizenden euro's.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const site=process.env.SSL_SITE||'dist/site';
const {world_career:C,world_finance:F,world_competitions:K,world_board:B,world_jobs:J,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901),out={
 build:createHash('sha256').update(file(site+'/world/game-worker.js')).digest('hex'),
 seed:sample.seed,measurements:[]
};
{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=0;F.saleDay9(w);
 const first=F.snapshot9(w,t);
 D.post20(t,'ownerCapital21',10.001);
 for(let day=1;day<=28;day++){w.day=day;F.saleDay9(w);D.careerDay21(w)}
 const last=F.snapshot9(w,t);
 out.period={first:first.cash,last:last.cash,net:F.round9(last.cash-first.cash),profit:F.round9(last.equity-first.equity-10.001),flows:t.flows};
}
const w=sample,t=w.teams.c0;
for(let year=1;year<=2;++year){
 w.day=18;F.saleDay9(w);
 const f=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id).sort((a,b)=>a.day-b.day)[0];
 w.day=f.day;
 const before={day:w.day,opponent:f.a,rep:t.rep20?.world,other:w.teams[f.a]?.rep20?.world,contract:w.private21.contract.until};
 assert.ok(C.simulateFixture(w,f,true));
 w.day=172;w.finished=true;
 w.fixtures=w.fixtures.filter(x=>x.sc);
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 const r=B.boardReport(w);
 const measure={year,...before,food:f.sales9?.hospitality,attendance:f.attendance,score:f.sc,
  trust:r.trust,rank:r.rank,played:r.played,goals:r.goals.map(x=>[x.type,x.met]),patience:t.board20.patience,
  dismissal:J.dismissal(w)};
 assert.ok(C.newSeason(w));
 out.measurements.push({...measure,job:w.unemployed20?w.jobHistory.at(-1).reason:'in dienst',
    opening:t.ledger?.opening,closing:t.ledger?.closing,after:w.private21.contract?.until});
}
console.log(JSON.stringify(out,null,1));
