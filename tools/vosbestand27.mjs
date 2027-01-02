import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [src]=process.argv.slice(2);
const digest=data=>createHash('sha256').update(data).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const euro=x=>x==null?null:Math.round(x*1000);
const {world_jobs:J,world_competitions:K,world_market:M,world_recruitment:R,world_finance:F,world_deals:D,world_loans:L}=await engine();
const path=src+'/before-5-0.v8.gz',raw=file(path),data=deserialize(unpack(raw));
const {w}=data;
assert.ok(w.day===0&&w.year===5&&w.seed===23901&&w.unemployed20);
const t=w.teams.c26,id='pxz3vy2-2',parent=Object.values(w.teams).find(x=>x.roster.some(p=>p.id===id)),p=parent.roster.find(p=>p.id===id);

// Neither the real club nor the replay have identified this lead via
// scouting at opening. Only the direct desk comparison names the player.

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
J.changeEmployer(w,t.id,false,true);
console.log('Opname geldig',S.validWorld(w),p.name,t.name);
const blob=await S.backupFile({format:'ssl-backup-1',w});
const back=await S.readBackupFile(blob);
assert.equal(back.w.club,t.id);
assert.equal(back.w.teams[t.id].cash,t.cash);
import {writeFileSync} from 'node:fs';
writeFileSync(process.argv[3],Buffer.from(await blob.arrayBuffer()),{flag:'wx'});
console.log(blob.size);
