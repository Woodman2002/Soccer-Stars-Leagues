// One management choice from an existing, freely generated pair of clubs.
// Run in a private build. Keep raw copies outside the distributable site.
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize,serialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_recruitment:R,world_loans:L,world_jobs:J,
 world_board:B,hall32:H,core_players:Q,world_market:M,world_prices:P,talent29:Y}=await engine();
const folder=process.argv[2],out=process.argv[3];
const read=d=>deserialize(gunzipSync(readFileSync(folder+'/before-1-'+d+'.v8.gz')));
const {build:source,w:base}=read(26),after=read(28);
const hash=createHash('sha256').update(readFileSync('dist/site/world/game-worker.js')).digest('hex');
assert.equal(source,after.build);
assert.deepEqual([base.seed,base.day,base.year,base.exact,base.perHalf],[23901,26,1,true,20]);
const club='c239',id='p1hf6oi6-2',original=after.w.teams[club].roster.find(x=>x.id===id);
const {owner,fee,share,pact27,option}=original.loan;
assert.equal(option,null);
const {rights,goal,refund42,cause42}=pact27;
const terms={rights,goal,refund42,cause42,fee28:fee};
const t=base.teams[club],contract=structuredClone(t.boss20.deal21);
base.unemployed20.rating=t.manager;
J.changeEmployer(base,t.id,false,true);base.private21.contract=contract;
B.clubObjective(base);base.target=t.assignment.place;
D.mandate21(base,true);H.sync(base);
const player=base.teams[owner].roster.find(x=>x.id===id);
assert.equal(player.name,original.name);
const report=R.report9(base,t,player);
const alternative=L.foregone42(base,t,report);
const forecast=R.minutes42(base,t,report);


function group(w){
 const team=w.teams[club];
 const squad=team.roster.map(x=>[x.id,x.name,Q.overall(x),x.loan?.owner||null,x.age]);
 return {club:team.id,day:w.day,year:w.year,cash:team.cash,quality:Q.quality(team),squad,boss:team.boss20?.id};
}
if(process.argv.includes('--advies')){
 const plan={hash,source,club:t.name,report:Q.overall(report),forecast,alternative,terms};
 console.log(JSON.stringify(plan,null,2));
 if(out&&out!=='--advies')writeFileSync(out,JSON.stringify({format:'ssl-backup-1',w:base}),{flag:'wx'});
 process.exitCode=0;
}else{
const pool=roundPool(1);
mkdirSync(out,{recursive:true});
const initial={source,hash,round:pool.hash,club:t.name,initial:group(base),name:player.name,age:player.age,weekly:Q.wage(player),share,fee,terms,
  report:Q.overall(report),forecast:[forecast.share,forecast.games],tracked:Object.keys(t.search28||{}),alternative};
console.log(JSON.stringify(initial));
const all=process.argv.includes('--alternatieven');
const keys=process.argv.includes('--koopruimte')?['passend']:all?['jeugd','koop']:['eigen','huur'];
const cases=keys.map(key=>{
 const file=out+'/'+key+'.v8';
 if(existsSync(file)){
  const s=deserialize(readFileSync(file));
  assert.deepEqual(initial,s.initial);
  return {key,file,w:s.w,records:s.records,offer:s.offer};
 }
 const w=structuredClone(base),team=w.teams[club];
 let offer;
 if(key==='jeugd'){
  const x=Y.list(w,team).find(x=>x.id==='plcu13d-4');
  const q=Y.ask(w,team,team,x);
  assert.equal(Y.offer(w,team,team,x,q.weekly,q.years),'');
  offer={id:x.id,name:x.name,origin:team.name,years:q.years,fee:q.fee,weekly:q.weekly};
 }
 if(key==='koop'||key==='passend'){
  const [seller,target]=key==='koop'?['c72','pqpysla-8']:['c64','p2jj4qh-4'];
  const s=w.teams[seller],x=s.roster.find(x=>x.id===target);
  const price=P.askingPrice(w,s,x,0,team);
  const q=D.negotiate20(w,team,x,D.proposal(w,team,x,s,3),{},price);
  assert.ok(M.offer(w,s.id,x.id,price,3,0,q.role,q.weekly,{sign28:q.fee}));
  offer={id:x.id,name:x.name,origin:s.name,years:3,fee:q.fee,weekly:q.weekly,price,report:Q.overall(R.report9(w,team,x))};
 }
 if(key==='huur'){
  assert.ok(L.borrow(w,owner,id,share,false,terms));
  const l=w.teams[club].roster.find(x=>x.id===id).loan;
  assert.deepEqual([l.share,l.fee,l.pact27.goal,l.pact27.rights],[share,fee,goal,rights]);
 }
 return {key,file,w,records:[group(w)],offer};
});
try{
 for(let end=27;end<187;end+=14)for(const {key,file,w,records,offer} of cases){
  if(w.finished||w.day>end)continue;
  const before=w.day;
  await C.advanceInBatches(w,{until:end,stop:false},async matches=>{
   assert.ok(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(matches);
  });
  assert.ok(w.finished||w.day>before,'Kalender stopte op dag '+w.day);
  records.push(group(w));
  if(before===26&&offer){
   console.log(key,offer,JSON.stringify(w.globe20.transfers.filter(r=>r[2]===offer.id)));
   if(!w.teams[club].roster.some(x=>x.id===offer.id))console.log('Geen overeenkomst',JSON.stringify(w.offers.filter(o=>o.id===offer.id)));
  }
  writeFileSync(file+'.new',serialize({initial,w,records,offer}));renameSync(file+'.new',file);
  console.log(key,w.day,w.fixtures.filter(f=>f.sc).length,records.at(-1).cash);
 }
 for(const {key,w,records,offer} of cases){
  assert.ok(w.finished&&w.fixtures.every(f=>f.sc&&!f.quick13));
  const matches=w.fixtures.filter(f=>[f.h,f.a].includes(club)&&f.type!=='friendly')
    .map(f=>[f.day,f.type,f.h,f.a,...f.sc]);
  const minutes=[];
  for(const s of Object.values(w.teams))for(const p of s.roster){
   const rows=p.life20?.years?.filter(y=>y[0]===1&&y[1]===club)||[];
   if(rows.length||p.id===id)minutes.push([p.name,p.id,s.id,rows.reduce((n,r)=>n+r[4],0),Q.overall(p)]);
  }
  const moving=w.globe20.transfers.filter(row=>row[0]===1&&(row[2]===id||row.slice(4,6).includes(club)));
  assert.ok(C.newSeason(w)&&w.year===2);
  const position=w.history[0].clubs[club];
  writeFileSync(out+'/'+key+'.json',JSON.stringify({initial,records,matches,minutes,moving,position,opening:group(w),offer}));
 }
}finally{await pool.close()}
}
