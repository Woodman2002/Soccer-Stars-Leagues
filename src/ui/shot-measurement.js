// ui/shot-measurement.js
const modUiShotMeasurement=(()=>{
const {W,H,HZ,R,body,launch,step}=modCorePhysics;
const {bodyMass,powerLimit,angleIncrement,releaseAngle}=modCorePlayers;
const {$,modal}=modUiShared;
const {bindShotInput,pickDisc,aimHelp}=modUiShotInput;

// A constant disc makes all five repetitions of a direction comparable.
// Choose reachable headings so rounding by the player cannot make a perfect
// result impossible. Never use these targets to correct the human gesture.
const player={aim:70,power:70,mass:70,stamina:70,fit:100};
const club={id:'practice-aim',name:'50'};
const rad=Math.PI/180;
const degrees=angle=>((angle/rad+90)%360+360)%360;
const directions=[0,32,63,90,134,180,212,243,270,314];
const strengths=[30,50,70,85,95];
const total=directions.length*strengths.length;
function target(index){
 if(!Number.isInteger(index)||index<0||index>=total)return null;
 const cycle=Math.floor(index/directions.length),place=index%directions.length;
 const bearing=directions[(place*3+cycle)%directions.length];
 return {angle:releaseAngle(player,(bearing-90)*rad),power:strengths[(place+cycle)%strengths.length]/100};
}
const difference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))/rad;
function reading(sample,index){
 const goal=target(index),angle=releaseAngle(player,sample.angle);
 return {nummer:index+1,bediening:sample.input,gevoeligheid:sample.sensitivity,veldBreedtePx:sample.width,
  doelGraden:degrees(goal.angle),handGraden:degrees(sample.angle),schijfGraden:degrees(angle),
  handFoutGraden:difference(sample.angle,goal.angle),schijfFoutGraden:difference(angle,goal.angle),
  doelProcent:100*goal.power,inzetProcent:100*sample.power,foutProcentpunt:100*(sample.power-goal.power)};
}
function report(samples){
 const shots=samples.map(reading);
 const mean=key=>shots.length?shots.reduce((sum,row)=>sum+Math.abs(row[key]),0)/shots.length:null;
 return {formaat:'ssl-schotmeting-1',totaal:total,aantal:shots.length,
  richting:'0° boven, 90° rechts. Positieve afwijking is met de klok mee.',
  kracht:'Percentage van eigen maximum. Positieve afwijking is harder, in procentpunten.',
  richtvermogen:player.aim,fitheid:player.fit,richtstapGraden:angleIncrement(player)/rad,
  gemiddeldAbsoluut:{handGraden:mean('handFoutGraden'),schijfGraden:mean('schijfFoutGraden'),krachtPunten:mean('foutProcentpunt')},
  schoten:shots};
}

// Keep these small measurements separate from every career and match.
// In private mode the in-memory copy and download remain available.
const storeKey='ssl.shot-measurement.v1';
let unsaved=null;
function loadSamples(){
 if(unsaved)return unsaved;
 let raw;
 try{raw=localStorage.getItem(storeKey)}catch{return {samples:[],warning:'unavailable'}}
 if(raw===null)return {samples:[],raw};
 try{
  const valid=s=>s&&Number.isFinite(s.angle)&&Math.abs(s.angle)<=Math.PI&&Number.isFinite(s.power)&&s.power>=.035&&s.power<=1&&
   ['touch','mouse','pen','other'].includes(s.input)&&['normaal','hoog','laag'].includes(s.sensitivity)&&Number.isFinite(s.width)&&s.width>0;
  if(raw.length<16384){
   const data=JSON.parse(raw);
   if(Array.isArray(data)&&data.length<=total&&data.every(valid))return {samples:data,raw};
  }
 }catch{return {samples:[],warning:'invalid',raw}}
 return {samples:[],warning:'invalid',raw};
}
function saveSamples(state){
 try{
  // Do not replace progress made in another open tab.
  if(localStorage.getItem(storeKey)!==(state.raw??null))state.warning='other';
  else{
   const next=state.samples.length?JSON.stringify(state.samples):null;
   if(next)localStorage.setItem(storeKey,next);
   else localStorage.removeItem(storeKey);
   state.raw=next;state.warning=null;unsaved=null;
   return;
  }
 }catch{state.warning='unavailable'}
 unsaved=state;
}
function download(samples,notice){
 let url;
 try{
  url=URL.createObjectURL(new Blob([JSON.stringify(report(samples),null,2)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;link.download='SSL-schotmeting-'+samples.length+'-van-'+total+'.json';
  link.click();
  notice.textContent='Controleer je downloads voor het JSON-bestand met '+samples.length+' van de '+total+' schoten.';
 }catch{notice.textContent='Downloaden lukt niet. Controleer je browser en probeer het opnieuw.'}
 finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),60000)}
}

