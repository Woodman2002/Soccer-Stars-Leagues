// Some teams start above division four and enter the waiting room only
// after registration. Use the actual preceding morning for missing fields.
import {readdirSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src,target,years]=process.argv.slice(2);
assert.ok(src&&target&&Number.isInteger(+years)&&+years>0);
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const {world_finance:F,world_competitions:T}=await engine();
const extra=[];
for(let year=1;year<=+years;year++){
 const snapshot=day=>{
  const data=JSON.parse(unpack(read(src+'/wacht-'+year+'-'+day+'.json.gz')));
  assert.deepEqual([data.year,data.build],[year,build]);
  return data;
 };
 const before=snapshot(17),after=snapshot(18);
 const prefix='wacht-'+year+'-';
 const endings=readdirSync(src).filter(f=>f.startsWith(prefix)&&f.endsWith('-slot.json.gz'));
 assert.equal(endings.length,1);
 const closing=snapshot(endings[0].slice(prefix.length,-'.json.gz'.length));
 const entry=new Set([snapshot(0),after,snapshot(27),closing].flatMap(x=>
    x.clubs.filter(t=>t.d===4).map(t=>t.id)));
 const missing=[...entry].filter(id=>!before.clubs.some(t=>t.id===id));
 if(!missing.length)continue;
 const saved=deserialize(unpack(read(src+'/before-'+year+'-17.v8.gz'))),w=saved.w;
 assert.deepEqual([saved.build,w.seed,w.year,w.day],[build,before.seed,year,17]);
 const prior=hash(JSON.stringify(w));
 function facts(id){
  const t=w.teams[id];
  const contracts=t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==t.id);
  const gap=T.registrationGap42(w,t);
  return {id,count:contracts.length,gap:Number.isFinite(gap)?gap:'facilities',
          arrears:F.round9((t.playerDue11||0)+(t.salaryDue22||0))};
 }
 for(const t of before.clubs){
  assert.deepEqual(facts(t.id),{id:t.id,count:t.contracts.length,gap:t.gap,arrears:t.arrears});
 }
 extra.push({build,year,seed:w.seed,day:w.day,clubs:missing.map(facts)});
 assert.equal(prior,hash(JSON.stringify(w)));
 console.log(year,'dag 17',before.clubs.length,'gecontroleerd',missing,'aangevuld');
}
write(target,JSON.stringify(extra));
