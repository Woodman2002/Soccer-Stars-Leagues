
const end16=w=>w.long16?320:172;
const finals16=w=>w.long16?300:162;
const epoch16=w=>Date.UTC(2025+w.year,w.aug16?7:6,5);
// Creating a formatter for every payment and every keystroke is expensive.
// Reuse only the Dutch date formats, never a particular career's dates.
const dayFormat49=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short',timeZone:'UTC'});
const fullFormat49=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function calendarDate49(time,format=dayFormat49){
 const date=new Date(time);
 return Number.isFinite(date.getTime())?format.format(date):'–';
}
// A migrated August start or extended schedule applies to the running season only.
const seasonAt49=(w,year)=>year===w.year?w:{year};
const fullDay49=(w,year,day)=>calendarDate49(epoch16(seasonAt49(w,year))+day*86400000,fullFormat49);
function contract16(w,n){
 const year=w.year+n-1;
 return fullDay49(w,year,end16(seasonAt49(w,year)));
}
function migrate16(w){
 if(w.calendar16)return;
 w.calendar16=true;w.aug16=true;
 for(const entry of [...w.news,...w.history,...(w.calls15||[]),...(w.bidLog||[])])entry.aug16=true;
 w.long16=w.day>161||w.fixtures.some(f=>f.type!=='intl'&&f.day>161);
 if(w.long16||w.custom)return;
 for(const f of w.fixtures)if(f.type==='intl'&&f.day>=300)f.day=162+(f.day-300)/2;
 for(const t of Object.values(w.teams))if(t.construction)t.construction.due=Math.min(172,t.construction.due);
 for(const a of [w.training,w.scout])if(a?.due>172)a.due=172;
}
