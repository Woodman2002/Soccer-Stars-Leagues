// ui/news.js
// Read-only views. The browser remembers which clubs and reports the reader
// followed, next to the other local preferences for this save. Nothing enters
// the world, the transfer desks, worker messages or the game random stream.
const modUiNews=(()=>{
const {esc,btn,options}=modUiShared;
const {dateLabel,fixtureName}=modWorldCareer;
const {divName}=modWorldCompetitions;
const myClub=w=>w.unemployed20?w.owner21?.active:w.club;
const sources=['Clubcorrespondent','Marktredactie'];
const loan=type=>type==='Huur'||type==='Verhuur';
const choices=['Mijn club','Divisie','Land','Wereld','Gevolgd'];
const topics=['Transfers','Competitie','Trainers','Bestuur','Toezicht','Interlands','Loopbaan'];
const day=(w,y,d)=>dateLabel({year:y,aug16:y===w.year?w.aug16:y<=w.lastAug16},d);
const club=(w,id)=>w.teams[id]||w.defunct22?.[id];
const clubName=(w,id)=>club(w,id)?.name||(typeof id==='string'&&id.startsWith('ext')&&
 w.globe20.nations?.['n'+id.slice(3)]?.employer42?.name)||'';
function follows(w){
 const ids=modUiSaves.preferences(w.id).following;
 return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&Object.hasOwn(w.teams,id)):[]);
}
function followButton(w,id){
 const on=follows(w).has(id);
 return '<button class="newsFollow" data-act="followClub:'+esc(id)+'" aria-pressed="'+on+'">'+
  (on?'Gevolgd · stoppen met volgen':'Volg club in Nieuws')+'</button>';
}
function toggle(w,id){
 if(!Object.hasOwn(w.teams,id))return;
 const ids=follows(w);
 if(ids.has(id))ids.delete(id);else ids.add(id);
 modUiSaves.change(w.id,{following:[...ids]});
}

