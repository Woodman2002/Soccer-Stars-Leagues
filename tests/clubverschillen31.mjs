// Compare each field after an identical year-end handover on two builds.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
const [before,after]=process.argv.slice(2);
assert.deepEqual(readFileSync(join(before,'slot.ssl')),readFileSync(join(after,'slot.ssl')));
const load=folder=>JSON.parse(gunzipSync(readFileSync(join(folder,'opening.ssl')))).w;
const old=load(before),current=load(after);
assert.equal(old.owner21.active,current.owner21.active);
const counts=new Map(),positions=[];
assert.equal(old.seed,current.seed);assert.equal(old.year,current.year);

function compare(a,b,path){
 if(a===b)return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
  for(const key of Object.keys(a))compare(a[key],b[key],[...path,key]);
  for(const key of Object.keys(b))if(!Object.hasOwn(a,key))compare(undefined,b[key],[...path,key]);
  return;
 }
 positions.push(path);
 const mark=path.map(k=>/^n[A-Z]+$/.test(k)?'(land)':/^c\d+$/.test(k)?'(club)':/^\d+$/.test(k)?'[]':k).join('.');
 if(!counts.has(mark))counts.set(mark,{count:0,example:path.join('.'),before:String(a).slice(0,40),after:String(b).slice(0,40)});
 counts.get(mark).count++;
}
compare(old,current,[]);
for(const [field,details] of counts)console.log(field,JSON.stringify(details));
console.log('Aantal wijzigingen',Array.from(counts.values()).reduce((s,r)=>s+r.count,0));

const closing=JSON.parse(gunzipSync(readFileSync(join(before,'slot.ssl')))).w;
assert.equal(closing.year+1,current.year);
const youth=new Set(),kept=new Set(),renewed=new Set(),left=new Set(),employers=new Set();
for(const [part,k,field,n,index,sub,attribute] of positions){
 if(part==='teams'&&field==='intake14'&&sub==='week17'){
  const player=current.teams[k].intake14.players[index];
  assert.equal(player.id,old.teams[k].intake14.players[index].id);
  const previous=closing.teams[k].intake14?.players.find(x=>x.id===player.id);
  assert.ok(!closing.teams[k].roster.some(x=>x.id===player.id));
  assert.equal(player.school29[0],k);
  if(previous){
   assert.equal(previous.name,player.name);
   assert.ok(player.school29[1]<current.year);
   kept.add(player.id);
  }else{
   assert.equal(player.school29[1],current.year);
   youth.add(player.id);
  }
 }
 if(part==='teams'&&field==='licence'&&n==='review43'&&index==='contracts'){
  const t=old.teams[k],u=current.teams[k],a=t.licence.review43,b=u.licence.review43;
  assert.equal(t.licence.action,u.licence.action);
  assert.deepEqual(u.roster.map(x=>x.id),t.roster.map(x=>x.id));
  const retired=closing.teams[k].roster.filter(x=>x.contract>1&&!x.loan&&
    current.globe20.retired.some(y=>y[0]===x.id)&&old.globe20.retired.some(y=>y[0]===x.id));
  assert.equal(a.contracts-b.contracts,retired.length);
  assert.equal(Math.round((a.total-b.total)*1000),Math.round((a.players-b.players)*1000));
  console.log('Overdraagbare rechten',t.name,t.licence.action,retired.map(p=>[p.id,p.name]),a.players,b.players);
 }
 if(part==='free'&&field==='prior20'&&n==='exit42'){
  const p=current.free[k];
  assert.equal(old.free[k].id,p.id);
  assert.equal(p.prior20.wage,old.free[k].prior20.wage);
  assert.equal(p.life20.events.findLast(e=>e[0]===closing.year&&e[2]==='Einde contract')[6],p.prior20.exit42);
  left.add(p.id);
  console.log('Vertrek',p.name,p.id,old.free[k].prior20.exit42,p.prior20.exit42);
 }
 if(part!=='globe20'||k!=='nations')continue;
 const oldTeam=old.globe20.nations[field],team=current.globe20.nations[field];
 if(n==='depth21'&&sub==='week17'){
  const p=team.depth21[index],q=oldTeam.depth21[index];
  assert.equal(p.id,q.id);
  for(const entry of [p,q]){
   const e=entry.life20.events.findLast(e=>e[0]===closing.year&&e[2]==='Verlenging');
   assert.ok(e,JSON.stringify([p.id,entry.life20.events.at(-1)]));
   assert.equal(e[0],closing.year);assert.equal(e[2],'Verlenging');
   assert.equal(e[4],entry.week17);
  }
  renewed.add(p.id);
 }
 if(n==='depth21'&&sub==='role42'&&attribute==='role'){
  const p=team.depth21[index],q=oldTeam.depth21[index];
  if(positions.some(x=>x[2]===field&&x[3]===n&&x[4]===index&&x[5]==='role42')){
   assert.equal(p.id,q.id);
   for(const z of [p,q]){
    assert.equal(z.mood17.role,z.role42.role);
    assert.equal(z.contract,z.role42.years);
   }
   console.log('Rol en jaren',p.name,q.mood17.role,q.contract,p.mood17.role,p.contract);
  }
 }
 if(n==='employer42'&&index==='fees42'){
  const a=oldTeam.employer42,b=team.employer42;
  assert.equal(Math.round((b.cash-a.cash)*1000),Math.round((a.fees42-b.fees42)*1000));
  employers.add(field);
  console.log('Tekengeld',field,a.fees42,b.fees42);
 }
}
console.log('Nieuwe jeugd',youth.size,'doorlopende jeugd',kept.size,'verlenging',renewed.size,'vertrek',left.size,'tekengeld',employers.size);
