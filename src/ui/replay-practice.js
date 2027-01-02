// ui/replay-practice.js
const modUiReplayPractice=(()=>{
const {createMatch,shoot,tick}=modCoreMatch;
const {cloneBoard,HZ}=modCorePhysics;
const {draw}=modUiPitch;
const {bindShotInput}=modUiShotInput;
const {$,esc,modal}=modUiShared;

function rehearsal(match,replay,board){
 const m=createMatch(...match.teams,{seed:match.seed,first:replay.turn});
 m.on=replay.on.map(s=>s.slice());
 m.on.forEach((players,s)=>players.forEach((n,i)=>m.teams[s].roster[n].fit=replay.fitness[s][i]));
 m.board=cloneBoard(board);for(const b of m.board){b.vx=0;b.vy=0}
 m.turn=replay.turn;m.kick=replay.kick;m.practice=true;m.recordReplays=true;
 return m;
}
function practiceFrame(match,replay,board,atKick){
 const initial=rehearsal(match,replay,board);initial.kick=atKick&&replay.kick;
 const chance=modUiShared.shotLabel;
 const source='Oorspronkelijke zet · '+chance(replay.xg21);
 let m=structuredClone(initial),selected=-1,shot=null,project,frame=0,last=0,acc=0;
 modal('Oefen deze positie','<p>'+esc(initial.teams[initial.turn].name)+' · kies een schijf en probeer een andere zet. De stukken beginnen in rust.</p><small>'+esc(source)+' · oefening zonder tijdsdruk.</small><canvas id="drillboard" aria-label="Oefenveld herhaling"></canvas><p role="status" id="drillstatus"></p><button id="restartdrill">Zelfde positie opnieuw</button>');
 const canvas=$('#drillboard'),status=$('#drillstatus'),sheet=$('#sheet');
 const reset=bindShotInput(canvas,{
  project:e=>project?.(e),center:i=>m.board[i],guideLength:i=>modCorePlayers.aimRange(modCoreMatch.active(m,i)),legal:()=>m.phase==='aim'&&m.count===0,
  select:p=>{
   const slot=modUiShotInput.pickDisc(m.board,p),hit=slot<0?null:{slot};
   if(hit&&m.board[hit.slot].side!==m.turn){selected=-1;return null}
   const repeat=!hit||hit.slot===selected;if(hit)selected=hit.slot;
   return selected<0?null:{slot:selected,repeat};
  },
  preview:a=>{shot=a},submit:a=>{if(shoot(m,a))status.textContent='Schot onderweg · '+chance(m.tracking?.xg10)},deselect:()=>{selected=-1}
 });
 modUiShotInput.bindActionTap($('#restartdrill'));
 $('#restartdrill').onclick=()=>{reset();m=structuredClone(initial);selected=-1;acc=0;last=0;status.textContent='Nieuwe poging'};
 function loop(now){
  if(!canvas.isConnected||!sheet.open)return;
  acc+=Math.min(100,last?now-last:0)*HZ/1000;last=now;
  while(acc>=1&&m.phase==='rolling'){tick(m);acc--}
  if(m.phase!=='rolling')acc=0;
  if(m.count){
   const text=(m.score.some(Boolean)?'Doelpunt voor '+m.teams[m.score[0]?0:1].name:'Zet uitgespeeld')+' · '+chance(m.lastShot?.xg21);
   if(status.textContent!==text)status.textContent=text;
  }
  project=draw(canvas,m,{shot,selected,rotate:matchMedia('(max-width:680px) and (orientation:portrait)').matches});
  frame=requestAnimationFrame(loop);
 }
 sheet.addEventListener('close',()=>cancelAnimationFrame(frame),{once:true});
 frame=requestAnimationFrame(loop);
}

return {practiceFrame,rehearsal};
})();
