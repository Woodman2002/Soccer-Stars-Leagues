// world/opposition.js
const modWorldOpposition=(()=>{
// Both managers and the analysis centre use these same match sheets.
// An independent tournament uses round numbers instead of calendar days.
const limit=6;
function cutoff(w,f){
 const today=w.games?w.round:w.day;
 const day=w.games?f?.round:f?.day;
 return Math.min(day??Infinity,today+(w.finished||w.winner?1:0));
}
function unpack(values){
 if(!Array.isArray(values)||values.length!==5||!values.every(Number.isSafeInteger))return null;
 const points=values.map(n=>[Math.floor(n/100)/140,n%100/80]);
 return points.every(([x,y])=>x>0&&x<.5&&y>0&&y<1)?points:null;
}
function report(w,id,before=cutoff(w),filter=null){
 const rows=[],year=w.year??1;
 function add(f,y,aug16){
  if(!f||f.h!==id&&f.a!==id||f.forfeit14||f.withdrawn22)return;
  // Human browsing is a projection over the same public match sheets.
  // Never send references to those fixtures to prepare() or the AI.
  const opponent=f.a===id?f.h:f.a;
  if(filter&&(filter.year!=null&&filter.year!==y||filter.opponent&&opponent!==filter.opponent||
    filter.kind&&filter.kind!==f.type||filter.kind&&filter.code!=null&&filter.code!==f.code))return;
  const day=w.games?f.round:f.day;
  if(!Number.isInteger(day)||day<0||y===year&&day>=before)return;
  if(!Array.isArray(f.sc)||f.sc.length!==2||!f.sc.every(n=>Number.isSafeInteger(n)&&n>=0)||
    !modCoreMatchStats.validStats(f.stats))return;
  const s=Number(f.a===id),a=f.stats[s],b=f.stats[1-s];
  if(!a[0]||!b[0]||a[6]>a[0]||b[6]>b[0]||a[2]>a[0]||b[2]>b[0])return;
  const x=f.expected?.[s]?.[1];
  rows.push({...(filter?{fixture:f}:null),year:y,day,aug16:f.aug16??aug16,away:!!s,opponent:s?f.h:f.a,gf:f.sc[s],ga:f.sc[1-s],
   turns:a[0],banks:a[6],shots:a[2],on:a[3],against:b[3],faced:b[0],
   xg:Number.isSafeInteger(x)&&x>=0?x:null,points:unpack((f.summary23?.[4]??f.openingGrid)?.[s])});
 }
 for(const f of w.games||w.fixtures)add(f,year,w.aug16);
 // At the start of a season the latest measured games may be in either
 // half of the previous archive. Do not unpack full replays or player data.
 if(rows.length<limit){
  const last=w.history?.find(h=>h.year===year-1);
  if(Array.isArray(last?.reports))for(const f of last.reports)add(f,last.year,last.aug16);
  if(Array.isArray(last?.scores))for(const r of last.scores)if(Array.isArray(r)&&(r[0]===id||r[1]===id)&&Array.isArray(r[12]))
   add(modWorldSeasonRecord.scoreRecord(r),last.year,last.aug16);
 }
 rows.sort((a,b)=>b.year-a.year||b.day-a.day||String(a.opponent).localeCompare(String(b.opponent)));
 rows.length=Math.min(filter?.size===3?3:limit,rows.length);
 const total=k=>rows.reduce((n,r)=>n+r[k],0);
 const starts=rows.filter(r=>r.points).map(r=>r.points);
 const summary=rows.length?{games:rows.length,turns:total('turns'),banks:total('banks'),shots:total('shots'),
  on:total('on'),faced:total('faced'),against:total('against'),starts}:null;
 return {id,rows,summary};
}
function prepare(m,w,f){
 const until=cutoff(w,f);
 const pair=[f.h,f.a].map(id=>report(w,id,until).summary);
 if(pair.some(Boolean))m.opposition=pair;
 else delete m.opposition;
}
return {report,prepare,limit,cutoff};
})();
