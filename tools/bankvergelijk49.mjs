// Test modules are ephemeral. Log actual contacts and predecessor jobs
// without writing to a career, calling the RNG or changing a selection.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {engine} from '../tests/bundle.mjs';

const [before,after,out]=process.argv.slice(2);
assert.ok(before&&after&&out);
const digest=value=>createHash('sha256').update(value).digest('hex');
const hash=value=>digest(JSON.stringify(value));
function observe(source){
 const previous='if(!prior||known)continue;';
 const contact='seen.add(p.id);a.looked++;';
 assert.equal(source.split(previous).length,2);
 assert.equal(source.split(contact).length,2);
 return source.replace(previous,
  'globalThis.previous49.push({id:p.id,name:p.name,club:t.id,why:prior?.exit42,known:!!known,cash:Math.round(t.cash*1000)});'+previous)
  .replace(contact,contact+' if(buyer.id==="c34")globalThis.contacts49.push(p.id);');
}
async function generate(site,key){
 process.env.SSL_SITE=site;
 const build=digest(readFileSync(site+'/world/game-worker.js'));
 const original=await engine();
 const hash1=hash(original.world_career.createWorld(null,123));
 const m=await engine(undefined,undefined,observe);
 globalThis.previous49=[];
 const w=m.world_career.createWorld(null,123);
 assert.equal(hash(w),hash1);
 const free=new Map(w.free.map(p=>[p.id,p]));
 assert.equal(free.size,w.free.length);
 return {build,key,m,w,free,prior:globalThis.previous49,total:free.size,hash:hash1,market:hash(w.free)};
}
function act(base,other,level,why){
 const {world_market:M,world_recruitment:R,core_players:Q,core_random:r}=base.m;
 const w=structuredClone(base.w),t=w.teams.c34;
 t.roster.splice(6);
 for(const [i,p]of t.roster.entries()){
  const x=i<4?88:i===4?level:64;
  Object.assign(p,{power:x,mass:x,aim:x,stamina:x,fit:100,contract:3,week17:Q.scale11(x)});
 }
 w.teams={c0:w.teams.c0,c34:t};w.teams.c0.roster=[];w.globe20.nations={};
 const swap=why==='markt'||why==='namen';
 if(swap)w.free=structuredClone(other.w.free.map(p=>why==='namen'&&base.free.has(p.id)?base.free.get(p.id):p));
 if(why==='kas')t.cash=other.w.teams.c34.cash;
 if(why==='beginsaldi')for(const f of ['cash','opening','start9','boss20'])t[f]=structuredClone(other.w.teams.c34[f]);
 if(why==='concurrent'){
  w.teams.c0=structuredClone(other.w.teams.c0);
  w.teams.c0.roster=[];
 }
 if(why==='alleen')delete w.teams.c0;
 w.free=w.free.filter(p=>Q.overall(p)<=84);
 const draw=r.random(r.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers'));
 const random=[],names=w.free.slice(),quality=Q.quality(t),cash=Math.round(t.cash*1000);
 const map=new Map(names.map(p=>[p.id,p.name]));
 const contacts=globalThis.contacts49=[];
 R.recruitBetweenSeasons(w,()=>{const v=draw();random.push(v);return v;},true);
 M.resolve28(w,true);
 const p=t.roster[6];
 assert.ok(p&&names.includes(p)&&!w.free.includes(p)&&!p.loan);
 assert.equal(t.roster.length,7);
 assert.equal(contacts.length,15);
 assert.ok(contacts.every(id=>map.has(id)));
 const used=contacts.map(id=>map.get(id));
 const registered=R.registration43(w,t);
 assert.ok(Q.overall(p)<quality&&Q.overall(p)>Q.overall(t.roster[5]));
 assert.equal(registered.available,7);
 return {bron:base.key,variant:why,markt:swap?other.key:base.key,vijfde:level,kas:cash,
  groep:names.length,trekking:random.join('/'),gesprekken:contacts.length,volgorde:used.join(' / '),
  aanwinst:p.name,gesprek:contacts.indexOf(p.id)+1,weekloon:Math.round(1000*p.week17),
  rol:p.mood17.role,eerder:quality,daarna:Q.quality(t),basis:Number(registered.five.includes(p)),
  eerste_wissel:Number(registered.bench[0]===p),psv:w.teams.c0?.roster.length??null};
}
function table(name,rows){
 const line=row=>row.map(v=>{
  const field=String(v??'');assert.ok(!/[;\n]/.test(field));return field;
 }).join(';');
 mkdirSync(out,{recursive:true});
 writeFileSync(out+'/'+name+'.csv','\uFEFF'+[line(Object.keys(rows[0])),...rows.map(r=>line(Object.values(r)))].join('\n')+'\n');
}
const a=await generate(before,'eerder'),b=await generate(after,'nieuw');
const rows=[],worlds=[];
for(const [v,u]of [[a,b],[b,a]]){
 const only=v.w.free.filter(p=>!u.free.has(p.id));
 const known=only.filter(p=>u.prior.find(q=>q.id===p.id)?.known);
 const altered=v.w.free.filter(p=>u.free.has(p.id)&&hash(u.free.get(p.id))!==hash(p));
 assert.equal(only.length+u.total-u.w.free.filter(p=>!v.free.has(p.id)).length,v.total);
 for(const p of altered){
  const except=p=>({...p,prior20:null});
  assert.deepEqual(except(p),except(u.free.get(p.id)));
 }
 worlds.push({bron:v.key,wereld:v.build,start:v.hash,vrije_lijst:v.market,totaal:v.total,
  gezamenlijk:v.total-only.length,andere_voorgeschiedenis:altered.length,alleen_hier:only.length,elders_gekoppeld:known.length});
 for(const level of [80,88])for(const key of ['eigen','markt','namen','kas','beginsaldi','concurrent','alleen']){
  rows.push(act(v,u,level,key));
 }
}
for(const x of rows){
 const ref=rows.find(y=>y.variant==='eigen'&&y.bron===x.markt&&y.vijfde===x.vijfde);
 assert.equal(x.volgorde,ref.volgorde);
 if(x.variant!=='alleen')assert.equal(x.trekking,ref.trekking);
 for(const key of ['groep','aanwinst','rol','basis','eerste_wissel','daarna'])assert.equal(x[key],ref[key]);
 assert.equal(x.basis,Number(x.vijfde===80&&x.markt==='eerder'));
 assert.equal(x.eerste_wissel,1-x.basis);
}
table('aanmaak',worlds);table('vergelijking',rows);
console.log(rows.length,worlds.map(x=>[x.totaal,x.gezamenlijk,x.elders_gekoppeld]));
