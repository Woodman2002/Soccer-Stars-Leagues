// ui/month.js
const modUiMonth=(()=>{
const {byCode}=modDataNations;
const {esc,crest,flag}=modUiShared;
const DAY=86400000;
function monthGrid(w,day,fixtures,events){
 const epoch=epoch16(w),date=n=>new Date(epoch+n*DAY),selected=date(day);
 const first=new Date(Date.UTC(selected.getUTCFullYear(),selected.getUTCMonth(),1)),start=(+first-epoch)/DAY;
 const end=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
 const month=first.toLocaleDateString('nl-NL',{month:'long',year:'numeric',timeZone:'UTC'});
 const max=Math.max(end16(w),...fixtures.map(f=>f.day),...events.map(e=>e.day));
 const move=(n,symbol,text,disabled)=>'<button data-act="month28:'+n+'" aria-label="'+text+'" '+(disabled?'disabled':'')+'>'+symbol+'</button>';
 let cells='<span></span>'.repeat((first.getUTCDay()+6)%7);
 for(let i=0;i<end;i++){
  const n=start+i,games=fixtures.filter(f=>f.day===n),tasks=events.filter(e=>e.day===n);
  const labels=[],badges=games.map(f=>{
   const home=f.h===(f.type==='intl'?w.coach:modWorldDeals.ownerMatch21(w,f)?w.owner21.active:w.club);
   const id=home?f.a:f.h,t=w.teams?.[id],nat=id?.slice(1);
   const name=t?.name||byCode[nat]?.n||'Wedstrijd';
   labels.push((home?'Thuis tegen ':'Uit tegen ')+name+(f.sc?' · '+f.sc.join('–'):''));
   const stamp=f.sc?f.sc.join('–'):home?'T':'U';
   return '<span class="date-crest">'+(t?crest(t):flag(nat)||'⚽')+'<em>'+stamp+'</em></span>';
  }).join('');
  const marks=[...new Set(tasks.map(e=>e.action?'act':e.kind==='money'?'money':e.kind==='market'?'market':'info'))];
  const dots=marks.length?'<span class="dots28" aria-hidden="true">'+marks.sort().map(k=>'<i class="'+k+'"></i>').join('')+'</span>':'';
  const label=esc([(i+1)+' '+month,...labels,...tasks.map(e=>e.status+' · '+e.title)].join(' · '));
  cells+='<button data-act="day:'+n+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(n===day)+'" '+(n===w.day?'aria-current="date" ':'')+'class="'+(n===w.day?'today ':'')+(games.length?'fixture-day':'')+'" '+(n<0||n>max?'disabled':'')+'><b>'+(i+1)+'</b>'+badges+dots+'</button>';
 }
 const key=[['act','Actie'],['market','Transfers'],['money','Geld'],['info','Overig']];
 return '<div class="month-top">'+move(Math.max(0,start-1),'‹','Vorige maand',start<=0)+'<strong>'+month+'</strong>'+move(start+end,'›','Volgende maand',start+end>max)+'</div><div class="month-grid">'+['ma','di','wo','do','vr','za','zo'].map(x=>'<small>'+x+'</small>').join('')+cells+'</div><div class="key28">'+key.map(([k,label])=>'<span><i class="'+k+'"></i>'+label+'</span>').join('')+'<span>T thuis · U uit</span></div>';
}

return {monthGrid};
})();
