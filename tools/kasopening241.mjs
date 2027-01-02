// H-F17, copy of the archived opening only. No replacement world or save.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const root=resolve(process.argv[2]);
const site=process.env.SSL_SITE=resolve(process.env.SSL_SITE||resolve(root,'../site'));
const out=resolve(process.argv[3]||'docs/meting-3.0/duur241/kasopening');
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const snapshot='677abf72b897ca2fc0c8b3ebf6f19cbe1d4d962b3fe02fadf62849b7538c0980';
const hash=x=>createHash('sha256').update(x).digest('hex');
const file=resolve(root,'world.v8');
const source=readFileSync(file);
assert.equal(hash(source),snapshot);
assert.equal(hash(readFileSync(resolve(site,'world/game-worker.js'))),build);
const archive=deserialize(source),{w}=archive;
assert.deepEqual([archive.build,archive.seed,archive.half,w.year,w.day,w.seed,w.perHalf],[build,23901,20,11,0,23901,20]);
assert.ok(w.exact && w.unemployed20 && !w.owner21?.active && !w.coach && !w.custom);
const opening=JSON.parse(gunzipSync(readFileSync(resolve(root,'season-11-opening.json.gz'))));
assert.deepEqual([opening.build,opening.year,opening.day,opening.seed],[build,11,0,23901]);
const {world_career:C,world_competitions:K,world_deals:D}=await engine();
const ids=Object.keys(w.teams).sort((a,b)=>+a.slice(1)-b.slice(1));
assert.equal(ids.length,272);
const euros=x=>{assert.ok(Number.isFinite(x));return Math.round(x*1000)+0};
const compareRoster=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort());
const select=t=>t.roster.filter(p=>p.contract>0 && p.coverSlot==null && p.loan?.owner!==t.id);
for(const id of ids){
 const t=w.teams[id],o=opening.clubs[id];
 assert.ok(!D.controls42(w,id));
 assert.equal(o.name,t.name);
 assert.equal(euros(t.cash),euros(o.cash));
 compareRoster(select(t).map(p=>p.id),o.roster.map(p=>p.id));
}
function observe(day){
 assert.deepEqual([w.year,w.day],[11,day]);
 const all=new Set();
 return Object.fromEntries(ids.map(id=>{
  const t=w.teams[id],members=select(t),own=members.filter(p=>!p.loan);
  const fit=members.filter(p=>!(p.injuredUntil>day||p.suspended20>day));
  const missing=['stand','training','medical'].filter(k=>t.absent9?.includes(k));
  assert.equal(K.eligible22(w,t),fit.length>=5 && !missing.length);
  for(const p of members){assert(!all.has(p.id));all.add(p.id)}
  return [id,{kas:euros(t.cash),achterstand:euros((t.playerDue11||0)+(t.salaryDue22||0)),
   eigen:own.length,huur:members.length-own.length,fit:fit.length,
   eigen_fit:fit.filter(p=>!p.loan).length,voorzieningen_mis:missing.join('+'),
   divisie:t.division+1,toezicht:t.watch11?.level||0,verbod:Number(!!t.watch11?.ban),
   wacht_op_toelating:Number(!!t.pending22)}];
 }));
}
const start=observe(0);
C.advance(w,{until:16,stop:false});
const morning=observe(17);
assert.notEqual(w.registered42,11);
const original=K.registration22;
let before,after;
K.registration22=function(world){
 assert.equal(world,w);
 assert.equal(before,undefined);
 before=observe(17);
 const outcome=original.call(this,world);
 after=observe(17);
 return outcome;
};
try{C.advance(w,{until:17,stop:false})}finally{K.registration22=original}
assert.equal(w.registered42,11);
assert.ok(before&&after);
const final=observe(18);
assert.equal(hash(readFileSync(file)),snapshot);

const lines=[];
for(const id of ids){
 const t=w.teams[id],a=before[id],b=after[id];
 assert.equal(b.wacht_op_toelating,Number(a.fit<5 || !!a.voorzieningen_mis));
 assert.equal(final[id].wacht_op_toelating,b.wacht_op_toelating);
 for(const key of ['fit','huur','eigen','eigen_fit','kas','achterstand'])assert.equal(a[key],b[key]);
 const line={id,club:t.name,inschrijving:b.wacht_op_toelating?'gemist':'toegelaten'};
 for(const [stage,row] of Object.entries({start:start[id],ochtend17:morning[id],toets17:a,ochtend18:final[id]}))
  for(const [key,value] of Object.entries(row))line[stage+'_'+key]=value;
 lines.push(line);
}
const missed=lines.filter(r=>r.inschrijving==='gemist');
console.log(lines.length,'besluiten. Gemist',missed.map(r=>r.club));
for(const r of lines.filter(r=>r.start_fit<5||r.inschrijving==='gemist'||['c11','c18','c25','c58','c242'].includes(r.id)))
 console.log(r.club,r.start_kas,r.start_fit,r.ochtend17_fit,r.toets17_fit,r.toets17_huur,r.toets17_kas,r.toets17_achterstand,r.inschrijving,r.ochtend18_fit);
const escape=x=>'"'+String(x).replaceAll('"','""')+'"';
const csv=[Object.keys(lines[0]),...lines.map(r=>Object.values(r))].map(row=>row.map(escape).join(';')).join('\n')+'\n';
mkdirSync(out,{recursive:true});
writeFileSync(resolve(out,'inschrijving11.csv'),'\ufeff'+csv);

