// ui/shot-input.js
const modUiShotInput=(()=>{
// Distances use pitch units, including on rotated and high-DPI screens.
const fullPull=153, engageRadius=22, minPower=.035, fineLever=1000;
// Device preferences only affect gestures and feedback. Keep the dead zone,
// angle and the legal power range unchanged, including during a shoot-out.
const settings=[['normaal',1],['hoog',.75],['laag',1.25]];
let sensitivity=0,haptics=false,lastPulse=-Infinity;
// Report a device limitation once, without printing stored values.
const reported=new Set();
function warn(action,error){
 if(reported.has(action))return;
 reported.add(action);
 console.warn('Bediening · '+action+' niet beschikbaar ('+error.name+')');
}
const canVibrate=typeof navigator.vibrate==='function';
try{
 const stored=localStorage.getItem('ssl-sensitivity');
 sensitivity=Math.max(0,settings.findIndex(([label])=>label===stored));
 haptics=canVibrate&&localStorage.getItem('ssl-haptics')==='on';
}catch(error){warn('voorkeuren lezen',error)}
function preferences(){
 const {btn}=modUiShared;
 return btn('sensitivity','Gevoeligheid · '+settings[sensitivity][0])+
  (canVibrate?btn('haptics','Trillingen '+(haptics?'aan':'uit')):'');
}
function changePreference(key){
 if(key==='sensitivity'){
  sensitivity=(sensitivity+1)%settings.length;
  try{localStorage.setItem('ssl-sensitivity',settings[sensitivity][0])}catch(error){warn('gevoeligheid bewaren',error)}
 }else if(key==='haptics'&&canVibrate){
  haptics=!haptics;
  try{localStorage.setItem('ssl-haptics',haptics?'on':'off')}catch(error){warn('trillingsvoorkeur bewaren',error)}
  if(haptics)pulse('shot');
 }
}
function pulse(event){
 if(!haptics||document.hidden)return;
 const now=performance.now();
 if(event==='impact'&&now-lastPulse<180)return;
 lastPulse=now;
 try{navigator.vibrate(event==='goal'?[18,42,24]:event==='shot'?12:8)}catch(error){warn('trillen',error)}
}
// Some touch browsers drop the click after a drag. Only replace the native
// click for a separate, stationary tap that ends on the same button.
function bindActionTap(button,enabled=()=>true){
 let tap=null;
 button.ontouchstart=e=>{tap=e.touches.length===1?e.touches[0]:null};
 button.ontouchcancel=()=>{tap=null};
 const near=t=>tap&&t?.identifier===tap.identifier&&Math.hypot(t.clientX-tap.clientX,t.clientY-tap.clientY)<=9;
 button.ontouchmove=e=>{if(e.touches.length!==1||!near(e.touches[0]))tap=null};
 button.ontouchend=e=>{
  const t=e.changedTouches[0];
  const valid=!e.touches.length&&near(t)&&document.elementFromPoint(t.clientX,t.clientY)===button;
  tap=null;
  if(valid&&e.cancelable&&enabled()){
   e.preventDefault();button.click();
  }
 };
}
// A real hit always beats an adjacent disc's enlarged touch area.
function pickDisc(board,p){
 let hit=-1,best=Infinity;
 for(let i=0;i<10;i++){
  const b=board[i];if(!b||b.off21)continue;
  const gap=Math.hypot(p.x-b.x,p.y-b.y)-b.r;
  if(gap<=10&&gap<best){best=gap;hit=i}
 }
 const ball=board[10];
 if(best>0&&ball&&Math.hypot(p.x-ball.x,p.y-ball.y)<=ball.r)return -1;
 return hit;
}
function bindShotInput(canvas,{project,select,legal,preview,submit,deselect,center,guideLength,pullLimit=fullPull}){
 let grip=null;
 function reset(){
  const old=grip;grip=null;
  if(old)for(const id of new Set([old.hold,old.pull,old.sight?.id])){
   if(id!=null&&canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
  }
  preview(null);
 }
 function cancel(){if(grip){reset();deselect()}}
 function consistent(){
  if(!grip)return true;
  const rect=canvas.getBoundingClientRect();
  if(legal()&&['width','height','left','top'].every(k=>Math.abs(rect[k]-grip.rect[k])<.5))return true;
  cancel();return false;
 }
 function wrap(angle){return Math.atan2(Math.sin(angle),Math.cos(angle))}
 function power(g,delta){g.power=Math.max(minPower,Math.min(1,g.power+delta))}
 function update(id,point){
  const g=grip;
  if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)){cancel();return}
  if(id===g.pull){
   const dx=g.origin.x-point.x,dy=g.origin.y-point.y,d=Math.hypot(dx,dy);
   if(d<engageRadius){
    if(g.engaged)cancel();
    return;
   }
   // Track the holding finger even while the other one is steering.
   g.distance=d;g.rawAngle=Math.atan2(dy,dx);
   if(g.sight?.fineAngle!=null)return;
   if(g.sight?.moved){
    // Both fingers may steer. Do not turn tiny movements of the
    // supporting thumb into unwanted corrections during precision work.
    const delta=wrap(g.rawAngle-g.sight.holdAngle);
    if(Math.abs(delta)*d<4)return;
    g.angle=wrap(g.angle+delta);g.sight.holdAngle=g.rawAngle;
   }else{
    g.engaged=true;
    if(g.resume){
     // Retain the adjusted heading as an offset. Rotation is independent
     // of the radial dead zone, even when power is already at its limit.
     const ref=g.resume,dr=d-ref.distance;
     // While lifting the second finger the thumb can slip a pixel.
     // Keep the chosen direction near the hand-off, blend back to
     // normal steering on a deliberate drag. Only use pointer motion.
     if(ref.sight){
      const {x,y,angle}=ref.sight,travel=Math.hypot(dx-x,dy-y);
      if(travel<=3)g.angle=angle;
      else if(travel<6)g.angle=wrap(angle+wrap(g.rawAngle+ref.offset-angle)*(travel-3)/3);
      else ref.sight=null;
     }
     if(!ref.sight)g.angle=wrap(g.rawAngle+ref.offset);
     const change=Math.sign(dr)*Math.max(0,Math.abs(dr)-3);
     ref.distance+=change;
     power(g,change*(1-minPower)/g.span);
    }else{
     g.power=minPower+(1-minPower)*Math.min(1,(d-engageRadius)/g.span);
     g.angle=g.rawAngle;
    }
   }
  }else if(id===g.sight?.id&&g.sight.fineAngle!=null){
   // A second touch on the disc has no reliable polar angle. Slide
   // across the original arrow instead. Measure from the start so the
   // correction is reversible and independent of touch sampling rate.
   const {fineAngle,start}=g.sight;
   const across=(point.y-start.y)*Math.cos(fineAngle)-(point.x-start.x)*Math.sin(fineAngle);
   g.angle=wrap(fineAngle+across/fineLever);
  }else if(id===g.sight?.id){
   const a=g.sight,b=center?.(g.slot)||g.origin;
   if(!a.moved&&Math.hypot(point.x-a.start.x,point.y-a.start.y)<5)return;
   const dx=point.x-b.x,dy=point.y-b.y,r=Math.hypot(dx,dy),theta=Math.atan2(dy,dx);
   const inner=Math.max(22,b.r||0);
   if(!a.moved){
    a.moved=true;a.holdAngle=g.rawAngle;
    const sx=a.start.x-b.x,sy=a.start.y-b.y;
    a.radius=Math.hypot(sx,sy);a.theta=Math.atan2(sy,sx);a.pending=0;
   }
   // The angle at the centre is undefined. Re-anchor after crossing it,
   // including a crossing between two samples.
   const turn=wrap(theta-a.theta),dr=r-a.radius,lever=Math.min(r,a.radius);
   a.radius=r;a.theta=theta;
   if(lever<inner||(Math.abs(turn)>Math.PI/2&&lever*Math.cos(turn/2)<inner)){
    a.pending=0;return;
   }
   g.angle=wrap(g.angle+turn);
   // Ignore radial drift on an arc. Intentional inward/outward drags
   // accumulate even at high sampling rates. Never bank excess at 0/100%.
   if(Math.abs(dr)<Math.abs(turn)*lever*.8)a.pending=0;
   else{
    a.pending+=dr;
    const change=Math.sign(a.pending)*Math.max(0,Math.abs(a.pending)-8);
    a.pending-=change;
    power(g,change/(255*g.scale));
   }
  }else return;
  g.action={slot:g.slot,angle:g.angle,power:g.power};
  preview(g.action);
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||!consistent()||!legal())return;
  const point=project(e);if(!point)return;
  if(grip){
   if(e.pointerType!=='touch'||!grip.touch||grip.sight||grip.hold!==grip.pull||e.pointerId===grip.pull)return;
   if(grip.engaged){
    const b=center?.(grip.slot);
    const fineAngle=b&&Math.hypot(point.x-b.x,point.y-b.y)<=b.r?grip.angle:null;
    grip.sight={id:e.pointerId,start:point,fineAngle};
   }else{
    // Stationary first finger on the rim: the second can pull in clear space.
    grip.home=grip.origin;grip.pull=e.pointerId;grip.origin=point;
   }
  }else{
   const choice=select(point);if(!choice)return;
   const scale=settings[sensitivity][1];
   grip={...choice,scale,span:(pullLimit-engageRadius)*scale,rect:canvas.getBoundingClientRect(),origin:point,hold:e.pointerId,pull:e.pointerId,touch:e.pointerType==='touch'};
  }
  try{canvas.setPointerCapture(e.pointerId)}catch{cancel();return}
  e.preventDefault();
 };
 canvas.onpointermove=e=>{
  if(!grip||!consistent())return;
  if(e.pointerType==='mouse'&&e.buttons===0&&e.pointerId===grip.pull){cancel();return}
  // The first deliberate drag determines who pulls when the contacts overlap.
  if(e.pointerId===grip.hold&&grip.pull!==grip.hold&&!grip.engaged){
   const p=project(e),o=grip.home;grip.anchor31=p;
   if(p&&Math.hypot(p.x-o.x,p.y-o.y)>=engageRadius){
    grip.sight={id:grip.pull,start:grip.origin};
    grip.pull=grip.hold;grip.origin=o;
   }
  }
  if(e.pointerId===grip.hold&&grip.pull!==grip.hold)grip.anchor31=project(e);
  if(e.pointerId===grip.pull||e.pointerId===grip.sight?.id)update(e.pointerId,project(e));
 };
 canvas.onpointerup=e=>{
  if(!grip||!consistent())return;
  if(e.pointerId===grip.sight?.id){
   if(grip.sight.moved||grip.sight.fineAngle!=null){
    const g=grip;
    g.resume={distance:g.distance,offset:g.angle-g.rawAngle};
    if(g.sight.fineAngle!=null)g.resume.sight={
     x:g.distance*Math.cos(g.rawAngle),y:g.distance*Math.sin(g.rawAngle),angle:g.angle
    };
   }
   grip.sight=null;return;
  }
  if(e.pointerId===grip.pull&&grip.hold!==grip.pull){
   // A second finger can start the pull near a rail. Return the complete
   // vector to the supporting finger without firing or changing its angle.
   const g=grip;g.pull=g.hold;
   if(g.engaged){
    const p=g.anchor31||g.home;
    g.origin={x:p.x+g.distance*Math.cos(g.rawAngle),y:p.y+g.distance*Math.sin(g.rawAngle)};
    g.resume={distance:g.distance,offset:g.angle-g.rawAngle};
   }else g.origin=g.home;
   return;
  }
  if(e.pointerId!==grip.pull){
   if(e.pointerId!==grip.hold)return;
   if(!grip.action){cancel();return}
   const action=grip.action;reset();if(legal())submit(action,e);return
  }
  // Submit exactly the visible preview. A lift alone cannot create a shot
  // or rotate it. Returning into the neutral area still cancels on release.
  const g=grip,p=project(e);
  if(!p||!Number.isFinite(p.x+p.y)||(g.engaged&&Math.hypot(p.x-g.origin.x,p.y-g.origin.y)<engageRadius)){cancel();return}
  reset();
  if(g.action&&legal())submit(g.action,e);
  else if(g.repeat||g.hold!==g.pull||g.engaged)deselect();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(grip&&[grip.pull,grip.hold,grip.sight?.id].includes(e.pointerId))cancel();
 };
 reset.cancel=cancel;
 return reset;
}
const aimHelp='<p>Trek eerst de pijl tevoorschijn. Leg voor <b>fijn richten</b> je tweede vinger op het schijfje. Schuif dwars op de pijl. De punt draait langzaam mee en de kracht blijft gelijk. Laat je eerste vinger los om zo te schieten.</p><p>Wil je verder richten? Til je tweede vinger op. Voor een grotere draai zet je die vinger <b>naast</b> het schijfje en draai je eromheen. Schuif naar buiten voor meer kracht of naar binnen voor minder.</p>';
return {bindActionTap,bindShotInput,pickDisc,preferences,changePreference,pulse,aimHelp,sensitivity:()=>settings[sensitivity][0]};
})();
