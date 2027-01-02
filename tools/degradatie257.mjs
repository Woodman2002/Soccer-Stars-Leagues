// Eén bewaarde seizoensafrekening naar standaarduitvoer. Geen spelstart.
import {readFileSync as file,existsSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
// Inspect the S8 project meeting on a separate study copy. Only a
// byte-for-byte identified historical worker may be used for this replay.
function meetings(root,site){
 const source=file(site+'/world/game-worker.js','utf8');
 const digest=v=>createHash('sha256').update(v).digest('hex');
 const build=digest(source);
 assert.equal(build,'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f');
 function load(day){
  const r=deserialize(gunzipSync(file(root+'/before-8-'+day+'.v8.gz')));
  assert.deepEqual([r.build,r.w.year,r.w.day,r.w.prepared,r.w.seed],[build,8,day,day-1,23901]);
  return r.w;
 }
 const mark='considerBuilding(w,club,tables);';
 assert.equal(source.split(mark).length,2);
 const hook=`{
   const audit=[];
   const before=[club.cash,club.flows?.projects||0];
   considerBuilding(w,club,tables,audit);
   register(club.id,club.name,before,club.cash,club.flows?.projects||0,audit);
 }`;
 const trace=[];
 const C=Function('self','register',source.slice(0,source.indexOf('const module49=')).replace(mark,hook)+'\nreturn module48;')({},
  (id,name,before,cash,after,audit)=>trace.push({id,name,before:before[0],cash,projects:after-before[1],audit}));
 const w=load(19);
 C.advance(w,{until:21,stop:false});
 assert.equal(w.day,22);
 assert.equal(trace.length,272);
 const ref=load(22);
 const projection=w=>JSON.stringify([w.day,w.globe20.transfers,w.fixtures.map(f=>[f.id,f.h,f.a,f.day,f.sc]),
  Object.values(w.teams).map(t=>[t.id,t.cash,t.flows,t.roster.map(p=>[p.id,p.contract,p.week17,p.loan]),t.construction,t.parallel37])]);
 assert.equal(digest(projection(w)),digest(projection(ref)));
 console.log(JSON.stringify({build,hash:digest(projection(w)),trace}));
}

const [root,yr]=process.argv.slice(2),year=Number(yr);
if(yr==='overleg')meetings(root,process.argv[4]);
else{
const path=root+'/after-'+year+'.v8';
const {build,w,seed,half}=deserialize(existsSync(path)?file(path):
 execFileSync('zstd',['-dc',path+'.zst'],{maxBuffer:256*1024**2}));
assert.deepEqual([seed,half,w.year,w.day,w.history[0].year],[23901,20,year+1,0,year]);
const h=w.history[0],clubs={},changes={};
function contracts(id,history){
 const step=history?.events?.filter(e=>e[0]===year&&['Verlenging','Optie gelicht','Contract afgelopen','Voorcontract',
  'Afspraak geschonden','Contract ontbonden','Vertrekwens','Vertrek uitgesteld','Vertrekwens afgerond'].includes(e[2]));
 if(step?.length)changes[id]=step;
}
for(const t of Object.values(w.teams)){
 const k=t.id,r=h.clubs[k],l=t.ledger;
 const c=t.commerce9,s=t.sponsor42,b=s?.signed;
 const m=l?.media44;
 clubs[k]={
  played:r?.division,sport:r?.sport42,next:r?.next,admitted:r?.admitted42,rank:r?.place,
  licence:r?.licence?.action,level:t.division,status:t.licence?.action,
  sponsor:b&&[s.year,b.day,b.name,b.partner,b.deal,b.variable],
  receipts:c&&[c.year,c.partner,c.deal,c.total,c.seats,c.earned42||0,c.money,c.loose,c.closed,c.remaining,c.deferred],
  media:m&&[m.year,m.status,m.pct,m.advance,m.proceeds],
  clauses:t.roster.map(p=>[p.id,p.contract,p.week17,!!p.terms20?.adjust]),
  facilities:t.facilities&&[t.facilities.stand,t.facilities.training,t.facilities.medical,t.facilities.scouting,t.facilities.commerce]
 };
 for(const p of t.roster)contracts(p.id,p.life20);
}
for(const p of w.free)contracts(p.id,p.life20);
for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])contracts(p.id,p.life20);
for(const r of w.globe20.retired||[])if(typeof r[9]==='string')contracts(r[0],JSON.parse(r[9]));
console.log(JSON.stringify({year,build,clubs,changes}));
}

