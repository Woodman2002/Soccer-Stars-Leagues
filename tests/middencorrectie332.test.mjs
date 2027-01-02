// V-6.04. Read the selected worker without writing any files.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const site=process.env.SSL_SITE||'dist/site', file='world/game-worker.js';
const manifest=resolve(site,'../../src/bundles.json');
const list=JSON.parse(readFileSync(existsSync(manifest)?manifest:'src/bundles.json'))[file];
const raw=readFileSync(resolve(site,file),'utf8');
assert.equal([...raw.matchAll(/^const module\d+=/gm)].length,list.length);
const vars=Object.entries({C:'world/career.js',M:'world/market.js',P:'core/players.js',D:'world/deals.js',R:'core/random.js'})
 .map(([k,v])=>{assert.ok(list.includes(v));return "module"+list.indexOf(v)+" as "+k});
globalThis.self??={};
const code=raw+"\nexport {"+vars.join(",")+",talent29 as Y};";
const {C,M,P,D,R,Y}=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
console.log('worker',createHash('sha256').update(raw).digest('hex'));
const base=C.createWorld(null,23901), keys=['power','aim','mass','stamina'];
const setAll=rating=>Object.fromEntries(keys.map(k=>[k,rating]));
const rate=p=>Math.round(keys.reduce((n,k)=>n+p[k],0)/4);
const mapObject=(obj,fn)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,fn(v)]));
function world(score){
 const teams=mapObject(base.teams,t=>({...t,prestige:score,rating:score,rep20:{...t.rep20,sport:score},
   preAcademy42:[2,172,129],roster:t.roster.map(p=>({...p,...setAll(score)}))}));
 const strength=mapObject(base.strength,x=>x.map(()=>score));
 return {...base,year:2,day:172,teams,strength};
}
const low=world(20),high=world(95);
function person(w,id,age,level){
 const p={id,age,fit:100,contract:3,rel21:{settled:100},potential:w.teams.c0.prestige,...setAll(level)};
 w.teams.c0.roster[0]=p;
 return p;
}
function year(w,id,age,level,instruction=.75){
 const p=person(w,id,age,level),t=w.teams.c0,minutes=900;
 D.year20(w,t,p)[4]=minutes;
 p.life20.min=minutes;
 const c=D.cycle12(w,p);
 c.work42=[172,172,172,172*instruction];
 c.test42=keys.map(()=>Math.min(99,level+4)*minutes);
 c.measured42=minutes;
 const terms=[],row=D.develop12(w,t,p,x=>terms.push(x));
 assert.equal(terms.length,4);
 assert.equal(row.before,level);
 assert.equal(row.after,rate(p));
 assert.deepEqual(row.attrs,keys.map(k=>p[k]));
 return {terms,attrs:row.attrs,after:row.after};
}
function drill(w,id,age,level){
 const p=person(w,id,age,level);
 D.practice12(w,w.teams.c0,p,'aim',7,true);
 return keys.map(k=>p[k]);
}
test('Clubsterkte volgt de beste vijf aanwezige spelers, jeugdinstroom de eerdere opleiding',()=>{
 let measured=0;
 for(const t of Object.values(base.teams)){
  const five=t.roster.map(rate).sort((a,b)=>b-a).slice(0,5);
  const mean=five.length?five.reduce((a,b)=>a+b)/five.length:null;
  for(const w of [low,high]){
   assert.equal(P.quality({...w.teams[t.id],roster:[...t.roster].reverse()}),mean);
  }
  assert.equal(Y.entry(low,low.teams[t.id],2,5),Y.entry(high,high.teams[t.id],2,5));
  measured++;
 }
 assert.equal(measured,272);
 const t=low.teams.c0;
 assert.ok(Y.entry(low,t,2,5)>Y.entry(low,{...t,preAcademy42:[2,172,86]},2,5));
});
test('Variëren van omgeving en ramingen verandert training en jaarontwikkeling van dezelfde speler niet',()=>{
 const ids=Object.values(base.teams).flatMap(t=>t.roster.map(p=>p.id)).slice(0,96);
 const counts={pairs:0,youngHighUp:0,oldLowDown:0,lessInstruction:0,drillUp:0};
 for(const id of ids)for(const age of [19,33])for(const level of [38,66,92]){
  const a=year(low,id,age,level),b=year(high,id,age,level);
  assert.deepEqual(a,b);
  const x=drill(low,id,age,level);
  assert.deepEqual(x,drill(high,id,age,level));
  counts.pairs++;
  if(x[1]>level)counts.drillUp++;
  if(age===19&&level===92&&a.after>level)counts.youngHighUp++;
  if(age===33&&level===38&&a.after<level)counts.oldLowDown++;
  if(year(low,id,age,level,.25).after<a.after)counts.lessInstruction++;
 }
 console.log(counts);
 for(const n of Object.values(counts))assert.ok(n>0);
});
// Independently reconstruct the simple case with stable training, 900
// minutes and fresh opposition, no previous games, illness or mentoring.
function expected(id,age,x,k){
 const tech=k==='aim',phys=k==='stamina'||k==='power';
 const trait=key=>(R.hash(id+'/17/'+key)>>>0)/4294967296;
 const pro=D.persona20({id,age}).pro,years=age-15;
 const aptitude=.62*trait('aanleg')+.38*trait('aanleg-'+k);
 const practice=.22+.58*.75+.32*pro;
 const use=(1-Math.exp(-1.6*practice))*(1-Math.exp(-900/650))/(1+((Math.min(99,x+4)-x-4)/22)**2);
 const effort=practice*(tech?.84:.93)+use*(tech?1.54:1.26);
 const gain=effort*(.10+.65*aptitude+(1.52*aptitude)**4)/(1+(years/(tech?12:10))**2)
  *Math.sqrt(1-(x/99)**2)*(k==='mass'?.61:1);
 const loss=(years/(phys?17:20))**4.2*(1+Math.log(1.25)*(phys?.23:.06))
  *(.27+.66*(1-trait('duur-'+k)))*(1.14-.35*pro-.21*x/100)*(phys?1:tech?.36:.52);
 const r=R.random(R.hash([23901,2,id,k,'ontwikkeling'].join('/')));
 const up=Math.floor(gain+r()),down=r()<1-Math.exp(-loss)?1+Math.floor(r()*3):0;
 return {gain,loss,value:Math.max(1,Math.min(99,x+up-down))};
}
test('Van 1 t/m 99 sluiten groei, slijtage en alle vier eindwaarden zonder extra term aan',()=>{
 const id=base.teams.c0.roster[0].id;
 for(const age of [19,33])for(let x=1;x<=99;x++){
  const {terms,attrs}=year(low,id,age,x);
  for(const [j,key] of keys.entries()){
   const e=expected(id,age,x,key);
   assert.ok(Math.abs(terms[j].gain-e.gain)<1e-10);
   assert.ok(Math.abs(terms[j].loss-e.loss)<1e-10);
   assert.equal(attrs[j],e.value);
  }
 }
});
test('Na een afwijkend jaar beweegt de divisieraming naar het gespeelde niveau zonder enige club of speler te veranderen',()=>{
 const teams=structuredClone(base.teams),positions=mapObject(teams,t=>({division:t.division}));
 const expected=structuredClone(base.strength),clubs={};
 for(const t of Object.values(teams)){
  const level=t.division%2?93:31;
  clubs[t.id]={quality42:level*90,minutes42:90};
  const prior=base.strength[t.country][t.division];
  expected[t.country][t.division]=prior+(level-prior)*(t.division===4?.025:.065);
 }
 const w={...base,teams,strength:structuredClone(base.strength),globe20:{clubs}};
 M.updateLeagues(w,positions);
 assert.notDeepEqual(w.strength,base.strength);
 assert.deepEqual(w.strength,expected);
 assert.deepEqual(w.teams,base.teams);
});
