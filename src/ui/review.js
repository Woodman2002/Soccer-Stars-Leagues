// ui/review.js
const modUiReview=(()=>{
const {rangeLabel,effortLabel}=modUiShotGauge;
const {practiceFrame}=modUiReplayPractice;
const {replayFrames}=modCoreReplay;
const {HZ}=modCorePhysics;
const {draw,ballRotations}=modUiPitch;
const {$,esc,modal}=modUiShared;
function replayTeams49(m,names){
 return m.teams||[m.h,m.a].map((id,s)=>{
  const t=modUiShared.byId[id]||{id,name:id};
  return names?.[s]&&names[s]!==t.name?{...t,name:names[s]}:t;
 });
}
// Preserve the same report, selected tabs, filters and scroll position
// regardless of which link opened the film. Do not retain the global toast.
function reportReturn49(){
 const sheet=$('#sheet'),header=sheet.querySelector('header'),body=sheet.querySelector('.sheetbody');
 const top=sheet.scrollTop,focus=sheet.contains(document.activeElement)?document.activeElement:null;
 return ()=>{
  if(sheet.querySelector('#toast'))document.body.append($('#toast'));
  sheet.replaceChildren(header,body);
  sheet.scrollTop=top;
  (focus?.isConnected?focus:header.querySelector('button'))?.focus({preventScroll:true});
 };
}
function bindFilm21(match,names,links){
 const root=$('#sheet .sheetbody');if(!root)return;
 // Score-only archives also use the report dialog, without a replay button.
 modUiStatistics.bindTables49(root,match,links);
 if(!match.film21?.length&&!match.shots20?.length&&!match.penReplays21?.length)return;
 const button=document.createElement('button');button.className='a21-film';
 let report=match.analysis21;
 if(!report&&match.packed23){
  try{report=modCoreMatchStats.unpackReport23(match.packed23)}catch{/* The detail view already explains the missing report. */}
 }else if(!report&&match.measure23)report=modCoreMatchStats.report21(match);
 const records=match.film21?modCoreReplay.load21(match):match;
 const verified=report?.version23&&report.actions.length===(records.shots20?.length||0)&&report.actions.every((a,k)=>records.shots20[k].number===a[0]&&records.shots20[k].digest23!=null)&&
  (records.penReplays21?.length||0)===(match.kicks?.length||match.series?.attempts?.length||0)&&(!match.phase||match.phase==='done');
 const moves=records.shots20?.length,kicks=records.penReplays21?.length;
 if(!moves&&!kicks)return;
 const counts=[moves?modUiShared.quantity(moves,'zet','zetten'):'',kicks?modUiShared.quantity(kicks,'strafschop','strafschoppen'):''];
 button.textContent=[verified?'Wedstrijd terugkijken':'Opnamen bekijken',...counts.map(x=>x.replace(' ','\u00a0'))].filter(Boolean).join(' · ');
 const film=match.film21?{...records,analysis21:report,goals:match.goals,teams:replayTeams49(match,names)}:match;
 button.onclick=()=>showReplay(film,0,true,1,reportReturn49());
 if(verified)button.title='Alle uitgevoerde zetten, zonder wachttijd en pauzes';
 const x=root.querySelector('.noXg49')||root.querySelector('.ssl-x');if(x)x.after(button);else root.prepend(button);
}
// A replay records the initiator. Only a matching goal log can identify
// the scorer, especially after a combination or a pushed own goal.
function goalEvents(match,shots){
 const goals=match.goals||[],scoring=shots.filter(x=>x.valid);
 if(goals.length!==scoring.length||!scoring.every((x,i)=>goals[i]?.side===x.goal&&goals[i].half===x.half))return new Map();
 return new Map(scoring.map((shot,i)=>[shot,goals[i]]));
}
// A replay stores the release time. The report stores the result of that
// turn. Skipped turns and highlight reels make array indices unreliable.
function resultTimes49(match,shots,events){
 const report=match.analysis21;
 const times=new Map();
 if(report?.version23)report.actions.forEach(([n,s,,h],k)=>{
  times.set(n,{s,h,time:report.extra23?.[k]?.[12]});
 });
 else for(const a of match.actions20||[])times.set(a.n,{s:a.s,h:a.h,time:a.detail23?.[12]});
 return shots.map(t=>{
  const end=times.get(t.number);
  return events.get(t)?.time||(end&&end.s===t.turn&&end.h===t.half?end.time:null);
 });
}
function jump21(match,shots,events,ends,go,back){
 const tags=[];
 const add=(title,i)=>{if(i>=0&&i<shots.length)tags.push([title,i])};
 const firstPen=shots.findIndex(x=>x.goalie!=null);
 for(const [i,t] of shots.entries()){
  if(t.goalie!=null){if(i===firstPen&&i>0)add('Strafschoppen',i);continue}
  if(t.half>1&&t.half!==shots[i-1]?.half)add(['','','Na rust','Verlenging','Rust verlenging'][t.half],i);
  const tag=(label,time)=>add(label+(time?' · '+time:''),i);
  // Forced replacements are recorded before the turn counter advances.
  const changes=(match.changes||[]).filter(c=>c.count21===t.number-1);
  const forced=c=>c.reason==='Noodwissel na uitval';
  for(const c of changes)if(!forced(c))tag(c.free?'Opstelling':'Wissel',c.time);
  for(const z of match.injuries21||[])if(z.count+1===t.number)tag('Blessure',z.time);
  if(t.stop23)tag('Doelreddend blok',ends[i]);
  if(t.post23&&!t.valid)tag('Paal',ends[i]);
  if(t.bank23&&!t.valid&&t.xg21>=120)tag('Band',ends[i]);
  if(t.valid)tag(events.get(t)?.own?'Eigen doelpunt':'Goal',ends[i]);
  if(t.xg21>=400&&!t.valid)tag('Grote kans',ends[i]);
  for(const c of changes)if(forced(c))tag('Noodwissel',c.time);
 }
 const host=$('#sheet .filmMoments49');
 if(firstPen===0||match.high23)$('#from21').textContent=match.high23?'Eerste hoogtepunt':'Vanaf begin';
 const selected=shots[+$('#history20').value],hint=document.querySelector('#sheet .hint21');
 if(selected?.goalie!=null){$('#replayboard').dataset.spot='true';if(hint)hint.textContent='Strafschop '+(+$('#history20').value-firstPen+1)}
 else if(hint){
  const at=selected?.time21;
  const [chance,explanation]=modUiShared.shotLabel(selected?.xg21).split(' · ');
  const action=selected?.kick?'Aftrap':selected?.chance21?'Schot':'Zet';
  hint.textContent=[action+(at?' om '+at:''),selected?.kick?'telt niet mee voor xG':chance].join(' · ');
  if(explanation&&!selected?.kick)hint.title=explanation;
 }

 if(tags.length){
  const nav=document.createElement('div');nav.className='a21-jumps';
  nav.innerHTML=tags.map(([title,i])=>'<button data-spot="'+i+'">'+esc(title)+'</button>').join('');
  nav.onclick=e=>{if(e.target.dataset.spot!=null)go(+e.target.dataset.spot)};
  const list=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Momenten · '+tags.length;
  list.append(summary,nav);
  host.append(list);
 }
 if(back){
  const btn=document.createElement('button');
  btn.className='tiny filmBack49';btn.onclick=back;
  btn.textContent='‹ Terug naar verslag';
  btn.title='Terug naar verslag';
  $('#sheet header').prepend(btn);
 }
}

// Link a shot to the restart that was actually played. An earlier half
// or an incomplete recording is never evidence for a later tactic.
function recordedPlan(shots,index){
 const shot=shots[index];
 if(!shot||shot.goalie!=null)return null;
 for(let i=index;i>=0;i--){
  const item=shots[i];
  if(item.half!==shot.half||i<index&&shots[i+1].number!==item.number+1)return null;
  if(item.plans49){
   const ps=item.plans49;
   return Array.isArray(ps)&&ps.length===2&&ps.every(p=>typeof p?.name==='string'&&p.name.length<=36&&
    modCoreFormations.legal(p.points))?{plans:ps,index:i}:null;
  }
  if(item.kick)return null;
 }
 return null;
}
function planPanel(match,shots,index){
 const current=recordedPlan(shots,index);
 if(!current)return '';
 const half=['','Eerste helft','Tweede helft','Eerste verlenging','Tweede verlenging'];
 const view=(item,kind)=>{
  const t=shots[item.index];
  return '<p><b>'+kind+'</b> · '+(half[t.half]||'Verlenging')+' · vanaf zet '+Number(t.number)+'</p><div>'+
   item.plans.map((v,s)=>'<div><b>'+esc(match.teams[s].name)+'</b>'+modUiSubstitutions.miniature21(v.points)+
    '<span>'+esc(v.name)+'</span></div>').join('')+'</div>';
 };
 const before=recordedPlan(shots,current.index-1);
 return '<details id="planFilm49"><summary>Opstellingen bij zet '+Number(shots[index].number)+'</summary>'+
  '<small>Beide ploegen vallen hier naar rechts aan. Je ziet de gekozen beginplekken. De film toont waar de schijven daarna lagen.</small>'+
  view(current,'Actief')+(before?view(before,'Daarvoor'):'')+'</details>';
}
// Use this shot's lineup or the archived pre-shot positions. The current
// squad can contain another player in the same slot after a substitution.
function contactName(match,shot,i){
 if(i===10)return 'Bal';
 const s=Math.floor(i/5),t=match.teams[s],slot=i%5;
 if(i===shot.slot&&shot.player)return shot.player;
 const live=shot.on?.[s]?.[slot];
 if(Number.isInteger(live)&&t?.roster?.[live]?.name)return t.roster[live].name;
 const r=match.analysis21;
 if(shot.goalie==null&&Number.isInteger(shot.number)&&Array.isArray(r?.actions)&&Array.isArray(r.rows)){
  const k=r.actions.findIndex(a=>a?.[0]===shot.number&&a[1]===shot.turn&&a[3]===shot.half);
  const pre=k>=0?r.extra23?.[k]?.[7]:null,b=shot.board[i];
  if(Array.isArray(pre)&&b&&!b.off21){
   const code=pre.filter(v=>Number.isSafeInteger(v)&&Math.floor(v/1e11)===s&&
    Math.floor(v/1e6)%1000===Math.round(b.x+80)&&Math.floor(v/1000)%1000===Math.round(b.y));
   if(code.length===1){
    const who=Math.floor(code[0]/1e9)%100;
    const rows=r.rows.filter(p=>p?.s===s&&p.i===who);
    if(rows.length===1&&rows[0].name)return rows[0].name;
   }
  }
 }
 return (t?.name||'Ploeg')+' · schijf '+(1+slot);
}
function showReplay(match,index=-1,continuous=false,rate21=1,back,autoplay=!modUiMotion.quietMotion()){
 const shots=(match.shots20?.length?match.shots20:match.lastShot?[match.lastShot]:[]).concat(match.penReplays21||[]);
 if(index<0)index=shots.length-1;
 const shot=shots[index];
 if(!shot)return;
 const contacts=[];
 let frames,seconds;
 try{({frames,seconds}=replayFrames(shot,contacts))}
 catch{modal('Herhaling niet beschikbaar','<p>Deze opname is onvolledig of de fysica wijkt af. Er wordt geen vervangende actie getoond.</p><button id="reviewBack23">Terug</button>');$('#reviewBack23').onclick=back||(()=>$('#sheet').close());return}
 // Preserve the original four-tick slider, frame count and ball rotations.
 // Extra frames between samples are only shown on deliberate contact jumps.
 const samples=frames.filter(f=>f.step%4===0||f===frames.at(-1));
 const actions={'zachte tik':'De bal kort aantikken','breed leggen':'De bal naar de zijkant spelen','dieptepass':'Ruimte in de diepte zoeken','plaatsen':'Met minder kracht plaatsen','schietlijn sluiten':'De vrije schiethoek afsluiten','aansluiten':'Aansluiten achter de bal','vrijspelen':'Een medespeler vrijspelen','terugzakken':'Terugzakken richting eigen doel','netkaats':'Via het eigen net uitverdedigen','doellijn ruimen':'Wegwerken van de lijn','doel':'Doelpoging','controle':'Gedoseerde doelpoging','bal via band':'Bal via de lange band','schijf via band':'Schijf via de lange band','combinatie':'Combinatieschot','ruimen':'Bal wegspelen','dekking':'Schietlijn afdekken','hoek opzoeken':'Bal in de hoek leggen'};
 const idea=shot.intent&&actions[shot.intent.type];
 const events=goalEvents(match,shots),scored=events.get(shot);
 // A teammate may have finished the shot. Preserve both names.
 const same=shot.goalie==null&&shot.valid&&scored?.player&&scored.player===shot.player&&!scored.pushed22;
 const credit=scored?.player?' van <b>'+esc(scored.player)+'</b>':'';
 const label=scored?.own?'Eigen doelpunt'+credit+(scored.pushed22?' (geduwd)':''):'Doelpunt'+credit;
 const goal=shot.goalie!=null?esc(shot.result):shot.valid?label+' voor '+esc(match.teams[shot.goal].name)+(scored?.assist346&&!scored.own?' · Assist van '+esc(scored.assist346):''):shot.goal>=0?'Een goal uit de aftrap telt niet':'';
 const launched=shot.board[shot.slot],speed49=Math.hypot(launched.vx,launched.vy);
 // Clockwise from the top of the replay, including the rotated penalty view.
 const offset=shot.goalie==null?90:shot.turn===1?180:0;
 const degrees=(Math.round((Math.atan2(launched.vy,launched.vx)*180/Math.PI+offset+360)*10)%3600)/10;
 const direction=speed49?degrees.toFixed(1).replace('.',',')+'°':'–';
 const ends=resultTimes49(match,shots,events);
 const moments=shots.map((x,i)=>{
  const title=x.goalie!=null?'Strafschop · '+x.result:'Zet '+x.number;
  const event=events.get(x)?.own?'Eigen doelpunt':x.valid?'Goal':x.chance21?'Schot':'';
  return [String(i),[title,event,ends[i]||(!event?x.time21:''),x.player].filter(Boolean).join(' · ')];
 }).reverse();
 const many=shots.length>1;
 // Show a short position on the pitch. Keep the names and event times
 // in the native picker, including recordings with only selected moves.
 const positionTitle=shot.goalie!=null?'Strafschop '+(index-shots.findIndex(x=>x.goalie!=null)+1):'Zet '+shot.number;
 const when=shot.goalie==null&&(ends[index]||shot.time21);
 const arrow=(id,name,prev,disabled)=>'<button type="button" id="'+id+'" aria-label="'+name+'"'+(disabled?' disabled':'')+'>'+
   '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+
   (prev?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg></button>';
 const value=(key,text,icon='')=>'<span>'+key+'<strong>'+icon+esc(text)+'</strong></span>';
 const bearing=speed49?'<svg class="bearing49" role="img" aria-label="Richting in deze herhaling, nul graden is boven" viewBox="0 0 16 16" width="13" height="13">'+
  '<path transform="rotate('+degrees+' 8 8)" d="M8 1 14 14 8 11 2 14Z" fill="currentColor"/></svg>':'';
 modal('Schotherhaling','<div class="film49">'+
  '<div class="filmStage49"><canvas id="replayboard" aria-label="Herhaling van de gekozen zet"></canvas>'+
  '<label class="reviewtime">Schotverloop <output id="replaytime"></output><input type="range" id="replaystep" aria-label="Tijdstip in de herhaling" min="0" max="'+(samples.length-1)+'" value="0"></label></div>'+
  '<div class="filmSelect49"'+(many?'':' hidden')+'>'+arrow('prev21','Vorige zet',true,!index)+
  '<div class="filmPick49"><span aria-hidden="true">'+esc(positionTitle)+(when?' <time>'+esc(when)+'</time>':'')+'</span>'+
  '<select id="history20" aria-label="Wedstrijdmoment">'+modUiShared.options(moments,String(index))+'</select></div>'+
  arrow('next21','Volgende zet',false,index===shots.length-1)+'</div>'+
  '<div class="actions reviewButtons06"><button id="reviewplay" class="primary">Pauzeren</button><button id="reviewrate">Snelheid 1×</button></div>'+
  '<div class="reviewline">'+(same?'':'<div>Zet van <b>'+esc(shot.player)+'</b></div>')+
  (goal?'<div class="replayGoal49">'+goal+(scored?.time?' · '+esc(scored.time):'')+'</div>':'')+'<p class="hint21"></p>'+
  '<div class="replayValues49">'+value('Inzet',effortLabel(shot.power))+value('Richting',direction,bearing)+value('Vrij bereik',rangeLabel(speed49))+'</div></div>'+
  '<div class="filmTools49"><div class="filmContacts49"></div>'+
  '<div class="filmOptions49">'+(shot.on&&shot.fitness?'<button id="practiseframe">Oefen vanuit dit beeld</button>':'')+'</div>'+
  '<div class="filmMoments49"><button id="from21"'+(many?'':' hidden')+'>Vanaf aftrap</button></div>'+
  (idea?'<p class="muted">Keuze trainer · '+esc(idea)+(shot.intent.reason?'<br>'+esc(shot.intent.reason):'')+'</p>':'')+
  planPanel(match,shots,index)+'</div></div>');
 $('#history20').onchange=e=>showReplay(match,+e.target.value,continuous,speed,back);
 $('#from21').onclick=()=>showReplay(match,0,true,speed,back);
 $('#prev21').onclick=()=>showReplay(match,Math.max(0,index-1),continuous,speed,back);
 $('#next21').onclick=()=>showReplay(match,Math.min(shots.length-1,index+1),continuous,speed,back);
 const canvas=$('#replayboard'),slider=$('#replaystep'),d=$('#sheet'),play=$('#reviewplay'),rate=$('#reviewrate');
 const rotations=ballRotations(samples),contactRotations=ballRotations(frames);
 let position=0,playing=autoplay,speed=rate21,last=null,frame=0,timer23;
 let idx=0,selectedContact=-1;
 const describe=i=>contactName(match,shot,i);
 const trail=document.createElement('select');
 trail.id='trace49';
 trail.setAttribute('aria-label','Balspoor');
 trail.innerHTML='<option value="recent">Recent balspoor</option><option value="all">Hele balspoor</option><option value="off">Geen balspoor</option>';
 $('#sheet .filmOptions49').prepend(trail);
 trail.onchange=()=>paint();
 const nav=document.createElement('div');
 if(contacts.length){
  nav.className='contactNav';
  nav.innerHTML='<button type="button" id="contactBack">Vorig contact</button><button type="button" id="contactNext">Volgend contact</button><output aria-live="polite"></output>';
  $('#sheet .filmContacts49').append(nav);
  const [prev,next]=nav.querySelectorAll('button'),label=nav.querySelector('output');
  function jump(direction){
   let i=selectedContact;
   if(i<0)i=direction===1?contacts.findIndex(c=>c.step>samples[idx].step):contacts.findLastIndex(c=>c.step<samples[idx].step);
   else i+=direction;
   const c=contacts[i];
   if(!c)return;
   clearTimeout(timer23);playing=false;selectedContact=i;position=c.step/HZ;
   const other=c.b!=null?describe(c.b):c.kind==='post'?'Paal':'Band';
   label.textContent=(i+1)+' van '+contacts.length+' · '+(c.step/HZ).toFixed(2).replace('.',',')+' s · '+describe(c.a)+' – '+other;
   paint();
  }
  prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
  // Arrows on the slider still step through ordinary frames.
  for(const key of [prev,next])modUiShotInput.bindActionTap(key);
  nav.refresh=()=>{
   if(selectedContact<0&&label.textContent)label.textContent='';
   prev.disabled=selectedContact>=0?!selectedContact:samples[idx].step<=contacts[0].step;
   next.disabled=selectedContact>=0?selectedContact===contacts.length-1:samples[idx].step>=contacts.at(-1).step;
  };
 }
 jump21(match,shots,events,ends,i=>showReplay(match,i,continuous,speed,back),back);
 rate.textContent='Snelheid '+String(speed).replace('.',',')+'×';
 function paint(){
  idx=position>=seconds?samples.length-1:Math.floor((position*HZ+1e-8)/4);
  const contact=contacts[selectedContact];
  const view=contact?frames[contact.index]:samples[idx];
  const rotation=view===samples[idx]?rotations[idx]:contactRotations[contact.index];
  nav.refresh?.();
  slider.value=idx;
  slider.dataset.tick=view.step;
  const path49=trail.value==='off'?null:{frames,step:view.step,all:trail.value==='all'};
  draw(canvas,{path49,replayRules:shot.rules??(shot.goalie!=null?4:1),board:view.board,ballRotation:rotation,teams:match.teams,turn:shot.turn},shot.goalie==null?{selected:shot.slot}:{selected:shot.slot,visible:[shot.slot,shot.goalie],rotate:true,spot21:true});
  $('#replaytime').textContent=position.toFixed(1).replace('.',',')+' / '+seconds.toFixed(1).replace('.',',')+' s';
  play.textContent=playing?'Pauzeren':position>=seconds?'Opnieuw afspelen':'Afspelen';
 }
 function loop(now){
  if(!d.open||!canvas.isConnected||!playing)return;
  if(last!==null&&playing){position=Math.min(seconds,position+(now-last)*speed/1000);if(position>=seconds){playing=false;if(continuous&&index+1<shots.length){paint();timer23=setTimeout(()=>{if(canvas.isConnected&&d.open&&!playing)showReplay(match,index+1,true,speed,back,true)},Math.max(90,360/speed));return}}}
  // A paused or finished film needs no redraw until the view changes.
  paint();
  last=now;
  if(playing)frame=requestAnimationFrame(loop);
 }
 const practise=$('#practiseframe');if(practise)practise.onclick=()=>{cancelAnimationFrame(frame);const contact=contacts[selectedContact];const view=contact?frames[contact.index]:samples[idx];practiceFrame(match,shot,view.board,view.step===0)};
 slider.oninput=()=>{selectedContact=-1;clearTimeout(timer23);playing=false;position=samples[+slider.value].step/HZ;paint()};
 play.onclick=()=>{selectedContact=-1;clearTimeout(timer23);if(position>=seconds)position=0;playing=!playing;last=null;paint();cancelAnimationFrame(frame);if(playing)frame=requestAnimationFrame(loop)};
 for(const button of [play,rate,practise])if(button)modUiShotInput.bindActionTap(button);
 rate.onclick=()=>{speed=({1:2,2:4,4:.5,.5:1})[speed];rate.textContent='Snelheid '+String(speed).replace('.',',')+'×'};
 // Track layout changes while paused without repainting every frame.
 const resize=new ResizeObserver(()=>{
  if(!canvas.isConnected||!d.open){resize.disconnect();return}
  if(!playing)paint();
 });
 resize.observe(canvas);
 paint();if(playing)frame=requestAnimationFrame(loop);
}

return {showReplay,bindFilm21,reportReturn49,recordedPlan,contactName,replayTeams49};
})();
