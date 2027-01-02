// ui/month.js
const modUiMonth=(()=>{
const {byCode}=modDataNations;
const {esc,crest,flag}=modUiShared;
const DAY=86400000;
const weekdays=['ma','di','wo','do','vr','za','zo'];
const markers=[['act','Actie'],['market','Transfers'],['money','Geld'],['info','Overig']];
function onDate(items){
 const index=new Map();
 for(const x of items){
  if(!index.has(x.day))index.set(x.day,[]);
  index.get(x.day).push(x);
 }
 return index;
}
function monthGrid(w,day,fixtures,events,news=new Map()){
 const epoch=epoch16(w),selected=new Date(epoch+day*DAY);
 const first=new Date(Date.UTC(selected.getUTCFullYear(),selected.getUTCMonth(),1)),start=(+first-epoch)/DAY;
 const end=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
 const month=first.toLocaleDateString('nl-NL',{month:'long',year:'numeric',timeZone:'UTC'});
 const matches=onDate(fixtures),entries=onDate(events);
 const max=Math.max(end16(w),...matches.keys(),...entries.keys());
 const move=(n,prev,disabled)=>'<button data-act="month28:'+n+'" aria-label="'+(prev?'Vorige':'Volgende')+' maand" '+(disabled?'disabled':'')+'>'+
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(prev?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg></button>';
 const marker=key=>'<i aria-hidden="true" class="'+key+'"></i>';
 const weekdaysHtml=weekdays.map(x=>'<small>'+x+'</small>').join('');
 let cells='<span aria-hidden="true"></span>'.repeat((first.getUTCDay()+6)%7),scores=false;
 for(let i=0;i<end;i++){
  const n=start+i,games=matches.get(n)||[],tasks=entries.get(n)||[],letters=news.get(n);
  const labels=[],badges=games.map(f=>{
   const home=f.h===(f.type==='intl'?w.coach:modWorldDeals.ownerMatch21(w,f)?w.owner21.active:w.club);
   const id=home?f.a:f.h,t=w.teams?.[id],nat=id?.slice(1);
   const name=t?.name||byCode[nat]?.n||'Wedstrijd';
   labels.push((home?'Thuis tegen ':'Uit tegen ')+name+(f.sc?' · '+f.sc.join('–')+' · thuisploeg eerst':''));
   if(f.sc)scores=true;
   return '<span class="date-crest" aria-hidden="true">'+(t?crest(t):flag(nat))+
    '<em class="'+(home?'home346':'away346')+'">'+(home?'T':'U')+'</em>'+
    (f.sc?'<em class="score346">'+esc(f.sc.join('–'))+'</em>':'')+'</span>';
  }).join('');
  const marks=new Set(tasks.map(e=>e.action?'act':e.kind==='money'?'money':e.kind==='market'?'market':'info'));
  if(letters?.length)marks.add('info');
  const dots=marks.size?'<span class="dots28" aria-hidden="true">'+markers.filter(([k])=>marks.has(k)).map(([k])=>marker(k)).join('')+'</span>':'';
  const label=esc([(i+1)+' '+month,...labels,...tasks.map(e=>e.status+' · '+e.title),letters?.length?'Clubnieuws ('+letters.length+')':''].filter(Boolean).join(' · '));
  cells+='<button data-act="day:'+n+'" aria-controls="agenda346" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(n===day)+'" '+(n===w.day?'aria-current="date" ':'')+'class="'+(n===w.day?'today ':'')+(games.length?'fixture-day':'')+'" '+(n<0||n>max?'disabled':'')+'><b>'+(i+1)+'</b>'+badges+dots+'</button>';
 }
 const top='<div class="month-top">'+move(Math.max(0,start-1),true,start<=0)+'<strong aria-live="polite">'+month+'</strong>'+move(start+end,false,start+end>max)+'</div>';
 const key='<div class="key28"><span><b class="home346">T</b>Thuis</span><span><b class="away346">U</b>Uit</span>'+
  markers.map(([k,label])=>'<span>'+marker(k)+label+'</span>').join('')+
  (scores?'<span class="scoring346">Bij uitslagen staat de thuisploeg vooraan.</span>':'')+'</div>';
 return top+'<div class="month-grid">'+weekdaysHtml+cells+'</div>'+key;
}

return {monthGrid,onDate};
})();
