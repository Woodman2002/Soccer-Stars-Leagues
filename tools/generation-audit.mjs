// Read-only after simulate.mjs --audit. No game code or RNG is called.
// node tools/generation-audit.mjs --out dist/meting dist/sim-23901-20 [...]
import assert from 'node:assert/strict';
import {existsSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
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
  const external=p.externalOpenings42?.find(r=>r.year===horizon);
  const state=last?(last.club?'active':'free'):external?'external':p.exit?.year<horizon?p.exit.reason:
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

// Include each player once per season. A missing next registration has no
// artificial end rating. Splits describe actual observations, not causal
// effects: e.g. regular starters and injured reserves differ in many ways.
function development42(people){
 const records=[],unknown='unknown';
 const bucket=(v,edges)=>v==null?unknown:String(edges.findLast(n=>v>=n)??unknown);
 const by=(f,source=records)=>Object.fromEntries(Object.entries(Object.groupBy(source,f)).map(([k,all])=>{
  const completed=all.filter(x=>x.change!=null),d=completed.map(x=>x.change);
  return [k,{n:all.length,observed:d.length,mean:mean(d),higher:d.filter(n=>n>0).length,
    unchanged:d.filter(n=>!n).length,lower:d.filter(n=>n<0).length,
    retired:all.filter(x=>x.out==='retired').length,otherWork:all.filter(x=>x.out==='outside').length}];
 }));
 const stages=group=>{
  const values=prop=>group.filter(p=>Number.isFinite(prop(p))).map(p=>({rating:prop(p)}));
  return {n:group.length,signed:group.filter(p=>p.graduation!=null).length,
   academyEntry:top(values(p=>p.entryRating)),signedAt:top(values(p=>p.firstContractRating)),
   firstClubObservation:top(values(p=>p.firstPro?.rating)),firstPlayed:top(values(p=>p.firstPlayedRating))};
 };
 const peopleList=[...people.values()];
 for(const p of peopleList){
  const years=new Map(p.openings.concat(p.externalOpenings42||[],p.academyOpenings42||[]).map(o=>[o.year,o]));
  for(const s of p.seasons){
   const after=years.get(s.year+1);
   const before=s.before??years.get(s.year)?.rating;
   const prior=s.prior==null?null:s.prior+(s.estimatedPrior||0)+(s.exposure||0);
   const played=(s.actualClubMinutes??s.minutes??0)+(s.intl||0),minutes=played+(s.estimated||0);
   const end=s.status==='academy'||s.status==='externalAcademy'?s.status:s.loanMinutes?'loan':
    s.status==='free'?'free':s.status==='external'?'external':p.entry==null?'existing':s.team===p.origin?'schoolClub':'otherClub';
   const days=s.work?.[2],condition=days?s.work[3]/days:undefined;
   const injury=s.injuries?.some(([,days])=>days>=20)?'serious':s.injuries?.length?'minor':'none';
   records.push({age:s.age,before,prior,played,minutes,end,days,condition,injury,extra:s.extra?.some(n=>n>0),
    change:after&&before!=null?after.rating-before:null,out:p.exit?.year===s.year?p.exit.reason:null});
  }
 }
 const school=peopleList.filter(p=>p.entry!=null&&!p.origin42);
 // The final opening can already contain the NEXT unobserved class.
 const foreign=peopleList.filter(p=>p.origin42&&!p.origin42.initial&&p.seasons.length);
 return {
  stages:{academy:stages(school),externalAcademy:stages(foreign)},
  age:by(r=>bucket(r.age,[0,20,23,26,29,32,35])),rating:by(r=>bucket(r.before,[0,55,65,70,75,80,85,90,93,95])),
  priorExposure:by(r=>bucket(r.prior,[0,450,1350,4500,9000,13500,20000])),
  actualMinutes:by(r=>bucket(r.played,[0,1,240,450,900,1350,1800])),
  allActivity:by(r=>bucket(r.minutes,[0,1,240,450,900,1350,1800])),
  days:by(r=>bucket(r.days,[0,60,120,150,170])),
  coaching:by(r=>bucket(r.condition,[0,.25,.5,.75])),injury:by(r=>r.injury),
  extra:by(r=>r.extra??unknown),environment:by(r=>r.end)
 };
}

// Keep the earlier, playable population comparable. Report all observed
// registrations separately, even if the expanded audit began mid-career.
function worldSummary42(worlds,people,exits){
 const first=worlds[0],last=worlds.at(-1),start=index(first.combined);
 const initialAbroad=index(first.external);
 const observations=worlds.map(w=>({
  year:w.year,unique:w.combined.length+w.academy.length+w.foreignYouth.length,
  ...Object.fromEntries(['active','external','free','academy','foreignYouth','combined'].map(k=>[k,top(w[k])])),
  initialExternalInPlayed:w.active.filter(p=>initialAbroad.has(p.id)).length,
  laterExternalInPlayed:w.active.filter(p=>!initialAbroad.has(p.id)&&people.get(p.id)?.origin42).length
 }));
 function route(id){
  const p=people.get(id);
  if(initialAbroad.has(id))return 'initialExternal';
  if(start.has(id))return 'initialPlayedOrFree';
  if(p?.origin42)return p.origin42.initial?'earlierExternal':'laterExternal';
  if(p?.entry!=null){
   if(!p.graduateClub)return 'academyNoFirstClub';
   return p.graduateClub===p.origin?'homeGraduate':'otherGraduate';
  }
  return 'unclassified';
 }
 const group=players=>Object.fromEntries(Object.entries(Object.groupBy(players,x=>route(x.id))).map(([k,a])=>[k,a.length]));
 const changes=(before,after)=>{
  const prior=index(before);
  const transition=passages(before,after);
  return Object.fromEntries(grades.map(k=>{
   const high=after.filter(p=>p.rating>=k),x=transition[k];
   const newPeople=high.filter(p=>!prior.has(p.id)),arrivals=high.filter(p=>p.id&&(!prior.has(p.id)||prior.get(p.id).rating<k));
   const initialRating=p=>p?.origin42?.rating??p?.entryRating;
   const enteredBelow=newPeople.filter(p=>initialRating(people.get(p.id))!=null&&initialRating(people.get(p.id))<k);
   const enteredAbove=newPeople.filter(p=>initialRating(people.get(p.id))>=k);
   const movedInAtGrade=x.added.filter(id=>start.get(id)?.rating>=k).length;
   const abroadAtEnd=x.out.filter(id=>people.get(id)?.externalOpenings42?.at(-1)?.year===last.year).length;
   return [k,{...countChanges({[k]:x},exits)[k],arrivals:group(arrivals),ending:group(high),
     firstObservedBelow:enteredBelow.length,firstObservedAtGrade:enteredAbove.length,
     unknownInitial:newPeople.length-enteredBelow.length-enteredAbove.length,movedInAtGrade,abroadAtEnd}];
  }));
 };
 const domestic=w=>w.active.concat(w.free);
 // Trace changes of registration for every identity. An external return
 // from a loan, a new class and a newly free professional are distinct.
 const transitions=[];
 const populations=['active','free','external','academy','foreignYouth'];
 const roles=point=>new Map(populations.flatMap(key=>point[key].map(p=>[p.id,key])));
 let before=roles(first);
 for(const point of worlds.slice(1)){
  const after=roles(point),flows={},unresolved=[];
  const ids=new Set([...before.keys(),...after.keys()]);
  for(const id of ids){
   const from=before.get(id)||'new';
   const exit=exits.get(id);
   const to=after.get(id)||(exit?.year===point.year-1?exit.reason:'unknown');
   if(to==='unknown')unresolved.push(id);
   const row=flows[from]??={};
   row[to]=(row[to]||0)+1;
  }
  transitions.push({year:point.year-1,start:before.size,end:after.size,flows,unresolved});
  before=after;
 }
 const cohorts=[];
 for(const n of [1,3,5,10]){
  const eligible=[...people.values()].filter(p=>p.origin42&&!p.origin42.initial&&
    p.origin42.year>=first.year&&p.origin42.year+n<=last.year);
  const at=[],growth=[],states={};
  for(const p of eligible){
   const year=p.origin42.year+n;
   const home=p.openings.find(o=>o.year===year),abroad=p.externalOpenings42?.find(o=>o.year===year);
   const o=home||abroad;
   if(o){
    at.push(o);
    if(p.origin42.rating!=null)growth.push(o.rating-p.origin42.rating);
   }
   const state=home?(home.club?'active':'free'):abroad?'external':p.foreignYouth42?.includes(year)?'academy':
    p.exit?.year<year?p.exit.reason:'unknown';
   states[state]=(states[state]||0)+1;
  }
  if(eligible.length)cohorts.push({followup:n,n:eligible.length,states,observed:top(at),meanChangeAmongKnown:mean(growth)});
 }
 return {firstYear:first.year,lastYear:last.year,observations,transitions,externalCohorts:cohorts,
  development:development42(people),
  combined:changes(first.combined,last.combined),playedAndFree:changes(domestic(first),domestic(last))};
}

export function generations(dir){
 const path=(year,stage)=>join(dir,'season-'+year+'-'+stage+'.json.gz');
 const starts=readdirSync(dir).flatMap(name=>{
  const match=/^season-(\d+)-market-opening\.json\.gz$/.exec(name);
  return match?[Number(match[1])]:[];
 }).sort((a,b)=>a-b);
 const from=starts[0];
 assert(from>0,'Geen openingsmeting in '+dir);
 assert(starts.every((y,i)=>y===from+i),'Onderbroken reeks openingsmetingen');
 const first=JSON.parse(gunzipSync(readFileSync(path(from,'market-opening'))));
 assert.equal(first.year,from);
 const {seed,build}=first;
 const read=(year,stage)=>{
  const data=JSON.parse(gunzipSync(readFileSync(path(year,stage))));
  assert.equal(data.seed,seed);assert.equal(data.year,year);
  if(data.build!=null)assert.equal(data.build,build);
  return data;
 };
 const openings=[],exits=new Map(),people=new Map(),details=[],rosters=[],eventFiles=[],worlds=[];
 const person=id=>{
  if(!people.has(id))people.set(id,{id,openings:[],seasons:[]});
  return people.get(id);
 };
 const exit=(id,year,outside)=>exits.set(id,{year,reason:outside?'outside':'retired'});
 let year=from,annual=first;
 for(;;year++){
  assert.equal(annual.stage,'opening');assert.equal(annual.day,0);
  const rows=annual.rows.players;
  index(rows);
  openings.push({year,...top(rows)});
  rosters.push(rows);
  const local=existsSync(path(year,'opening'))?read(year,'opening'):null;
  if(local?.external42){
   const external=local.external42.filter(p=>!p.young42),academy=local.academy42||[];
   const foreignYouth=local.external42.filter(p=>p.young42);
   const combined=rows.concat(external);
   // A parent club and a loan club do not create a second registration.
   index(combined.concat(academy,foreignYouth));
   for(const p of foreignYouth){
    const player=person(p.id);
    (player.foreignYouth42??=[]).push(year);
    (player.academyOpenings42??=[]).push({year,rating:p.rating,age:p.age,club:p.club});
    if(p.origin42)player.origin42=p.origin42;
    player.name??=p.name;
   }
   for(const p of external){
    const player=person(p.id);
    (player.externalOpenings42??=[]).push({year,age:p.age,club:p.club,rating:p.rating});
    if(p.origin42)player.origin42=p.origin42;
    player.name??=p.name;
   }
   for(const p of academy){
    if(!people.has(p.id))continue;
    const player=person(p.id);
    player.pendingAt=year;
    (player.academyOpenings42??=[]).push({year,rating:p.rating,age:p.age,club:p.club});
   }
   worlds.push({year,combined,academy,foreignYouth,external,active:rows.filter(p=>p.club),free:rows.filter(p=>!p.club)});
  }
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
  const closing=season.rows.concat(season.external42||[]);
  index(closing);
  for(const p of closing){
   const {id,origin,entry,entryRating,graduateClub,promoted,status,team,age,rating,attrs,aptitude,work}=p;
   const player=person(id);
   if(entry!=null)Object.assign(player,{entry,origin,entryRating});
   if(p.origin42)player.origin42=p.origin42;
   if(p.firstContractRating!=null)player.firstContractRating=p.firstContractRating;
   if(p.firstPlayedRating!=null)player.firstPlayedRating=p.firstPlayedRating;
   if(p.playedFor!=null)player.playedFor=p.playedFor;
   if(p.name)player.name=p.name;
   if(p.nat)player.nat=p.nat;
   if(aptitude)player.aptitude=aptitude;
   if(promoted)player.graduation=promoted;
   if(graduateClub)player.graduateClub=graduateClub;
   player.seasons.push({year,status,team,owner:p.owner??team,age,rating,minutes:p.minutes,intl:p.intl,attrs,work,
    previousOpposition:p.opposition,injuries:p.injuries,before:p.before,prior:p.prior,
    exposure:p.exposure,estimated:p.estimated,estimatedPrior:p.estimatedPrior,extra:p.extra,
    lost:p.lost,loanMinutes:p.loanMinutes,actualClubMinutes:p.actualClubMinutes});
   if(status==='active'||status==='free')end.push(p);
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
 const years=year-from;
 // Retirement records for the last season first appear in the NEXT
 // season's closing snapshot. Inspect the final checkpoint when available.
 const checkpoint=join(dir,'after-'+(year-1)+'.v8');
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
  if(p.externalOpenings42)p.worldPeak42=peak(p.openings.concat(p.externalOpenings42).sort((a,b)=>a.year-b.year));
 }
 const candidates=players.filter(p=>p.entry!=null&&!p.origin42);
 const cohorts=[];
 for(const n of [1,3,5,10])for(let y=from;y+n<=year;y++)cohorts.push(follow(candidates,y,n));
 const thresholds=details.map(x=>({year:x.year,grades:countChanges(x.annual,exits)}));
 const windows=[];
 for(const n of [3,5,10])for(let i=0;i+n<rosters.length;i++){
  windows.push({year:from+i,followup:n,grades:countChanges(passages(rosters[i],rosters[i+n]),exits)});
 }
 const peaks=Object.fromEntries(grades.map(g=>{
  const rows=players.filter(x=>x.peak?.rating>=g).map(x=>x.peak);
  return [g,{n:rows.length,meanAge:mean(rows.map(p=>p.age)),meanLongestRun:mean(rows.map(p=>p.longest))}];
 }));
 const world42=worlds.length?worldSummary42(worlds,people,exits):undefined;
 return {summary:{seed,build,years,eventFiles,openings,thresholds,windows,peaks,cohorts,
  ...(from>1?{firstObservation:from}:{}),world42},details,players};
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
