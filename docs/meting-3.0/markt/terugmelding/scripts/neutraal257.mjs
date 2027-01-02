// Neutrale werelddoorloop vanaf de bestaande compacte tussenstand, zonder nieuwe loopbaan op te bouwen.
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack}from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {observer} from './observer.mjs';
const src=resolve(process.argv[2]),folder=join(src,'dist/site'),sim=join(src,'dist/sim-23901-20');
const digest=x=>createHash('sha256').update(x).digest('hex');
const hash=x=>digest(JSON.stringify(x));
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
let code=read(join(folder,'world/game-worker.js'),'utf8');
assert.equal(digest(code),build);
const {roundPool}=await import(pathToFileURL(join(src,'tools/round-pool.mjs')));
const pool=roundPool(1,folder);
const modules=JSON.parse(read(join(src,'src/bundles.json')))['world/game-worker.js'];
function add(needle,statement){
 assert.equal(code.split(needle).length,2,needle);
 code=code.replace(needle,needle+'\n '+statement);
}
add('m[t.id]=w.day+Math.ceil((1+plan.insight*5)*Math.log1p(1+fit)/(1+plan.pressure));','globalThis.observe1229.follow(w,p,t,m[t.id]);');
// Onderscheid terugmelding vanwege een geldig voorstel strikt van een algemeen contact.
add('w.crossBids42?.some(x=>x.to===id&&x.id===p.id))continue;\n   call(id,p);','globalThis.observe1229.callback(w,p,id);');
add('function live28(w,p,exclude){','const __pairs1229=[];');
add('const r=module37.liveCandidate44(w,p,x);','__pairs1229.push([x.buyer,!!r]);');
const idx=code.indexOf('function live28(w,p,exclude){'),end=code.indexOf('return best;',idx);
assert(end>idx&&end<idx+1100);
code=code.slice(0,end)+'globalThis.observe1229.checked(w,p,__pairs1229);\n '+code.slice(end);
add('const src=locate(w,first.owner,id),p=src?.[1],win=p&&module37.live28(w,p);','if(p&&first.owner==="free")globalThis.observe1229.resolved(w,p,win?.buyer?.id);');
add('function recordDeal(w,p,from,to,fee,type,by32){','if(from==="free")globalThis.observe1229.moved(w,p,to,type);');
const mode=process.argv[3];
if(mode){
 assert(['oorzaken','kas'].includes(mode));
 const addon=mode==='kas'?'./oorzaak-kas.mjs':'./oorzaken257.mjs';
 code=(await import(addon)).instrumentDetail(code);
}
const names={D:'world/deals',B:'world/licence',M:'world/market',V:'core/players',C:'world/career'};
const fields=Object.entries(names).map(([k,n])=>{const i=modules.indexOf(n+'.js');assert(i>=0);return k+':module'+i});
globalThis.self={};
const {pkg}=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport const pkg={'+fields.join(',')+'}').toString('base64'));
function archived(day){
 const body=read(join(sim,'before-1-'+day+'.v8.gz'));
 const {w,build:id,roundBuild,seed,half,node}=deserialize(unpack(body));
 assert.deepEqual([id,roundBuild,seed,half,node,w.year,w.day,w.exact],[build,pool.hash,23901,20,process.versions.node,1,day,true]);
 assert(w.unemployed20&&!w.coach&&!w.owner21?.active);
 return {w,original:digest(body),world:hash(w)};
}
const opening=archived(0);
const {C,V}=pkg,w=opening.w;pkg.w=w;
const rows=w.free.map(p=>({p,id:p.id,name:p.name,rating:V.overall(p)}));
const observations=observer(pkg,rows);
const log={build,roundBuild:pool.hash,seed:w.seed,n:rows.length,opening:{original:opening.original,world:opening.world},checks:[]};
try{
 for(let day=1;day<=(mode?5:27);day++){
  await C.advanceInBatches(w,{until:day-1,stop:false},batch=>pool.batch(batch));
  assert.equal(w.day,day);
  const n=rows.length-rows.filter(({p})=>w.free.includes(p)).length;
  console.error(new Date().toISOString(),day,n);
  if(![17,19,22,27].includes(day))continue;
  const ref=archived(day),world=hash(w);
  const checkpoint={day,n,original:ref.original,expected:ref.world,world};
  if(world!==ref.world){
   const different=Object.keys({...w,...ref.w}).filter(k=>hash(w[k]??null)!==hash(ref.w[k]??null));
   console.error('verschil in velden',different);
  }
  assert.equal(world,ref.world,'Afwijkende wereld op dag '+day);
  log.checks.push(checkpoint);
  write('bewijs/v257-waarborg.json',JSON.stringify(log,null,2));
 }
 if(!mode)write('bewijs/v257.json',JSON.stringify(observations.end()));
 else{
  const first=observations.end();
  const source=JSON.parse(read('bewijs/v257.json'));
  const before=source.players.map(r=>[r.id,r.events.filter(e=>e.d<5)]),after=first.players.map(r=>[r.id,r.events]);
  assert.equal(hash(after),hash(before));
  const match={worker:build,players:before.length,n:before.reduce((n,[id,entries])=>n+entries.length,0),hash:hash(before),events:globalThis.gronden257};
  write('bewijs/v257-'+mode+'.json',JSON.stringify(match,null,2));
 }
}finally{await pool.close()}
