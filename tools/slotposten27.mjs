// Read only local, trusted snapshots from one run. A coach's promotion or
// ticket bonus may become due AFTER the hearing, just before the books close.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {readFileSync as file,existsSync} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
const [source,n]=process.argv.slice(2);
const euro=x=>Math.round((x??0)*1000);
assert.ok(source&&Number.isSafeInteger(+n)&&+n>0);
for(let y=1;y<=+n;++y){
 const path=source+'/after-'+y+'.v8';
 const data=deserialize(existsSync(path)?file(path):unpack(file(source+'/before-'+(y+1)+'-0.v8.gz')));
 const {w,build}=data;
 assert.equal(w.year,y+1);
 assert.equal(w.day,0);
 const posts=[];
 for(const t of Object.values(w.teams)){
  const player=euro(t.playerDue11),coach=euro(t.salaryDue22);
  if(!player&&!coach)continue;
  const coaches=(t.unpaid22||[]).map(x=>{
   assert.ok(!x.settlement34,'Vrijgave van een ingehouden afkoopsom afzonderlijk vaststellen');
   return [x.year,x.day,x.text,euro(x.amount)];
  });
  assert.equal(coaches.reduce((s,v)=>s+v[3],0),coach);
  const review=t.licence?.review43;
  posts.push({id:t.id,cash:euro(t.cash),player,coach,coaches,
   atReview:review?[euro(review.cash),euro(review.playerDue),euro(review.coachDue)]:null});
 }
 console.log(JSON.stringify({year:y,build,posts}));
}
