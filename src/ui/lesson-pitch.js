// ui/lesson-pitch.js
const modUiLessonPitch=(()=>{
const {aimRange}=modCorePlayers;
const {active,shoot,tick}=modCoreMatch;
const {bindShotInput,pickDisc}=modUiShotInput;
const {draw}=modUiPitch;
const {HZ}=modCorePhysics;
const {updateGauge,gauge}=modUiShotGauge;
const {preset,resetPractice}=modCorePractice;
const html='<h3>Kaats via de band</h3><p>Kies links een schijf. Trek achteruit en laat los. Probeer de bal tegen de rand te spelen.</p>'+
 '<canvas id="learnField" aria-label="Oefenveld. Je valt naar rechts aan."></canvas>'+
 gauge+'<small>100% bereik is één veldlengte zonder botsing.</small><div role="status" id="learnCue"></div>';
function run(stage,m,onBank){
 resetPractice(m,preset('band'));
 m.practice=true;
 const canvas=stage.querySelector('canvas'),cue=stage.querySelector('#learnCue');
 const hint='Je speelt met '+m.teams[0].name+'. Richt met de voorste schijf schuin rechts omhoog.';
 let selected=-1,shot=null,project,frame=0,last=0,steps=0,bank=false,hit=false,alive=true;
 cue.textContent=hint;
 function meter(){
  updateGauge(stage,selected<0?null:active(m,selected),shot?.power);
 }
 function paint(){
  if(!alive||!canvas.isConnected)return;
  project=draw(canvas,m,{shot,selected});
 }
 function animate(now){
  if(!alive||!canvas.isConnected)return;
  steps+=Math.min(100,now-last)*HZ/1000;last=now;
  while(steps>=1&&m.phase==='rolling'){
   tick(m,(kind,a,b)=>{
    if(a!==m.board[10]&&b!==m.board[10])return;
    if(kind==='disc')hit=true;
    if(kind==='rail'&&hit)bank=true;
   });
   steps--;
  }
  paint();
  if(m.phase==='rolling'){frame=requestAnimationFrame(animate);return}
  cue.textContent=bank?'Kaats gelukt. De bal kwam na je schot tegen de band.':
   hit?'Je raakte de bal. Richt iets meer naar de rand of trek verder voor extra kracht.':
   'Je miste de bal. Probeer de voorste schijf en richt schuin rechts omhoog.';
  if(bank)onBank();
 }
 const reset=bindShotInput(canvas,{
  project:e=>project?.(e),center:i=>m.board[i],guideLength:i=>aimRange(active(m,i)),
  legal:()=>alive&&!document.hidden&&m.phase==='aim'&&!m.count,
  select:p=>{
   const slot=pickDisc(m.board,p),ball=m.board[10];
   if(slot>=0?m.board[slot].side!==m.turn:Math.hypot(p.x-ball.x,p.y-ball.y)<=ball.r){
    cue.textContent=slot<0?'De bal is geen schijf. Kies een speler links van de bal.':'Dat is je tegenstander. Kies een schijf van '+m.teams[0].name+'.';
    selected=-1;meter();paint();return null;
   }
   const repeat=slot<0||selected===slot;
   if(slot>=0)selected=slot;
   if(selected<0)return null;
   cue.textContent=active(m,selected).name+' · de witte streep geeft de maximale kracht aan.';
   meter();paint();return {slot:selected,repeat};
  },
  preview:a=>{shot=a;meter();paint()},
  submit:a=>{
   if(!shoot(m,a))return;
   cue.textContent='Onderweg · '+Math.round(a.power*100)+'% inzet';
   updateGauge(stage,active(m,a.slot),a.power);
   selected=-1;last=performance.now();frame=requestAnimationFrame(animate);
  },
  deselect:()=>{selected=-1;cue.textContent=hint;meter();paint()}
 });
 // Idle scenes only need redrawing on a real change, never on a timer.
 const resize=new ResizeObserver(()=>{reset.cancel();paint()});
 resize.observe(canvas);paint();
 const unwatch=modUiDiscs.watchCrests(m.teams,paint);
 const cancel=()=>reset.cancel();
 document.addEventListener('visibilitychange',cancel);
 window.addEventListener('blur',cancel);
 return {dispose(){
  alive=false;unwatch();cancelAnimationFrame(frame);resize.disconnect();
  document.removeEventListener('visibilitychange',cancel);
  window.removeEventListener('blur',cancel);reset();
 }};
}
return {html,run};
})();