// An explicit bid is already visible on the reader's own desk. The market
// correspondent can only repeat a name visible via the agent at this instant.
// Never read another club's desk, search scores, scouting file or bid terms.
function leads(w){
 if(w.finished||w.custom||w.unemployed20)return [];
 const me=w.teams[w.club];
 const players=new Map(me.roster.map(p=>[p.id,p]));
 const deals=w.globe20.transfers||[],claims=[];
 function add(p,from,to,source){
  if(!p||p.loan||!w.teams[to]||from===to||!modWorldMarket.windowOpen(w,from)||
     modWorldMarket.agreement14(w,p))return;
  // A published claim always refers to a definitive registration within
  // a week, or by the closing day if earlier. Never predict a past event.
  const due=Math.min(w.day+7,from!=='free'&&w.day<=26?26:end16(w));
  claims.push({year:w.year,day:w.day,due,source,from,to,id:p.id,name:p.name,seen:deals.length});
 }
 for(const o of modWorldIncoming.all28(w))add(players.get(o.id),w.club,o.buyer,0);
 for(const o of w.offers)if((o.state==='open'||o.state==='counter')&&o.expires>=w.day){
  const p=o.owner==='free'?w.free.find(a=>a.id===o.id):w.teams[o.owner]?.roster.find(a=>a.id===o.id);
  add(p,o.owner,w.club,0);
 }
 // The agent for a free player can hide names when offers are pending.
 // Only the reader's own squad has a public list in 'Interesse en contracten'.
 if(!modWorldMarket.windowOpen(w))return claims;
 for(const [id,p] of players){
  const visits=w.follow28?.[id];
  if(!visits)continue;
  // The transfer desk shows at most three names.
  // Limit the view before removing foreign employers so a fourth cannot leak.
  const visible=Object.entries(visits).filter(([c,d])=>c!==w.club&&d>=w.day).slice(0,3)
   .filter(([c])=>Object.hasOwn(w.teams,c));
  if(!visible.length)continue;
  const view={teams:w.teams,day:w.day,year:w.year,follow28:{[id]:Object.fromEntries(visible)}};
  for(const buyer of modWorldDeals.liveInterest42(view,me,p))
   add(p,w.club,buyer,1);
 }
 return claims;
}
function reports(w){
 const pref=modUiSaves.preferences(w.id),saved=Array.isArray(pref.rumours)?pref.rumours:[];
 const deals=w.globe20.transfers||[];
 const usable=saved.filter(r=>r&&[0,1].includes(r.source)&&typeof r.name==='string'&&
  typeof r.id==='string'&&typeof r.to==='string'&&typeof r.from==='string'&&
  [r.year,r.day,r.due,r.seen].every(Number.isSafeInteger)&&r.seen>=0&&r.due>=r.day);
 const later=r=>r.year>w.year||r.year===w.year&&r.day>w.day||r.seen>deals.length;
 // Never overwrite tomorrow's observations from a stale browser tab.
 let rows=usable.filter(r=>!later(r));
 if(rows.length===usable.length){
  const fresh=[],ids=new Set(rows.filter(a=>a.year===w.year&&a.due>=w.day).map(a=>a.id));
  // One live story per player. Use the desk order, with actual bids first.
  // Don't reissue a failed prediction from the same source just because
  // the agent is still showing the same club after a week.
  for(const r of leads(w)){
   if(ids.has(r.id)||rows.some(a=>a.year===r.year&&a.id===r.id&&a.from===r.from&&a.to===r.to&&a.source===r.source))continue;
   ids.add(r.id);fresh.push(r);
  }
  if(fresh.length||rows.length>100){
   // Keep all still-live claims, plus the 100 latest older ones. A visit
   // cannot reroll a claim or add another source for the same prediction.
   let old=0;
   rows=fresh.concat(rows).filter(r=>r.year===w.year&&r.due>=w.day||++old<=100);
   if(fresh.length||rows.length<usable.length)modUiSaves.change(w.id,{rumours:rows});
  }
 }
 return rows.map(r=>{
  // The transfer history is newest first, including its archived tail.
  // Compare player IDs and both employers. A loan or a pre-contract
  // is not a permanent move. Ignore even same-day deals known at issue.
  let signed;
  for(let i=0;i<deals.length-r.seen;i++){
   const [year,date,id,,from,to,,type]=deals[i];
   if(year===r.year&&date>=r.day&&date<=r.due&&id===r.id&&from===r.from&&to===r.to&&!loan(type)){
    signed=date;break;
   }
  }
  const done=r.year<w.year||w.finished||w.day>r.due;
  return {...r,signed,status:signed!=null?'Klopte':done?'Klopte niet':'Onbevestigd'};
 });
}
function score(rows,source){
 const known=rows.filter(r=>r.source===source&&r.status!=='Onbevestigd');
 const right=known.filter(r=>r.status==='Klopte').length;
 return known.length?right+' van '+known.length+' juist · '+Math.round(100*right/known.length)+'%':'Nog geen uitslag';
}

