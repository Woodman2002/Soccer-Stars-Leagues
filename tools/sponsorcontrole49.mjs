// Gebruik alleen vertrouwde lokale meetbestanden van de genoemde versie.
// Vergelijk twee onafhankelijke uitvoeringen, niet de hervatfunctie. Deze
// controle herschrijft geen bestand en laat de controle op versies intact.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [path,older,latest='dist/site',season='1',start='17',finish='19']=process.argv.slice(2);
assert.ok(path&&older,'node tools/sponsorcontrole49.mjs MAP_SIMULATIE OUD_SITE [NIEUW_SITE] [SEIZOEN] [VAN] [TOT]');
const hash=b=>createHash('sha256').update(b).digest('hex');
const build=site=>hash(readFileSync(resolve(site,'world/game-worker.js')));
const record=day=>{
 const file=day==='after'?'after-'+season+'.v8':'before-'+season+'-'+day+'.v8.gz';
 const raw=readFileSync(resolve(path,file));
 return deserialize(file.endsWith('gz')?gunzipSync(raw):raw);
};
const input=record(start),target=record(finish);
assert.equal(input.build,build(older));
assert.equal(target.build,input.build);
assert.equal(input.w.year,+season);
assert.equal(target.w.year,+season+Number(finish==='after'));
assert.ok(input.w.unemployed20&&!input.w.owner21?.active&&!input.w.coach&&input.w.exact);
assert.ok(Object.values(input.w.teams).every(t=>t.sponsor42?.advice49==null));
const games=w=>w.fixtures.filter(f=>f.sc).length;
async function replay(site){
 process.env.SSL_SITE=site;
 const {world_career:C,world_deals:D}=await engine();
 const w=structuredClone(input.w);
 assert.ok(Object.values(w.teams).every(t=>!D.controls42(w,t.id)));
 const closing=finish==='after'||target.w.finished;
 if(closing)assert.ok(finish==='after'||finish.endsWith('-close'));
 else assert.ok(w.day<target.w.day);
 // Eén dag per oproep wordt ook gebruikt voor de hoorzittingen in simulate.
 while(!w.finished&&(closing||w.day<target.w.day)){
  const day=w.day;
  await C.advance(w,{until:day,stop:false});
  assert.ok(w.finished||w.day===day+1,'Kalender staat stil of slaat een dag over');
 }
 const added=games(w)-games(input.w);
 const signed=Object.values(w.teams).filter(t=>t.sponsor42?.signed?.day===18).length;
 if(finish==='after')assert.ok(C.newSeason(w));
 assert.equal(w.day,target.w.day);
 console.log('Versie',build(site),'clubs',Object.keys(w.teams).length,'nieuwe duels',added,
  'contracten op dag 18',signed,'wereld',hash(JSON.stringify(w)));
 return w;
}
const old=await replay(older),next=await replay(latest);
function equal(a,b,label){
 for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
  const digest=o=>hash(JSON.stringify(o[k])??'<leeg>');
  assert.equal(digest(a),digest(b),label+' · '+k);
 }
 assert.deepEqual(a,b);
}
equal(old,target.w,'Oorspronkelijke meting vergeleken met replay');
equal(old,next,'Eigen replay oude en nieuwe versie');
console.log('Beide werelden zijn volledig gelijk aan de waarneming van seizoen',season,'tussen',start,'en',finish+'.');
