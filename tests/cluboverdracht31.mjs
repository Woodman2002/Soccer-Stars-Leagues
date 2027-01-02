// Reopen one recorded closing and pass the same owner through this
// build's normal backup and promotion process. No new day is played.
import {engine} from './bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const [input,season,folder]=process.argv.slice(2);
const year=Number(season);
assert.ok(input&&Number.isInteger(year)&&year>0&&folder);
const out=resolve(folder);
assert.notEqual(out,resolve(input));
mkdirSync(out);
const site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(readFileSync(join(site,'world/game-worker.js'))),ui=hash(readFileSync(join(site,'ui/game.js')));
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,talent29:Y}=await engine();
function snapshot(name){
 const bytes=readFileSync(join(input,name+'.v8.gz'));
 const payload=deserialize(gunzipSync(bytes));
 assert.equal(payload.node,process.versions.node);
 return {...payload,sourceFile:hash(bytes)};
}
const end=snapshot('slot-S'+year),opening=snapshot('opening-S'+(year+1));
const {club,academy}=end;
for(const k of ['build','club','source','start','academy'])assert.equal(end[k],opening[k]);
const euros=v=>Math.round(v*1000);
function summary(w){
 const t=w.teams[club],y=t.roster.find(a=>a.id===academy);
 assert.ok(w.exact&&w.unemployed20&&!w.coach&&w.club!==club&&w.owner21.active===club);
 assert.ok(w.owner21.portfolio[club].pct>50);
 return JSON.parse(JSON.stringify({
  year:w.year,day:w.day,finished:!!w.finished,club,anchor:w.club,division:t.division+1,
  private:euros(w.private21.cash),entries:w.private21.entries.length,pct:w.owner21.portfolio[club].pct,
  since:w.owner21.portfolio[club].since,book:w.owner21.book,cash:euros(t.cash),opening:euros(t.opening),
  coach:t.boss20.id,name:t.boss20.name,temporary:!!t.boss20.caretaker21,agreement:t.boss20.deal21,
  policy:t.policy21,mandate:!!Y.delegated42(w,t),sponsor:t.sponsor42?.signed,
  roster:t.roster.map(p=>[p.id,p.contract,p.week17,p.loan?.owner]),
  academy:y&&[y.id,y.contract,y.week17,y.life20?.gp,y.life20?.min],
  reports:w.history.map(h=>[h.year,h.reports.filter(f=>f.h===club||f.a===club).map(f=>[f.id,f.day,f.sc])])
 }));
}
async function throughBackup(w,name){
 const expected=summary(w);
 const file=await S.backupFile({format:'ssl-backup-1',w});
 const bytes=Buffer.from(await file.arrayBuffer());
 writeFileSync(join(out,name+'.ssl'),bytes,{flag:'wx'});
 const copy=(await S.readBackupFile(file)).w;
 assert.ok(S.validWorld(copy));
 assert.deepEqual(summary(copy),expected);
 return {world:copy,bytes:bytes.length};
}
const previous=summary(opening.w);
const closed=summary(end.w);
assert.ok(end.w.finished&&end.w.year===year&&opening.w.year===year+1&&!opening.w.day);
let last=await throughBackup(end.w,'slot');
const w=last.world;
assert.ok(C.newSeason(w));
const changed=summary(w);
assert.ok(!changed.day&&!changed.finished&&changed.year===year+1);
assert.ok(!changed.mandate&&!changed.policy.youth42);
const owner=D.office42(w,w.teams[club]);
assert.equal(owner.club,club);
assert.equal(owner.teams[club].offers22,owner.offers);
const t=w.teams[club],ledger=t.ledger;
assert.equal(ledger.year,year);
assert.equal(euros(ledger.opening),closed.opening);
assert.equal(euros(ledger.closing),changed.opening);
assert.equal(euros(ledger.net),changed.opening-closed.opening);
assert.equal(euros(ledger.balance9.cash),changed.opening);
assert.equal(euros(w.history.find(h=>h.year===year).clubs[club].money[0]),changed.opening);
const resumed=await throughBackup(w,'opening');
const next=resumed.world;
assert.equal(C.newSeason(next),false);
assert.deepEqual(summary(next),changed);
const differences=Object.keys({...previous,...changed}).filter(k=>JSON.stringify(previous[k])!==JSON.stringify(changed[k]));
for(const field of ['club','anchor','pct','since','private','entries','book','reports','year','day','finished','mandate'])
 assert.deepEqual(changed[field],previous[field],field);
const report={year,source:end.source,prior:end.build,build,ui,slot:end.sourceFile,opening:opening.sourceFile,
 exports:[last.bytes,resumed.bytes],differences,previous,changed};
writeFileSync(join(out,'verschillen.json'),JSON.stringify(report)+'\n',{flag:'wx'});
console.log('Overdracht',year,build,report.exports,differences,changed.cash,changed.opening,changed.name,
 changed.roster.length,changed.academy,changed.pct,changed.private);
