// Uit eigen V8-meetbestand. Lees uit het spelmenu alleen de echte routines
// voor compressie, export en importcontrole, zonder een browserdatabase te openen.
import assert from 'node:assert/strict';
import {readFileSync as file,writeFileSync as save} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
const [path,root]=process.argv.slice(2);
const site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=x=>hash(JSON.stringify(x));
const bytes=x=>Buffer.byteLength(JSON.stringify(x));
const raw=file(path),{w,source}=deserialize(unpack(raw));
assert(source.seed===23901&&w.seed===source.seed&&w.exact&&w.perHalf===20&&w.unemployed20&&!w.owner21?.active&&!w.coach);
assert.equal(source.node,process.versions.node);
for(const [key,name] of [['build','world/game-worker.js'],['round','world/game-round.js'],['ui','ui/game.js']])
 assert.equal(hash(file(site+'/'+name)),source[key]);
const checkpoint=JSON.parse(file(root+'/'+w.year+'-'+w.day+'-opslag.json'));
for(const [k,v] of Object.entries(source))assert.equal(checkpoint[k],v);
assert.equal(checkpoint.bytes,bytes(w));
const played=w.fixtures.filter(f=>f.sc);
assert.equal(played.length,checkpoint.games);
assert.equal(digest(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner])),checkpoint.gameHash);
assert.equal(w.history.length,w.year-1);
const reports=w.fixtures.filter(f=>typeof f.packed23==='string');
const bundle=JSON.parse(file('src/bundles.json'))['ui/game.js'];
let code=file(site+'/ui/game.js','utf8');
assert.equal([...code.matchAll(/^const module\d+=/gm)].length,bundle.length);
const index=k=>{const i=bundle.indexOf(k);assert(i>=0,k);return 'module'+i};
const stop=code.indexOf('const '+index('ui/month.js')+'=');
assert(stop>0);
code=code.slice(0,stop);
const marker='return {database,careerId,';
assert.equal(code.split(marker).length,2);
code=code.replace(marker,'return {pack20,unpack20,validBackupWorld,'+marker.slice('return {'.length));
code+='\nexport {'+index('world/storage.js')+' as S,'+index('core/clock.js')+' as clock,'+index('core/physics.js')+' as physics};\n//# sourceURL=herlaad327-ui.js';
Object.assign(globalThis,{self:{},window:{addEventListener(){}},location:new URL('https://localhost/'),
 localStorage:{getItem:()=>null},matchMedia:()=>({matches:false,addEventListener(){}}),
 document:{addEventListener(){},documentElement:{classList:{toggle(){}}}}});
const {S,clock,physics}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
code=null;
const regular=clock.makeClock(clock.durationFor(w.perHalf)).regular;
assert.equal(regular/physics.HZ,240);
const original=digest(w);
const data={format:'ssl-backup-1',w,match:null};
const packed=await S.pack20(w);
const archive=packed.packed20?.blob?.size??0;
if(w.history.length)assert(archive>0);
const reload=await S.unpack20(structuredClone(packed));
assert.equal(digest(reload),original,'Afwijking na lokale archiefcompressie');
assert(S.validWorld(reload));
const blob=await S.backupFile(data);
const parsed=await S.readBackupFile(blob);
assert.equal(digest(parsed.w),original,'Afwijking na export en teruglezen');
assert(S.validBackupWorld(parsed,'ssl-controle327'),'Controle van teruggelezen export');
assert.equal(digest(parsed.w),original,'Laden past gegevens aan');
assert.equal(digest(w),original,'Meting wijzigde de bronkopie');
const result={...source,year:w.year,day:w.day,regular,seconds:regular/physics.HZ,history:w.history.length,games:played.length,
 bytes:checkpoint.bytes,historyBytes:bytes(w.history),fixturesBytes:bytes(w.fixtures),
 archivedBlobBytes:archive,exportBytes:blob.size,activeReports:reports.length,
 worldHash:original,sourceHash:hash(raw),valid:true};
// Alleen bij een expliciet uitvoerpad een importeerbaar spelbestand leveren.
if(process.argv[4]){
 const filename=process.argv[4];
 const buffer=Buffer.from(await blob.arrayBuffer());
 assert.equal(buffer.length,blob.size);
 assert.equal(filename.endsWith('.gz'),blob.type==='application/gzip');
 save(filename,buffer,{flag:'wx'});
 result.backupHash=hash(buffer);
}
console.log(JSON.stringify(result));
