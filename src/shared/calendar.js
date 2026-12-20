
const end16=w=>w.long16?320:172;
const finals16=w=>w.long16?300:162;
const epoch16=w=>Date.UTC(2025+w.year,w.aug16?7:6,5);
const contract16=(w,n)=>new Date(epoch16(n===1?w:{year:w.year+n-1})+(n===1?end16(w):172)*86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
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