// A square view of the centre spot at the same scale as a portrait pitch.
// The ring indicates a direction, not a goal distance or predicted path.
const extent=H+36,origin={x:W/2,y:H/2};
function drawField(canvas,disc,goal,shot){
 if(!goal||!canvas.clientWidth)return;
 const size=Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2));
 if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size}
 const c=canvas.getContext('2d');
 c.setTransform(size/extent,0,0,size/extent,size/2,size/2);
 c.fillStyle='#103a39';c.fillRect(-extent/2,-extent/2,extent,extent);
 const ring=(x,y,r,colour,width,fill)=>{
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);
  if(fill){c.fillStyle=fill;c.fill()}
  c.strokeStyle=colour;c.lineWidth=width;c.stroke();
 };
 for(let i=-4;i<4;i++){
  c.fillStyle=i%2?'#ffffff08':'#00000008';
  c.fillRect(-extent/2,i*extent/8,extent,extent/8);
 }
 const white='#d8fff1';
 ring(0,0,223,'#80d9c577',2);ring(0,0,89,'#80d9c555',2);
 c.save();
 for(let i=0;i<60;i++){
  c.beginPath();c.moveTo(0,-222);c.lineTo(0,i%5?-217:-210);
  c.strokeStyle=i%5?'#80d9c577':white;c.lineWidth=i%5?2:3;c.stroke();
  c.rotate(Math.PI/30);
 }
 c.restore();
 c.save();c.rotate(goal.angle);
 c.setLineDash([6,9]);c.beginPath();c.moveTo(38,0);c.lineTo(164,0);c.lineWidth=2;c.strokeStyle='#c2fdf899';c.stroke();c.setLineDash([]);
 ring(188,0,22,'#061a28',4,'#67f2cf');ring(188,0,13,white,3,'#083d43');ring(188,0,4,white,1,white);
 c.restore();
 if(shot){
  const guide=modCoreAimGuide.aimGuide(player,originDisc(),shot.angle,shot.power);
  const x=guide.endX-origin.x,y=guide.endY-origin.y;
  c.save();c.rotate(Math.atan2(y,x));c.translate(Math.hypot(x,y),0);
  const reach=Math.hypot(x,y)-R;
  const tip=Math.min(23,reach),half=Math.min(12,reach*.6),stem=Math.min(4,half/2);
  c.beginPath();c.moveTo(0,0);c.lineTo(-tip,half);c.lineTo(-tip,stem);c.lineTo(-reach,stem);
  c.lineTo(-reach,-stem);c.lineTo(-tip,-stem);c.lineTo(-tip,-half);c.closePath();
  c.lineWidth=3;c.strokeStyle='#092129';c.stroke();c.fillStyle='#ffcf5c';c.fill();c.restore();
 }
 c.translate(-origin.x,-origin.y);
 modUiDiscs.drawDisc(c,disc,club,0,true,true,0);
}
function originDisc(){return body(origin.x,origin.y,R,bodyMass(player),0,0)}
// The guided first shot can use this pad without writing to measurement storage.
// Only bindShotInput decides whether a gesture produces a shot.
function bindPad(canvas,{goal,preview,submit,ready}){
 let disc=originDisc(),aim=null,flight=null,frame=0;
 const paint=()=>drawField(canvas,disc,flight?.target||goal(),aim);
 function fly(now){
  if(!flight)return;
  const end=Math.min(Math.floor((now-flight.start)*HZ/1000),HZ);
  while(flight.tick<end){
   step([disc]);flight.tick++;
   if(Math.hypot(disc.x-origin.x,disc.y-origin.y)>=188||!disc.vx&&!disc.vy)break;
  }
  if(Math.hypot(disc.x-origin.x,disc.y-origin.y)>=188||!disc.vx&&!disc.vy||end===HZ)finish();
  else{paint();frame=requestAnimationFrame(fly)}
 }
 function finish(){
  flight=null;disc=originDisc();ready();paint();
 }
 const reset=bindShotInput(canvas,{
  project:e=>{
   const box=canvas.getBoundingClientRect();
   return box.width&&box.height?{x:origin.x+((e.clientX-box.left)/box.width-.5)*extent,
    y:origin.y+((e.clientY-box.top)/box.height-.5)*extent}:null;
  },
  legal:()=>!!goal()&&!flight&&!document.hidden&&canvas.isConnected,
  select:p=>pickDisc([disc],p)===0?{slot:0}:null,center:()=>disc,
  preview:a=>{aim=a;preview(a);paint()},deselect:()=>preview(null),
  submit:(a,e)=>{
   flight={start:performance.now(),tick:0,target:goal()};
   launch([disc],{...a,angle:releaseAngle(player,a.angle)},powerLimit(player));
   submit({angle:a.angle,power:a.power,width:canvas.clientWidth,sensitivity:modUiShotInput.sensitivity(),
    input:['touch','mouse','pen'].includes(e.pointerType)?e.pointerType:'other'});
   modUiShotInput.pulse('shot');
   if(modUiMotion.quietMotion())finish();
   else frame=requestAnimationFrame(fly);
  }
 });
 const stop=()=>{reset.cancel();if(flight){cancelAnimationFrame(frame);finish()}};
 const redraw=()=>{reset.cancel();paint()};
 const resize=new ResizeObserver(redraw);resize.observe(canvas);
 canvas.addEventListener('contextrestored',redraw);
 canvas.addEventListener('contextlost',stop);
 const events=new AbortController();
 document.addEventListener('visibilitychange',stop,{signal:events.signal});
 window.addEventListener('blur',stop,{signal:events.signal});
 paint();
 return {restart(){stop();paint()},dispose(){
  cancelAnimationFrame(frame);flight=null;reset.cancel();resize.disconnect();events.abort();
  canvas.removeEventListener('contextrestored',redraw);canvas.removeEventListener('contextlost',stop);
 }};
}

