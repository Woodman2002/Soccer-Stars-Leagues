// Derive the original example from a trusted local Pages build, independently
// of the tests. Call with SITE-2.48, a new OUTPUT file and optionally SITE-NOW.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {gzipSync as zip} from 'node:zlib';
import assert from 'node:assert/strict';
const [before,out,current]=process.argv.slice(2);
assert.ok(before&&out,'SITE-2.48 UIT [HUIDIGE-SITE]');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const [i,site] of [before,current].entries()){
 if(!site)continue;
 process.env.SSL_SITE=site;
 const build=digest(read(site+'/world/game-worker.js'));
 if(!i)assert.equal(build,'d0fbdf6ee06e3aa59d00beb3eb8042bb25bc49d1b182ea5ae05d1a86a8f85027');
 const {world_career:C,world_finance:F}=await engine();
 const accounts=F.openingAccounts42;
 let account;
 F.openingAccounts42=function(w,budgets){
  const result=accounts(w,budgets);
  account=result.get(w.teams.c1);
  return result;
 };
 const w=C.createWorld(null,123),t=w.teams.c1,bytes=Buffer.from(JSON.stringify(w));
 assert.equal(account.cash,t.cash);
 if(!i)write(out,zip(bytes),{flag:'wx'});
 w.year=2;w.day=1;
 Object.assign(t.board20,{business:1,investment:.4,growth:.1,finance:.8});
 t.ledger={year:1,balance9:{profit:200}};
 const {prudent29,payroll,maintenance}=F.budgetForecast(w,t);
 console.log(JSON.stringify({build,digest:digest(bytes),club:t.name,cash:t.cash,prudent29,payroll,maintenance,
  room:Math.round((Math.min(t.cash,prudent29)-payroll/2-maintenance)*1000),account}));
}
