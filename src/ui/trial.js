// ui/trial.js
const modUiTrial=(()=>{
const {draw,ballRotations}=modUiPitch;
const {trialMatch,trialShot}=modCoreTrial;
const {W,HZ}=modCorePhysics;
const {bindShotInput}=modUiShotInput;
const {$,esc,btn,modal,options}=modUiShared;
function trial(w,target,owner,mateId,back){
 const club=w.teams[w.club],rival=Object.values(w.teams).find(t=>t!==club&&t.id!==owner&&t.country===club.country&&t.division===club.division&&t.roster.length>=5)||Object.values(w.teams).find(t=>t!==club&&t.roster.length>=5);
 if(!rival||club.roster.length<5){modUiShared.toast('Er zijn twee vijftallen nodig voor de vergelijking.');return}
 // Only the measured profile can select a counterpart. Keep hidden
 // player attributes and health out of the isolated trial match.
 const seen=p=>modWorldRecruitment.report9(w,club,p);
 const report=seen(target);
 const other=modUiMarketFilters.watchedPlayers(w).find(({p})=>p.id===mateId&&p.id!==target.id)?.p;
 const mate=club.roster.find(p=>p.id===mateId)||(other&&seen(other))||club.roster.find(p=>p.profile===report.profile)||club.roster[0];
 const players=[{...report,fit:100},{...mate,fit:100}];
 modal('Proefschot','<div class="seg" id="trial-picks">'+players.map((p,i)=>'<button data-index="'+i+'">'+esc(p.name)+'</button>').join('')+'</div>'+
  '<div class="league-choice"><select id="trial-scene" aria-label="Situatie">'+options([['direct','Vrij schot'],['band','Via de band'],['schuin','Scherpe hoek'],['combinatie','Combinatie'],['hoek','Onder druk']],'direct')+'</select>'+
  '<button id="trial-reset">Nieuw schot</button><button id="trial-replay">Herhalen</button></div>'+
  '<canvas id="drillboard" aria-label="Trek de gemarkeerde schijf terug"></canvas><div id="trial-result" aria-live="polite"></div>'+
  btn('bid:'+owner+':'+target.id,'Terug naar profiel','trialBack49'));
 const sheet=$('#sheet'),canvas=$('#drillboard'),out=$('#trial-result'),replay=$('#trial-replay');
 sheet.querySelector('header .close').before(sheet.querySelector('.trialBack49'));
 const buttons=[...$('#trial-picks').children];
 let compare,side=0,aim=null,project,results,started=0,frame;
 const paint=(now)=>{
  if(!sheet.open||!canvas.isConnected)return;
  const m=compare[side],frames=results?.[side].frames;
  const idx=frames?Math.max(0,Math.min(frames.length-1,Math.floor((now-started)*HZ/2000))):0;
  const board=frames?frames[idx]:m.board;
  project=draw(canvas,{...m,board,ballRotation:results?.[side].rotations[idx]},{rotate:matchMedia('(max-width:680px) and (orientation:portrait)').matches,selected:frames?-1:4,shot:aim});
  frame=requestAnimationFrame(paint);
 };
 function current(){
  buttons.forEach((b,i)=>{b.classList.toggle('sel',i===side);b.setAttribute('aria-pressed',String(i===side))});
  replay.disabled=!results;
  out.innerHTML=results?results.map(({travel,goal},i)=>'<small>'+esc(players[i].name)+' · '+(goal===0?'Raak':goal===1?'Eigen doelpunt':travel<.1?'Bal gemist':'Geen goal')+' · afstand '+Math.round(100*travel/W)+'%</small>').join('')+'<small>De afstand is een percentage van de veldlengte. Tik op een naam om dat schot te zien.</small>':'<small>Trek de gemarkeerde schijf terug. Beide spelers beginnen op 100% fitheid. Voor kandidaten geldt de schatting van je scout.</small>';
 }
 const clear=bindShotInput(canvas,{project:e=>project?.(e),center:i=>compare[side].board[i],guideLength:i=>modCorePlayers.aimRange(modCoreMatch.active(compare[side],i)),legal:()=>!results,select:()=>({slot:4,repeat:false}),preview:a=>{aim=a},deselect:()=>{aim=null},submit:a=>{
  results=compare.map(m=>{
   const result=trialShot(m,a);
   return {...result,rotations:ballRotations(result.frames)};
  });
  started=performance.now();current();
 }});
 function reset(){
  clear();compare=players.map(p=>trialMatch(club,rival,p,$('#trial-scene').value));results=null;current();
 }
 $('#trial-scene').onchange=$('#trial-reset').onclick=reset;
 replay.onclick=()=>{started=performance.now()};
 buttons.forEach((b,i)=>b.onclick=()=>{clear();side=i;started=performance.now();current()});
 reset();frame=requestAnimationFrame(paint);
 const stop=()=>{clear();cancelAnimationFrame(frame)};
 sheet.addEventListener('close',stop,{once:true});
 if(back){
  const button=sheet.querySelector('.trialBack49');
  button.removeAttribute('data-act');
  button.textContent='Terug naar vergelijking';
  button.onclick=()=>{
   sheet.removeEventListener('close',stop);stop();
   back();
   sheet.querySelector('[data-act^="trial:"]')?.focus({preventScroll:true});
  };
 }
}

return {trial};
})();
