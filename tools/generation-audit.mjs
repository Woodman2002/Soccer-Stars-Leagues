// Read-only after simulate.mjs --audit. No game code or RNG is called.
// node tools/generation-audit.mjs --out dist/meting dist/sim-23901-20 [...]
import assert from 'node:assert/strict';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {gzipSync,gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';

const grades=[70,80,85,90,93,95];
const mean=values=>values.length?Number((values.reduce((s,n)=>s+n,0)/values.length).toFixed(4)):null;
const index=rows=>{
 const set=new Map();
 for(const p of rows){
  assert(p.id&&!set.has(p.id),'Dubbele of ontbrekende speler '+p.id);
  assert(Number.isInteger(p.rating)&&p.rating>=1&&p.rating<=99,'Ontbrekende rating '+p.id);
  set.set(p.id,p);
 }
 return set;
};

// A transfer is irrelevant for the mass balance. A previously observed
// person crossing a grade differs from someone entering or leaving the pool.
export function passages(before,after){
 const a=index(before),b=index(after);
 return Object.fromEntries(grades.map(grade=>{
  const above=p=>p?.rating>=grade;
  const start=before.filter(above),end=after.filter(above);
  const added=[],up=[],out=[],down=[];
  for(const p of end){
   const old=a.get(p.id);
   if(!old)added.push(p.id);
   else if(!above(old))up.push(p.id);
  }
  for(const p of start){
   const next=b.get(p.id);
   if(!next)out.push(p.id);
   else if(!above(next))down.push(p.id);
  }
  const total=start.length+added.length+up.length-down.length-out.length;
  assert.equal(total,end.length,'Niet-sluitende grens '+grade);
  return [grade,{start:start.length,added,up,out,down,end:end.length}];
 }));
}

function countChanges(rows,exits){
 return Object.fromEntries(Object.entries(rows).map(([k,x])=>[k,{
  start:x.start,added:x.added.length,up:x.up.length,out:x.out.length,
  documentedRetirements:x.out.filter(id=>exits.get(id)?.reason==='retired').length,
  leftFootball:x.out.filter(id=>exits.get(id)?.reason==='outside').length,
  unconfirmedExits:x.out.filter(id=>!exits.has(id)).length,down:x.down.length,end:x.end
 }]));
}
function top(rows){
 const sorted=rows.map(p=>p.rating).sort((a,b)=>b-a);
 return {n:rows.length,counts:Object.fromEntries(grades.map(k=>[k,rows.filter(p=>p.rating>=k).length])),
  best:Object.fromEntries([10,50,100].map(n=>[n,mean(sorted.slice(0,n))]))};
}

function peak(rows){
 if(!rows.length)return null;
 const rating=Math.max(...rows.map(p=>p.rating)),at=rows.filter(p=>p.rating===rating);
 let longest=0,run=0,last=null;
 for(const p of at){
  run=p.year===last+1?run+1:1;
  longest=Math.max(longest,run);last=p.year;
 }
 return {rating,age:at[0].age,year:at[0].year,observations:at.length,longest};
}

// Prefer the earliest actual roster appearance. Older audits only observe
// rosters at checkpoints, so keep the observation type and date explicit.
function observe(player,year,day,rating,club,source){
 const earlier=p=>!p||year<p.year||year===p.year&&day!=null&&(p.day==null||day<p.day);
 const row={year,day,rating,club,source};
 if(earlier(player.firstPool))player.firstPool=row;
 if(club&&earlier(player.firstPro))player.firstPro=row;
}

function events(dir,year,person,openingOnly){
 const path=join(dir,'season-'+year+'-events.jsonl.gz');
 if(!existsSync(path))return false;
 const data=gunzipSync(readFileSync(path)).toString();
 for(const line of data.split('\n')){
  if(!line.includes('"arrive":'))continue;
  const row=JSON.parse(line);
  if(openingOnly&&(row.year??year)>=year&&row.event!=='annual')continue;
  for(const kind of ['out','arrive'])for(const [id,rating,owner,weekly,contract] of row[kind]){
   const player=person(id),y=row.year??year;
   (player.moves??=[]).push({year:y,day:row.day,event:row.event,kind,club:row.club,owner,rating,weekly,contract});
   if(kind==='arrive')observe(player,y,row.day,rating,row.club,row.event);
  }
 }
 return true;
}

function follow(candidates,year,length){
 // Include non-signers, retirees and exits. A missing destination has its
 // own count. Never give these players an artificial last rating.
 const horizon=year+length;
 const group=candidates.filter(p=>p.entry===year);
 const byStatus={},change=[],minutes=[],peaks=[];
 let signed=0,graduates=0,played=0,unchanged=0,reached90=0;
 for(const p of group){
  const years=p.seasons.filter(r=>r.year<horizon);
  const last=p.openings.find(r=>r.year===horizon);
  const state=last?(last.club?'active':'free'):p.exit?.year<horizon?p.exit.reason:
   p.seasons.some(r=>r.year===horizon&&r.status==='academy')?'academy':
   p.pendingAt===horizon?'academy':
   years.at(-1)?.year===horizon-1&&years.at(-1).status==='academy'?'pending':'unknown';
  byStatus[state]=(byStatus[state]||0)+1;
  if(p.graduation<horizon){
   signed++;
   if(p.origin===p.graduateClub)graduates++;
  }
  const mins=years.reduce((s,x)=>s+x.minutes,0);
  minutes.push(mins);
  if(mins>0)played++;
  if(last&&p.entryRating!=null)change.push(last.rating-p.entryRating);
  const observed=years.filter(r=>r.status!=='academy').concat(last?[last]:[]);
  if(observed.length){
   const best=Math.max(...observed.map(p=>p.rating));
   peaks.push(best);
   if(best>=90)reached90++;
  }
  if(years.some((r,i)=>i>=2&&r.rating===years[i-1].rating&&r.rating===years[i-2].rating))unchanged++;
 }
 return {year,followup:length,n:group.length,signed,graduates,played,meanMinutes:mean(minutes),byStatus,
  observedProfessionals:peaks.length,meanPeak:mean(peaks),reached90,threeFlatReadings:unchanged,
  atOpening:change.length,meanGrowthAtOpening:mean(change)};
}

export function generations(dir){
 const path=(year,stage)=>join(dir,'season-'+year+'-'+stage+'.json.gz');
 const first=JSON.parse(gunzipSync(readFileSync(path(1,'market-opening'))));
 const {seed,build}=first;
 const read=(year,stage)=>{
  const data=JSON.parse(gunzipSync(readFileSync(path(year,stage))));
  assert.equal(data.seed,seed);assert.equal(data.year,year);
  if(data.build!=null)assert.equal(data.build,build);
  return data;
 };
 const openings=[],exits=new Map(),people=new Map(),details=[],rosters=[],eventFiles=[];
 const person=id=>{
  if(!people.has(id))people.set(id,{id,openings:[],seasons:[]});
  return people.get(id);
 };
 const exit=(id,year,outside)=>exits.set(id,{year,reason:outside?'outside':'retired'});
 let year=1,annual=first;
 for(;;year++){
  assert.equal(annual.stage,'opening');assert.equal(annual.day,0);
  const rows=annual.rows.players;
  index(rows);
  openings.push({year,...top(rows)});
  rosters.push(rows);
  for(const {id,age,club,rating} of rows){
   const player=person(id);
   player.openings.push({year,age,club,rating});
   observe(player,year,0,rating,club,'opening');
  }
  const finished=existsSync(path(year+1,'market-opening'));
  if(events(dir,year,person,!finished))eventFiles.push(year);
  if(!finished)break;
  const season=read(year,'players'),next=read(year+1,'market-opening');
  const checkpoints=[['opening',rows]];
  for(const name of ['deadline','after-window','last-match']){
   if(!existsSync(path(year,'market-'+name)))continue;
   const sample=read(year,'market-'+name);
   for(const p of sample.rows.players)observe(person(p.id),year,sample.day,p.rating,p.club,name);
   if(name!=='last-match')checkpoints.push(['day-'+sample.day,sample.rows.players]);
  }
  const end=[];
  index(season.rows);
  for(const p of season.rows){
   const {id,origin,entry,entryRating,graduateClub,promoted,status,team,age,rating,attrs,aptitude,work}=p;
   const player=person(id);
   if(entry!=null)Object.assign(player,{entry,origin,entryRating});
   if(aptitude)player.aptitude=aptitude;
   if(promoted)player.graduation=promoted;
   if(graduateClub)player.graduateClub=graduateClub;
   player.seasons.push({year,status,team,owner:p.owner??team,age,rating,minutes:p.minutes,intl:p.intl,attrs,work,
    previousOpposition:p.opposition,injuries:p.injuries});
   if(status!=='academy')end.push(p);
  }
  for(const [id,,club] of season.graduates||[])person(id).graduateClub=club;
  for(const r of season.retirements||[])exit(r[0],r[2],r[8]);
  for(const p of end)observe(person(p.id),year,null,p.rating,p.team,'closing');
  checkpoints.push(['closing',end],['next',next.rows.players]);
  const periods=checkpoints.slice(1).map(([label,group],i)=>({
   from:checkpoints[i][0],to:label,grades:passages(checkpoints[i][1],group)
  }));
  details.push({year,annual:passages(rows,next.rows.players),periods});
  annual=next;
 }
 const years=year-1;
 // Retirement records for the last season first appear in the NEXT
 // season's closing snapshot. Inspect the final checkpoint when available.
 const checkpoint=join(dir,'after-'+years+'.v8');
 if(years&&existsSync(checkpoint)){
  const saved=deserialize(readFileSync(checkpoint));
  assert.equal(saved.seed,seed);assert.equal(saved.build,build);
  assert.equal(saved.w.year,year);assert.equal(saved.w.day,0);
  for(const row of saved.w.globe20.retired){
   if(!people.has(row[0]))continue;
   const life=JSON.parse(row[9]);
   exit(row[0],life.end26,life.outside);
  }
  for(const t of Object.values(saved.w.teams)){
   for(const p of t.intake14?.players||[]){
    if(people.has(p.id))person(p.id).pendingAt=year;
   }
  }
 }
 const players=[...people.values()];
 for(const p of players){
  p.exit=exits.get(p.id);
  p.peak=peak(p.openings);
 }
 const candidates=players.filter(p=>p.entry!=null);
 const cohorts=[];
 for(const n of [1,3,5,10])for(let y=1;y+n<=year;y++)cohorts.push(follow(candidates,y,n));
 const thresholds=details.map(x=>({year:x.year,grades:countChanges(x.annual,exits)}));
 const windows=[];
 for(const n of [3,5,10])for(let i=0;i+n<rosters.length;i++){
  windows.push({year:i+1,followup:n,grades:countChanges(passages(rosters[i],rosters[i+n]),exits)});
 }
 const peaks=Object.fromEntries(grades.map(g=>{
  const rows=players.filter(x=>x.peak?.rating>=g).map(x=>x.peak);
  return [g,{n:rows.length,meanAge:mean(rows.map(p=>p.age)),meanLongestRun:mean(rows.map(p=>p.longest))}];
 }));
 return {summary:{seed,build,years,eventFiles,openings,thresholds,windows,peaks,cohorts},details,players};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {values:{out},positionals:dirs}=parseArgs({options:{out:{type:'string'}},allowPositionals:true});
 assert(dirs.length,'Geef de map(pen) van de seizoensproef op.');
 if(out)mkdirSync(out,{recursive:true});
 for(const dir of dirs){
  const data=generations(dir),{build,seed}=data.summary;
  if(out){
   const file=join(out,'generaties-'+seed+'-'+build.slice(0,12));
   writeFileSync(file+'.json.gz',gzipSync(JSON.stringify(data)));
   writeFileSync(file+'-overzicht.json',JSON.stringify(data.summary,null,2));
  }
  console.log(JSON.stringify(data.summary));
 }
}
