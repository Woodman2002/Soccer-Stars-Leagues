// Rebuild the recorded points and cash of a simulated career independently.
// node tools/europad49.mjs dist/sim-23901-20/before-5-17.v8.gz > dist/europa.json
import {readFileSync as read,existsSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_competitions:K}=await engine();
const file=process.argv[2];assert.ok(file,'Geef de laatste seizoenstand mee');
const dir=dirname(file),bytes=read(file),state=deserialize(file.endsWith('.gz')?unpack(bytes):bytes),w=state.w||state;
function json(name){
 const path=join(dir,name);
 if(!existsSync(path))return;
 const buffer=read(path);
 return JSON.parse(name.endsWith('.gz')?unpack(buffer):buffer);
}
const years=w.history.slice().reverse(),rows=[],records=[];
const who=id=>(w.teams[id]||w.defunct22?.[id]);
const euros=['Champions League','Europa League','Conference League'];
let count=0,duels=0,credits=0,amount=0;
const opening=years[0].countries44;
assert.equal(years[0].year,1,'Gebruik een waarneming vanaf het begin van de carrière');
assert.ok(opening.every(r=>r[2]===null));
const start=Object.fromEntries(opening.map(([land,total])=>[land,total/5]));
const sumWindow=Array(5).fill(start);
for(const h of years){
 const {year}=h;
 const ledger=json('season-'+year+'-cash.json.gz')?.clubs;
 const next=json('season-'+(year+1)+'-opening.json.gz')?.clubs;
 const moves=json('step-'+year+'-168.json')?.annualTransfers;
 const games=h.scores.filter(r=>r[5]==='euro').map(([home,away,x,y,day,,code,stage,prizes,,forfeit14,info])=>({
  h:home,a:away,sc:[x,y],day,type:'euro',code,stage,prizes,forfeit14,
  winner:stage===5?h.winners[euros[code]]:info?.[3]
 })).concat(h.reports.filter(f=>f.type==='euro'));
 const participants=Object.entries(h.clubs).filter(([,r])=>Number.isInteger(r.europe));
 duels+=games.length;
 if(year===1)assert.equal(games.length+participants.length,0);
 const teams=Object.fromEntries(participants.map(([id])=>[id,who(id)]));
 const units=new Map(participants.map(([id,r])=>[id,r.europe===0?40:0]));
 const field=euros.map((_,k)=>[participants.filter(([,r])=>r.europe===k).map(([id])=>id)]);
 for(const f of games){
  const k=+f.code;
  for(const [side,id] of [f.h,f.a].entries()){
   assert.equal(h.clubs[id].europe,k);
   const lhs=f.sc[side],rhs=f.sc[1-side];
   const outcome=f.forfeit14?.double?0:lhs>rhs?2:lhs===rhs?1:0;
   const bonus=Number(f.stage===3||f.stage===5)+Number(f.stage===5&&f.winner===id);
   units.set(id,units.get(id)+outcome*[20,12,7][k]+bonus*[40,20,10][k]);
  }
 }
 const input={teams,year,euroGroups:field,fixtures:games};
 if(participants.length){
  const a=K.europeContribution(input);
  const b=K.europeContribution({...input,fixtures:games.slice().reverse()});
  assert.deepEqual(a,b);
  for(const [country,,value] of h.countries44){
   const ids=[...units.keys()].filter(id=>teams[id].country===country);
   const total=ids.reduce((sum,id)=>sum+units.get(id),0),n=ids.length;
   const expected=n?Math.trunc(total*50/n+.5):0;
   assert.equal(expected,Math.round(value*1000),country+' S'+year);
   assert.equal(a[country],value);
   count++;
   rows.push({year,country,ids,total,n,value});
  }
  sumWindow.push(a);sumWindow.shift();
 }
 assert.deepEqual(h.countries44.map(([country,total])=>[country,total]),K.ranking({co:sumWindow,year:year+1,seed:w.seed}).map(r=>[r.country,r.points]));
 for(const [id,r] of Object.entries(h.clubs)){
  const t=who(id);assert.ok(t,id);
  const book=ledger?.[id]?.ledger;
  const paid=games.filter(g=>g.a===id||g.h===id).map(g=>[g.day,g.prizes?.[Number(g.a===id)]||0]).filter(p=>p[1]).sort(([a],[b])=>a-b);
  const prize=paid.reduce((s,p)=>s+p[1],0);
  assert.equal(prize,r.money?.[2]||0,id+' jaarboek S'+year);
  if(book)assert.equal(prize,book.europe||0,id+' kasboek S'+year);
  credits+=paid.length;amount+=prize;
  const later=next?.[id];
  const transactions=moves?.filter(m=>m[4]===id||m[5]===id).map(([y,d,p,n,a,b,x,k,q])=>[y,d,p,n,a,b,x,k,q]);
  records.push({year,id,name:t.name,country:t.country,division:r.division+1,place:r.place,
    competition:euros[r.europe]||null,units:units.get(id)||0,paid,prize,
    ...(book&&{sponsor:book.sponsor20||0,wages:book.payroll||0,rights:book.rights||0,
     capital:book.projects||0,buy:book.signings||0,sell:book.sales||0,closing:book.closing}),
    ...(later&&{nextBudget:later.annualCapacity,nextWages:later.annualWages,nextQuality:later.quality}),
    transactions});
 }
}
console.log(JSON.stringify({seed:w.seed,years:years.length,count,duels,credits,amount,rows,records}));