function events(w){
 const items=[],recorded=new Map(),future=new Map();
 let first=w.year;
 for(const [year,date,kind,title,team,id] of w.globe20.news){
  const item={year,date,kind,title,teams:team?[team]:[],source:'Wereldnieuws',
   link:id?'story20:'+id:w.teams[team]?'clubview:'+team:kind==='Interlands'?'go15:Interlands:Toernooien':''};
  items.push(item);
  if(kind==='Transfers'&&id){
   first=Math.min(first,year);
   recorded.set([year,date,id,team].join('/'),item);
  }
 }
 // Also show ordinary transfers, not just the large deals in the headlines.
 for(const [year,date,id,name,from,to,,type] of w.globe20.transfers||[]){
  if(year<first)break;
  const reported=recorded.get([year,date,id,to].join('/'));
  // A headline can survive the year boundary. Keep the seller in its
  // filters after the archive has been packed and reloaded as well.
  if(reported){
   reported.teams.push(from);
   if(loan(type))reported.source+=' · Huur';
   continue;
  }
  if(year<w.year)continue;
  const dest=clubName(w,to),origin=clubName(w,from);
  if(!dest)continue;
  items.push({year,date,kind:'Transfers',title:name+(loan(type)?' op huurbasis naar ':' naar ')+dest+
   (origin?' · van '+origin:from==='free'?' · transfervrij':''),teams:[from,to],source:'Transferregister',link:'story20:'+id});
 }
 for(const f of w.fixtures){
  if(!club(w,f.h)||!club(w,f.a))continue;
  if(!f.sc){
   if(!w.finished&&f.day>=w.day)for(const id of [f.h,f.a])
    if(!future.has(id)||future.get(id).day>f.day)future.set(id,f);
   continue;
  }
  items.push({year:w.year,date:f.day,kind:'Competitie',teams:[f.h,f.a],
   title:clubName(w,f.h)+' '+f.sc.join('–')+' '+clubName(w,f.a)+
    (f.forfeit14?' · reglementair':f.pens?' · strafschoppen '+f.pens.join('–'):''),
   source:fixtureName(f)||'Wedstrijd',link:'report:'+f.id});
 }
 // One scheduled match per club is enough to give a fresh career a real
 // fixture list. Keep the date of the game separate from reported results.
 const schedule=[...new Set(future.values())].sort((a,b)=>a.day-b.day).map(f=>({
  year:w.year,date:f.day,kind:'Competitie',teams:[f.h,f.a],source:(f.postponedFor?'Verplaatst':'Gepland')+' · '+fixtureName(f),
  title:clubName(w,f.h)+' – '+clubName(w,f.a),link:'clubpage:'+(f.a===myClub(w)||!w.teams[f.h]?f.a:f.h)+':schedule'}));
 return items.sort((a,b)=>b.year-a.year||b.date-a.date).concat(schedule);
}

