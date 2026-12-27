// Extract the actual schedule before the first league day, including vacancies.
// Compare it to the last evening. Do not advance a saved world.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_competitions:K,world_deals:D}=await engine();
const folder=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.44/data';
const build=createHash('sha256').update(readFileSync('dist/site/world/game-worker.js')).digest('hex');
const years=[];
function stage(y,d){
 const entry=deserialize(gunzipSync(readFileSync(folder+'/before-'+y+'-'+d+'.v8.gz')));
 assert.equal(entry.build,build);
 const w=entry.w;
 assert.equal(w.year,y);assert.ok(w.unemployed20&&w.exact&&w.perHalf===20&&!w.coach&&!w.owner21?.active);
 assert(Object.values(w.teams).every(t=>!D.controls42(w,t.id)));
 return w;
}
for(let y=1;y<=10&&existsSync(folder+'/after-'+y+'.v8');y++){
 const w=stage(y,26),end=stage(y,'172-close');
 assert.equal(w.day,26);assert.equal(end.day,172);
 const next=deserialize(readFileSync(folder+'/after-'+y+'.v8')).w;
 const history=next.history[0];
 const fields={},statements={};
 for(const c in K.initialCo){
  fields[c]=Array.from({length:5},(_,i)=>K.division(w,c,i));
 }
 for(const t of Object.values(w.teams)){
  const s=end.teams[t.id],c=s.commerce9,h=history.clubs[t.id];
  statements[t.id]={name:t.name,country:t.country,level:t.division+1,excluded:!!t.pending22,
    departure:s.withdrawn22===y,sponsor:c?.year===y?c?.earned42:null,deal:c?.deal,partner:c?.partner,
    bonusRate:c?.perMatch42,points:h?.points42,place:h?.place,division:h?.division,next:h?.next,
    duty:t.licence?.points,reason:t.licence?.action,competition:h?.europe};
 }
 const games=w.fixtures.filter(f=>['league','wait'].includes(f.type)).map(({id,day,h,a,type,code,stage})=>({id,day,h,a,type,code,stage}));
 const exits=(end.withdrawals22||[]).filter(t=>t.year===y);
 const valid=end.fixtures.filter(f=>f.sc).length;
 assert(valid===end.fixtures.length&&end.fixtures.every(f=>!f.quick13));
 assert.equal(new Set(end.fixtures.map(f=>f.id)).size,valid);
 const ranking=K.ranking(next),live=K.europeContribution(end);
 assert.deepEqual(next.euOrder11,K.ranking(end).map(r=>r.country));
 assert.deepEqual(next.co,live?[...end.co.slice(-4),live]:end.co);
 assert.deepEqual(history.countries44,ranking.map((r,i)=>[r.country,r.points,live?.[r.country]??null,...K.slots[i]]));
 assert.equal(!!live,y>1);
 assert.equal(new Set((w.entries||[]).flat()).size,(w.entries||[]).flat().length);
 years.push({year:y,fields,games,statements,exits,valid,entries:w.entries,final:next.entries,
  coefficients:K.europeContribution(end),rank:ranking.map(r=>r.country),ordered:next.euOrder11});
 console.log(y,valid,'ingepland',games.length,'terugtrekkingen',exits.length,'clubs',Object.keys(statements).length);
}
writeFileSync(out+'/roosters44.json.gz',gzipSync(JSON.stringify(years)));
