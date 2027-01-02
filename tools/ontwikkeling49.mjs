// node tools/ontwikkeling49.mjs <sim folder> [last opening year]
// Compare actual openings. Keep every observed identity, including those
// without a professional contract. No dates extrapolated from career length.
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const [folder,lastYear,phase]=process.argv.slice(2);
const starts=phase==='--jaarstart';
assert.ok(folder);
const max=Number(lastYear||Infinity);
const test=starts?/^before-(\d+)-0\.v8\.gz$/:/^before-(\d+)-17\.v8\.gz$/;
const years=readdirSync(folder).map(f=>Number(f.match(test)?.[1]))
 .filter(x=>x<=max).sort((a,b)=>a-b);
assert.ok(years.includes(1));
const source=path=>join(folder,path);
const thresholds=[90,93,95];
const rating=p=>Math.round((p.power+p.aim+p.mass+p.stamina)/4);
const band=age=>age<18?'u18':age<=20?'18-20':age<=23?'21-23':'24+';
const frequency=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key))
 .map(([k,x])=>[k,x.length]));
const average=rows=>rows.length?+(rows.reduce((s,n)=>s+n,0)/rows.length).toFixed(3):null;
const output=(kind,data)=>console.log(JSON.stringify({kind,...data}));
let seed,build;
function check(s){
 seed??=s.seed;build??=s.build;
 assert.equal(s.seed,seed);assert.equal(s.build,build);
}
const ageAt=(birth,year,day,aug)=>{
 if(!birth||!year||day==null)return;
 const d=new Date(Date.UTC(2025+year,aug?7:6,5+day));
 return d.getUTCFullYear()-birth.year-Number((d.getUTCMonth()+1)*100+d.getUTCDate()<birth.key);
};
function snapshot(name){
 const bytes=readFileSync(source(name)),s=deserialize(name.endsWith('gz')?gunzipSync(bytes):bytes);
 check(s);
 const {w}=s,rows=new Map(),entrants=[];
 if(starts)assert.equal(w.day,0,name);
 function add(id,x){
  assert.ok(!rows.has(id),'Duplicate '+id+' in '+name);
  rows.set(id,x);
 }
 function alive(p,status,team){
  const l=p.life20||{};
  if(starts&&p.school29?.[1]===w.year){
   const values=[p.power,p.aim,p.mass,p.stamina];
   assert.ok(values.every(x=>Number.isFinite(x)&&x<=99),p.id);
   const mean=values.reduce((n,x)=>n+x,0)/4;
   entrants.push({id:p.id,origin:p.school29[0],entry:p.school29[2],first:Math.round(mean),
    raw:mean,maximum:Math.max(...values),perfect:values.filter(x=>x===99).length});
  }
  add(p.id,{id:p.id,name:p.name,age:p.age,birth:p.birth,status,team,school:p.school29,
   rating:rating(p),peak:l.peak??rating(p),debut:l.debut,ageDebut:l.debutAge,
   mins:l.min,caps:l.caps,injuries:l.events?.filter(x=>x[2]==='Blessure')||[]});
 }
 for(const t of Object.values(w.teams)){
  t.roster.forEach(p=>alive(p,'club',t.id));
  t.intake14?.players?.forEach(p=>alive(p,'school',t.id));
 }
 w.free.forEach(p=>alive(p,'free'));
 for(const n of Object.values(w.globe20.nations))n.depth21?.forEach(p=>alive(p,p.young42?'school':'abroad',n.employer42?.id));
 for(const [id,nm,,age,peak,,,caps,team,data] of w.globe20.retired){
  const l=JSON.parse(data),events=l.events||[];
  const stop=events.findLast(x=>x[2]==='Buiten het profvoetbal'||x[2]==='Kiest voor ander werk');
  const status=!l.outside?'retired':l.job29||stop?.[2]==='Kiest voor ander werk'?'job':
   stop?.[2]==='Buiten het profvoetbal'?'schoolExit':'other';
  add(id,{id,name:nm,age,birth:l.birth,status,team,school:l.school29,peak,
   debut:l.debut,ageDebut:l.debutAge,mins:l.min,caps,leave:stop,
   injuries:events.filter(x=>x[2]==='Blessure'),year:l.end26,day:l.endDay44,aug:l.aug16});
 }
 if(starts)for(const [group,part] of [['acht landen',false],['extern',true]]){
  const pool=entrants.filter(x=>x.origin.startsWith('ext')===part);
  const n=fn=>pool.filter(fn).length;
  output('grens',{year:w.year,group,count:pool.length,missing:n(x=>x.entry==null),
   difference:n(x=>x.entry!=null&&x.entry!==x.first),any99:n(x=>x.perfect>0),all99:n(x=>x.perfect===4),
   mean99:n(x=>x.first===99),rounded99:n(x=>x.raw<99&&x.first===99),
   at90:n(x=>x.first>=90),at93:n(x=>x.first>=93),at95:n(x=>x.first>=95),
   top:pool.sort((a,b)=>b.raw-a.raw)[0]??null});
 }
 const state={name,seed,build,year:w.year,day:w.day,rows};
 output('snapshot',{name,seed,build,year:w.year,day:w.day,size:rows.size,status:frequency([...rows.values()],x=>x.status)});
 return state;
}
const opened=new Map(years.map(year=>[year,snapshot('before-'+year+(starts?'-0':'-17')+'.v8.gz')]));
const endYear=years.at(-1)+1;
if(starts&&endYear<=max&&existsSync(source('after-'+(endYear-1)+'.v8'))){
 const final=snapshot('after-'+(endYear-1)+'.v8');
 assert.equal(final.year,endYear);
 opened.set(endYear,final);
}
const appearances=new Map();
function games(year){
 if(appearances.has(year))return appearances.get(year);
 const path=source('season-'+year+'-lineups.json.gz');
 if(!existsSync(path))return;
 const s=JSON.parse(gunzipSync(readFileSync(path)));
 check(s);
 assert.equal(s.year,year);
 const byId=new Map();
 for(const f of s.games.toSorted((a,b)=>a.day-b.day))for(const t of f.teams)
  for(const [i,p] of t.entries.entries()){
   if(!byId.has(p.id))byId.set(p.id,[]);
   byId.get(p.id).push({year,day:f.day,age:p.age,mins:p.minutes,start:p.start,slot:i+1,game:f.id,club:t.club});
  }
 output('lineups',{year,recorded:s.recorded,missing:s.missing,forfeit:s.forfeits,types:frequency(s.games,x=>x.type)});
 appearances.set(year,byId);
 return byId;
}
function compare(start,end){
 const first=[...start.rows.values()].filter(x=>!x.year);
 const cohort=first.filter(x=>x.school?.[1]===start.year);
 const final=id=>end.rows.get(id);
 const missing=first.filter(x=>!final(x.id)).map(x=>x.id);
 const exits=first.map(x=>final(x.id)).filter(x=>x?.year);
 const errors=[],noDates=[];
 for(const a of exits){
  const b=start.rows.get(a.id);
  const age=ageAt(a.birth||b.birth,a.year,a.day,a.aug);
  if(age==null)noDates.push(a.id);
  else if(age!==a.age||a.name!==b.name)errors.push([a.id,a.year,a.day,a.age,age,b.name,a.name]);
 }
 const top=thresholds.map(min=>{
  const sample=first.filter(x=>x.rating>=min);
  const ending=[...end.rows.values()].filter(x=>!x.year&&x.rating>=min);
  return {min,before:sample.length,after:ending.length,
   retired:sample.filter(x=>final(x.id)?.status==='retired').length,
   otherExit:sample.filter(x=>final(x.id)?.year&&final(x.id)?.status!=='retired').length,
   fallen:sample.filter(x=>final(x.id)?.rating<min).length,
   newAbove:ending.filter(x=>!start.rows.has(x.id)||start.rows.get(x.id).rating<min).length,
   cohortAbove:ending.filter(x=>x.school?.[1]===start.year).length};
 });
 const history=[];
 for(let y=start.year;y<end.year;y++){
  const g=games(y);
  if(g)history.push(g);
 }
 const progress=cohort.flatMap(x=>{
  const a=final(x.id);
  if(!a)return [];
  const usage=history.flatMap(h=>h.get(x.id)||[]),first=usage[0];
  return [{id:x.id,age:x.age,status:a.status,debut:a.debut||0,ageDebut:a.ageDebut,
   firstBench:first&&!first.start?first.slot:null,
   firstNamed:first?.age,firstStart:usage.find(x=>x.start)?.age,injuries:a.injuries.length,
   starts:usage.filter(x=>x.start).length,unused:usage.filter(x=>!x.start&&!x.mins).length,
   sub:usage.filter(x=>!x.start&&x.mins>0).length,
   above450:(a.mins||0)>=450,above900:(a.mins||0)>=900}];
 });
 const summary=rows=>({count:rows.length,status:frequency(rows,x=>x.status),debut:rows.filter(x=>x.debut).length,
  ageDebut:average(rows.filter(x=>x.ageDebut).map(x=>x.ageDebut)),
  named:rows.filter(x=>x.firstNamed).length,firstBank:frequency(rows.filter(x=>x.firstBench),x=>x.firstBench),
  starter:rows.filter(x=>x.firstStart).length,firstStart:average(rows.filter(x=>x.firstStart).map(x=>x.firstStart)),
  unused:rows.filter(x=>x.unused>0).length,sub:rows.filter(x=>x.sub>0).length,
  passed450:rows.filter(x=>x.above450).length,passed900:rows.filter(x=>x.above900).length});
 const early=exits.filter(x=>x.school&&x.age<25&&x.status==='retired');
 output('compare',{start:start.name,end:end.name,years:end.year-start.year,n:first.length,
  missing,ageOrNameMismatch:errors,unknownAge:noDates.length,top,exits:frequency(exits,x=>x.status),
  previousInjury:frequency(exits.filter(x=>x.injuries.length),x=>x.status),
  early,cohort:summary(progress),byAge:Object.fromEntries(Object.entries(Object.groupBy(progress,x=>band(x.age))).map(([k,v])=>[k,summary(v)])),
  firstExit:exits.filter(x=>x.school&&x.age<=21).slice(0,2)});
 assert.deepEqual(missing,[]);
}
if(!starts&&existsSync(source('after-1.v8')))compare(opened.get(1),snapshot('after-1.v8'));
for(const [year,start] of opened)for(const [later,end] of opened){
 if(later<=year)continue;
 compare(start,end);
}
