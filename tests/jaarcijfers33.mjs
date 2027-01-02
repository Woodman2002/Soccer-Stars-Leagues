// Trusted local checkpoints or a JSON export, in chronological order.
// No draw or random generator is initialized by this reader.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const arg=process.argv[2],bytes=read(arg),plain=bytes[0]===31?gunzipSync(bytes):bytes;
// A large export starts with a tab before its first JSON object.
const {w}=/\.v8(?:\.gz)?$/.test(arg)?deserialize(plain):JSON.parse(plain);
const {globe20:g}=w;
// Keep the strict comparison by default. Some old world lists display the
// last employer instead of the club in the award book. Report each case,
// and verify both employers of that exact player from the same season.
const legacy=process.argv.includes('--oude-prijsclubs');
assert.ok(w.history.length);
const total={players:0,nominees:0,limited:0,champions:0,clubs:0,sanctions:0,finals:0,duels:0,yearbooks:0,transfers:0};
let prev;
for(const h of w.history.slice().reverse()){
 const a=g.awards.find(row=>row.year===h.year),prizes=h.track32.prizes;
 const check=(code,type,q)=>{
  const key=prizes.find(([c,t,i,s,m])=>!m&&c===code&&t===type);
  if(legacy&&code==='@wereld'&&key&&q&&key[2]===q[2]&&key[3]!==q[1]){
   const id=q[2],clubs=new Set();
   for(const [k,m,p,c] of h.track32.goals)if(id===p)clubs.add(c);
   for(const [y,d,p,n,c,t] of g.transfers)if(y===h.year&&id===p){clubs.add(c);clubs.add(t)}
   const names=Array.from(clubs,c=>h.track32.clubs[c]?.[2]||c);
   console.log(JSON.stringify({year:h.year,oldList:q.slice(0,3),award:key,clubs:names}));
   assert.ok(clubs.has(key[3])&&clubs.has(q[1]));
  }else assert.deepEqual(key?.slice(2,4),q&&[q[2],q[1]],[h.year,code,type].join('/'));
  if(q)total.players++;
 };
 for(const [code,x] of Object.entries(a.groups21||{})){
  check(code,'P',x.top[0]);check(code,'Y',x.young);
  for(const q of x.top){
   total.nominees++;if(!q[8]||q[6]<45)total.limited++;
  }
 }
 check('@wereld','P',a.stars[0]);check('@wereld','Y',a.talent);
 const years=g.yearly.filter(v=>v.year===h.year);
 assert.equal(years.length,1);total.yearbooks++;
 const games=h.reports.concat(h.scores.map(([h,a,goals,against,day,type,code,stage,,,forfeit14])=>
  ({h,a,sc:[goals,against],day,type,code,stage,forfeit14})));
 const earned={};
 for(const f of games){
  total.duels++;
  if(f.type==='league'){
   for(const [s,id] of [f.h,f.a].entries()){
    const points=f.forfeit14?.double?0:f.sc[s]===f.sc[1-s]?1:f.sc[s]>f.sc[1-s]?3:0;
    earned[id]=(earned[id]||0)+points;
   }
  }
  if((f.type==='euro'||f.type==='cup')&&f.stage===5){
   const code=f.type==='cup'?f.code:['Champions League','Europa League','Conference League'][f.code];
   const winner=h.winners[code],side=f.sc[0]===f.sc[1]?null:f.sc[0]>f.sc[1]?0:1;
   assert.ok([f.h,f.a].includes(winner));
   if(side!=null&&!f.forfeit14)assert.equal([f.h,f.a][side],winner);
   total.finals++;
  }
 }
 const names=id=>h.track32.clubs[id]?.[2]||id;
 for(const [id,x] of Object.entries(h.clubs)){
  const q=x.points42;
  if(!q||x.withdrawn11)continue;
  assert.equal(q.earned,q.total+q.deducted);
  if(q.deducted)total.sanctions++;
  assert.equal(q.earned,earned[id]||0,[h.year,id,x.division].join('/'));
  total.clubs++;
 }
 const purchases=g.transfers.filter(r=>r[0]===h.year&&r[4]!=='free'&&r[6]>0&&!['Huur','Verhuur'].includes(r[7]));
 total.transfers+=purchases.length;
 const max=Math.max(...purchases.map(r=>r[6])),leaders=[];
 for(const [country,id] of Object.entries(h.champions)){
  const [cc,div,,rank]=h.track32.clubs[id];
  assert.deepEqual([cc,div,rank],[country,0,1]);
  total.champions++;
  const previous=prev?.champions[country],lost=h.clubs[previous];
  leaders.push(names(id)+(previous===id?' (opnieuw)':lost?' ('+names(previous)+' nu '+lost.place+')':''));
 }
 console.log(JSON.stringify({year:h.year,leaders,max,purchases:purchases.length,trainer:a.trainer?.slice(0,2)}));
 prev=h;
}
console.log(JSON.stringify(total));
