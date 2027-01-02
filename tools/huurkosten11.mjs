// Replay the same calendar slice as a signed transfer report. Record the
// actual loan comparison and the independent final budget check in euros.
import {engine} from '../tests/bundle.mjs';
import {resolve,join} from 'node:path';
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [folder,trial,results,team]=process.argv.slice(2);
assert.ok(folder&&trial&&results&&team);
const src=resolve(folder),site=resolve(trial),reference=JSON.parse(gunzipSync(readFileSync(results)));
const {year,first,last,signed,mode,adjusted}=reference;
const {w,build}=deserialize(gunzipSync(readFileSync(join(src,'before-'+year+'-'+first+'.v8.gz'))));
assert.equal(build,reference.build);
const hash=createHash('sha256').update(readFileSync(join(site,'world/game-worker.js'))).digest('hex');
assert.equal(hash,mode==='proef'?adjusted:build);
assert.ok(w.teams[team]&&w.exact&&w.year===year&&w.day===first&&last>first);
process.env.SSL_SITE=site;
const rows=[],calls=[];
globalThis.zoekhuur11=(buyer,p,event)=>{if(buyer.id===team)rows.push({day:w.day,id:p.id,...event})};
const {world_career:C,world_finance:F}=await engine(undefined,undefined,s=>{
 const start='return {score:unfunded?-Infinity:score-(timing?.penalty??0),loss,interest,burden,continuity,opportunity,resources,roomAfter,extra,unfunded,timing';
 assert.equal(s.split(start).length,2);
 return s.replace(start,'globalThis.zoekhuur11(buyer,p,{fee:terms.fee,share:terms.share,weekly,minutes:pact.minutesAway,end:terms.end42,unfunded}); '+start);
});
const orig=F.commitment42;
F.commitment42=function(w,t,p,terms){
 const result=orig.apply(this,arguments);
 if(t.id===team&&terms?.loan)calls.push({day:w.day,id:p.id,terms:{...terms},ok:result.ok,warning:result.warning,row:result.rows[0]});
 return result;
};
while(w.day<last){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.equal(w.day,d+1);
}
delete globalThis.zoekhuur11;
const moves=w.globe20.transfers.filter(m=>m[0]===year&&m[1]>=first&&m[1]<last);
assert.deepEqual(moves,signed);
const euros=n=>Math.round(n*1000);
const teamEnd=reference.closing[team],club=w.teams[team];
assert.equal(euros(club.cash),teamEnd.cash);
assert.equal(euros(F.budgetForecast(w,club).closing),teamEnd.expected);
const loans=moves.filter(m=>m[5]===team&&m[7]==='Huur');
assert.ok(loans.length,'Geen getekende huur in deze periode.');
for(const [,day,id,name,from,,fee] of loans){
 const terms=club.roster.find(p=>p.id===id)?.loan;
 assert.ok(terms&&terms.owner===from,'Kies een periode die eindigt tijdens het verblijf.');
 const offer=rows.findLast(r=>r.id===id&&r.day<=day&&!r.unfunded&&r.fee===fee&&r.share===terms.share&&r.end===terms.end42);
 const check=calls.findLast(r=>r.id===id&&r.day<=day&&r.ok&&r.terms.fee===fee&&r.terms.share===terms.share&&r.terms.end42===terms.end42);
 assert.ok(offer&&check,'De controle is bedoeld voor gewone huur met vast bedrag bij ondertekening.');
 const r=check.row;
 console.log(name,day,{huursom:euros(fee),loonPerWeek:euros(offer.weekly),deel:offer.share,tot:offer.end,
  verwachteMinuten:offer.minutes,inkomsten:euros(r.income),loonsom:euros(r.payroll),vasteLasten:euros(r.fixed),
  verwacht:euros(r.cash),tegen:euros(r.downside),mee:euros(r.upside),waarschuwing:check.warning});
}
