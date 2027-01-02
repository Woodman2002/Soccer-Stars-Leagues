// S2-dag 0. De echte plaats en de gelijkblijvende binnenlandse uitslagen blijven bewaard.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const hash = a => createHash('sha256').update(a).digest('hex');
const eur = a => Number.isFinite(a) ? Math.round(a*1000) : null;
const score = a => Number.isFinite(a) ? +a.toFixed(5) : null;
const archive = readFileSync(process.argv[2]);
const packed = hash(archive);
assert.equal(packed,'8ff8b0a6b00045781e5c1d93059137e8683a3f0f6ac99e5544848eb48002be19');
const raw = gunzipSync(archive);
const worker = hash(readFileSync(process.env.SSL_SITE+'/world/game-worker.js'));
assert.equal(worker,'d4e6bda7624274ffbae9d47bac53107b7fb995c38cb0bcf96cbd0d2fab93539b');
const native = await engine();
const K = native.world_competitions;
const {source,w:start} = deserialize(raw);
assert.equal(source.build,worker);
assert.deepEqual([start.seed,start.year,start.day,start.prepared],[23901,2,0,-1]);
const focus = 'pjk3x48-6';
const last = start.history[0].clubs;
// De eerste reserve is de uitkomst van de gewone verdeling met één afwezige deelnemer.
// Geen licenties, ranglijsten, voorgeschiedenis, loting of overige deelnemers overschrijven.
function pair(land,i) {
 const ids = Object.keys(last).filter(id=>start.teams[id]?.country===land&&!last[id].uncontested22)
   .sort((a,b)=>last[a].division-last[b].division||last[a].place-last[b].place);
 function tickets(skip){
  const valid=K.europeanCandidates44(start,land,ids,start.history[0].winners[land],2,last,skip);
  return K.tickets(valid.order,i,valid.cup);
 }
 const old=tickets(),a=old[2][0],next=tickets(new Set([a])),b=next[2][0];
 assert.deepEqual(old,start.entries.map(ids=>ids.filter(id=>start.teams[id].country===land)));
 assert.deepEqual(old.slice(0,2),next.slice(0,2));
 assert.equal(last[a].place+1,last[b].place);
 assert.equal(last[a].division,last[b].division);
 assert.ok(!start.entries.flat().includes(b));
 return {land,a,b};
}
const pairs=start.euOrder11.map(pair);
const clubs=pairs.flatMap(x=>[x.a,x.b]);
function move(w,a,b){
 const map=id=>id===a?b:id;
 w.entries[2]=w.entries[2].map(map);
 w.euroGroups[2]=w.euroGroups[2].map(g=>g.map(map));
 let count=0;
 for(const f of w.fixtures)if(f.type==='euro'&&f.code==='2'&&(f.h===a||f.a===a)){
  assert.ok(!f.sc);f.h=map(f.h);f.a=map(f.a);count++;
 }
 assert.equal(count,3);
 assert.equal(new Set(w.entries.flat()).size,32);
 assert.deepEqual(w.euroGroups[2].flat().sort(),w.entries[2].slice().sort());
}
// Volg het voorstel dat in beide kopieën uit zichzelf op tafel komt.
// Toets na het gesprek het uitvoerbare pakket uit de ticketvariant ook
// in de uitgangssituatie. Deze rekenvraag opent zelf geen onderhandeling.
if(process.argv[3]==='--aanbod'){
 const results=JSON.parse(readFileSync(process.argv[4],'utf8'));
 const spain=pairs.find(x=>x.land==='Spanje');
 const {world_deals:D,world_market:M,world_finance:F,world_recruitment:R,world_career:C}=native;
 const talk=D.aiDeal, grade=R.strategy42;
 let fixed,row;
 D.aiDeal=function(...args){
  const [w,t,p,s,now,relief,flags,fee,report,review]=args;
  const deal=talk(...args);
  if(t.id!==spain.b||p.id!==focus)return deal;
  assert.equal(s.id,'c104');
  if(deal)fixed=deal;
  assert.ok(fixed);
  const d=fixed,instalment=fee-now;
  const permit=M.permitBid11(w,t,fee,d.fee,d.weekly,false,false,instalment);
  const c=F.signingAssessment49(w,t,{...p,week17:d.weekly},now+d.fee+D.due20(w,t),relief,w.day,null,{...d,instalment});
  Object.assign(row,{naam:p.name,speler:p.id,club:t.name,van:s.name,kas:eur(t.cash),prijs:eur(fee),
   nu:eur(now),voorwaarden:flags,schatting:score(report.confidence),verloop:review.rejection||'door',
   vaste_toets:{jaar:d.years,rol:d.role,week:eur(d.weekly),tekenpremie:eur(d.fee),
    toestemming:permit.ok,houdbaar:c.ok,reden:c.reason||null,ruimte:eur(c.recurring),vrij:eur(c.free)}});
  return deal;
 };
 R.strategy42=function(...args){
  const r=grade(...args);
  if(args[1]?.id===spain.b&&args[2]?.id===focus)row.waardering.push({sport:score(args[4]),bod:score(r.score)});
  return r;
 };
 const cases=[];
 for(const ticket of [true,false]){
  const w=deserialize(raw).w;
  if(ticket)move(w,spain.a,spain.b);
  row={ticket,waardering:[]};
  C.advance(w,{until:0,arrive:0,stop:false});
  const ref=ticket?results.variants.find(x=>x.land===spain.land):results.base;
  row.digest=hash(JSON.stringify(w));
  assert.equal(row.digest,ref.digest);
  assert.ok(row.vaste_toets);
  cases.push(row);
 }
 assert.equal(cases[0].prijs,cases[1].prijs);
 assert.deepEqual(cases[0].voorwaarden,cases[1].voorwaarden);
 console.log(JSON.stringify({worker,packed,cases},null,1));
 process.exit(0);
}
let track;
function observe(code){
 function watch(line,add){
  assert.equal(code.split(line).length,2,line);
  code=code.replace(line,line+'\n'+add);
 }
 watch('const reply=response42(w,t,p,q,opening);',
       'globalThis.__ink331.reply(t,p,q,plan,reply);');
 watch('const best=Math.max(0,...available(bids).map(x=>x.score));',
       'globalThis.__ink331.options(t,choices,available(bids));');
 return code;
}
const detailed=await engine('world/game-worker.js',undefined,observe);
globalThis.__ink331={
 reply(t,p,q,plan,reply){
  if(t.id!=='c108'||p.id!==focus)return;
  track.gesprek={rol:q.role,duur:q.years,vraag:eur(q.weekly),minimum:eur(q.minimum),
   premie:eur(q.fee),bod:eur(plan.opening),grens:eur(plan.ceiling),akkoord:!!reply.agreed,tegenbod:eur(reply.counter)};
 },
 options(t,choices,bids){
  if(track[t.id])track[t.id].vergelijk.push({
   koop:choices.map(x=>[x.p.name,score(x.fit)]),huur:bids.map(x=>[x.p.name,score(x.score)])});
 }
};
const original=detailed.world_deals.aiDeal;
detailed.world_deals.aiDeal=function(...args){
 const [,t,p,s,fee,,,,,review]=args;
 const answer=original(...args);
 if(track[t.id])track[t.id].toets.push([p.name,s?.id||'vrij',eur(fee),review?.rejection||'door',eur(answer?.weekly)]);
 return answer;
};
function trial(p,observation=true){
 const w=deserialize(raw).w;
 if(p){
  move(w,p.a,p.b);
  move(w,p.b,p.a);
  assert.equal(hash(JSON.stringify(w)),hash(JSON.stringify(start)));
  move(w,p.a,p.b);
 }
 const {world_career:C,world_finance:F}=observation?detailed:native;
 const relevant=p?[p.a,p.b]:clubs;
 const checks={};
 track=checks;
 if(observation)for(const id of relevant){
  const t=w.teams[id],f=F.wagePlan10(w,t);
  checks[id]={club:t.name,plaats:last[id].place,kas:eur(t.cash),inschrijving:eur(f.outlook.entry),
   raming:eur(f.outlook.current),loonruimte:eur(f.capacity),toets:[],vergelijk:[]};
 }
 C.advance(w,{until:0,arrive:0,stop:false});
 assert.equal(w.day,0);
 assert.equal(w.prepared,0);
 const digest=hash(JSON.stringify(w));
 if(observation)for(const id of relevant){
  const t=w.teams[id],x=checks[id];
  x.kas_na=eur(t.cash);
  x.bedragen=w.globe20.transfers.filter(m=>m[0]===2&&m[1]===0&&[m[4],m[5]].includes(id))
    .filter(m=>!start.globe20.transfers.some(old=>JSON.stringify(m)===JSON.stringify(old)));
  x.open=(w.tenders28||[]).filter(o=>o.buyer===id).map(o=>[o.id,eur(o.fee),o.due]);
 }
 return {land:p?.land||'origineel',digest,checks};
}
const base=trial();
const variants=[];
for(const p of pairs){
 const v=trial(p);
 for(const id of [p.a,p.b]){
  const old=base.checks[id],now=v.checks[id];
  assert.equal(old.kas,now.kas);
  assert.equal(Math.abs(old.inschrijving-now.inschrijving),817000);
 }
 variants.push(v);
}
const controls=[];
for(const p of [null,pairs.find(x=>x.land==='Spanje')]){
 const test=trial(p,false),ref=p?variants.find(x=>x.land===p.land):base;
 assert.equal(test.digest,ref.digest);
 controls.push(test.digest);
}
delete globalThis.__ink331;
console.log(JSON.stringify({packed,worker,pairs,base,variants,controls},null,1));
