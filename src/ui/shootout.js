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

function shootoutView(state,save){
 const m=state.m,p=m.series,hum=s=>state.controls.includes(s);
 let old='',project,shot=null,acc=0,wait=0;
 $('#app').innerHTML='<div class="scorebar"><div class="team">'+crest(m.teams[0])+'<span>'+esc(m.teams[0].name)+'</span></div><div class="scorebox"><b id="penscore"></b><small>Strafschoppen</small></div><div class="team"><span>'+esc(m.teams[1].name)+'</span>'+crest(m.teams[1])+'</div></div><div id="penledger"></div><div class="boardbox"><canvas id="board" aria-label="Strafschopgebied"></canvas></div><section id="penaction" aria-live="polite"></section><div class="matchtools">'+btn('pause','Pauze')+'</div>';
 const board=$('#board');
 let paintKey='',lastAim=null;
 function order21(side){
  const cards=p.orders[side].map((n,i)=>{
   const a=playerAt(m,side*5+n),v=modCorePlayers.effective12(a);
   return '<div class="orderRow21"><strong>'+(i+1)+'</strong><div><b>'+esc(a.name)+'</b><small>Rating '+modCorePlayers.overall(a)+' · '+Math.round(a.fit)+'% fit'+(a.hurt21?' · geblesseerd':'')+'</small><small>Nu · Precisie '+Math.round(v.aim)+' · Kracht '+Math.round(v.power)+'</small></div><div class="move21">'+[-1,1].map((d,j)=>'<button data-move="'+i+'" data-step="'+d+'" aria-label="'+esc(a.name)+(d===1?' later':' eerder')+'" '+(p.orders[side][i+d]==null?'disabled':'')+'>'+(j?'↓':'↑')+'</button>').join('')+'</div></div>';
  }).join('');
  return '<div class="penClub21">'+crest(m.teams[side])+'<div><small>STRAFSCHOPPEN</small><h2>'+esc(m.teams[side].name)+'</h2></div></div><p class="penHelp21">Schuif je nemers met de pijlen. Bij weinig bereik staat de nemer dichter bij de bal. Na een reeks of bij uitputting van beide ploegen is er extra rust.</p>'+cards+'<div class="penGo21"><button id="advies21">Advies herstellen</button>'+btn('pen:order','Bevestig volgorde','primary')+'</div>';
 }
 function instruction21(){
  if(!['keeper','handoff','aim','rolling'].includes(p.stage))return '';
  const next=1-m.turn,i=p.attempts.filter(x=>x.side===next).length,s=m.turn;
  const player=playerAt(m,modCorePenalties.nextStriker12(m,next));
  const reserve=Math.max(0,5-p.attempts.filter(x=>x.side===s).length);
  const winNow=p.goals[s]+1>p.goals[next]+Math.max(0,5-i)&&(p.attempts.length<10||p.attempts.length%2===1);
  const loses=p.goals[next]>p.goals[s]+Math.max(0,reserve-1)&&(p.attempts.length<10||p.attempts.length%2===1);
  const pause=p.pause12?'<b>Rust · '+p.pause12+' min</b> · ':'';
  return '<p class="penNext21">'+pause+(winNow?'<b>Raak voor de winst</b> · ':loses?'<b>Moet scoren</b> · ':'')+'Daarna '+esc(player.name)+'</p>';
 }
 function defend21(){
  return '<small>Kies je duik. Links is links op je scherm.</small><div class="defend21"><label>Richting en kracht <output id="choice21">Midden</output><input id="dive21" type="range" min="-100" max="100" step="1" value="0"></label><div class="penEnds21"><span>← Links</span><span>Rechts →</span></div><label>Wacht na schot <output id="when21">0,00 s</output><input id="delay21" type="range" min="0" max="34" value="0"></label>'+btn('pen:commit','Afzet vastleggen','primary')+'</div>';
 }
 function bind21(){
  const side=orderSide();
  // Some touch browsers drop the click immediately after a fast drag.
  // Require a separate stationary tap, also after the deciding kick.
  for(const next of document.querySelectorAll('#penaction [data-act="pen:next"],#penaction [data-act="finish"],#app .matchtools [data-act="pause"]')){
   let tap=null;
   next.ontouchstart=e=>{tap=e.touches.length===1?e.touches[0]:null};
   next.ontouchcancel=()=>{tap=null};
   const near=t=>tap&&t?.identifier===tap.identifier&&Math.hypot(t.clientX-tap.clientX,t.clientY-tap.clientY)<=9;
   next.ontouchmove=e=>{if(e.touches.length!==1||!near(e.touches[0]))tap=null};
   next.ontouchend=e=>{
    const t=e.changedTouches[0];
    const valid=!e.touches.length&&near(t)&&document.elementFromPoint(t.clientX,t.clientY)===next;
    tap=null;
    if(valid&&e.cancelable&&(p.stage==='result'||p.stage==='done')){
     e.preventDefault();next.click();
    }
   };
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
 function paint(){
  const key=[p.stage,m.turn,p.attempts.length,p.ready.join()].join('|');
  if(key!==old){
   old=key;wait=0;$('#app').dataset.pen21=p.stage;
   $('#penscore').textContent=p.goals.join(' – ');
   const activeSide=p.stage==='order'?orderSide():p.stage==='keeper'?1-m.turn:p.stage==='done'?m.winner:m.turn;
   $('#app').querySelectorAll('.scorebar .team').forEach((el,i)=>el.classList.toggle('on23',i===activeSide));
   const pair=p.stage==='result'?Math.ceil(p.attempts.length/2):Math.floor(p.attempts.length/2)+1;
   const round=p.stage==='done'?'Eindstand':pair<=5?'Ronde '+pair+' van 5':'Sudden death · '+(pair-5);
   $('#penledger').innerHTML=bank(0)+'<small>'+round+(m.directSeries?'':' · ')+ (m.directSeries?'':m.score.join('–')+' na verlenging'+(m.leg?' · totaal '+m.score.map((n,s)=>n+m.agg[s]).join('–'):''))+'</small>'+bank(1);
   const name=s=>esc(m.teams[s].name),last=p.attempts.at(-1),s=m.turn,local=state.controls.length===2;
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
   if(p.stage==='aim'&&m.outcomes?.[s]){
    const taken=p.attempts.filter(k=>k.side!==s).length;
    if(p.goals[s]+1>p.goals[1-s]+Math.max(0,5-taken)&&(p.attempts.length<10||p.attempts.length%2===1))html+='<small>Raak: '+esc(m.outcomes[s])+'</small>';
   }
   const action=$('#penaction'),scroll=p.stage==='order'&&action.dataset.side===String(orderSide())?action.scrollTop:0;
   action.dataset.side=String(orderSide());action.innerHTML=html+instruction21();action.scrollTop=scroll;
   bind21();
  }
  if(p.stage==='order'){project=null;return}
  // A new stage or drag must be visible immediately. Stationary poses only
  // need the stadium cadence, including after a crest has loaded.
  const stamp=[key,board.clientWidth,board.clientHeight,devicePixelRatio,Math.floor(performance.now()/(modUiMotion.quietMotion()?1000:160))].join('/');
  if(project&&p.stage!=='rolling'&&lastAim===shot&&paintKey===stamp)return;
  paintKey=stamp;lastAim=shot;
  project=draw(board,m,{selected:p.stage==='aim'?p.striker:-1,shot,visible:p.stage==='order'?[]:[p.striker,p.goalie],rotate:true,spot21:true});
 }
 function strike(a){if(penaltyShot(m,a)){modUiAudio.shotSound21(m,p.striker);if(hum(m.turn))modUiShotInput.pulse('shot');save();paint()}}
 const cancelGesture=bindShotInput(board,{
  project:e=>project?.(e),center:i=>m.board[i],guideLength:i=>modCorePlayers.aimRange(modCoreMatch.active(m,i)),pullLimit:98,
  legal:()=>p.stage==='aim'&&hum(m.turn)&&!document.hidden&&!$('#sheet').open,
  select:()=>{unlockSound();return {slot:p.striker}},
  preview:a=>{shot=a;const label=$('#penpower');if(label)label.textContent=a?Math.round(a.power*100)+'% · '+freeRange(a.power*powerLimit(playerAt(m,p.striker)))+'% veldbereik':''},
  submit:strike,deselect:()=>{}
 });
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
 paint();return {frame,action,cancelGesture};
}

return {shootoutView};
})();
