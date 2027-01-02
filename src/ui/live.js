// ui/live.js
const modUiLive=(()=>{
const {gauge,updateGauge}=modUiShotGauge;
const {freeRange}=modCorePhysics;
const {matchEffects,arenaOccasion,resultMoment}=modUiMatchEffects;
const {rosterPanel}=modUiSubstitutions;
const {shootoutView}=modUiShootout;
const {quietMotion}=modUiMotion;
const {openingWhistle,stopStadium,stadium,unlockSound,impactSound,crowdBed}=modUiAudio;
const {ensureClock,clockText,preparation,turnLimit}=modCoreClock;
const {HZ,restoreDiscs,W,H,GOAL}=modCorePhysics;
const {matchDetail}=modUiStatistics;
const {opponentReport}=modUiAnalysis;
const {sceneEditor}=modUiPractice;
const {resetPractice,preset}=modCorePractice;
const {showReplay}=modUiReview;
const {gamePlan}=modCoreStrategy;
const {bindShotInput}=modUiShotInput;
const {draw}=modUiPitch;
const {$,esc,crest,btn,modal,toast}=modUiShared;
const {active,autoSub,shoot,tick,resumeHalf,substitute,advanceAim}=modCoreMatch;
const {overall,timeContribution,powerLimit}=modCorePlayers;
const {chooseShot}=modCoreAi;
const {put}=modWorldStorage;
let state=null,frame=0,last=0,acc=0,worker=null,stopGesture=null,shot=null,selected=-1,project=null,job=null,signature='';
let syncInput16=null;
let stopCrests49=null,celebration=null,penView=null,request19=0,arenaObserver22;
function changeNotice49(change){
 toast('Wissel · '+change.out[0]+' → '+change.into[0]);
 // One sound after the decision. A preview or a refused change stays silent.
 stadium('applause',.65);
}
function endCelebration(){celebration=null;const banner=$('#goalbanner');if(banner)banner.hidden=true;acc=0;last=0;signature=''}
// Size the field first, then use space beside the goal nets for controls.
// No visual dimension is read by the simulation. The same transform drives
// regular games, practice, observers and the immediate pointer projection.
function fitArena22(arena,canvas) {
 const w=arena.clientWidth,h=arena.clientHeight;
 const portrait=h>=w,header=w>=720&&h>=620?58:48;
 const sideWidth=Math.max(144,Math.min(190,Math.round(w*.178)));
 const horizontal=Math.min(w/984,(h-header-96)/516);
 const lateral=Math.min((w-sideWidth-5)/984,h/516);
 const side=!portrait&&lateral>horizontal;
 const scale=Math.max(.01,portrait?Math.min(w/516,(h-header)/984,(h-header-96)/840):side?lateral:horizontal);
 const bw=scale*(portrait?516:984),bh=scale*(portrait?984:516);
 const rail=side?w-bw:0;
 arena.dataset.dock=side?'side':portrait?'portrait':'wide';
 arena.style.setProperty('--header',header+'px');
 arena.style.setProperty('--rail',rail+'px');
 const dockWidth=portrait?Math.min(w*.5-5,Math.min(230,(w-188*scale)/2-5)):Math.min(w*.5-5,324);
 arena.style.setProperty('--dock',dockWidth+'px');
 arena.dataset.tiny=dockWidth<128?'1':'0';
 const box=canvas.parentElement;
 Object.assign(box.style,{width:bw+'px',height:bh+'px',left:(w-bw-rail)/2+'px',top:(h-bh+(side?0:header))/2+'px'});
 return portrait;
}
// Keep both directions in place when possession changes.
// Measure only when layout changes. The pause screen always shows both full names.
function fitTeamNames22(arena,teams){
 arena.querySelectorAll('.team22').forEach((badge,side)=>{
  const label=badge.querySelector('b'),name=teams[side].name;
  const variants=[name];
  // A hyphenated word belongs together, including in compact names.
  const words=name.trim().split(/\s+/);
  if(teams[side].scoreName)variants.push(teams[side].scoreName);
  else if(words.length>2)variants.push(/^[A-Z]{3,}$/.test(words[0])?words[0]:words.slice(0,2).join(' '));
  else if(words.length===2&&!name.includes('-'))variants.push(words[0][0]+'. '+words[1]);
  variants.push(modUiShared.short49(teams[side]));
  label.title=name;
  label.setAttribute('aria-label',name);
  const vertical=arena.dataset.dock==='portrait';
  const attack=vertical?(side?'omlaag':'omhoog'):(side?'naar links':'naar rechts');
  badge.querySelector('.way49').setAttribute('aria-label','Speelt '+attack);
  for(const text of variants){
   label.textContent=text;
   if(label.scrollWidth<=label.clientWidth)break;
  }
 });
}
const arrow49='<svg class="way49" role="img" width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const swapIcon22='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h17m-5-5 5 5-5 5M21 17H4l5 5m-5-5 5-5"/></svg>';
// HUD art stays outside the play area's coordinate transform. The same
// colour pair appears on the discs, scoreboard and pause panel.
function shirtBands346(teams){
 for(const [side,key] of ['home','away'].entries()){
  const tone=teams&&modUiDiscs.stripe346(teams[side],side);
  for(const field of ['shirt','accent'])document.body.style.setProperty('--'+key+'-'+field+'346',tone?.[field]||'');
 }
}
const controls346=Object.fromEntries(Object.entries({
 matchstats:'M4 20V12H8V20Z M10 20V4H14V20Z M16 20V8H20V20Z',
 plan21:'M3 4H21V20H3Z M12 4V20 M6 9L8 11 M8 9L6 11 M16 15L19 12 M16 12H19V15',
 pass21:'M5 5L16 12L5 19Z M19 5V19',
 ruleslive:'M3 12A9 9 0 1 1 21 12A9 9 0 1 1 3 12 M9 9A3 3 0 1 1 13 12Q12 12 12 14 M12 17V17.1',
 review:'M4 11A8 8 0 1 1 6 18 M4 5V11H10 M11 9L15 12 11 15Z',
 labreset:'M4 4H20V20H4Z M4 12H20 M9 12A3 3 0 0 1 15 12A3 3 0 0 1 9 12 M9 4V7H15V4 M9 20V17H15V20',
 second:'M6 4L19 12L6 20Z', finish:'M4 19V4H19L15 9L19 14H4'
}).map(([key,path])=>[key,'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>']));
const control346=(key,text,cls)=>btn(key,(controls346[key]||'')+text,cls);
function selectedName346(name){
 // Reserve the scarce space for the surname on a small dock. The full
 // name stays accessible in the label and in the player's own modal.
 const rest=name.indexOf(' ')+1;
 return '<b title="'+esc(name)+'" aria-label="'+esc(name)+'">'+(rest&&name.length>14?'<span class="given346">'+esc(name.slice(0,rest))+'</span>'+esc(name.slice(rest)):esc(name))+'</b>';
}
function lineupButton49(s,label){
 const m=s.m,both=s.controls.length!==1,sides=both?[0,1]:s.controls;
 const numbers=sides.map(side=>modUiSubstitutions.budget49(s,side));
 const desc=sides.map((side,i)=>m.teams[side].name+' · '+modUiShared.quantity(numbers[i],'wissel')+' over').join(', ');
 const count=i=>'<i class="subs49" data-side="'+sides[i]+'">'+numbers[i]+'</i>';
 return '<button data-act="lineups" aria-label="'+esc(label+' · '+desc)+'" title="'+esc(desc)+'">'+
  '<span class="swapText49">'+label+'</span><span class="swapPair49">'+(both?count(0):'')+
  swapIcon22+count(numbers.length-1)+'</span></button>';
}
function playerSheet22(m){
 if(selected<0||m.series)return;
 const p=active(m,selected),v=modCorePlayers.effective12(p);
 const {point,seconds,directions,fieldLine49}=modUiPlayerProfile;
 const clock=n=>'+'+seconds(n);
 const side=m.board[selected].side,group=m.on[side].map(i=>m.teams[side].roster[i]);
 const full={...p,fit:100};
 const items=[
  ['Rating',overall(v),overall(p)],
  ['Kracht',point(v.power),p.power],['Precisie',point(v.aim),p.aim],
  ['Richtingen',directions(p),directions(full)],
  ['Vrij bereik',freeRange(v.speed)+'%',freeRange(powerLimit(full))+'%'],
  ['Actietijd',clock(v.time),clock(timeContribution(full))],
  ['Conditie',p.stamina,p.stamina],['Massa',p.mass,p.mass]
 ];
 stopGesture?.();
 const status=p.out21?'Uitgevallen':p.hurt21?'Beperkt inzetbaar':p.profile;
 modal('Spelerskaart','<div class="profile22">'+crest(m.teams[m.board[selected].side])+'<div><b>'+esc(p.name)+'</b><small>'+esc(status)+'</small></div><strong class="'+modUiShared.rating346(overall(p))+'" title="Basiskwaliteit">'+overall(p)+'</strong></div>'+
  '<div class="energy12"><label for="liveFit12">Fitheid</label><progress id="liveFit12" max="100" value="'+p.fit+'"></progress><b>'+modUiShared.fitness49(p.fit)+'%</b></div>'+
  '<table class="liveStats12"><thead><tr><th>Kenmerk</th><th>Nu</th><th>Volledig fit</th></tr></thead><tbody>'+
  items.map(([label,now,full])=>'<tr><th>'+label+'</th><td>'+now+'</td><td>'+full+'</td></tr>').join('')+
  '</tbody></table><p>'+fieldLine49(group,m)+'<br>Bereik geldt bij volle inzet zonder botsingen, in procenten van de veldlengte. Meer richtingen geven kleinere stappen. De ploegklok geldt voor een nieuwe beurt bij deze fitheid.</p>'+
  '<div class="actions">'+btn('close','Terug naar veld','primary')+btn('deselect','Selectie wissen')+'</div>');
}
const human=()=>state.controls.includes(state.m.turn);
const practiceKey='match/training';
const saveKey=s=>s.cupSeed!=null?'match/cup16':s.worldId?'match/'+s.worldId:s.lab?practiceKey:'match/free';
// Do not replay the time spent processing the release (including xG and
// saving) as if the pieces had already been moving during that work.
function startRollClock(){last=performance.now();acc=0}
function playHumanShot(a){
 if(!state||document.hidden||$('#sheet').open||$('#plan21')||celebration||!human()||state.m.phase!=='aim')return false;
 const before=state.lab?structuredClone(state.m):null;
 if(!shoot(state.m,a))return false;modUiAudio.shotSound21(state.m,a.slot);
 modUiShotInput.pulse('shot');
 if(before)state.practiceBefore=before;
 save();startRollClock();return true;
}
let closing15=null;
async function storeMatch(s){
 try{
  modUiTacticLibrary.observe(s);
  if(s.friends)await modUiFriendsCup.save(s);
  else await put(saveKey(s),s);
  return true;
 }
 catch(error){
  if(s===state&&s.friends)await modUiFriendsCup.failure(s,error);
  else if(s===state&&s.worldId)modUiSaves.failure(error,modUiCareer.getW(),s);
  else if(s===state)toast('Wedstrijd opslaan mislukt. Controleer je vrije opslagruimte.');
  return false
 }
}
function save(){if(state&&closing15!==state)storeMatch(state)}
function cleanup(){stopCrests49?.();stopCrests49=null;syncInput16=null;arenaObserver22?.disconnect();arenaObserver22=null;project=null;stopStadium();penView=null;endCelebration();cancelAnimationFrame(frame);worker?.terminate();worker=null;job=null;stopGesture?.();stopGesture=null;shot=null}
function dispose(){
 if(state)$('#toast').hidden=true;
 delete $('#app').dataset.pen21;cleanup();modUiAudio.homeCrowd();state=null;document.body.classList.remove('match');shirtBands346(null);
}
function liveState(){return state}
function startLive(s,finish,leave,seats,coach){
 dispose();unlockSound();state=s;selected=-1;signature='';last=0;acc=0;
 modUiTacticLibrary.begin(s);
 const m=s.m;ensureClock(m);m.coaches17=[0,1].map(side=>!s.controls.includes(side));if(!m.series&&m.phase==='aim')restoreDiscs(m.board);m.practice=!!s.lab;m.recordReplays=true;document.body.classList.add('match');
 $('#app').innerHTML='<div id="arena22"><div class="top22"><div class="team22" id="homebadge">'+crest(m.teams[0])+arrow49+'<b>'+esc(m.teams[0].name)+'</b></div><div class="score22"><b id="score"></b><small id="clock" role="timer" aria-label="Wedstrijdklok"></small></div><div class="team22" id="awaybadge"><b>'+esc(m.teams[1].name)+'</b>'+arrow49+crest(m.teams[1])+'</div><strong id="turn"></strong><div class="turnmeter"><i></i><output aria-label="Resterende actietijd" aria-live="off"></output></div></div><div class="boardbox"><div id="fieldnotice" aria-live="polite"></div><canvas aria-label="Speelveld met tien schijfjes" id="board"></canvas><div id="goalbanner" hidden><div class="goalcard"><span id="goalclubcrest"></span><div role="status"><small id="goalminute"></small><b>DOELPUNT</b><span id="goalside"></span><span id="goalscorer23"></span></div><button data-act="skipgoal" aria-label="Doelpuntviering overslaan">Verder ›</button></div><button id="goalShape17" data-act="goalShape17" hidden>Opstelling voor aftrap</button></div></div><div class="cardinfo" id="info"></div><div class="aux22"><div class="matchmeta">'+gauge+'</div><div id="extra22"></div></div><div class="matchtools" id="matchtools"></div><div id="pause22">'+btn('pause','Pauze')+'</div></div>';
 shirtBands346(m.teams);
 const derby=!s.fid&&!m.practice&&modUiRivalry.rivalry(m.teams[0].id,m.teams[1].id);
 modUiAudio.homeCrowd(s,derby?{...seats,atmosphere36:.85}:seats);
 const crowd=modUiStadium.standPlan49(seats);
 if(!m.count&&!m.clock.elapsed&&!m.series&&!s.lab)openingWhistle();
 const board=$('#board'),effects=matchEffects(),occasion=arenaOccasion(m);
 // Bevries ook de invoerklok. De tijd zonder beeld hoort niet bij de beurt.
 let boardLost=false;
 // A late download or retry can update a stationary board. A paused or
 // reduced-motion match does not need a timer to discover a loaded badge.
 stopCrests49=modUiDiscs.watchCrests(m.teams,()=>{
  if(state!==s)return;
  shirtBands346(m.teams);project=null;penView?.invalidate();
 });
 board.addEventListener('contextlost',()=>{
  if(state!==s||!board.isConnected)return;
  boardLost=true;project=null;last=0;
  interrupt16();stopStadium();
 });
 board.addEventListener('contextrestored',()=>{
  if(state!==s||!board.isConnected)return;
  boardLost=false;project=null;last=0;
 });
 // Scarves advance once per 160 ms. Still frames need no other redraw
 // unless input, geometry, animation or the displayed match state changed.
 let priorBoard,priorPhase,priorSelection,priorShot,priorBeat,priorGoal,priorDpr;
 function paintField(now){
  const quiet=quietMotion(),paused=document.hidden||$('#sheet').open||!!$('#plan21')?.dataset.goal17;
  const beat=quiet?'quiet':paused?'pause':Math.floor(now/160);
  const moving=!paused&&(m.phase==='rolling'||!quiet&&(effects.active()||celebration&&!celebration.quiet));
  if(!project||moving||priorGoal!==celebration||
    priorBoard!==m.board||priorPhase!==m.phase||priorSelection!==selected||
    priorShot!==shot||priorBeat!==beat||priorDpr!==devicePixelRatio){
   // The information card can inspect either side. Only a playable disc
   // gets the selection ring before a shot.
   const marked=m.phase==='aim'&&(!human()||m.board[selected]?.side!==m.turn)?-1:selected;
   project=draw(board,m,{selected:marked,shot,rotate:rotate22,celebration,effects,occasion,crowd});
   priorBoard=m.board;priorPhase=m.phase;priorSelection=selected;priorShot=shot;
   priorBeat=beat;priorGoal=celebration;priorDpr=devicePixelRatio;
  }
 }
 const arena=$('#arena22');
 modUiShotInput.bindActionTap($('#pause22 button'));
 // These static buttons appear immediately after a shot. A touch browser
 // can suppress the click after a drag, just as on the other live controls.
 for(const button of arena.querySelectorAll('#goalbanner button')){
  modUiShotInput.bindActionTap(button,()=>!!celebration&&!$('#plan21')&&!$('#sheet').open);
 }
 let rotate22=fitArena22(arena,board);
 const notice=$('#fieldnotice');
 // After a restart the pieces are at rest. Find the clearest strip on
 // this board, including custom formations and portrait rotation.
 function placeRestart(){
  const box=board.getBoundingClientRect();
  if(!box.height)return;
  // A resumed shot can finish before the first canvas paint.
  const scale=box.height/(rotate22?W+144:H+36);
  const edge=arena.dataset.dock==='side'?(box.height-arena.clientHeight)/2+3:46;
  const rows=m.board.filter(b=>!b.off21).map(b=>[
   box.height/2+(rotate22?W/2-b.x:b.y-H/2)*scale,b.r*scale]);
  rows.sort((a,b)=>a[0]-b[0]);
  rows.push([box.height-edge,0]);
  let best=0,top=box.height/2,last=edge;
  for(const [center,radius] of rows){
   const gap=center-radius-last;
   if(gap>best){best=gap;top=last+gap/2}
   last=Math.max(last,center+radius);
  }
  if(best<notice.offsetHeight+4)notice.textContent='Een goal uit de aftrap telt niet.';
  notice.parentElement.classList.add('restart49');
  notice.style.top=(top-notice.offsetHeight/2)+'px';
 }
 function hideNotice(){
  for(const a of notice.getAnimations())a.cancel();
  notice.parentElement.classList.remove('restart49');
  notice.style.top='';
 }
 arenaObserver22=new ResizeObserver(()=>{
  if(!arena.isConnected)return;
  stopGesture?.cancel();project=null;
  rotate22=fitArena22(arena,board);
  fitTeamNames22(arena,m.teams);
  // ResizeObserver runs after animation callbacks. Redraw and invert the
  // new transform here, before the old canvas is painted at the new size.
  if(!boardLost&&state===s&&!m.series){
   paintField(performance.now());
   if(notice.style.top&&notice.getAnimations().length)placeRestart();
  }
 });
 arenaObserver22.observe(arena);
 document.fonts.ready.then(()=>{if(arena.isConnected)fitTeamNames22(arena,m.teams)});
 function inspect(){
  const mine=state.controls.length>0,rest=m.phase==='break',done=m.phase==='done',canMove=m.phase==='aim'&&human()&&!m.practice&&!m.decider;
  const set=(sel,html)=>{
   const el=$(sel);
   if(el.painted22===html)return;
   el.painted22=html;el.innerHTML=html;
   // Just after a cancelled drag some touch browsers dispatch touchend
   // but omit click. A distinct stationary tap must still work once.
   for(const button of el.querySelectorAll('button'))modUiShotInput.bindActionTap(button);
  };
  const pass=canMove?control346('pass21','Overslaan'):'';
  const review=m.lastShot&&m.phase!=='rolling'?control346('review','Herhaling'):'';
  const analysis=m.stats?control346('matchstats','Analyse'):control346('ruleslive','Bediening');
  const plan=mine&&!state.lab?control346('plan21','Tactiek'+((s.friends?!!m.pending21?.[m.turn]:s.controls.some(i=>m.pending21?.[i]))?' •':'')):'';
  let tools=done?control346('finish','Uitslag','primary'):rest?control346('second',m.half===4?'2e verlenging':m.half===3?(m.goldenGoal?'Golden Goal':'Verlenging'):'Tweede helft','primary'):state.lab?control346('labreset','Situatie'):plan+lineupButton49(s,'Wissels');
  if(!mine&&!done&&!rest)tools='<button data-act="speed22" aria-label="Kijksnelheid wijzigen, nu '+(s.speed22||1)+' keer">'+(s.speed22||1)+'×</button>'+lineupButton49(s,'Spelers');
  let extra=rest&&m.clubMeeting21&&state.worldId&&mine?control346('halfTalk21','Toespraak'):rest?analysis:pass||review;
  let info=rest?lineupButton49(s,mine?'Opstelling':'Spelers'):analysis;
  if((rest||done)&&selected>=0)selected=-1;
  if(selected>=0){
   const p=active(m,selected);
   const current=modCorePlayers.effective12(p);
   info=btn('profile22',selectedName346(p.name)+'<small title="Kracht · precisie · fitheid">K'+modUiPlayerProfile.point(current.power)+' P'+modUiPlayerProfile.point(current.aim)+' · '+modUiShared.fitness49(p.fit)+'% ▾</small>','live14');
   const inspecting=m.phase==='aim'&&m.board[selected]?.side!==m.turn;
   extra=inspecting?'<small class="inspect49">Alleen bekijken</small>':'';
   if(!shot){
    const a=m.phase==='rolling'&&selected===m.currentShot?.slot?m.currentShot:null;
    const fit=a?.fitness?.[a.turn]?.[selected%5];
    updateGauge($('.ssl-gauge'),fit!=null?{...p,fit}:p,a?.power||0)
   }
  }
  if(selected<0&&!extra&&!celebration)extra=control346('ruleslive','Bediening');
  if(celebration){tools=info=extra=''}
  $('.matchmeta').hidden=!!extra||!!celebration;
  set('#info',info);set('#extra22',extra);set('#matchtools',tools);
 }
 const lastAction=()=>!m.practice&&!m.decider&&m.phase==='rolling'&&m.clock.elapsed>=modCoreClock.boundary(m);
 function hud(force=false){
  const panel=$('#plan21');
  if(panel&&((celebration&&!panel.dataset.goal17)||m.phase==='done'||(m.phase==='break'&&panel.dataset.beforeBreak)))panel.remove();
  else if(panel&&m.phase==='aim'&&panel.dataset.turn17!==String(m.count))panel.refresh17?.();
  const key=[m.pending21?.map(x=>x?.name||'').join('/'),m.half,m.phase,m.count,m.turn,m.score.join('-'),selected,contact49,m.subs.join('/'),m.phase==='break'?m.on.map(x=>x.join(',')).join('/'):null,lastAction(),selected>=0?Math.round(active(m,selected).fit):'',!!celebration].join('|');if(key===signature&&!force)return;signature=key;
  $('#homebadge').classList.toggle('possession',!celebration&&m.phase==='aim'&&m.turn===0);
  $('#awaybadge').classList.toggle('possession',!celebration&&m.phase==='aim'&&m.turn===1);
  document.body.dataset.possession=m.phase==='aim'?(human()?'human':'cpu'):'neutral';
  $('#score').textContent=m.score.join(' – ');
  const who=s.controls.length!==1?(m.turn?'Uit':'Thuis'):human()?'Jij':'AI';
  const status=m.phase==='done'?'Eindsignaal':m.phase==='break'?(m.half===3?'Verlenging':m.half===4?'Rust verl.':'Rust'):lastAction()?'Laatste actie':m.phase==='rolling'?(contact49||'Schot onderweg'):s.lab?'Oefenveld':m.decider?'Precisieduel':m.kick?'Aftrap · '+who:s.controls.length!==1?who+' aan zet':human()?'Jouw beurt':'AI aan zet';
  $('#turn').classList.toggle('last23',lastAction());
  $('#turn').textContent=celebration?'Doelpunt!':status;
  $('#turn').title=m.phase==='done'?resultMoment(m)||status:m.teams[m.turn].name+' · '+status;
  if(celebration)document.body.dataset.possession='neutral';
  inspect();
 }
 const heading=document.createElement('span');
 heading.className='heading42';
 heading.title='Schijfrichting op het scherm · 0° omhoog, 90° naar rechts';
 $('#pvalue').before(heading);
 stopGesture=bindShotInput(board,{
  project:e=>project?.(e),center:i=>m.board[i],guideLength:i=>modCorePlayers.aimRange(modCoreMatch.active(m,i)),
  legal:()=>!celebration&&!document.hidden&&!$('#plan21')&&!$('#sheet').open&&m.phase==='aim',
  select:point=>{
   hideNotice();
   unlockSound();
   const hit=modUiShotInput.pickDisc(m.board,point),ball=m.board[10];
   // A selected disc may be pulled from empty space near a rail. A ball
   // contact must not silently become that second kind of pull.
   if(hit<0&&Math.hypot(point.x-ball.x,point.y-ball.y)<=ball.r){
    selected=-1;hud(true);return null;
   }
   const repeat=hit===selected||hit<0;
   if(hit>=0)selected=hit;
   if(selected<0||m.phase!=='aim'||!human()||m.board[selected].side!==m.turn){
    if(repeat)selected=-1;
    hud(true);return null;
   }
   hud(true);return {slot:selected,repeat};
  },
  preview:a=>{
   shot=a;
   const panel=$('.ssl-gauge');
   const player=a?active(m,a.slot):selected>=0?active(m,selected):null;
   if(panel)updateGauge(panel,player,a?.power||0);
   // The pitch turns a quarter turn in portrait. Show only the direction
   // of the current guide, including this disc's own release increments.
   if(!a)heading.textContent='';
   else{
    const degrees=modCorePlayers.releaseAngle(player,a.angle)*180/Math.PI;
    const label=((degrees+(rotate22?360:450))%360).toFixed(1).replace('.',',')+'°';
    if(heading.textContent!==label)heading.textContent=label;
   }
  },
  submit:(a,e)=>{if(syncInput16?.(e.timeStamp)&&playHumanShot(a)){selected=-1;hud(true)}},
  deselect:()=>{selected=-1;hud(true)}
 });
 // Plan during (never after) the legal turn. Predict the same clock tick
 // and bench decision as simulate(), without touching the actual field.
 function ai(){
  if(celebration||job||m.phase!=='aim'||human()||$('#sheet').open||document.hidden)return;
  const at=Math.max(m.clock.aim,preparation(m)),side=m.turn;
  const task=job={id:++request19,at,side,count:m.count};
  if((!m.decider&&m.clock.elapsed+at-m.clock.aim>=modCoreClock.boundary(m))||
     ((!m.practice||m.decider)&&at>=turnLimit(m)))return;
  // No replay archive, private drafts or queued changes in the shot worker.
  const view=structuredClone({...m,shots20:null,lastShot:null,pending21:null,breakDraft:null});
  const opponent=view.teams[1-side];
  if(opponent.boss20)delete opponent.boss20.book18;
  delete opponent.line14;
  advanceAim(view,at-view.clock.aim);
  if(autoSub(view,side)){
   const slot=view.on[side].findIndex((id,i)=>id!==m.on[side][i]);
   task.swap={slot,index:view.on[side][slot],reason:view.changes.at(-1).reason};
  }
  const level=s.level;
  function finish(a){
   if(job!==task||task.ready||state!==s)return;
   if(!a){
    worker?.terminate();worker=null;
    // A worker unavailable on this device uses exactly the same search.
    // Charge synchronous CPU time too, including a delayed first frame.
    a=chooseShot(view,level);
   }
   if(!document.hidden&&!$('#sheet').open)syncInput16();
   if(job!==task)return;
   task.ready=a;
  }
  task.searching=true;
  try{
   worker??=new Worker(new URL('../world/game-worker.js',import.meta.url),{type:'module'});
   worker.onmessage=e=>{if(e.data?.id===task.id)finish(e.data.shot)};
   worker.onmessageerror=worker.onerror=e=>{e.preventDefault?.();finish(null)};
   worker.postMessage({job:'shot',id:task.id,m:view,level,planOnly:true});
  }catch{finish(null)}
 }
 function endPlan(){
  // Kill a stalled search before accepting any work for a new turn.
  if(job?.searching&&!job.ready){worker?.terminate();worker=null}
  job=null;
 }
 function spendAim(ticks){
  // A spectator watches simulated preparation time. A cold first frame
  // or a late answer costs wall time only. Live opponents pay every tick.
  if(!job)return s.controls.length?advanceAim(m,ticks):undefined;
  const task=job,until=Math.max(0,task.at-m.clock.aim);
  if(ticks<until)return advanceAim(m,ticks);
  advanceAim(m,until);
  if(m.phase!=='aim'||m.turn!==task.side||m.count!==task.count)return;
  const aim=task.ready;
  if(!aim&&task.searching&&!s.controls.length)return;
  if(aim){
   // Commit the planned substitution with its shot. A slow worker can
   // lose the turn, or be interrupted and resumed, before it is ready.
   if(task.swap){
    const {slot,index,reason}=task.swap;
    if(!substitute(m,m.turn,slot,index,reason)){endPlan();return advanceAim(m,ticks-until)}
    // autoSub recorded this on the planning copy. Only a committed
    // tactical change should influence the coach's next decision.
    (m.lastSub??=[null,null])[m.turn]=m.count;
    changeNotice49(m.changes.at(-1));
   }
   const plan=gamePlan(m,m.turn);
   // Draw once, with the player and pressure at actual release, as for xG.
   const a=aim.skip21?aim:modCoreExecution.release(m,aim,active(m,aim.slot));
   endPlan();
   if(shoot(m,a)){
    if(!a.skip21){
     modUiAudio.shotSound21(m,a.slot);
     if(m.currentShot)m.currentShot.intent={type:a.type,reason:plan.reason||plan.mode};
    }
    return;
   }
  }
  advanceAim(m,ticks-until);
 }
 let nearPlayed=false,contact49='',displayed='',lastSave=performance.now();
 const meter=arena.querySelector('.turnmeter'),seconds=meter.lastElementChild;
 let shownTime='',meterScale=-1;
 function refreshClock(){
  const text=(m.decider?'Duel':m.half>=3?'V'+(m.half-2):'H'+m.half)+' · '+clockText(m);
  const visible=!celebration&&m.phase==='aim'&&!m.practice;
  const visibility=visible?'visible':'hidden';
  if(meter.style.visibility!==visibility)meter.style.visibility=visibility;
  if(visible){
   // Both limits use simulation ticks. The earlier deadline ends the input.
   const limit=turnLimit(m),period=m.decider?Infinity:modCoreClock.boundary(m)-m.clock.elapsed;
   const remaining=Math.max(0,Math.min(limit-m.clock.aim,period));
   const scale=remaining/limit,label=(Math.ceil(remaining*10/HZ)/10).toFixed(1).replace('.',',')+' s';
   if(meterScale!==scale){meter.firstElementChild.style.transform='scaleX('+scale+')';meterScale=scale}
   if(shownTime!==label){seconds.textContent=label;shownTime=label}
  }
  const timer=document.getElementById('planClock17');
  if(timer){
   const label=visible?(s.controls.length===2?(m.turn?'Uit · ':'Thuis · '):human()?'Jouw beurt · ':'Tegenstander · ')+shownTime:lastAction()?'Laatste actie':m.phase==='rolling'?'Schot onderweg':'';
   if(timer.textContent!==label)timer.textContent=label;
  }
  if(text!==displayed){$('#clock').textContent=text;displayed=text}
 }
 // Fast-forward a spectator's playback only once the decision is ready.
 // Human matches always use the running live clock.
 const speed=()=>{
  if(m.phase==='aim'&&(!job||job.searching&&!job.ready))return 1;
  return !s.controls.length&&[2,4].includes(s.speed22)?s.speed22:1;
 };
 // The new player must accept the device before any aiming time can
 // elapse. A save is never an acknowledgement on a different device.
 let accepted='';
 const handTurn=()=>m.count+'/'+m.half+'/'+m.turn;
 const passDevice=()=>s.friends&&m.phase==='aim'&&!m.series&&accepted!==handTurn();
 function handOver(){
  // An expired turn can still have its tactics editor on screen. Discard
  // only the view. A plan already confirmed for the next kick stays put.
  $('#plan21')?.remove();
  stopGesture?.();selected=-1;
  const turn=handTurn();
  modUiFriendsCup.handoff(s,m.turn,(m.kick?'Jij trapt af. ':'')+'Je tijd begint zodra je klaar bent.',()=>{
   if(turn!==handTurn())return;
   accepted=turn;last=performance.now();acc=0;
  });
 }
 // Pointer releases, AI decisions and menu events can arrive between
 // frames. Charge every completed aim tick before accepting the action.
 syncInput16=(now=performance.now())=>{
  if(state!==s||passDevice()||boardLost||m.phase!=='aim'||celebration||$('#sheet').open)return false;
  if(!Number.isFinite(now)||now>performance.now()+1)now=performance.now();
  const elapsed=last?Math.max(0,now-last):0;last=Math.max(last,now);
  acc+=elapsed*speed();
  const ticks=Math.floor(acc*HZ/1000+1e-9),before=m.count;
  acc=Math.max(0,acc-ticks*1000/HZ);
  spendAim(ticks);
  if(m.count===before&&m.phase==='aim')return true;
  endPlan();acc=0;stopGesture?.();selected=m.currentShot?.slot??-1;save();refreshClock();hud(true);
  if(m.phase==='rolling')startRollClock();
  if(m.phase==='break'||m.phase==='done')stadium(m.phase==='done'?'finish':'whistle');
  else if(m.phase==='aim'&&m.log.at(-1)?.startsWith('Beurt verstreken'))toast('Tijd verstreken · beurt naar de tegenstander');
  return false;
 };
 function loop(now){
  if(state!==s)return;
  if(boardLost){frame=requestAnimationFrame(loop);return}
  const ms=last?Math.max(0,now-last):0;last=Math.max(last,now);
  if(m.series){
   arenaObserver22?.disconnect();arenaObserver22=null;
   $('#plan21')?.remove();crowdBed(!$('#sheet').open&&m.series.stage!=='done',['aim','rolling'].includes(m.series.stage)?1.36:.77);penView??=shootoutView(state,save,crowd);penView.frame(ms);frame=requestAnimationFrame(loop);return;
  }
  const d=$('#sheet');
  if(!d.open&&!document.hidden&&!celebration&&passDevice())handOver();
  if(!d.open&&!document.hidden){const active=effects.active();effects.update(ms);if(active&&!effects.active())priorBeat=null}
  const closeFinish=m.half>1&&m.clock.elapsed>.82*m.clock.regular&&Math.abs(m.score[0]+m.agg[0]-m.score[1]-m.agg[1])<=1;
  const danger=m.phase==='rolling'&&(m.tracking?.chance||m.tracking?.prior21>=3);
  crowdBed(!d.open&&!document.hidden&&(!!celebration||['aim','rolling'].includes(m.phase)),closeFinish?1.48:danger?1.36:occasion?1.22:m.ko?1.12:1);
  if(celebration){
   if(!d.open&&!document.hidden&&!$('#plan21')?.dataset.goal17)celebration.elapsed+=Math.min(ms,100);
   if(celebration.elapsed>=celebration.duration)endCelebration();
  }else if(!d.open&&!document.hidden){
   // Spectator speed only changes how many fixed-size simulation steps are displayed per frame.
   acc+=(m.phase==='aim'?ms:Math.min(ms,250))*speed();
   const started=m.count,phase=m.phase,scoreBefore=m.score.join(),homeBefore=m.score[0],playedBoard=m.board,wasDecider=m.decider;
   while(acc+1e-8>=1000/HZ){
    if(m.phase==='rolling'){
     const ball=m.board[10];if(m.shotSteps===0){nearPlayed=false;contact49=''}
     const tracking=m.tracking;
     // Anticipation may precede a goal. Reserve the miss for actual
     // end-board contact and the save for a confirmed interception.
     const distance=m.turn?ball.x:W-ball.x;
     if(!m.kick&&!nearPlayed&&distance<36&&ball.vx*(m.turn?-1:1)>150&&Math.abs(ball.y-H/2)<GOAL){
      stadium('near',.82);nearPlayed=true;
     }
     tick(m,(kind,a,b,speed)=>{
      if(kind==='return'){
       hideNotice();notice.textContent=m.teams[a.side].name+' · schijf terug op eigen helft';notice.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1250});
      }else{
       if(!quietMotion())effects.contact(kind,a,b,speed);
       impactSound(kind,a,b,speed);
       if(s.controls.length&&speed>350&&(kind==='disc'||kind==='post'))modUiShotInput.pulse('impact');
       if(!m.kick&&a===ball&&kind==='post'){
        contact49='Paal!';
        if(!nearPlayed){stadium('near');nearPlayed=true}
       }else if(!m.kick&&a===ball&&kind==='rail'&&!contact49&&tracking?.attempt===1&&
         Math.abs((m.turn?ball.x:W-ball.x)-ball.r)<.1&&Math.abs(ball.y-H/2)<GOAL*1.9){
        contact49='Naast';
        stadium('miss',.82);nearPlayed=true;
       }
      }
     });
     if(tracking?.block&&nearPlayed!=='save'&&m.score.join()===scoreBefore&&!m.kick){modUiAudio.blockSound(tracking.confirmed23);nearPlayed='save';contact49=tracking.confirmed23?.[2]?'Gered!':'Geblokt'}
    }
    else if(m.phase==='aim'){
     const ticks=Math.floor(acc*HZ/1000+1e-9);
     acc=Math.max(0,acc-ticks*1000/HZ);spendAim(ticks);break;
    }else{acc=0;break}
    acc=Math.max(0,acc-1000/HZ);
    if(m.count!==started||m.phase!==phase){acc=0;break}
   }
   if(m.count!==started||m.phase!==phase||m.decider!==wasDecider){
    contact49='';
    let restart=false,msg=m.injuries21?.filter(x=>x.count===m.count-1).map(x=>x.text).join(' · ')||'';
    if(!s.protested&&!m.practice&&m.half===2&&m.score[0]!==m.score[1]&&m.score.join()===scoreBefore&&m.phase==='aim'){
     const side=m.score[0]<m.score[1]?0:1;
     const level=n=>m.on[n].reduce((v,i)=>v+overall(m.teams[n].roster[i]),0)/5;
     if(!modUiAudio.protest(s,coach)&&!s.booed&&modUiAudio.discontent(m,level(side)>level(1-side)+10))s.booed=true;
    }
    if(m.phase==='break'||m.phase==='done')stadium(m.phase==='done'?'finish':'whistle');
    if(m.score.join()!==scoreBefore){
     const side=m.score[0]>homeBefore?0:1,quiet=quietMotion();
     celebration={side,quiet,elapsed:0,duration:s.controls.length&&!s.lab&&m.kick&&m.phase==='aim'?3000:quiet?750:1550,board:playedBoard,impact:playedBoard[10].y};
     if(s.controls.length)modUiShotInput.pulse('goal');
     if(!quiet)effects.contact('goal',playedBoard[10],null,900);
     $('#goalbanner').dataset.side=side;$('#goalclubcrest').innerHTML=crest(m.teams[side]);$('#goalside').textContent=m.teams[side].name;
     $('#goalShape17').hidden=!s.controls.length||s.lab||!m.kick||m.phase!=='aim';
     const goal=m.goals?.at(-1);
     $('#goalminute').textContent=(goal?.time||clockText(m))+' · '+m.score.join('–');
     $('#goalscorer23').textContent=goal?.player?goal.player+(goal.own?' (e.d.)':goal.assist346?' · Assist van '+goal.assist346:''):'';$('#goalbanner').hidden=false;stadium(side?'awayGoal':'goal',m.score[side]-m.score[1-side]===1&&m.clock.elapsed>m.clock.regular*.85?1.3:1);
    }
    else if(m.phase==='break')msg=m.half===3?'Verlenging':m.half===4?'Rust verlenging':'Rust';
    else if(m.phase==='done')msg='Eindsignaal';
    else if(m.count!==started){
     // Two kickoffs can cross a goal line in succession. Log text can
     // repeat, including when a full log shifts the oldest item out.
     const a=m.lastShot;
     if(phase==='rolling'&&a?.number===m.count&&a.kick&&a.goal>=0&&!a.valid){
      restart=true;
      msg='Een goal uit de aftrap telt niet. '+m.teams[m.turn].name+' trapt af.';
     }else if(phase==='aim'&&m.log.at(-1)?.startsWith('Beurt verstreken'))msg='Tijd verstreken · beurt naar de tegenstander';
    }
    if(msg||phase==='aim'&&m.phase==='rolling')hideNotice();
    if(msg){
     notice.textContent=msg;
     if(restart)placeRestart();
     const effect=notice.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:restart?3000:1800});
     if(restart)effect.onfinish=()=>{if(!notice.getAnimations().length)hideNotice()};
    }
    endPlan();acc=0;stopGesture?.();selected=m.currentShot?.slot??-1;save();lastSave=now;
    if(phase==='aim'&&m.phase==='rolling')startRollClock();
   }else if(now-lastSave>=1200&&['rolling','aim'].includes(m.phase)){save();lastSave=now}
   if(m.phase==='aim'&&!human())ai();
  }
  refreshClock();paintField(now);hud();frame=requestAnimationFrame(loop);
 }
 if(!m.series)refreshClock();
 s.finishAction=undefined;startLive.finish=finish;startLive.leave=leave;save();if(!m.series)hud(true);frame=requestAnimationFrame(loop);
}
function applyPractice(scene){
 if(!state.lab||!resetPractice(state.m,scene))return;
 state.m.practice=true;state.m.coaches17=[false,false];delete state.practiceBefore;selected=-1;signature='';acc=0;save();
}
async function liveAction(action){
 if(!state)return false;
 const [key,arg]=action.split(':'),m=state.m,d=$('#sheet');
 if(!d.open&&m.phase==='aim'&&!celebration){
  const sameTurn=syncInput16?.();
  if(!sameTurn&&(key==='pass21'||state.friends&&['plan21','lineups','team','swap'].includes(key)))return true;
 }
 if(key!=='plan21')$('#plan21')?.remove();
 if(key==='pen'){penView?.action(arg,action.split(':')[2]);return true}
 if(key==='speed22'&&!state.controls.length&&!m.series){
  state.speed22=state.speed22===4?1:state.speed22===2?4:2;
  signature='';return true
 }
 if(key==='goalShape17'){
  if(celebration&&m.phase==='aim'&&m.kick&&state.controls.length&&!state.lab)modUiSubstitutions.shapePanel21(state,state.controls.length===1?state.controls[0]:m.turn,save,true);
  return true;
 }
 if(key==='skipgoal'){if(celebration)endCelebration();return true}
 if(celebration&&!['pause','home','leave16','discard16','exitlive','sound','sensitivity','haptics','motion','terrace','ruleslive','opplive'].includes(key))return true;
 if(['matchstats','opplive','review','lineups','team','labreset','layoutlab','ruleslive'].includes(key)){stopGesture?.();stopStadium();penView?.cancelGesture()}
 if(key==='profile22'){playerSheet22(m);return true}
 if(key==='deselect'){if(d.open)d.close();stopGesture?.();selected=-1;signature='';return true}
 if(key==='pause'||key==='home'){
  stopGesture?.cancel();penView?.cancelGesture();save();
  stopStadium(true);
  const more=m.series||celebration?'':(m.stats?btn('matchstats','Cijfers'):'')+
   (m.lastShot&&m.phase!=='rolling'?btn('review','Herhaling'):'')+
   (state.controls.length&&m.phase!=='done'&&!state.lab?btn('plan21','Tactiek'):'')+
   btn('lineups',state.controls.length?m.phase==='break'?'Opstelling':'Wissels':'Spelers')+
   (m.phase==='aim'&&human()&&!m.practice&&!m.decider?btn('pass21','Overslaan'):'')+
   (selected>=0?btn('profile22','Spelerskaart'):'');
  const score=m.series?m.series.goals:m.score;
  const subtitle=m.series?'Strafschoppen'+(m.directSeries?'':' · '+m.score.join('–')+' na verlenging'):clockText(m);
  modal('Gepauzeerd',modUiMatchEffects.context23(m)+'<div class="pauseScore21"><div>'+crest(m.teams[0])+esc(m.teams[0].name)+'</div><strong>'+score.join(' – ')+'</strong><div>'+crest(m.teams[1])+esc(m.teams[1].name)+'</div></div><p class="context23">'+esc(subtitle)+'</p>'+modUiMatchEffects.requirements(m)+modUiMatchEffects.groupView(m)+'<div class="pauseMenu21">'+btn('close',!state.controls.length?'Verder kijken':'Verder spelen','primary')+btn('exitlive',state.worldId?'Opslaan en naar club':state.cupSeed!=null||state.friends?'Opslaan en naar toernooi':'Opslaan en naar hoofdmenu')+(!state.worldId&&!state.friends&&state.cupSeed==null?btn('leave16','Stoppen zonder opslaan','danger'):'')+'</div>'+(more?'<h3>Wedstrijd</h3><div class="actions pausedTools346">'+more+'</div>':'')+modUiDeviceSettings.panel(!!state.controls.length)+'<div class="actions">'+btn('ruleslive','Bediening')+btn('opplive','Wedstrijdanalyse')+'</div>');
  modUiMatchEffects.bindProgramme(m);return true;
 }
 if(key==='matchstats'){stopGesture?.();modal('Wedstrijdcijfers',modUiMatchEffects.context23(m)+matchDetail(m,m.teams.map(t=>t.name)));modUiReview.bindFilm21(m);return true}
 if(key==='opplive'){opponentReport(m);return true}
 if(key==='review'){showReplay(m);return true}
 if(key==='ruleslive'){modal('Bediening',modUiShared.fieldKey49+'<p>Trek een eigen schijfje terug. Breng je vinger terug naar het vertrekpunt om te annuleren. Je kunt ook een schijf vasthouden en met je andere vinger elders trekken.</p><p>Bij <b>Inzet</b> zie je de richting van je schijfje op het scherm. De hoek loopt met de klok mee van 0° omhoog naar 90° rechts, 180° omlaag en 270° links. Elke richtstap hangt af van de precisie en fitheid van je speler. Volg het getal bij het fijnsturen als de pijl nauwelijks beweegt.</p>'+modUiShotInput.aimHelp+'<p>De pijl geeft de richting en gekozen kracht aan. Tik na selectie op de spelersnaam voor alle eigenschappen. Laat los om te spelen. Bij de rand kun je eerst je schijfje aantikken en daarna elders op het veld slepen.</p><p>Bij hoge gevoeligheid volstaat een kortere sleepbeweging. Een lage gevoeligheid geeft meer ruimte om de kracht te doseren. De maximale kracht blijft gelijk.</p><p>Je mag via je eigen doel kaatsen. Ligt het midden van de schijf na het uitrollen achter je eigen doellijn, dan komt die op een vrije plek op de eigen helft terug. Gaat de aftrap direct in een doel, dan krijgt de tegenstander een nieuwe aftrap. Na ieder schot krijgt de tegenstander een beurt. De klok loopt tijdens het richten en het bewegen van de bal op naar 45:00 en 90:00 en bij verlenging naar 105:00 en 120:00. De vijf spelers op het veld bepalen samen je bedenktijd. Als de balk leeg is, gaat de beurt over. Een al geschoten bal wordt uitgespeeld. In het pauzemenu staat de klok stil.</p>'+modUiStatistics.goalHelp42);return true}
 if(!state.worldId&&!state.friends&&state.cupSeed==null&&key==='leave16'){modal(state.lab?'Oefening beëindigen?':'Wedstrijd beëindigen?','<p>'+(state.lab?'Deze oefensituatie wordt gewist. Je losse duel blijft bewaard.':'Je kunt deze losse wedstrijd daarna niet meer hervatten.')+'</p><div class="actions">'+btn('close','Verder spelen')+btn('discard16',state.lab?'Oefening beëindigen':'Wedstrijd beëindigen','danger')+'</div>');return true}
 if(!state.worldId&&!state.friends&&state.cupSeed==null&&key==='discard16'){const cb=startLive.leave;await modWorldStorage.remove(saveKey(state));d.close();dispose();await cb();return true}
 if(key==='exitlive'){if(!await storeMatch(state))return true;d.close();const cb=startLive.leave;dispose();await cb();return true}
 if(key==='plan21'){
  if(d.open)d.close();
  if(m.series||m.phase==='done'||!state.controls.length)return true;
  stopGesture?.();modUiSubstitutions.shapePanel21(state,state.controls.length===1?state.controls[0]:m.turn,save);return true;
 }
 if(key==='pass21'){
  if(d.open)d.close();
  if(m.phase==='aim'&&human()&&!d.open&&!m.series&&!m.practice&&!celebration){
   stopGesture?.();if(modCoreMatch.skip21(m)){selected=-1;signature='';acc=0;save();toast('Beurt overgeslagen')}
  }return true
 }
  if(key==='halfTalk21'&&state.controls.length&&m.clubMeeting21&&state.worldId&&m.phase==='break'){
  const s=state.controls[0],history=m.speech21??=[[],[]],mark='rust/'+m.seed+'/'+m.half;
  const tone=modWorldDeals.relations21.tones;
  let entry=history[s].find(x=>x.key===mark);
  if(!entry&&Object.hasOwn(tone,arg)){
   entry={id:arg,key:mark,delta:m.score[s]-m.score[1-s]};history[s].push(entry);save();
  }
  modal('Rust · '+m.score.join(' – '),'<div class="room21">'+(entry?
   '<div class="voice21">'+esc(tone[entry.id])+'</div><small>De groep neemt je boodschap mee. Na afloop kun je de stemming in de kleedkamer bekijken.</small>'+btn('close','Terug naar de rust','primary'):
   '<small>Wat wil je de spelers meegeven?</small>'+Object.entries(tone).map(([k,line])=>btn('halfTalk21:'+k,esc(line))).join(''))+'</div>');
  return true;
 }

 if(key==='lineups'||key==='team'){stopGesture?.();rosterPanel(state,key==='team'?+arg:state.controls.length===1?state.controls[0]:m.turn,save);return true}
 if(key==='swap'){if(state.controls.includes(+arg)&&$('#subout')?.selectedIndex>=0&&$('#subin')?.selectedIndex>=0&&substitute(m,+arg,+$('#subout').value,+$('#subin').value)){selected=-1;signature='';save();d.close();changeNotice49(m.changes.at(-1))}return true}

 if(key==='second'){if(m.phase!=='break')return true;[0,1].filter(s=>!state.controls.includes(s)).forEach(s=>autoSub(m,s));resumeHalf(m);modUiTacticLibrary.begin(state);selected=-1;stadium('whistle');save();return true}
 if(key==='finish'){
  if(m.phase!=='done'||closing15===state)return true;
  closing15=state;
  const completed=state;
  try{await startLive.finish(completed);modUiTacticLibrary.finish(completed)}finally{closing15=null}
  return true
 }
 if(key==='labreset'&&state.lab){modal('Oefensituatie','<div class="actions">'+['direct','band','dekking','combinatie','hoek','schuin','ruimtes','aftrap'].map((k,i)=>btn('scenario:'+k,['Vrije doelpoging','Via de boarding','Uitverdedigen','Combinatie','Bal uit de hoek','Schieten uit een scherpe hoek','Twee schietlijnen afdekken','Beginopstelling'][i])).join(' ')+btn('layoutlab','Veld indelen')+(state.practiceBefore?btn('retrylab','Schot opnieuw'):'')+'</div>');return true}
 if(key==='scenario'&&state.lab){applyPractice(preset(arg));d.close();return true}
 if(key==='layoutlab'&&state.lab){await sceneEditor(m,applyPractice);return true}
 if(key==='retrylab'&&state.lab&&state.practiceBefore){
  for(const field of Object.keys(m))delete m[field];Object.assign(m,state.practiceBefore);
  state.m.practice=true;delete state.practiceBefore;selected=-1;signature='';acc=0;save();d.close();return true;
 }
 return false;
}
function interrupt16(){stopGesture?.cancel();penView?.cancelGesture()}
// Cancel at button contact, before a second finger can release a shot
// while the browser is still waiting for the menu click.
document.addEventListener('pointerdown',e=>{
 const button=e.target.closest?.('button[data-act]');
 if(!state||!button)return;
 if(button.dataset.act==='pause'||button.dataset.act==='home')interrupt16();
 else{stopGesture?.();penView?.cancelGesture()}
},true);
// The last animation frame may predate a long task inside the dialog.
// Resume at the actual closing time, before another input can spend a turn.
function resumeClock49(e){
 if(!state||e.target?.id!=='sheet'||e.newState==='open')return;
 last=document.hidden?0:performance.now();
}
document.addEventListener('beforetoggle',resumeClock49,true);
if(typeof HTMLDialogElement!=='undefined'&&!('onbeforetoggle' in HTMLDialogElement.prototype))
 document.addEventListener('close',resumeClock49,true);
window.addEventListener('blur',interrupt16);
window.addEventListener('resize',interrupt16);
window.addEventListener('pagehide',()=>{interrupt16();save()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){syncInput16?.();interrupt16();crowdBed(false);stopStadium();save()}
 last=document.hidden?0:performance.now();
});

return {dispose,liveAction,liveState,startLive,saveKey,practiceKey};
})();
