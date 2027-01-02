// ui/shootout.js
const modUiShootout=(()=>{
const {freeRange}=modCorePhysics;
const {bindShotInput}=modUiShotInput;
const {draw}=modUiPitch;
const {playerAt,confirmOrder,keeperChoice,revealTaker,aiKeeper,aiPenalty,penaltyShot,penaltyTick,nextAttempt}=modCorePenalties;
const {powerLimit}=modCorePlayers;
const {HZ,W}=modCorePhysics;
const {$,esc,btn,crest,options}=modUiShared;
const {unlockSound,stadium,impactSound}=modUiAudio;

function shootoutView(state,save,crowd){
 const m=state.m,p=m.series,hum=s=>state.controls.includes(s);
 let old='',project,shot=null,acc=0,wait=0;
 $('#app').innerHTML='<div class="scorebar"><div class="team">'+crest(m.teams[0])+'<span>'+esc(m.teams[0].name)+'</span></div><div class="scorebox"><b id="penscore"></b><small>Strafschoppen</small></div><div class="team"><span>'+esc(m.teams[1].name)+'</span>'+crest(m.teams[1])+'</div></div><div id="penledger"></div><div class="boardbox"><canvas id="board" aria-label="Strafschopgebied"></canvas></div><section id="penaction" aria-live="polite"></section><div class="matchtools">'+btn('pause','Pauze')+'</div>';
 const board=$('#board');
 let paintKey='',lastAim=null;
 function order21(side){
  const cards=p.orders[side].map((n,i)=>{
   const a=playerAt(m,side*5+n),v=modCorePlayers.effective12(a);
   return '<div class="orderRow21"><strong>'+(i+1)+'</strong><div><b>'+esc(a.name)+'</b><small>Rating '+modCorePlayers.overall(a)+' · '+modUiShared.fitness49(a.fit)+'% fit'+(a.hurt21?' · geblesseerd':'')+'</small><small>Nu · Precisie '+Math.round(v.aim)+' · Kracht '+Math.round(v.power)+'</small></div><div class="move21">'+[-1,1].map((d,j)=>'<button data-move="'+i+'" data-step="'+d+'" aria-label="'+esc(a.name)+(d===1?' later':' eerder')+'" '+(p.orders[side][i+d]==null?'disabled':'')+'>'+(j?'↓':'↑')+'</button>').join('')+'</div></div>';
  }).join('');
  return '<div class="penClub21">'+crest(m.teams[side])+'<div><small>STRAFSCHOPPEN</small><h2>'+esc(m.teams[side].name)+'</h2></div></div><p class="penHelp21">Alleen spelers op het veld mogen schieten. Verander hun volgorde met de pijlen. Bij weinig bereik staat de nemer dichter bij de bal. Na een reeks of bij uitputting van beide ploegen is er extra rust.</p>'+cards+'<div class="penGo21"><button id="advies21">Advies herstellen</button>'+btn('pen:order','Bevestig volgorde','primary')+'</div>';
 }
 function takers(s){
  // Visible only on the active taker's screen, never during a handoff.
  const {slots,previous}=modCorePenalties.remainingTakers(m,s);
  const names=slots.map(i=>esc(playerAt(m,i).name)).join(' · ');
  const total=p.orders[s].length,first=slots.length===total;
  const why=first&&previous?'Iedereen die nog meedoet heeft even vaak geschoten. De volgorde begint opnieuw.':
    'Iedereen die nog meedoet komt aan de beurt voordat een speler opnieuw mag schieten.';
  return '<details class="penCycle"><summary>'+(first&&previous?'Nieuwe reeks · ':'')+'Nemer '+(total-slots.length+1)+' van '+total+'</summary><p>'+why+'</p><b>Nog aan de beurt</b><p>'+names+'</p></details>';
 }
 function instruction21(){
  if(!['keeper','handoff','aim','rolling'].includes(p.stage))return '';
  const next=1-m.turn,i=p.attempts.filter(x=>x.side===next).length,s=m.turn;
  // The next opponent's chosen order is private during local play.
  const after=state.controls.length===2?m.teams[next].name:playerAt(m,modCorePenalties.nextStriker12(m,next)).name;
  const reserve=Math.max(0,5-p.attempts.filter(x=>x.side===s).length);
  const winNow=p.goals[s]+1>p.goals[next]+Math.max(0,5-i)&&(p.attempts.length<10||p.attempts.length%2===1);
  const loses=p.goals[next]>p.goals[s]+Math.max(0,reserve-1)&&(p.attempts.length<10||p.attempts.length%2===1);
  const pause=p.pause12?'<b>Rust · '+p.pause12+' min</b> · ':'';
  return '<p class="penNext21">'+pause+(winNow?'<b>Raak voor de winst</b> · ':loses?'<b>Moet scoren</b> · ':'')+'Daarna '+esc(after)+'</p>';
 }
 function defend21(){
  return '<small>Kies je duik. Links is links op je scherm.</small><div class="defend21"><label>Richting en kracht <output id="choice21">Midden</output><input id="dive21" type="range" min="-100" max="100" step="1" value="0"></label><div class="penEnds21"><span>← Links</span><span>Rechts →</span></div><label>Wacht na schot <output id="when21">0,00 s</output><input id="delay21" type="range" min="0" max="34" value="0"></label>'+btn('pen:commit','Afzet vastleggen','primary')+'</div>';
 }
 function bind21(){
  const side=orderSide();
  for(const next of document.querySelectorAll('#penaction [data-act="pen:next"],#penaction [data-act="finish"],#app .matchtools [data-act="pause"]')){
   modUiShotInput.bindActionTap(next,()=>p.stage==='result'||p.stage==='done');
  }
  $('#penaction').querySelectorAll('[data-move]').forEach(el=>el.onclick=()=>{
   const i=+el.dataset.move,j=i+(+el.dataset.step),order=p.orders[side];if(order[j]==null)return;
   [order[i],order[j]]=[order[j],order[i]];old='';save();paint();
  });
  const reset=$('#advies21');
  if(reset)reset.onclick=()=>{p.orders[side]=modCorePenalties.suggested(m,side);old='';save();paint()};
  const dive=$('#dive21'),delay=$('#delay21');
  if(dive){
   dive.oninput=()=>$('#choice21').textContent=+dive.value===0?'Midden':Math.abs(+dive.value)+'% '+(+dive.value>0?'rechts':'links');
   delay.oninput=()=>$('#when21').textContent=(+delay.value/100).toFixed(2).replace('.',',')+' s';
  }
 }

 function orderSide(){return [m.first,1-m.first].find(s=>!p.ready[s])}
 function bank(side){
  const kicks=p.attempts.filter(x=>x.side===side);
  const recent=kicks.length>5?kicks.slice(5).slice(-5):kicks;
  return '<span aria-label="'+esc(m.teams[side].name)+'"><small>'+(p.stage==='done'?'Einde':kicks.length<5?(5-kicks.length)+' over':'Extra')+'</small>'+Array.from({length:Math.max(recent.length,kicks.length>5?1:5)},(_,i)=>recent[i]?.result==='Raak'?'●':recent[i]?'×':'○').join(' ')+'</span>';
 }
 let accepted='';
 function paint(){
  const key=[p.stage,m.turn,p.attempts.length,p.ready.join()].join('|');
  // Do not render private controls behind the dialog. After reloading,
  // the recipient must accept the device again before seeing a draft.
  if(state.friends&&['order','keeper'].includes(p.stage)&&accepted!==key){
   if(!$('#sheet').open&&!document.hidden){
    const side=p.stage==='order'?orderSide():1-m.turn;
    $('#penaction').replaceChildren();
    const task=p.stage==='order'?'Kies de volgorde van je nemers.':'Jij keept. Kies je duik.';
    modUiFriendsCup.handoff(state,side,task+' Laat de ander wegkijken.',()=>{accepted=key;paint()});
   }
   return;
  }
  if(key!==old){
   old=key;wait=0;$('#app').dataset.pen21=p.stage;
   $('#penscore').textContent=p.goals.join(' – ');
   const activeSide=p.stage==='order'?orderSide():p.stage==='keeper'?1-m.turn:p.stage==='done'?m.winner:m.turn;
   $('#app').querySelectorAll('.scorebar .team').forEach((el,i)=>el.classList.toggle('on23',i===activeSide));
   const pair=p.stage==='result'?Math.ceil(p.attempts.length/2):Math.floor(p.attempts.length/2)+1;
   const round=p.stage==='done'?'Eindstand':pair<=5?'Ronde '+pair+' van 5':'Extra ronde '+(pair-5);
   $('#penledger').innerHTML=bank(0)+'<small>'+round+(m.directSeries?'':' · ')+ (m.directSeries?'':m.score.join('–')+' na verlenging'+(m.leg?' · totaal '+m.score.map((n,s)=>n+m.agg[s]).join('–'):''))+'</small>'+bank(1);
   const name=s=>esc(state.friends?.names[s]||m.teams[s].name),last=p.attempts.at(-1),s=m.turn,local=state.controls.length===2;
   let html='';
   if(p.stage==='order'){
    const side=orderSide();
    if(hum(side))html=order21(side);
   }else if(p.stage==='keeper'){
    html='<b>'+esc(playerAt(m,p.goalie).name)+' · '+Math.round(playerAt(m,p.goalie).fit)+'% fit · keeper</b> '+(hum(1-s)?defend21():'<small>De keeper neemt positie in.</small>');
   }else if(p.stage==='handoff'){
    html='<b>'+name(s)+' schiet</b> '+(local?'Geef het toestel aan de nemer. ':'')+btn('pen:ready','Naar de stip','primary');
   }else if(p.stage==='aim'||p.stage==='rolling'){
    html='<b>'+esc(playerAt(m,p.striker).name)+(p.approach12<94?' · korte aanloop':'')+'</b> · '+(p.stage==='rolling'?'Strafschop onderweg':hum(s)?'Trek terug en laat los. Richt bij met je tweede vinger.':'De nemer richt.')+' <output id="penpower"></output>';
   }else if(p.stage==='done'){
    html='<b>'+name(m.winner)+' wint · '+p.goals.join('–')+' na strafschoppen</b><div>'+esc(m.outcomes?.[m.winner]||'')+'</div>'+btn('finish','Uitslag bekijken','primary');
   }else html='<b>'+esc(last.result)+'</b> · '+name(last.side)+' '+btn('pen:next','Volgende strafschop');
   if(p.stage==='aim'&&hum(s))html+=takers(s);
   if(p.stage==='aim'&&m.outcomes?.[s]){
    const taken=p.attempts.filter(k=>k.side!==s).length;
    if(p.goals[s]+1>p.goals[1-s]+Math.max(0,5-taken)&&(p.attempts.length<10||p.attempts.length%2===1))html+='<small>Raak: '+esc(m.outcomes[s])+'</small>';
   }
   const action=$('#penaction'),scroll=p.stage==='order'&&action.dataset.side===String(orderSide())?action.scrollTop:0;
   if(state.friends&&['order','keeper','aim'].includes(p.stage)){
    html='<b class="cupTurn">'+name(activeSide)+' is aan zet</b> '+html;
   }
   action.dataset.side=String(orderSide());action.innerHTML=html+instruction21();action.scrollTop=scroll;
   bind21();
  }
  if(p.stage==='order'){project=null;return}
  // A new stage or drag must be visible immediately. Stationary poses only
  // need the stadium cadence, including after a crest has loaded.
  const paused=document.hidden||$('#sheet').open;
  const beat=modUiMotion.quietMotion()?'quiet':paused?'pause':Math.floor(performance.now()/160);
  const stamp=[key,board.clientWidth,board.clientHeight,devicePixelRatio,beat].join('/');
  if(project&&(paused||p.stage!=='rolling')&&lastAim===shot&&paintKey===stamp)return;
  paintKey=stamp;lastAim=shot;
  project=draw(board,m,{selected:p.stage==='aim'?p.striker:-1,shot,visible:p.stage==='order'?[]:[p.striker,p.goalie],rotate:true,spot21:true,crowd});
 }
 function strike(a){if(penaltyShot(m,a)){modUiAudio.shotSound21(m,p.striker);if(hum(m.turn))modUiShotInput.pulse('shot');save();paint()}}
 const cancelGesture=bindShotInput(board,{
  project:e=>project?.(e),center:i=>m.board[i],guideLength:i=>modCorePlayers.aimRange(modCoreMatch.active(m,i)),pullLimit:98,
  legal:()=>p.stage==='aim'&&hum(m.turn)&&!document.hidden&&!$('#sheet').open,
  select:()=>{unlockSound();return {slot:p.striker}},
  preview:a=>{shot=a;const label=$('#penpower');if(label)label.textContent=a?Math.round(a.power*100)+'% · '+freeRange(a.power*powerLimit(playerAt(m,p.striker)))+'% veldbereik':''},
  submit:strike,deselect:()=>{}
 });
 let boardLost=false;
 board.addEventListener('contextlost',()=>{
  boardLost=true;project=null;cancelGesture.cancel();
 });
 board.addEventListener('contextrestored',()=>{boardLost=false;project=null});
 function action(k,arg){
  if($('#sheet').open||document.hidden)return;
  if(k==='order'&&p.stage==='order'&&hum(orderSide()))confirmOrder(m,orderSide());
  if(k==='keep'&&hum(1-m.turn))keeperChoice(m,+arg);
  if(k==='commit'&&hum(1-m.turn)&&$('#dive21'))keeperChoice(m,+$('#dive21').value/100,+$('#delay21').value/100);
  if(k==='ready')revealTaker(m);
  if(k==='next')nextAttempt(m);
  save();paint();
 }
 function impact(kind,a,b,speed){
  impactSound(kind,a,b,speed);
  if(state.controls.length&&speed>350&&(kind==='disc'||kind==='post'))modUiShotInput.pulse('impact');
 }
 function frame(ms){
  if(boardLost)return;
  if(!$('#sheet').open&&!document.hidden){
   wait+=ms;
   if(p.stage==='order'&&!hum(orderSide())){confirmOrder(m,orderSide());save()}
   else if(p.stage==='keeper'&&!hum(1-m.turn)&&wait>380){keeperChoice(m,aiKeeper(m),modCorePenalties.keeperWait21(m));save()}
   else if(p.stage==='handoff'&&state.controls.length<2){revealTaker(m);save()}
   else if(p.stage==='aim'&&!hum(m.turn)&&wait>620)strike(aiPenalty(m));
   else if(p.stage==='rolling'){
    acc+=Math.min(ms,120)*HZ/1000;
    while(acc>=1&&p.stage==='rolling'){penaltyTick(m,impact);acc--}
    if(p.stage!=='rolling'){acc=0;modUiAudio.penaltySound21(p);if(state.controls.length&&p.attempts.at(-1)?.result==='Raak')modUiShotInput.pulse('goal');save()}
   }
  }
  paint();
 }
 paint();return {frame,action,cancelGesture,invalidate(){paintKey=''}};
}

return {shootoutView};
})();
