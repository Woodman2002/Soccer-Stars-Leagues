import {engine} from '../tests/bundle.mjs';
import {observeContinuity} from '../tools/continuity-audit.mjs';
import {readFileSync,mkdtempSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const setup=async()=>{
 const {world_facilities:facilities,world_competitions:competitions,world_licence:licence,
  world_abroad:abroad,world_loans:loans,core_players:players,world_deals:deals,world_finance:finance}=await engine();
 return {facilities,competitions,licence,abroad,loans,players,deals,finance};
};
const read=d=>{
 const {w,build}=deserialize(gunzipSync(readFileSync('../Onderzoek-2.44/poging5/sim-23901-20/before-1-'+d+'.v8.gz')));
 assert.equal(build,'d864d8d10bafed5e5bbc130a14d47592c15b2fc65ec6c700ca1b3fc0761dfd96');return w;
}
const digest=w=>createHash('sha256').update(JSON.stringify(w)).digest('hex');
const read20=read(20).teams;
for(const day of [18,20]){
 const w=read(day),v=structuredClone(w),a=await setup(),b=await setup();
 const ids=Object.keys(w.teams).filter(id=>w.teams[id].playerDue11||w.teams[id].salaryDue22);
 const dir=mkdtempSync('dist/meetproef-'),obs=observeContinuity(b,v,dir);
 for(const [x,z] of [[a,w],[b,v]]){
  x.finance.saleDay9(z);
  if(day===20){x.finance.month11(z,6/52);x.deals.payroll21(z,6/52)}
  x.licence.distress22(z);
  if(day===20)for(const id of ids)x.facilities.considerBuilding(z,z.teams[id]);
  x.abroad.day42(z);
 }
 obs.flush();assert.equal(digest(w),digest(v));
 const lines=file=>gunzipSync(readFileSync(dir+'/'+file+'-1.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s));
 const rows=lines('continuity'),proof=lines('herstel');
 let total=0,exit=0,paid=0,release=0;
 for(const id of ids){
  const t=v.teams[id],positions=rows.filter(x=>x[3]===id&&x[2]==='day');
  assert.equal(positions.length,1);
  const [row]=positions;assert.equal(row[4],t.cash);assert.equal(row[5],t.playerDue11||0);assert.equal(row[6],t.salaryDue22||0);
  assert.equal(row[8],t.watch11?.level||0);
  const events=proof.filter(e=>e.id===id);
  if(!row[5]&&!row[6])paid++;
  if(events.find(e=>e.event==='hearing'&&e.before.watch>=2)&&row[8]<2)release++;
  if(day===20){
   const sum=k=>events.filter(e=>e.event===k&&e.ok).reduce((s,e)=>s+(k==='sale'?e.receipt.price:e.before.site.exit),0);
   const sale=sum('sale'),end=sum('settled');
   assert.equal(sale,t.flows.liquidation-(read20[id].flows.liquidation||0));
   assert.equal(end,t.flows.serviceExit44||0);
   assert.equal(row[28].ground,end);
   total+=sale;exit+=end;
  }
 }
 console.log({day,clubs:ids.length,paid,release,total,exit,world:digest(v),dir});
}
