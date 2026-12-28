// Copies of the two completed seasons of attempt 9 only. Reconcile the
// chair's cash promises with closed books. No calendar or match call.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_finance:F}=await engine(),euro=x=>Math.round((x||0)*1000);
const sha=x=>createHash('sha256').update(x).digest('hex');
const dir=process.argv[2]||'../Onderzoek-2.44/poging9/sim-23901-20';
const source='0e2b1538227f5f2ca5589830c9264fe2f3e40bf74c8be79f770cbe56d61ec4b7';
const review=sha(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
for(const y of [1,2]){
 const before=dir+'/before-'+y+'-172-close.v8.gz',after=dir+'/after-'+y+'.v8',raw=file(before),out=file(after);
 const {w,build}=deserialize(unpack(raw)),original=deserialize(out);
 assert.equal(build,source);assert.equal(original.build,source);
 assert.ok(w.finished&&w.year===y&&w.day===172&&w.seed===23901&&w.unemployed20);
 const refs=[],former=[];
 for(const t of Object.values(w.teams)){
  const a=t.council24;
  if(!a)continue;
  for(const p of a.promises){
   if(p.result||p.until>w.year||p.key!=='solvency')continue;
   if(a.manager!==t.boss20.id){former.push(p);continue}
   const previous=original.w.teams[t.id].council24.promises.find(x=>x.key===p.key&&x.year===p.year&&x.until===p.until);
   const quoted=euro(F.budgetForecast(w,t).closing);
   assert.equal(previous.result,quoted>=euro(p.value)?'Nagekomen':'Gemist');
   refs.push({t,a,p,quoted,previous:previous.result});
  }
 }
 assert.equal(refs.length,y===1?140:135);
 assert.ok(C.newSeason(w));assert.equal(w.year,y+1);
 let books=0,correct=0,switched=0,held=0;
 const changed=[],other=[];
 for(const [id,t] of Object.entries(w.teams)){
  const b=t.ledger,k=original.w.teams[id].ledger;
  assert.equal(b.year,y);
  for(const key of ['closing','payroll','bonus','income','coach21','playerCost11','sponsor20','staff20','transition','term20','projects'])
   assert.equal(euro(b[key]),euro(k[key]),t.name+' '+key);
  books++;
 }
 for(const {t,a,p,quoted,previous} of refs){
  const k=t.ledger,closing=euro(k.closing),due=euro(k.balance9.playerDue)+euro(k.balance9.salaryDue);
  const mark=closing-due>=euro(p.value)?'Nagekomen':'Gemist';
  const linked=t.council24?.manager===a.manager;
  const entry={id:t.id,club:t.name,quoted,closing,due,net:closing-due,mark,previous,result:p.result,linked};
  if(mark!==previous)changed.push(entry);
  if(due&&closing>=0)other.push(entry);
  if(mark===p.result)correct++;
  if(t.boss20.id!==a.manager)switched++;
  if(due)held++;
  if(review!==source)assert.equal(p.result,mark,t.name);
 }
 assert.equal(former.length,y===1?27:23);
 if(review!==source)for(const p of former)assert.equal(p.result,'Einde dienstverband');
 console.log(JSON.stringify({source,review,y,former:former.length,raw:sha(raw),opening:sha(out),books,count:refs.length,correct,switched,held,changed,other}));
 assert.equal(books,272);assert.equal(changed.length,y===1?3:6);
 assert.equal(correct,refs.length-(review===source?changed.length:0));
 assert.ok(raw.equals(file(before))&&out.equals(file(after)));
}
