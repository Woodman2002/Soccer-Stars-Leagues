// Independent saved-morning probes. No activity is advanced, no licences awarded.
// Run in the source checkout or a test copy with dist/ and tests/bundle.mjs.
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const base=resolve(process.env.BASE||'.');
const sim=resolve(process.argv[2]||process.env.SIM||'../Onderzoek-2.44/poging11/sim-23901-20');
process.env.SSL_SITE=resolve(process.argv[3]||process.env.SSL_SITE||join(base,'dist/site'));
const {engine}=await import(join(base,'tests/bundle.mjs'));
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {talent29:Y,core_players:P,world_career:C}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const worker=createHash('sha256').update(file(join(process.env.SSL_SITE,'world/game-worker.js'))).digest('hex');
const original='1254722231b76f74a792aa25481f7b659355ffb2b57a61ce94607b6df1a0b00e';
function snapshot(y,d){
 const s=deserialize(d===null?file(join(sim,'after-'+y+'.v8')):gunzipSync(file(join(sim,'before-'+y+'-'+d+'.v8.gz'))));
 assert.equal(s.build,original);
 assert.ok(s.w.year===y+Number(d===null)&&s.w.day===(d===null?0:parseInt(d))&&s.w.seed===23901&&s.w.perHalf===20);
 assert.ok(s.w.exact&&s.w.unemployed20&&!s.w.coach&&!s.w.owner21?.active);
 return s.w;
}
const dates=w=>w.fixtures.map(f=>[f.id,f.h,f.a,f.day,f.sc,f.winner,f.originalDay]);
for(const [y,id] of [[2,'p1gy3acr-0'],[3,'pv9q8ky-3'],[4,'p1y9bzex-4']]){
 const row={worker,original,id,y,days:{}};const clubs=new Set();
 const measured=gunzipSync(file(join(sim,'spelers44-'+y+'.jsonl.gz'))).toString().trim().split('\n').map(l=>JSON.parse(l)).filter(r=>r[0]===y&&r[3]===id);
 const waiting=measured.filter(r=>r[2]==='toets'&&r[10]?.startsWith('Hij wacht op bevestiging'));
 row.observed={wait:waiting.length,desks:[...new Set(waiting.map(r=>r[4]))],offers:measured.filter(r=>r[2]==='bod'&&!r[9]).length,route:measured.find(r=>r[2]==='route')[7]};
 for(const d of [164,168]){
  const w=snapshot(y,d),initial=dates(w);
  const {p,t}=Y.locate(w,id);
  row.name=p.name;row.origin=t.id;
  assert.ok(!w.nextEntries41&&!p.contact45&&!p.race29);
  const wants=[],review=Y.wanted;
  Y.wanted=(a,b,c,k,...args)=>{
   const fit=review(a,b,c,k,...args);
   if(k.id===id)wants.push([b.id,Number(fit.toFixed(5))]);
   return fit;
  };
  try {Y.review(w)}finally{Y.wanted=review}
  const gained=p.contact45?.clubs||[];for(const c of gained){
   assert.ok(wants.some(([buyer,fit])=>buyer===c&&fit>0));
   clubs.add(c);
  }
  row.days[d]={wants,gained,bid:!!p.race29};
  assert.ok(!p.race29);assert.deepEqual(initial,dates(w));assert.equal(w.day,d);
 }
 // Test the school decision in isolation at the recorded closing peiling.
 // Only the two sets of enquiries above are carried to this fixture.
 // The actual new field serves as input here, never in the request stage.
 const field=snapshot(y,null).entries;
 const close=use=>{
  const w=snapshot(y,'172-close'),{p,t}=Y.locate(w,id);
  const initial=dates(w);
  w.nextEntries41=field;
  if(use&&clubs.size)p.contact45={year:y,school:t.id,clubs:[...clubs]};
  const level=P.overall(p);
  const progress=measured.find(r=>r[2]==='route');
  const decision=Y.route42(w,t,p,y+1,progress[6],{before:progress[8],after:progress[9]});
  assert.deepEqual(initial,dates(w));assert.equal(w.day,172);
  const result={level,decision,held:p.contact45??null};
  if(result.held)assert.ok(result.held.clubs.every(c=>field[0].includes(c)&&clubs.has(c)));
  return result;
 };
 row.ordinary=close(false);row.contacts=close(true);
 assert.equal(row.ordinary.decision,row.contacts.held?.after??row.contacts.decision);
 // On a separate copy use the real transition, including licences and
 // birthdays. Carry over only the enquiries made above. Nobody is hired
 // by the test. The next ordinary school meeting may also pass.
 if(clubs.size){
  const w=snapshot(y,'172-close'),{p,t}=Y.locate(w,id);
  p.contact45={year:y,school:t.id,clubs:[...clubs]};
  assert.ok(S.validWorld(w));assert.ok(C.newSeason(w));
  assert.ok(w.day===0&&w.year===y+1&&S.validWorld(w));
  const invited=p.contact45?.clubs||[];
  assert.ok(invited.every(k=>clubs.has(k)&&w.entries[0].includes(k)));
  const entry=dates(w);
  Y.review(w);
  assert.deepEqual(entry,dates(w));assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
  row.actualOpening={invited,age:p.age,after:p.contact45?.after,
   offers:(p.race29?.offers||[]).map(x=>[x.club,x.years,x.weekly,x.fee]),due:p.race29?.due,reload:true};
 }
 console.log(JSON.stringify(row));
}
