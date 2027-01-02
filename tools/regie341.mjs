// Kleine grensproeven, geen nieuwe loopbanen. Voer uit vanuit een map met dist/.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const {engine}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/bundle.mjs')));
const {world_coach_record:R,hall32:H,world_jobs:J,world_coach_finance:F,world_coach_market:Z,
 core_players:P,core_clock:K,core_strategy:S,core_match:M,core_ai:A,core_physics:G}=await engine();
const hash=name=>createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-'+name+'.js'))).digest('hex');
const out={werkers:{wereld:hash('worker'),wedstrijd:hash('round')}};
// Bewaar per zittende clubtrainer alleen het getoetste vak en de officiële beoordelingen
// bij de huidige werkgever. Dit is een geïsoleerde vergelijking, geen echte omscholing.
if(process.argv[3]==='--bron'){
 const f=readFileSync(resolve(process.argv[4])),{w,source}=deserialize(gunzipSync(f));
 assert.equal(w.year,1);assert.equal(source.build,out.werkers.wereld);assert.equal(source.round,out.werkers.wedstrijd);
 const data=[];
 for(const t of Object.values(w.teams)){
  const c=t.boss20;if(!c?.craft32||c.id==='me')continue;
  const rows=(w.track32.form[c.id]||[]).filter(r=>r[5]!=null&&r[1]===t.id);
  if(rows.length>=6)data.push([t.id,t.name,c.id,c.name,c.craft32.management,rows.map(r=>r[5])]);
 }
 const origin={source,sha:createHash('sha256').update(f).digest('hex'),year:w.year,day:w.day,teams:Object.keys(w.teams).length};
 console.log('{"origin":'+JSON.stringify(origin)+',"data":[\n'+data.map(x=>JSON.stringify(x)).join(',\n')+'\n]}');
 process.exit(0);
}
const near=(x,y)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<1e-8,x+' tegenover '+y);
// Geen verzonnen uitslagen in een echte stand. Gelijkgezette observaties rechtstreeks in de jaarbeoordeling.
function fixture(level,n,mark=0,ai=false,seed=23901){
 const fields=['attack','defence','management','youth','social','market','finance','adapt'];
 const b={id:ai?'proef':'me',age:44,year:1,craft32:Object.fromEntries(fields.map(k=>[k,level]))};
 const t={id:'c0',manager:level,boss20:b,roster:[],style:.5};
 const w={seed,year:2,day:172,teams:{c0:t},club:'c0',history:[]};
 H.data(w);
 const y=H.current(w);
 y.form[b.id]=Array.from({length:n},(_,i)=>[i,'c0','league/0',1,1,mark,65,0,65,'c1',0,0,0,0]);
 return {w,t,b,y}
}
{
 const a=[];
 for(const n of [5,6,12]){
  for(const initial of [35,60,85]){
   const marks=n===12?[-100,0,100]:[0];
   for(const mark of marks){
    const {w,t,b,y}=fixture(initial,n,mark);
    R.development(w);
    const after=b.craft32.management,memo=structuredClone(b);
    const target=60+35*n*mark/(100*(n+6));
    const expected=n<6?initial:Math.round(initial+Math.max(-5,Math.min(5,.23*(target-initial))));
    assert.equal(after,expected);
    assert.deepEqual(y.skills34.management,[n,n*mark/100]);
    R.development(w);
    assert.deepEqual(b,memo);
    assert.equal(b.craft32.youth,initial);
    a.push({n,initial,mark,after,mean:t.manager});
   }
  }
 }
 out.beoordeling=a;
}
{
 const ranges=[];
 for(const initial of [35,60,85]){
  const values=[];
  for(let seed=1;seed<=128;seed++){
   function grade(mark){
    const {w,t,b}=fixture(initial,12,mark,true,seed);
    const value=H.grow(w,b,initial,t.style,12,0);
    const after=structuredClone(b);
    assert.equal(H.grow(w,b,initial,t.style,12,0),value);
    assert.deepEqual(b,after);
    return b.craft32.management;
   }
   const measured=grade(0);
   assert.equal(measured,grade(100));
   assert.equal(measured,grade(-100));
   values.push(measured);
  }
  const lower=values.filter(x=>x<initial).length,equal=values.filter(x=>x===initial).length;
  ranges.push({initial,lower,equal,higher:values.length-lower-equal,min:Math.min(...values),max:Math.max(...values)});
 }
 out.andereTrainer=ranges;
}
{
 const {origin,data}=JSON.parse(readFileSync(resolve(process.argv[3]||'bijdragen341.json'),'utf8'));
 const marked=[];
 for(const [club,team,id,coach,initial,marks] of data){
  const n=marks.length,{w,b,y}=fixture(initial,n),sum=marks.reduce((s,n)=>s+Math.max(-100,Math.min(100,n)),0);
  y.form.me.forEach((r,i)=>r[5]=marks[i]);
  R.development(w);
  near(y.skills34.management[1],sum/100);
  const target=60+35*sum/(100*(n+6));
  const after=b.craft32.management;
  assert.equal(after,Math.max(1,Math.min(99,Math.round(initial+Math.max(-5,Math.min(5,.23*(target-initial)))))));
  marked.push({club,team,id,coach,n,sum,initial,after});
 }
 const rising=marked.filter(r=>r.sum<0&&r.after>r.initial).sort((a,b)=>a.sum/a.n-b.sum/b.n);
 const falling=marked.filter(r=>r.sum>0&&r.after<r.initial).sort((a,b)=>b.sum/b.n-a.sum/a.n);
 out.echteInvoer={season:origin.year,day:origin.day,teams:origin.teams,coaches:data.length,
  neg:marked.filter(r=>r.sum<0).length,pos:marked.filter(r=>r.sum>0).length,
  negativeButUp:rising.length,positiveButDown:falling.length,
  strongestNegativeUp:rising[0],strongestPositiveDown:falling[0]};
}
console.log(JSON.stringify(out,null,2));
