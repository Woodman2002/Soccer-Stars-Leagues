// Vergelijk de twee bewaarde loopbanen per speler, zonder een speldag uit te voeren.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
const [base]=process.argv.slice(2);
function state(y,closing){
 const name=closing?'before-'+y+'-172-close.v8.gz':'after-'+y+'.v8';
 const bytes=file(base+'/'+name);
 const {w,build}=deserialize(closing?unpack(bytes):bytes);
 assert.deepEqual([build,w.seed,w.year,w.day,!!w.finished],
  ['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',23901,closing?y:y+1,closing?172:0,closing]);
 return w;
}
function snapshot(y){
 const w=state(y,true),rows=new Map();
 for(const t of Object.values(w.teams))for(const p of t.roster){
  if(p.coverSlot!=null)continue;
  const m=p.mood17,d=m?.departure42;
  assert.ok(!rows.has(p.id));
  rows.set(p.id,{club:p.loan?.owner??t.id,t:t.id,naam:p.name,verzoek:m?.request,status:d?.status,
   reden:d?.cause,zonder:d?.noRenew,gesteld:d&&[d.from,d.day],gesloten:d&&[d.until,d.end],
   geschiedenis:p.life20?.events?.length||0});
 }
 return rows;
}
function compare(y,rows){
 const w=state(y,false);
 for(const p of w.free){
  const q=rows.get(p.id);
  if(!q)continue;
  const before=p.prior20,club=before.club,afloop=before.exit42;
  assert.deepEqual([before.year,club,p.name],[y,q.club,q.naam]);
  const extra=p.life20.events.slice(q.geschiedenis);
  const end=extra.filter(x=>x[3]===club&&x[0]===y&&x[1]===172&&
   (afloop==='insolvent'?x[2]==='Faillissement':x[2]==='Contract afgelopen'&&x[6]===afloop));
  assert.equal(end.length,1,p.id);
  const berichten=extra.slice(0,extra.indexOf(end[0])).filter(x=>x[3]===club).map(x=>{
   assert.deepEqual(x.slice(0,2),[y,172]);
   return [x[2],x[5]];
  });
  console.log(JSON.stringify({S:y,speler:p.id,...q,afloop,berichten}));
 }
}
for(let y=1;y<=10;y++){
 const data=snapshot(y);
 globalThis.gc?.();
 compare(y,data);
 globalThis.gc?.();
}
