// Isolated continuation of a real owner office. Never modifies the benchmark.
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_finance:F,talent29:Y}=await engine();
const [input,out]=process.argv.slice(2);
assert.ok(input&&out,'Geef de startkopie en de eigen uitvoermap op.');
const base=deserialize(gunzipSync(readFileSync(input)));
const build=createHash('sha256').update(readFileSync(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
assert.equal(base.build,build);assert.equal(base.node,process.versions.node);
let {w}=base;
delete base.w;
const {club,academy,start}=base;
assert.ok(w.exact&&w.perHalf===20&&w.year>=start&&w.year<start+2);
// Start in a new directory so a replay cannot replace the original observations.
mkdirSync(out);
function save(name){
 const target=join(out,name+'.v8.gz');
 writeFileSync(target+'.tmp',gzipSync(serialize({...base,w}),{level:1}));
 renameSync(target+'.tmp',target);
}
function report(stage,choices=[]){
 const t=w.teams[club],boss=t?.boss20;
 const record={...base,stage,year:w.year,day:w.day,finished:!!w.finished,seed:w.seed,exact:w.exact,half:w.perHalf,
  active:w.owner21.active,shares:w.owner21.portfolio[club],anchor:w.club,employee:w.unemployed20?null:w.club,
  private:w.private21.cash,cash:t?.cash,debts:t?.debt20,due:t?.salaryDue22,watch:t?.watch11,licence:t?.licence,
  country:t?.country,division:t?.division,coach:boss?.id,coachName:boss?.name,temporary:!!boss?.caretaker21,
  appointment:boss?.deal21,policy:t?.policy21,choices,
  academy:academy,school:t?.intake14?.players?.map(p=>p.id),sponsor:t?.sponsor42?.signed,roster:t?.roster.map(p=>[p.id,p.name,p.contract,p.week17,p.loan?.owner]),
  desk:t?.offers22,offers:w.offers,news:w.news.filter(n=>[n.office32,n.club].includes(club)).slice(0,8),
  games:w.fixtures.filter(f=>f.sc&&[f.h,f.a].includes(club)).map(f=>[f.id,f.h,f.a,f.sc,f.trainers22?.[club],f.human22])};
 const key='S'+w.year+'-'+String(w.day).padStart(3,'0')+'-'+stage;
 writeFileSync(join(out,key+'.json'),JSON.stringify(record)+'\n');
 console.log(key,club,t?.name,t?.cash,boss?.name,record.roster?.length,'duels',record.games.length,choices);
 assert.equal(record.active,club);assert.ok(record.shares.pct>50);
 assert.ok(w.unemployed20&&record.coach!=='me');
 assert.equal(record.offers.length,0);
 const d=D.office42(w,t);
 assert.ok(d&&d!==w&&d.club===club&&D.validOffice49(d));
 assert.equal(d.otherBids14,null);
 assert.equal(d.offers,t.offers22);
 for(const p of t.roster){
  assert.equal(Object.values(w.teams).filter(x=>x.roster.some(a=>a.id===p.id)).length,1);
 }
 for(const game of record.games)assert.notEqual(game[5],club);
 assert.ok(S.validWorld(w),key);
}
function begin(){
 const t=w.teams[club],notes=[];
 // Decide only at the two season openings. No special treatment at a
 // disappointing score, an approaching payment or a transfer deadline.
 assert.ok(!Y.delegated42(w,t));
 if(t.boss20.caretaker21){
  const first=D.ownerCandidates21(w,t).find(q=>!q.reason);
  if(first)notes.push(D.offerOwner21(w,t,first.id,first.pay,first.freedom));
 }
 if(!t.policy21.sponsorMandate)notes.push(F.sponsorAction42(w,t,'delegate',club));
 if(!t.boss20.caretaker21)notes.push(Y.delegate42(w,t,true)?'Jeugdmandaat verleend':'Geen jeugdmandaat');
 report('mandaten',notes);
}
try{
 report('start');
 while(w.year<start+2){
  if(w.day===0&&!w.finished)begin();
  while(!w.finished){
   const day=w.day;
   C.advance(w,{until:Math.min(day+13,172),stop:false});
   assert.ok(w.finished||w.day>day);
   report(w.finished?'afsluiting':'kalender');
   save('laatste');
  }
  save('slot-S'+w.year);
  assert.ok(C.newSeason(w));
  const file=await S.backupFile({format:'ssl-backup-1',w});
  w=(await S.readBackupFile(file)).w;
  report('hervat');
  save('opening-S'+w.year);
  save('laatste');
 }
 console.log('Voltooid',start,w.year,w.day);
}catch(error){
 save('onderzoek');
 throw error;
}
