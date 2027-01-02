// Uit de originele herstelstand. Bedragen in hele euro’s. Bewaar ook
// de tegenpartij, zodat twee verhuren van dezelfde speler herkenbaar zijn.
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const root=process.argv[2];
for(let year=1;year<=10;year++){
 const {build,w}=deserialize(unpack(file(root+'/before-'+year+'-27.v8.gz')));
 assert.deepEqual([build,w.seed,w.year,w.day,w.perHalf],['b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',23901,year,27,20]);
 const tx=w.globe20.transfers.filter(m=>m[0]===year&&m[7]==='Huur');
 const rows=[];
 for(const t of Object.values(w.teams)){
  for(const p of t.roster){
   const q=p.loan;
   if(!q)continue;
   const bills=tx.filter(m=>m[2]===p.id&&m[4]===q.owner&&m[5]===t.id&&m[1]===q.start);
   assert.equal(bills.length,1,p.id);
   assert.equal(q.fee,bills[0][6],p.id);
   const deal={team:t.id,id:p.id,owner:q.owner,start:q.start,end:q.end42??null,
    fee:Math.round(1000*q.fee),wage:Math.round(1000*p.week17),share:q.share,goal:q.pact27?.goal??0,option:q.option!=null};
   assert(Number.isSafeInteger(deal.wage));
   rows.push(deal);
  }
 }
 console.log(JSON.stringify({year,build,rows}));
}