function screen(){
 return '<section id="worldNews" aria-label="Nieuwsfilters"></section>';
}
function bind(w){
 const container=document.getElementById('worldNews');if(!container)return;
 const items=events(w),rumours=reports(w),teams=Object.values(w.teams);
 const own=w.teams[myClub(w)],countries=[...new Set(teams.map(t=>t.country))].sort();
 let scope=own?'Mijn club':'Wereld',country=own?.country||countries[0],tier=own?.division??0;
 let topic='',rumourView=false,page=0;
 const choose=(key,label,list,value)=>'<label>'+label+'<select data-news="'+key+'">'+options(list,String(value))+'</select></label>';
 const tab=(key,label,yes)=>'<button data-front="'+esc(key)+'" aria-pressed="'+yes+'">'+esc(label)+'</button>';
 function draw(){
  const watched=follows(w);
  const allow=ids=>scope==='Wereld'||ids.some(id=>{
   if(scope==='Gevolgd')return watched.has(id);
   if(scope==='Mijn club')return own&&id===own.id;
   const t=club(w,id);
   return t?.country===country&&(scope==='Land'||t.division===tier);
  });
  const relevant=rumours.filter(r=>allow([r.from,r.to]));
  const result=rumourView?relevant:items.filter(i=>allow(i.teams)&&(!topic||i.kind===topic));
  const size=12,last=Math.max(0,Math.ceil(result.length/size)-1);
  page=Math.min(last,Math.max(0,page));
  const press=rumourView?'<details class="newsSource"><summary>Hoe vaak kloppen de bronnen?</summary>'+
   sources.map((s,i)=>'<p><b>'+s+'</b> · '+score(rumours,i)+'</p>').join('')+
   '<p>Bij je bezoek aan Nieuws leest de clubcorrespondent je open biedingen. De marktredactie ziet wie je eigen spelers volgt. Per speler loopt één bericht. Een bod gaat bij publicatie voor op losse interesse. Alleen een definitieve transfer naar de genoemde club binnen de aangegeven termijn telt. Huur en voorcontracten vallen erbuiten.</p>'+
   '<p>De score telt afgeronde berichten uit alle landen op dit toestel. Naast lopende berichten blijven de 100 recentste oudere berichten bewaard.</p></details>':'';
  const empty=scope==='Gevolgd'&&!watched.size?'Open een club via Clubprestige en kies ‘Volg club in Nieuws’.':
   scope==='Mijn club'&&!own?'Je hebt nu geen club. Kies een land of volg een club.':
    rumourView?'Voor deze keuze zijn nog geen geruchten vastgelegd.':'Geen berichten in deze selectie.';
  const followed=scope==='Gevolgd'&&watched.size?'<div class="newsFollowed">'+[...watched].map(id=>
   btn('clubview:'+esc(id),esc(w.teams[id].name))).join('')+'</div>':'';
  const rows=result.slice(size*page,size*(page+1)).map(r=>{
   if(rumourView){
    const status=r.status,where=clubName(w,r.to)||'de beoogde club';
    return '<article><small>'+sources[r.source]+' · S'+r.year+' · '+day(w,r.year,r.day)+'</small>'+
     '<b>'+esc(r.name)+' naar '+esc(where)+' uiterlijk '+day(w,r.year,r.due)+'</b>'+
     '<small>'+(r.source===0?'Open bod':'Belangstelling')+' · '+esc(score(rumours,r.source))+'</small>'+
     '<strong class="newsVerdict">'+status+(r.signed!=null?' · ingeschreven '+day(w,r.year,r.signed):'')+'</strong></article>';
   }
   const text='<small>'+esc(r.source)+' · S'+r.year+' · '+day(w,r.year,r.date)+'</small><b>'+esc(r.title)+'</b>';
   return r.link?btn(esc(r.link),text,'newsItem'):'<article>'+text+'</article>';
  }).join('');
  const pagination=last?'<div class="newsPages">'+(page?tab('back','Vorige',false):'<span></span>')+
   '<small>'+(page+1)+' / '+(last+1)+'</small>'+(page<last?tab('next','Volgende',false):'')+'</div>':'';
  container.innerHTML='<div class="newsTabs">'+tab('stories','Nieuws',!rumourView)+tab('claims','Geruchten · '+relevant.length,rumourView)+'</div>'+
   '<div class="newsScope">'+choices.map(s=>tab(s,s,s===scope)).join('')+'</div>'+
   '<div class="newsSelect">'+(['Land','Divisie'].includes(scope)?choose('country','Land',countries.map(c=>[c,c]),country):'')+
   (scope==='Divisie'?choose('tier','Divisie',[0,1,2,3,4].map(d=>[String(d),divName(d)]),tier):'')+
   (rumourView?'':choose('topic','Onderwerp',[['','Alles'],...topics.map(t=>[t,t])],topic))+'</div>'+
   followed+press+'<small class="newsCount" role="status">'+(scope==='Mijn club'&&own?esc(own.name)+' · ':'')+
   result.length+(result.length===1?' bericht':' berichten')+'</small>'+
   '<div class="newsList">'+(rows||'<p>'+empty+'</p>')+'</div>'+pagination+
   '<small>Gevolgde clubs en geruchten blijven op dit apparaat bij deze carrière.</small>';
 }
 container.onchange=e=>{
  const field=e.target;
  if(field.dataset.news==='country')country=field.value;
  if(field.dataset.news==='tier')tier=+field.value;
  if(field.dataset.news==='topic')topic=field.value;
  page=0;draw();
  container.querySelector('[data-news="'+field.dataset.news+'"]')?.focus({preventScroll:true});
 };
 container.onclick=e=>{
  const key=e.target.closest('button[data-front]')?.dataset.front;if(!key)return;
  if(key==='next'||key==='back'){
   page+=key==='next'?1:-1;draw();
   container.querySelector('.newsCount').scrollIntoView({block:'start'});return;
  }
  if(choices.includes(key))scope=key;
  else rumourView=key==='claims';
  page=0;draw();
  container.querySelector('[data-front="'+key+'"]')?.focus({preventScroll:true});
 };
 container.refreshNews=draw;
 draw();
}
return {followButton,toggle,events,reports,score,screen,bind};
})();