const number=(n,d=1)=>n.toFixed(d).replace('.',',');
const heading=angle=>number(Math.round(10*degrees(angle))%3600/10)+'°';
const power=n=>Math.round(100*n)+'%';
const readingText=(angle,strength)=>heading(angle)+' · '+power(strength);
function offset(n,unit,low,high){
 const size=Math.abs(n);
 return number(size)+unit+(size<.05?'':' '+(n>0?high:low));
}
function result(row){
 const direction=offset(row.handFoutGraden,'°','linksom','rechtsom');
 const effort=offset(row.foutProcentpunt,' procentpunt','zachter','harder');
 return '<b>Schot '+row.nummer+'</b> · '+direction+' · '+effort+
  '<small>Doel '+number(row.doelGraden)+'° · hand '+number(row.handGraden)+'° · schijf '+number(row.schijfGraden)+'°</small>';
}
function breakdown(stats){
 const mean=stats.gemiddeldAbsoluut;
 return '<p>Gemiddelde afwijking per schot</p><div class="aimPair"><div>Hoek van je hand<b>'+number(mean.handGraden,2)+'°</b></div>'+
  '<div>Kracht (in punten)<b>'+number(mean.krachtPunten,2)+'</b></div></div><p>De schijf week gemiddeld '+number(mean.schijfGraden,2)+'° af na de richtstap.</p>'+
  '<details><summary>Per schot</summary><ol class="aimRows">'+stats.schoten.map(row=>'<li>'+result(row)+'<small>Kracht gevraagd '+number(row.doelProcent)+'% · gegeven '+number(row.inzetProcent)+'%</small></li>').join('')+'</ol></details>';
}
function panel(){
 return '<section id="aimTest">'+
  '<div class="aimPlay"><div class="aimTrack"><b id="aimCount"></b><progress id="aimDone" max="'+total+'" value="0" aria-label="Gemeten schoten"></progress></div>'+
   '<div class="aimPair"><div>Doel<b id="aimGoal"></b></div><div>Jouw pijl<b id="aimPreview">–</b></div></div>'+
   '<canvas id="aimPad" width="516" height="516" aria-label="Trek de schijf in het midden terug en laat los" aria-describedby="aimGoal aimHint"></canvas></div>'+
  '<div class="aimSide"><h3 id="aimFinish" hidden tabindex="-1">Alle 50 schoten gemeten</h3>'+
   '<div id="aimHint" role="status"></div><small id="aimSaved"></small>'+
   '<details id="aimHistory" hidden><summary>Resultaten</summary><div></div></details>'+
   '<details><summary>Hoe richt en meet ik?</summary>'+
    '<p>Trek de middelste schijf weg van het doel. Laat los als de pijl naar de groene ring wijst met de gevraagde kracht. De ring geeft de richting aan. Je hoeft hem niet te raken.</p>'+
    '<p>Omhoog is 0°, rechts 90°, omlaag 180° en links 270°. Trek terug tot het midden om te annuleren.</p>'+aimHelp+
    '<p>We vergelijken je beweging vóór de richtstap met het doel. De pijl toont de richting ná die stap. Je schiet steeds met een fitte speler met kracht en richtvermogen 70.</p>'+
    '<p>Bij 55% in plaats van 50% is je afwijking 5 procentpunten. Dezelfde tien richtingen komen elk met vijf krachten terug. De uitslag verandert geen wedstrijd of niveau.</p>'+
    '<p>Alleen deze reeks blijft in deze browser. Je kunt je eigen metingen ook downloaden. Er wordt niets verzonden.</p></details>'+
   '<div class="aimTools"><button id="aimDownload">Bestand bewaren</button><button id="aimReset">Opnieuw</button>'+
   '<button id="aimBack">Terug naar Oefenveld</button></div><small id="aimNotice" role="status"></small></div></section>';
}
function open(){
 const dialog=$('#sheet'),menu=[...dialog.childNodes],position=dialog.scrollTop;
 const state=loadSamples();
 modal('Schotmeting',panel());
 const root=$('#aimTest'),canvas=$('#aimPad'),history=$('#aimHistory'),notice=$('#aimNotice');
 const count=$('#aimCount'),done=$('#aimDone'),finish=$('#aimFinish'),hint=$('#aimHint');
 const label=$('#aimGoal'),preview=$('#aimPreview'),saved=$('#aimSaved');
 const output=$('#aimDownload'),again=$('#aimReset');
 for(const button of root.querySelectorAll('button'))modUiShotInput.bindActionTap(button,()=>!button.disabled);
 const goal=()=>state.warning==='invalid'?null:target(state.samples.length);
 const keep=()=>{
  saved.textContent=({
   unavailable:'Opslag lukt niet. Bewaar een bestand vóór je dit tabblad sluit.',
   invalid:'De meting is onleesbaar. Kies Opnieuw om haar te wissen.',
   other:'Een ander tabblad heeft een nieuwere reeks. Bewaar je eigen bestand vóór je dit tabblad sluit.'
  })[state.warning]||(state.samples.length?'Bewaard in deze browser.':'Je voortgang blijft in deze browser.');
 };
 function showResult(){
  const stats=report(state.samples);
  history.querySelector('div').innerHTML=breakdown(stats);
 }
 function update(){
  const n=state.samples.length,complete=n===total,next=goal();
  done.value=n;count.textContent='Schot '+Math.min(n+1,total)+' van '+total;
  root.querySelector('.aimPlay').hidden=!next;finish.hidden=!complete;
  output.disabled=!n;again.textContent=state.warning==='other'?'Andere reeks openen':'Opnieuw';
  again.disabled=!n&&state.warning!=='invalid';hint.hidden=state.warning==='invalid';
  history.hidden=!n;history.open=complete;
  if(history.open)showResult();
  if(next)label.textContent=readingText(next.angle,next.power);
  hint.innerHTML=n?result(reading(state.samples[n-1],n-1)):
   '<b>Trek de schijf terug.</b> Richt de pijl naar de ring en laat los bij de gevraagde kracht.';
  keep();
  if(complete){dialog.scrollTop=0;finish.focus({preventScroll:true})}
 }
 const pad=bindPad(canvas,{goal,preview:a=>{
  preview.textContent=a?readingText(releaseAngle(player,a.angle),a.power):'–';
 },submit:sample=>{
  state.samples.push(sample);saveSamples(state);notice.textContent='';keep();
 },ready:update});
 history.ontoggle=()=>{if(history.open)showResult()};
 output.onclick=()=>download(state.samples,notice);
 again.onclick=()=>{
  const question=state.warning==='other'?'Je meting in dit tabblad sluiten en de opgeslagen reeks openen?':
   'Deze reeks wissen en opnieuw beginnen? Bewaar eerst een bestand als je de resultaten wilt houden.';
  if(!window.confirm(question))return;
  if(state.warning==='other'){unsaved=null;close();dialog.replaceChildren(...menu);open();return}
  pad.restart();state.samples=[];saveSamples(state);notice.textContent='';update();pad.restart();dialog.scrollTop=0;
 };
 function close(){pad.dispose();dialog.removeEventListener('close',close)}
 dialog.addEventListener('close',close);
 $('#aimBack').onclick=()=>{
  close();dialog.replaceChildren(...menu);dialog.scrollTop=position;$('#measureShots').focus({preventScroll:true});
 };
 update();
}
return {open,bindPad,target,report};
})();
