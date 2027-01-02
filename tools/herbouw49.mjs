// X-16. Eén besluit bij opening, daarna de bestaande clubbesturen, spelers,
// kalender en wedstrijdmotor. De referentie komt uit de afgesloten reeks.
// Lees alleen lokale vertrouwde bestanden uit tools/simulate.mjs --compact.
import {engine} from '../tests/bundle.mjs';
import {observeLineups} from './lineup-audit.mjs';
import {roundPool} from './round-pool.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,statfsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {serialize,deserialize} from 'node:v8';

const [src,out,id='c68',season='2']=process.argv.slice(2),year=Number(season);
assert.ok(src&&out&&year>1,'node tools/herbouw49.mjs BRON AFZONDERLIJKE_UITVOER CLUB JAAR');
const site=process.env.SSL_SITE||'dist/site';
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync(site+'/world/game-worker.js'));
const roundBuild=hash(readFileSync(site+'/world/game-round.js'));
const input=src+'/before-'+year+'-0.v8.gz';
const restore=name=>deserialize(gunzipSync(readFileSync(name)));
function original(y,d){
 const s=restore(src+'/before-'+y+'-'+d+'.v8.gz');
 assert.equal(s.build,build);assert.equal(s.roundBuild,roundBuild);
 assert.deepEqual([s.seed,s.w.perHalf,s.w.year,s.w.day,s.w.exact],[23901,20,y,d,true]);
 assert.ok(s.w.unemployed20&&!s.w.coach&&!s.w.owner21?.active);
 return s.w;
}
const old=JSON.parse(gunzipSync(readFileSync(src+'/season-'+(year-1)+'-last-match.json.gz')));
assert.equal(old.build,build);
const api=await engine();
const {world_career:C,world_deals:D,world_market:M,world_finance:F,core_players:P}=api;
const meta={build,roundBuild,source:hash(readFileSync(input)),id,year,node:process.versions.node,
 protocol:'Open verkoop voor hoogste lonen tot verschil met loonruimte is bereikt.'};
const report=o=>console.log(JSON.stringify({tijd:new Date().toISOString(),...o}));
const file=out+'/hervatten.v8.gz';
if(!existsSync(file))mkdirSync(out);
const pool=roundPool(1,site);
let checked=0;
async function until(w,d){
 const before=w.day;
 await C.advanceInBatches(w,{until:d-1,stop:false},async matches=>{
  assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
  checked+=matches.length;
  return pool.batch(matches);
 });
 assert.ok(w.finished||w.day>before&&w.day===d);
 assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
}
function opening(w){
 const t=w.teams[id];
 assert.ok(old.clubs[id].division<t.division+1);
 const q=F.wagePlan10(w,t);
 const gap=Math.round((q.weekly*52-q.capacity)*1000);
 assert.ok(gap>0);
 const listed=[];let annual=0;
 for(const p of t.roster.slice().sort((a,b)=>P.wage(b)-P.wage(a)||a.id.localeCompare(b.id))){
  // Identical eligibility and action to desk22 "Verkoop toestaan".
  if(p.loan||w.finished||M.agreement14(w,p)||!D.canRelease11(w,t,p)||p.available20===w.year)continue;
  const weekly=Math.round(P.wage(p)*1000);
  listed.push({id:p.id,name:p.name,weekly});
  p.available20=w.year;
  annual+=52*weekly;
  if(annual>=gap)break;
 }
 assert.ok(listed.length);
 const reference=original(year,0);
 for(const p of reference.teams[id].roster)if(listed.some(a=>a.id===p.id))p.available20=year;
 assert.deepEqual(w,reference);
 return {gap,annual,listed};
}
function write(name,bytes){
 const temp=name+'.'+process.pid;
 writeFileSync(temp,bytes,{flag:'wx'});
 renameSync(temp,name);
}
function save(w,rows,point){
 const space=statfsSync(out);
 assert.ok(space.bavail*space.bsize>384*1024*1024,'Onvoldoende vrije ruimte voor een nieuw controlepunt.');
 const games=w.fixtures.filter(f=>f.sc);
 assert.ok(games.every(f=>!f.quick13));
 report({year:w.year,day:w.day,finished:!!w.finished,played:games.length,checked,club:w.teams[id].name,
   cash:w.teams[id].cash,players:w.teams[id].roster.length,point});
 const data=gzipSync(serialize({meta,w,rows,checked}),{level:1});
 if(point)write(out+'/'+point+'.v8.gz',data);
 write(file,data);
}
try{
 let w,rows;
 if(existsSync(file)){
  const s=restore(file);
  assert.deepEqual(s.meta,meta);
  ({w,rows,checked}=s);
  report({resume:w.day,year:w.year,checked});
 }else{
  report(meta);
  const control=original(year,0);
  for(let d=1;d<=17;d++)await until(control,d);
  const target=original(year,17);
  assert.deepEqual(control,target);
  checked=0;
  w=original(year,0);rows=new Map();
  const choice=opening(w);
  const evidence={meta,match17:hash(JSON.stringify(target)),choice};
  write(out+'/keuze.json',JSON.stringify(evidence,null,2));
  report(evidence);
  save(w,rows,'aanbod');
 }
 const audit=observeLineups({players:P,tactics:api.world_tactics,deals:D,duty:api.world_international_duty},rows);
 while(w.year===year&&!w.finished){
  const next=w.day<28?w.day+1:w.day<154?w.day+7:w.day<164?Math.min(w.day+5,164):w.day+1;
  await until(w,next);
  if(w.finished){
   assert.ok(w.fixtures.every(f=>f.sc));
   save(w,rows,'slotdag');
  }else if([17,18,22,27,84,140,164,172].includes(w.day))save(w,rows,'dag'+w.day);
  else if(w.day%7===0||w.day>=164)save(w,rows);
 }
 if(w.year===year){
  const games=audit.finish(w,out,build);
  report(games);
  assert.equal(games.missing,0);
  assert.ok(C.newSeason(w)&&w.year===year+1&&w.history[0].year===year);
  assert.equal(Object.keys(w.teams).length,Object.keys(old.clubs).length);
  save(w,rows,'opening');
 }
 assert.equal(w.year,year+1);
 // The new registration happens during day 17 of the following season.
 while(w.day<18){
  await until(w,w.day+1);
  if(w.day===17)save(w,rows,'inschrijving');
  if(w.day===18)save(w,rows,'toelating');
 }
 assert.equal(w.registered42,w.year);
 report({done:true,day:w.day,year:w.year,checked});
}finally{await pool.close()}
