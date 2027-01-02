// Meet na de echte jaarzitting de inschrijving van de herstarters.
// Gebruik alleen een gelezen kopie van het afgesloten vierde seizoen.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [point,site,out,mode='door']=process.argv.slice(2);
assert.ok(point&&site&&out&&['door','laden'].includes(mode),'SLUITPUNT SITE UIT [door|laden]');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const bytes=read(point);
let {w,build:old,roundBuild}=deserialize(unpack(bytes));
assert.deepEqual([old,roundBuild,w.seed,w.year,w.day,w.exact,w.perHalf],
 ['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',round,23901,4,172,true,20]);
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
assert.ok(C.newSeason(w));
const euro=n=>Math.round(1000*n);
const debts=[],after=[],ids=w.estates22.filter(x=>x.year===4).map(x=>x.id);
assert.deepEqual(ids.sort(),['c230','c232']);
for(const id of ids){
 const e=w.estates22.find(x=>x.year===4&&x.id===id);
 const q=e.review43;
 debts.push({id,debt:euro(e.unpaid),owedPlayers:euro(e.unpaidPlayers11),manager:euro(e.unpaidCoach),
  names:e.players,rights:q.contracts,amount:euro(q.players),coverage:euro(q.finalCoverage44),
  shortfall:euro(q.finalShortfall),released:e.released11.map(pid=>({
   id:pid,retired:w.globe20.retired.find(x=>x[0]===pid)?.[1],free:w.free.find(x=>x.id===pid)?.name}))});
}
if(mode==='laden')w=JSON.parse(JSON.stringify(w));
for(let d=0;d<=19;d++){
 assert.equal(w.day,d);
 if([0,17,18,19].includes(d))assert.ok(S.validWorld(w),'opslaan op dag '+d);
 for(const id of ids){
  const t=w.teams[id],f=F.wagePlan10(w,t);
  const old=w.estates22.filter(e=>e.year===4&&e.id===id);
  assert.equal(old.length,1);
  for(const former of debts.find(x=>x.id===id).released.filter(x=>x.retired)){
   assert.equal(w.globe20.retired.filter(x=>x[0]===former.id).length,1);
   assert.ok(!w.free.some(p=>p.id===former.id));
   assert.ok(!Object.values(w.teams).some(team=>team.roster.some(p=>p.id===former.id)));
  }
  after.push({id,club:t.name,day:d,level:t.division+1,missing:!!t.pending22,
   joined:t.roster.length,wages:euro(f.weekly*52),capacity:euro(f.capacity),loan:euro(t.debt20||0),
   cash:euro(t.cash),overdue:euro((t.salaryDue22||0)+(t.playerDue11||0))});
 }
 if(d!==19)C.advance(w,{until:d,stop:false});
 console.log(mode,d);
}
assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
save(out,JSON.stringify({seed:w.seed,build,round,start:hash(bytes),next:hash(JSON.stringify(w)),debts,after}));
