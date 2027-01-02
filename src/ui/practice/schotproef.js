// The same two players as in the shooting and substitution checks. Only
// power and aim change. Every shot uses the normal release and match ticks.
function comparisonPitch49(near,blocked,fine){
 const team=s=>({id:'oefen'+s,name:s?'Uit':'Thuis',rating:69,formSeed:1+s,
  founded21:{colour:'#32ceae',trim:'#f5fbfb',away:'#ef9d4c',awayTrim42:'#fbf6e8',pattern:'Diagonaal'},
  roster:Array.from({length:5},(_,i)=>({id:'oefen'+s+'-'+i,name:'Speler '+(i+1),age:25,power:69,aim:69,mass:69,stamina:69,fit:100}))});
 const own=team(0);
 Object.assign(own.roster[0],fine?{power:40,aim:98}:{power:98,aim:40});
 const m=modCoreMatch.createMatch(own,team(1),{seed:1,first:0});
 m.practice=true;m.kick=false;
 const gap=near?39:90;
 const pos=[near?[230,235]:[75,240],[50,60],[120,60],[50,420],[120,420],[640,240-gap],[640,240+gap],
  blocked?[near?385:300,263]:[480,420],[600,60],[750,420],[near?535:600,240]];
 m.board.forEach((v,i)=>{[v.x,v.y]=pos[i]});
 return m;
}
function comparisonShot49(m,input){
 const copy=structuredClone(m),a={slot:0,angle:input.angle,power:input.power};
 if(!modCoreMatch.shoot(copy,a))return null;
 const frames=[],disc=copy.board[0],angle=Math.atan2(disc.vy,disc.vx);
 // Keep the last moving frame before a goal resets the formation.
 while(copy.phase==='rolling'){
  frames.push({step:frames.length,board:copy.board.map(({x,y})=>({x,y}))});
  modCoreMatch.tick(copy);
 }
 const action=copy.actions20.at(-1);
 const result=copy.score[0]?'Doelpunt':copy.score[1]?'Eigen doelpunt':action.miss?'Bal gemist':'Bal geraakt';
 return {angle,result,frames};
}
function example49(m){
 const disc=m.board[0],ball=m.board[10];
 return {slot:0,power:1,angle:Math.atan2(ball.y-disc.y,ball.x-disc.x-disc.r-ball.r)};
}
function compareShots49(){
 const dialog=$('#sheet'),menu=[...dialog.childNodes],position=dialog.scrollTop;
 modal('Kracht of precisie?',
  '<section id="compareShots49"><div class="scene49" role="group" aria-label="Oefensituatie">'+
   '<button>Verre bal</button><button>Smalle opening</button></div>'+
  '<label class="cover49"><input type="checkbox">Verdediger in de schotlijn</label>'+
  '<canvas width="984" height="516" tabindex="0" aria-label="Je schiet naar rechts. Je kunt ook richten met de pijltjestoetsen en schieten met Enter."></canvas>'+
  '<div class="read49" role="status"></div>'+
  '<div class="shots49" role="group" aria-label="Bekijk de baan van de speler">'+
  ['Kracht','Precisie'].map(title=>'<button><b>'+title+'</b><strong></strong><span></span></button>').join('')+'</div>'+
  '<div class="actions49"><button id="sample49">Doe voor</button><button id="clear49">Opnieuw</button></div>'+
  '<details><summary>Hoe werkt de vergelijking?</summary>'+
  '<p>Beide oefenspelers hebben rating 69. De eerste heeft 98 kracht en 40 precisie. Bij de tweede is het andersom. De rest is gelijk.</p>'+
  '<p>Het spel gebruikt voor beiden jouw trekbeweging. Kracht bepaalt hoe ver een schijf kan rollen. Met meer precisie kan hij in kleinere stappen draaien. Het bereik geeft aan hoe ver de schijf zonder botsingen rolt. 100% is één veldlengte.</p>'+
  '<p>De stippellijn volgt de speler. De gele lijn volgt de bal. Zet een verdediger in de weg en probeer hetzelfde schot nog eens.</p>'+
  '<p>Je kunt ook het veld selecteren met Tab. Richt omhoog of omlaag met de pijltjes. Met links of rechts pas je de inzet aan. Druk op Enter om te schieten.</p>'+
  '<p>Deze proef verandert je oefenveld, schotmeting en carrière niet.</p></details>'+
  '<button class="wide" id="compareBack49">Terug naar Oefenveld</button></section>');
 const root=$('#compareShots49'),canvas=root.querySelector('canvas'),read=root.querySelector('.read49');
 const cards=[...root.querySelectorAll('.shots49 button')],scenes=[...root.querySelectorAll('.scene49 button')];
 const cover=root.querySelector('input'),sample=$('#sample49'),again=$('#clear49');
 const {releaseAngle,powerLimit,angleIncrement}=modCorePlayers;
 const degrees=x=>(x*180/Math.PI).toLocaleString('nl-NL',{maximumFractionDigits:2})+'°';
 const direction=x=>Math.abs(x)<.00008?'Rechtdoor':degrees(Math.abs(x))+(x<0?' omhoog':' omlaag');
 const text=a=>Math.round(a.power*100)+'% inzet · '+direction(a.angle);
 const pressed=(group,j)=>group.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
 let near=false,current=0,boards,results,shot,source,project,frame=0,step=0,live=true;
 function paint(){
  if(!live||!root.isConnected)return;
  const m=boards[current],frames=results?.[current].frames;
  const view=frames?{...m,board:m.board.map((b,i)=>({...b,...frames[step].board[i]})),path49:{frames,step,all:true,striker:0}}:m;
  project=draw(canvas,view,{selected:frames?-1:0,shot});
 }
 function display(){
  pressed(cards,current);
  const input=shot||source;
  cards.forEach((b,i)=>{
   const p=active(boards[i],0),r=results?.[i];
   b.querySelector('strong').textContent=r?r.result:shot?direction(releaseAngle(p,shot.angle)):'Rating '+modCorePlayers.overall(p);
   b.querySelector('span').textContent=r?direction(r.angle):near?degrees(angleIncrement(p))+' per stap':
    modCorePhysics.freeRange(powerLimit(p)*(shot?.power??1))+'% veldlengte';
  });
  read.textContent=results?text(input)+'. Kies een speler om de baan te zien.':
   shot?'Jouw schot · '+text(shot):'Trek op het veld naar links en laat los. Beide spelers proberen jouw schot.';
 }
 function stop(){cancelAnimationFrame(frame);frame=0;step=0}
 function watch(){
  stop();
  if(!results){paint();return}
  const end=results[current].frames.length-1;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){step=end;paint();return}
  const start=performance.now();
  function show(now){
   step=Math.max(0,Math.min(end,Math.floor((now-start)*modCorePhysics.HZ/1000)));
   paint();frame=step<end?requestAnimationFrame(show):0;
  }
  show(start);
 }
 function shoot(input){
  if(!live)return;
  shot=null;source=input;results=boards.map(m=>comparisonShot49(m,input));
  display();watch();
 }
 function clear(){
  stop();results=shot=source=null;display();paint();
 }
 function prepare(){
  grip.cancel();pressed(scenes,Number(near));
  boards=[false,true].map(fine=>comparisonPitch49(near,cover.checked,fine));
  clear();
 }
 const grip=modUiShotInput.bindShotInput(canvas,{
  project:e=>project?.(e),center:i=>boards[current].board[i],
  guideLength:i=>modCorePlayers.aimRange(active(boards[current],i)),
  legal:()=>live&&!document.hidden&&root.isConnected&&dialog.open,
  select:()=>({slot:0,repeat:true}),
  preview:a=>{stop();results=null;shot=a;display();paint()},
  submit:shoot,deselect:clear
 });
 canvas.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
  e.preventDefault();
  const a={...(shot||source||{slot:0,power:1,angle:0})};
  grip.cancel();
  if(e.key==='Enter'||e.key===' '){if(!e.repeat)shoot(a);return}
  if(e.key==='ArrowUp'||e.key==='ArrowDown')a.angle+=Math.PI/1800*(e.key==='ArrowDown'?1:-1);
  else a.power=Math.max(.035,Math.min(1,a.power+(e.key==='ArrowRight'?.01:-.01)));
  stop();results=null;shot=a;display();paint();
 };
 cards.forEach((b,i)=>b.onclick=()=>{grip.cancel();current=i;display();watch()});
 scenes.forEach((b,i)=>b.onclick=()=>{near=!!i;prepare()});
 cover.onchange=prepare;
 sample.onclick=()=>{grip.cancel();shoot(example49(boards[current]))};
 again.onclick=()=>{grip.cancel();clear()};
 prepare();
 const cancel=()=>grip.cancel(),resize=new ResizeObserver(()=>{cancel();paint()});
 resize.observe(canvas);
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 function close(){
  live=false;stop();grip();resize.disconnect();
  dialog.removeEventListener('close',close);window.removeEventListener('blur',cancel);
  document.removeEventListener('visibilitychange',cancel);
 }
 dialog.addEventListener('close',close);
 $('#compareBack49').onclick=()=>{
  close();dialog.replaceChildren(...menu);dialog.scrollTop=position;$('#comparePractice49').focus({preventScroll:true});
 };
}
