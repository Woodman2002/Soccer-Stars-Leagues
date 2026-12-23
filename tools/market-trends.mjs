// Companion to marketSnapshot. Call at day zero, after the window and again
// at day zero following the last annual review. Reading the opening from disk
// makes a resumed run equivalent to an uninterrupted one. All money is annual
// in thousands of euros. References are anchors, not bids or minimum wages.
import {existsSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';

const round=x=>Math.round(x*1000)/1000;
function stats(values){
  const a=values.filter(Number.isFinite).sort((a,b)=>a-b),n=a.length;
  return n?{n,min:a[0],mean:round(a.reduce((s,x)=>s+x,0)/n),
    median:round((a[(n-1)>>1]+a[n>>1])/2),max:a[n-1]}:{n:0};
}
function describe(rows){
  const group={n:rows.length};
  for(const key of ['rating','age','waiting','pay','lastPay','reference'])
    group[key]=stats(rows.map(r=>r[key]));
  return group;
}

// Match searchYears41, including releases during the season. Beginners lack
// a previous wage. They must not be recorded as working for a zero salary.
function freeSince(w,p){
  const previous=p.prior20;
  const departure=previous&&p.life20?.events?.findLast(e=>e[0]===previous.year&&e[3]===previous.club&&
    (e[2]==='Contract afgelopen'||e[2]==='Faillissement'));
  const elapsed=departure?.[2]==='Faillissement'?Math.min(1,departure[1]/(w.long16?320:172)):Number(!!previous);
  return (p.free20??previous?.year??w.year)+elapsed;
}
function collect(w,{players,jobs}){
  const footballers=[],coaches=[],seen=new Set();
  // Keep the coach record cache and the personality cache off the live game.
  const view={...w};
  const latest=new Map(w.hall32.spells.map(s=>[s.id,s]));
  function player(p,club){
    const rating=players.overall(p);
    // Same public reference as wageAsk11. Actual proposals need a particular
    // club, role and contract. Do not invent one for an unemployed player.
    const reference=round(52*(w.labour11?.[rating]||players.scale11(rating)));
    const row={id:p.id,club,age:p.age,rating,reference};
    if(club)row.pay=round(52*players.wage(p));
    else{
      row.since=freeSince(w,p);
      row.waiting=round(Math.max(0,w.year+w.day/(w.long16?320:172)-row.since));
      if(p.prior20?.wage)row.lastPay=round(52*p.prior20.wage);
    }
    footballers.push(row);
  }
  function coach(b,club,t){
    if(!b||b.id==='me'||seen.has(b.id))return;
    seen.add(b.id);
    const rating=t?.manager??b.rating;
    const row={id:b.id,club,age:b.age,rating};
    if(t&&b.caretaker21)row.interim=true;
    if(club&&!t)row.national=true;
    if(t)row.pay=b.deal21?.pay;
    if(!club){
      row.waiting=round(jobs.yearsFree(view,b));
      row.since=latest.get(b.id)?.end??null;
      row.lastPay=b.deal21?.pay||b.lastPay41||b.record22?.findLast(r=>r.pay>0)?.pay;
      row.skills=b.craft32;
    }
    // National appointments count as work but have no comparable club pay.
    if(!row.national)row.reference=round(jobs.expectations(view,t,{...b},rating,t?.style??b.style).pay);
    coaches.push(row);
  }
  for(const t of Object.values(w.teams)){
    for(const p of t.roster)player(p,t.id);
    coach(t.boss20,t.id,t);
  }
  for(const p of w.free)player(p,null);
  for(const [id,nation] of Object.entries(w.globe20.nations))coach(nation.coach,id);
  for(const b of w.globe20.coaches)coach(b,null);
  return {players:footballers,coaches};
}

// These are changes of status between two dated observations, not a count
// of all contracts. A return to the market interrupts the continuous cohort.
function changes(before,after){
  const past=new Map(before.map(r=>[r.id,r]));
  const counts={},stayedFree=[],skillsChanged={};
  const count=key=>{counts[key]=(counts[key]||0)+1};
  for(const r of after){
    const old=past.get(r.id);
    past.delete(r.id);
    if(!old){count(r.club?'newWorking':'newFree');continue}
    if(old.club){count(r.club?'workingToWorking':'workingToFree');continue}
    if(r.club){count('freeToWorking');continue}
    if(old.since!==r.since){count('freeAgain');continue}
    count('remainedFree');
    stayedFree.push(r.rating-old.rating);
    if(old.skills&&r.skills)for(const key of Object.keys(old.skills))
      if(old.skills[key]!==r.skills[key])skillsChanged[key]=(skillsChanged[key]||0)+1;
  }
  // Missing people can also be former interim staff returning to their
  // assistant role. Disappearance alone is not evidence of retirement.
  for(const old of past.values())count(old.club?'leftWorking':'leftFree');
  return {counts,continuousFree:{ratingChange:stats(stayedFree),up:stayedFree.filter(d=>d>0).length,
    same:stayedFree.filter(d=>d===0).length,down:stayedFree.filter(d=>d<0).length,skillsChanged}};
}

/** opening compares consecutive years. after-window compares this year's
 * opening. The returned aggregates and matching rows are saved in
 * season-Y-market-STAGE.json.gz independently of the career and its RNG.
 * A missing opening (e.g. --audit added upon resume) yields no comparison.
 */
export function marketTrends(w,api,dir,build,stage){
  const file=(year,name)=>dir+'/season-'+year+'-market-'+name+'.json.gz';
  const year=w.year-(stage==='opening'?1:0),source=file(year,'opening');
  const prior=year>0&&existsSync(source)?JSON.parse(gunzipSync(readFileSync(source))):null;
  const baseline=prior?.build===build&&prior.seed===w.seed&&prior.year===year?prior:null;
  const rows=collect(w,api),summary={};
  for(const [kind,people] of Object.entries(rows)){
    const working=people.filter(r=>r.club),free=people.filter(r=>!r.club);
    const group=summary[kind]={working:describe(working),free:describe(free),
      changes:baseline?changes(baseline.rows[kind],people):null};
    if(kind==='coaches'){
      group.club=describe(working.filter(r=>!r.national));
      group.national=describe(working.filter(r=>r.national));
      group.interim=working.filter(r=>r.interim).length;
    }
  }
  const report={build,seed:w.seed,year:w.year,day:w.day,stage,fromYear:baseline?.year??null,summary,rows};
  const path=file(w.year,stage),tmp=path+'.'+process.pid;
  writeFileSync(tmp,gzipSync(JSON.stringify(report),{level:1}),{flag:'wx'});
  renameSync(tmp,path);
  return summary;
}
