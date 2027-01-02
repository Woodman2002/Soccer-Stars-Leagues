import {engine} from '../tests/bundle.mjs';
import {writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_coach_talk:T,world_board:B,world_storage:S}=await engine('ui/game.js','ui/month.js');
const w=C.createWorld('c0',13);
assert.ok(T.first(w));
const r=T.current(w,w.club);
assert.equal(T.propose(w,r,{...r.terms,sign:7,years:4}),'');
assert.equal(T.sign(w,r),'');
// Same controlled results as in the closing test. These six games
// open the ordinary extension dialogue without forcing an outcome.
const fixtures=w.fixtures.filter(f=>f.type==='league'&&[f.a,f.h].includes(w.club)).sort((a,b)=>a.day-b.day);
w.day=fixtures[5].day+1;
for(const f of w.fixtures)if(f.type==='league'&&f.day<w.day)f.sc=[1,1];
const report=B.boardReport(w);
assert.ok(report.played>=6&&report.trust>=33);
assert.ok(S.validWorld(w));
const blob=await S.backupFile({format:'ssl-backup-1',w});
const back=await S.readBackupFile(blob);
assert.equal(back.w.private21.contract.until,4);
write(process.argv[2],Buffer.from(await blob.arrayBuffer()),{flag:'wx'});
console.log(w.day,report.played,report.trust,blob.size);
