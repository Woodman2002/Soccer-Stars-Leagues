// Speel alleen de jaarovergang uit een eigen, vertrouwde d172-stand.
// Laat de handtekeningen, saldi, conditie en ranglijsten ongewijzigd.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync as unzip} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [source,person='p1t52ekv-1']=process.argv.slice(2);
assert.ok(source,'Geef de stand before-JAAR-172-close.v8.gz op.');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const bytes=read(source),{build,w}=deserialize(unzip(bytes));
const {world_career:C,world_market:M,world_abroad:B}=await engine();
const worker=digest(read((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const {seed,year}=w,book=structuredClone(w.summer42);
assert.ok(w.finished&&w.day===172&&book.length);
const club=id=>w.teams[id]||B.employer42(w,id);
const people=()=>{
 const players=new Map(),add=(p,id)=>{
  assert.ok(!players.has(p.id),p.id);
  players.set(p.id,{p,id});
 };
 for(const t of Object.values(w.teams))for(const p of t.roster)add(p,t.id);
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])add(p,n.employer42.id);
 for(const p of w.free)add(p,'vrij');
 for(const [id,name,,,,,,,,life] of w.globe20.retired)add({id,name,life20:JSON.parse(life)},'gestopt');
 return players;
};
const previous=people();
assert.equal(new Set(book.map(x=>x.id)).size,book.length);
for(const x of book){
 const {id,p}=previous.get(x.id);
 assert.ok(id===x.from||id==='vrij'&&p.prior20?.club===x.from&&p.prior20.exit42==='insolvent');
 assert.ok(x.summer42&&x.year===year&&x.start===w.day+1&&x.from!==x.to&&x.fee===0);
 assert.equal(p.life20.events.filter(e=>e[0]===year&&e[1]===x.day&&e[2]==='Voorcontract'&&e[3]===x.to&&e[4]===x.weekly).length,1,x.id);
 assert.deepEqual(M.agreement14(w,p),x);
}
// Tijdens de overgang veranderen de jaarrekeningen. Isoleer de echte
// inschrijvingsstap, inclusief de externe werkgevers en hun tekenpremies.
const buyers=[...new Set(book.map(x=>x.to))];
const balances=()=>buyers.map(id=>{
 const t=club(id);
 return [id,t?.cash,t?.flows?.fees,t?.fees42];
});
const arrive=M.arrivePre42;
let calls=0;
M.arrivePre42=world=>{
 assert.equal(world,w);
 const before=balances();
 arrive(world);
 assert.deepEqual(balances(),before);
 calls++;
};
assert.ok(C.newSeason(w));
assert.equal(calls,1);
assert.ok(w.year===year+1&&w.day===0&&!w.finished&&!w.summer42.length);
M.arrivePre42(w);
const now=people(),lost=[];
for(const x of book){
 const {id,p}=now.get(x.id);
 assert.equal(p.name,x.name);
 assert.ok(!M.agreement14(w,x.id));
 const events=p.life20.events.filter(e=>e[3]===x.to&&(e[0]===year&&e[1]>=x.day||e[0]===w.year&&!e[1]));
 const cancelled=events.filter(e=>e[2]==='Voorcontract vervallen');
 const matches=events.filter(e=>e[0]===w.year&&e[2]==='Voorcontract uitgevoerd');
 const registered=(w.globe20.transfers||[]).filter(r=>r[0]===w.year&&!r[1]&&r[2]===x.id);
 assert.equal(cancelled.length+matches.length,1,x.id);
 assert.equal(registered.length,matches.length,x.id);
 assert.equal(events.filter(e=>e[2]==='Transfervrij').length,matches.length,x.id);
 if(cancelled.length){
  const [[y,d,,,amount,reason]]=cancelled;
  assert.ok(reason&&id!==x.to&&amount===0);
  // A club may fail before the player retires on that same day.
  // Read the recorded cause. The retirement date alone cannot decide it.
  if(reason==='Speler met pensioen')assert.ok(id==='gestopt'&&p.life20.end26===year&&p.life20.endDay44===d);
  lost.push({id:x.id,name:x.name,from:x.from,to:x.to,bonus:Math.round(1000*x.signing),y,d,reason});
 }else{
  assert.deepEqual(registered[0].slice(0,8),[w.year,0,x.id,x.name,'free',x.to,0,'Transfervrij']);
  assert.deepEqual([id,p.week17,p.contract,p.mood17.role,p.terms20.sign28||0],[x.to,x.weekly,x.years,x.role,x.signing]);
 }
}
const target=now.get(person);
console.log(JSON.stringify({build,worker,file:digest(bytes),seed,year,
 agreements:book.length,signed:book.reduce((sum,x)=>sum+Math.round(1000*x.signing),0),
 employers:buyers.length,checked:calls,registered:book.length-lost.length,lost,
 player:target?{id:person,name:target.p.name,from:previous.get(person)?.id,to:target.id,
 events:target.p.life20.events.filter(e=>e[0]>=year&&e[2]!=='Blessure')}:null},null,1));
