// Alleen de bewaarde weken lezen. Er wordt geen dag of clubbeslissing verwerkt.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
const [base,windowOnly]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const storage=digest(file((process.env.SSL_SITE||'dist/site')+'/ui/game.js'));
const {world_market:M}=await engine();
globalThis.localStorage={getItem(){return null}};
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
// Ook met een latere lezer blijft de verwachte bronversie van de opnamen vast.
const sample=windowOnly==='venster257'?'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f':
 windowOnly==='venster'?build:'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
let previous=new Map();
function inspect(name,year,day){
 const raw=file(base+'/'+name);
 const {w,build:input}=deserialize(name.endsWith('.gz')?unpack(raw):raw);
 assert.deepEqual([input,w.seed,w.year,w.day,!!w.finished],[sample,23901,year,day,day===172]);
 const present=new Map(),totals={};
 const add=(id,name,kind,team=null,owner=null,duration=null)=>{
  assert.ok(id&&name&&!present.has(id),'dubbel of ongeldig '+id);
  if(previous.has(id)){
   const old=previous.get(id);
   assert.equal(old.name,name,id);
   if(old.row[1]==='gestopt')assert.equal(kind,'gestopt',id);
  }
  present.set(id,{name,row:[id,kind,team,owner,duration]});
  totals[kind]=(totals[kind]||0)+1;
 };
 const role=(p,team,kind)=>add(p.id,p.name,kind,team,p.loan?.owner,p.contract);
 for(const t of Object.values(w.teams)){
  for(const p of t.roster){
   assert.ok(p.contract>0&&M.registeredPlayer(w,t.id,p.id)===p);
   assert.equal(M.registeredPlayer(w,'free',p.id),undefined);
   role(p,t.id,'club');
  }
  for(const p of t.intake14?.players||[])add(p.id,p.name,'jeugd',t.id);
 }
 for(const p of w.free){
  assert.equal(M.registeredPlayer(w,'free',p.id),p);
  add(p.id,p.name,'vrij');
 }
 for(const n of Object.values(w.globe20.nations)){
  for(const p of n.depth21||[]){
   if(p.young42)add(p.id,p.name,'externe jeugd',n.employer42?.id);
   else role(p,n.employer42?.id,'extern');
  }
 }
 const retired=[];
 for(const a of w.globe20.retired){
  add(a[0],a[1],'gestopt');
  if(previous.get(a[0])?.row[1]!=='gestopt')retired.push([a[0],JSON.parse(a[9]).end26]);
 }
 for(const key of previous.keys())assert.ok(present.has(key),name+' ontbreekt '+key);
 const sorted=Array.from(present.keys()).sort().map(key=>present.get(key).row);
 const pre=day===0?(w.globe20.transfers||[]).filter(r=>r[0]===year&&r[1]===0)
  .map(r=>[r[2],r[4],r[5],r[7]]):[];
 const valid=S.validWorld(w);
 assert.ok(valid,name+' niet geldig voor deze versie');
 const data={input,build,storage,name,source:digest(raw),year,day,valid,totals,
  registry:digest(JSON.stringify(sorted)),retired,pre};
 previous=present;
 if(windowOnly)return {data,present,clubs:w.teams,trades:w.globe20.transfers||[]};
 console.log(JSON.stringify(data));
}
if(!windowOnly){
 inspect('before-1-0.v8.gz',1,0);
 for(let y=1;y<=10;y++){
  inspect('before-'+y+'-172-close.v8.gz',y,172);
  inspect('after-'+y+'.v8',y+1,0);
 }
}else{
 assert.ok(windowOnly==='venster'||windowOnly==='venster257');
 await firstWindow();
}

async function firstWindow(){
 const {createReadStream}=await import('node:fs');
 const {createInterface}=await import('node:readline');
 const {createGunzip}=await import('node:zlib');
 const registered=new Map(),seen=new Set(),control=[];
 const stream=createReadStream(base+'/continuity-1.jsonl.gz');
 const input=createInterface({input:stream.pipe(createGunzip())});
 for await(const line of input){
  const r=JSON.parse(line);
  if(r[0]!==1||r[2]!=='registration')continue;
  assert.equal(r[1],17);
  const t=r[3],list=r[21];
  assert.ok(!registered.has(t));
  assert.equal(list.filter(p=>p[5]).length,r[10]);
  for(const p of list){
   assert.ok(p[2]>0&&!seen.has(p[0])&&p[4]!==t);
   seen.add(p[0]);
   control.push([t,p[0],p[2],p[4],p[5]]);
  }
  registered.set(t,list);
  if(registered.size===272)break;
 }
 stream.destroy();
 assert.equal(registered.size,272);
 const [first,plan,close]=[0,17,27].map(d=>inspect('before-1-'+d+'.v8.gz',1,d));
 for(const pid of seen)assert.ok(close.present.has(pid),pid);
 const route=(from,to)=>from.filter(p=>!to.includes(p));
 const arriving=new Map(),leaving=new Map();
 const rows=[];
 for(const [id,t] of Object.entries(first.clubs)){
  const earlier=t.roster.map(p=>p.id),morning=plan.clubs[id].roster.map(p=>p.id);
  const shirts=registered.get(id),actual=shirts.map(p=>p[0]),later=close.clubs[id].roster.map(p=>p.id);
  const change=(x,y)=>[route(x,y).length,route(y,x).length];
  for(const key of route(morning,actual))leaving.set(key,id);
  for(const key of route(actual,morning))arriving.set(key,id);
  const start=change(earlier,morning),day=change(morning,actual),end=change(actual,later);
  const expiry=shirts.filter(p=>!p[4]&&p[2]===1);
  rows.push({id,club:t.name,opening:earlier.length,tot17:start,ochtend:morning.length,op17:day,
   ingeschreven:actual.length,fit:shirts.filter(p=>p[5]).length,aflopend:expiry.length,
   aflopend_weg:expiry.filter(p=>!later.includes(p[0])).length,na17:end,dag27:later.length});
 }
 assert.equal(rows.length,272);
 const changes=[];
 for(const key of new Set([...leaving.keys(),...arriving.keys()])){
  const name=close.present.get(key).name;
  assert.ok(plan.present.has(key),key);
  const links=close.trades.filter(x=>x[0]===1&&x[1]===17&&x[2]===key)
   .map(x=>({from:x[4],to:x[5],kind:x[7]}));
  changes.push({id:key,name,from:leaving.get(key),to:arriving.get(key),morning:plan.present.get(key).row,links});
 }
 console.log(JSON.stringify({standen:[first.data,plan.data,close.data],controle:digest(JSON.stringify(control)),changes,rows}));
}
