// Meet welk ander bod een werkgever werkelijk kan doen als één vrije
// kandidaat niet ingaat op contact. Geen verandering van kas of loting.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [folder,trace,one]=process.argv.slice(2);
const worker=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const original=await engine();
const other=await engine(undefined,undefined,s=>{
 const k='for(const x of options.sort((a,b)=>b.score-a.score)){',i=s.indexOf(k,s.indexOf('function buyers42(w)'));
 assert(i>0);
 return s.slice(0,i+k.length)+
  'if(t.id===globalThis.weigert.club&&!x.seller&&x.p.id===globalThis.weigert.speler)continue;'+s.slice(i+k.length);
});
function compare(api,bytes,club){
 const {w,build}=deserialize(bytes);
 assert.equal(build,worker);
 const A=api.world_abroad,desk=A.schools42(w).find(t=>t.id===club);
 const first=new Set(desk.roster.filter(p=>!p.young42).map(p=>p.id));
 const home=new Set(desk.roster.filter(p=>p.young42).map(p=>p.id));
 const offers=[];
 for(const fn of ['submit42','signYouth42']){
  const old=A[fn];
  A[fn]=function(world,t,...args){
   const answer=old(world,t,...args);
   if(t.id===club)offers.push({dag:world.day,soort:fn==='signYouth42'?'jeugd':args[2].loan?'huur':'koop',
    id:fn==='signYouth42'?args[0].id:args[1].id,bedrag:Math.round((args[2]?.fee||0)*1000),afgewezen:answer?.reason||undefined});
   return answer;
  };
  A[fn].restore=()=>{A[fn]=old};
 }
 const stop=Math.min(13,w.day+7);
 api.world_career.advance(w,{until:stop,stop:false});
 A.submit42.restore();A.signYouth42.restore();
 assert.equal(w.day,stop+1);
 const nieuw=desk.roster.filter(p=>!p.young42&&!first.has(p.id)).map(p=>({id:p.id,naam:p.name,eigen:home.has(p.id),huur:!!p.loan}));
 const e=x=>Math.round(x*1000),funds=A.preRoom42(w,desk),kas=e(desk.cash);
 const boek={lonen:e(A.payroll42(w,desk)),opleiding:e(A.tuition(desk)),ontvangsten:e(desk.receipts42),
  jaar:e(funds.closing),volgend:e(funds.annual)};
 assert.ok(Math.abs(kas+boek.ontvangsten-boek.lonen-boek.opleiding-boek.jaar)<=1);
 if(api===original){
  const next=deserialize(gunzipSync(readFileSync(folder+'/before-1-'+w.day+'.v8.gz')));
  assert.equal(next.build,worker);
  const known=A.employer42(next.w,club);
  assert.equal(e(known.cash),kas);
  assert.deepEqual(known.roster.map(p=>p.id),desk.roster.map(p=>p.id));
 }
 return {tot:stop,nieuw,biedingen:offers,kas,boek};
}
for(const line of readFileSync(trace,'utf8').trim().split('\n')){
 const {dag,jaar,clubs,seed,worker:build}=JSON.parse(line);
 assert.equal(build,worker);
 if(dag>6||jaar!==1)continue;
 for(const t of clubs.filter(r=>r.ingediend&&(!one||r.id===one))){
  const bytes=gunzipSync(readFileSync(folder+'/before-1-'+dag+'.v8.gz'));
  globalThis.weigert={club:t.id,speler:t.pogingen.at(-1).id};
  const gewoon=compare(original,bytes,t.id),andere=compare(other,bytes,t.id);
  console.log(JSON.stringify({werker:worker,seed,dag,...weigert,jeugd:t.jeugd,gewoon,andere}));
 }
}
