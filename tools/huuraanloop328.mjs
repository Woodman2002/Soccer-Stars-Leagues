// Prospectieve test. De club biedt vier spelers aan, vervolgens beslist
// de echte markt of en wanneer iemand aanklopt. Geen ingespoten contacten.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return null}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_loans:L,world_storage:S}=await engine('ui/game.js','ui/month.js');
const build=createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/ui/game.js')).digest('hex');
const enabled=process.argv[2]!=='zonder',seed=Number(process.argv[3]||23901);
const w=C.createWorld('c239',seed),t=w.teams.c239;
w.exact=true;w.perHalf=20;
const players=t.roster.slice(5);
if(enabled)for(const p of players)assert.ok(L.advertise49(w,p.id,true));
const observed=[];
let until=0;
while(w.day<=26){
 const before=[w.day,w.prepared];
 until=w.day;
 C.advance(w,{until});
 assert.notDeepEqual([w.day,w.prepared],before);
 const requests=L.requests49(w);
 if(!requests.length)continue;
 assert.equal(w.day,until);
 assert.equal(w.day,w.prepared);
 const r=requests[0],p=t.roster.find(p=>p.id===r.id),b=w.teams[r.buyer];
 assert.ok(p&&!p.loan&&r.day===w.day);
 assert.equal(w.news.filter(n=>n.rentRequest49?.[1]===p.id&&n.rentRequest49[0]===r.buyer).length,1);
 assert.ok(C.calendarReplies(w,true).some(a=>a.kind==='rentRequest'&&a.buyer===r.buyer&&a.id===p.id&&a.day===r.until));
 const beforeCash=[t.cash,b.cash];
 const copies=[true,false].map(accept=>{
  const v=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(v));
  assert.ok(L.replyRequest49(v,r,accept).ok);
  assert.ok(!L.replyRequest49(v,r,!accept).ok);
  const a=v.teams[t.id],c=v.teams[b.id];
  const loan=c.roster.find(x=>x.id===p.id)?.loan;
  assert.equal(!!loan,accept);
  assert.equal(a.roster.some(x=>x.id===p.id),!accept);
  if(accept){
   assert.deepEqual([loan.owner,loan.share,loan.fee,loan.option,loan.pact27.goal],[t.id,r.share,r.fee,r.option,r.goal]);
   assert.equal(Math.round((a.cash-beforeCash[0])*1000),1000*r.fee);
   assert.equal(Math.round((beforeCash[1]-c.cash)*1000),1000*L.upfront42(loan));
  }else assert.deepEqual([a.cash,c.cash],beforeCash);
  assert.ok(S.validWorld(v));
  return {accept,cash:[a.cash,c.cash],size:[a.roster.length,c.roster.length]};
 });
 observed.push({day:w.day,player:p.name,club:b.name,r,beforeCash,copies});
 break;
}
assert.ok(S.validWorld(w));
console.log(JSON.stringify({build,seed,enabled,club:t.name,advertised:enabled?players.map(p=>p.name):[],observed,day:w.day}));
