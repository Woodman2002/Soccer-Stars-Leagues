// ui/pitch.js
const modUiPitch=(()=>{
const {quietMotion}=modUiMotion;
const {stands,scarves,celebrationFrame}=modUiStadium;
const {W,H,GOAL,DEPTH}=modCorePhysics;
const {aimGuide}=modCoreAimGuide;
const {active}=modCoreMatch;
const {drawDisc,supporterColor}=modUiDiscs;
function line(c,x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2)}
function railPath21(c,i,shape){
 if(shape>=8){
  const r=modCorePhysics.CORNER-i;
  c.beginPath();c.moveTo(W/2,i);
  c.arcTo(W-i,i,W-i,H-i,r);c.arcTo(W-i,H-i,i,H-i,r);
  c.arcTo(i,H-i,i,i,r);c.arcTo(i,i,W-i,i,r);c.closePath();return;
 }
 if(shape!==4){c.beginPath();c.rect(i,i,W-2*i,H-2*i);return}
 const k=modCorePhysics.LEGACY_CORNER+(Math.SQRT2-1)*i;
 c.beginPath();c.moveTo(k,i);c.lineTo(W-k,i);c.lineTo(W-i,k);c.lineTo(W-i,H-k);
 c.lineTo(W-k,H-i);c.lineTo(k,H-i);c.lineTo(i,H-k);c.lineTo(i,k);c.closePath();
}
function pitch(c,shape){
 c.fillStyle='#102637';c.fillRect(-72,-32,W+144,H+64);
 stands(c);
 const grass=c.createLinearGradient(0,0,W,H);grass.addColorStop(0,'#23684d');grass.addColorStop(.48,'#398752');grass.addColorStop(1,'#195d46');c.save();railPath21(c,0,shape);c.clip();c.fillStyle=grass;c.fillRect(0,0,W,H);
 for(let i=0;i<10;i+=2){c.fillStyle='#efffde0e';c.fillRect(i*W/10,0,W/10,H)}
 // A fixed mowing pattern is cached once. It never consumes match RNG.
 let grain=48931;const sample=()=>{grain=(Math.imul(grain,1664525)+1013904223)>>>0;return grain/4294967296};
 for(let i=0;i<12500;i++){const x=sample()*W,y=sample()*H;c.fillStyle=i%2?'#f0ffd20c':'#001f1a0e';c.fillRect(x,y,1+sample()*2,1)}
 c.restore();c.lineWidth=5;c.strokeStyle='#8caaa2';railPath21(c,-c.lineWidth/2,shape);c.stroke();
 c.lineWidth=2.1;c.strokeStyle='#e2f5dab8';railPath21(c,4,shape);c.stroke();line(c,W/2,4,W/2,H-4);circle(c,W/2,H/2,65);c.stroke();
 for(const x of [0,W]){
  const dir=x===0?1:-1;c.strokeRect(x,H/2-132,dir*112,264);c.strokeRect(x,H/2-65,dir*39,130);
  c.beginPath();c.arc(x+dir*85,H/2,50,x===0?-1.0:Math.PI-1,x===0?1:Math.PI+1);c.stroke();
  c.fillStyle='#e4f2dc';circle(c,x+dir*85,H/2,2.4);c.fill();
  const net=shape>=10?GOAL-modCorePhysics.POST:GOAL;
  c.fillStyle='#183a44';c.fillRect(x,H/2-net,-dir*DEPTH,2*net);
  c.save();c.strokeStyle='#9dc4ca82';c.lineWidth=1.3;
  for(let i=0;i<=2*net;i+=10)line(c,x,H/2-net+i,x-dir*DEPTH,H/2-net+i);
  for(let i=0;i<=DEPTH;i+=7)line(c,x-dir*i,H/2-net,x-dir*i,H/2+net);
  c.strokeStyle='#c2dae0';c.lineWidth=3;c.strokeRect(x,H/2-net,-dir*DEPTH,2*net);c.restore();
  for(const y of [H/2-GOAL,H/2+GOAL]){circle(c,x+(x===0?-4:4),y,4);c.fillStyle='#f5ecd0';c.fill()}
 }
}
// The 12 black panels sit at the vertices of an icosahedron. Cutting
// each edge into thirds gives both the pentagons and the white seams.
const panels=[],seams=[];
{
 const poles=[[0,0,1],[0,0,-1]],adj=[[2,3,4,5,6],[7,8,9,10,11]],h=1/Math.sqrt(5);
 for(let i=0;i<10;i++){
  const a=(2*i+(i<5?0:1))*Math.PI/5;
  poles.push([2*h*Math.cos(a),2*h*Math.sin(a),i<5?h:-h]);
  const u=i%5,next=(u+1)%5,prev=(u+4)%5;
  adj.push(i<5?[0,2+next,7+u,7+prev,2+prev]:[1,7+next,2+next,2+u,7+prev]);
 }
 for(const [i,ring] of adj.entries()){
  const face=ring.map(j=>{
   const [x,y,z]=poles[i].map((v,k)=>(2*v+poles[j][k])/Math.sqrt(5+4*h));
   const p={x,y,z,u:0,v:0,depth:0};
   if(j<i)seams.push([p,panels[j][adj[j].indexOf(i)]]);
   return p;
  });
  panels.push(face);
 }
}
// Display state only. Use field coordinates, so a resize, screen rotation
// or a stationary frame never spins the ball. A new kickoff has a new body.
const poses=new WeakMap(),upright=[1,0,0,0];
function roll(q,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
 if(!d)return q;
 // Quaternion for rotation about the transverse axis by distance / radius.
 const half=d/(2*b.r),s=Math.sin(half)/d,c=Math.cos(half),i=-dy*s,j=dx*s;
 const [w,x,y,z]=q;
 return [c*w-i*x-j*y,c*x+i*w+j*z,c*y+j*w-i*z,c*z+i*y-j*x];
}
// Precompute once per recording so that skipping frames or seeking backwards
// gives the same orientation as normal playback. No data goes into the save.
function ballRotations(frames){
 let previous,q=upright;
 return frames.map(frame=>{
  const b=(frame.board||frame)[10];
  if(previous)q=roll(q,previous,b);
  previous=b;
  return q;
 });
}
function ballPose(canvas,b){
 const old=poses.get(canvas);
 if(old?.body===b&&old.x===b.x&&old.y===b.y)return old.q;
 const q=old?.body===b?roll(old.q,old,b):upright;
 poses.set(canvas,{body:b,x:b.x,y:b.y,q});
 return q;
}
function pattern(c,r,[w,x,y,z]){
 const a=1-2*(y*y+z*z),b=2*(x*y-z*w),d=2*(x*z+y*w);
 const e=2*(x*y+z*w),f=1-2*(x*x+z*z),g=2*(y*z-x*w);
 const h=2*(x*z-y*w),i=2*(y*z+x*w),j=1-2*(x*x+y*y);
 for(const face of panels)for(const p of face){
  p.depth=h*p.x+i*p.y+j*p.z;
  // Extend hidden vertices beyond the circular clip at the limb.
  const k=r/(1+Math.max(-.5,Math.min(p.depth,0)));
  p.u=k*(a*p.x+b*p.y+d*p.z);p.v=k*(e*p.x+f*p.y+g*p.z);
 }
 c.beginPath();
 for(const [p,t] of seams)if(p.depth>0||t.depth>0){
  c.moveTo(p.u,p.v);c.lineTo(t.u,t.v);
 }
 c.lineWidth=.65;c.strokeStyle='#657276';c.stroke();
 c.fillStyle='#192b38';
 for(const face of panels){
  if(!face.some(p=>p.depth>0))continue;
  c.beginPath();
  for(const p of face)c.lineTo(p.u,p.v);
  c.closePath();c.fill();
 }
}
function ball(c,b,q){
 c.save();c.shadowOffsetY=2;c.shadowBlur=4;c.shadowColor='#001b29';circle(c,b.x,b.y,b.r);c.fillStyle='#f9fff0';c.fill();c.restore();
 c.save();c.translate(b.x,b.y);const r=b.r;
 const leather=c.createRadialGradient(-r*.34,-r*.42,0,0,0,r);
 leather.addColorStop(0,'#ffffff');leather.addColorStop(.7,'#f3f5e8');leather.addColorStop(1,'#9aaab0');
 circle(c,0,0,r);c.fillStyle=leather;c.fill();c.clip();
 pattern(c,r,quietMotion()?upright:q);c.restore();
}
function guide(c,m,shot){
 if(!shot||shot.power<.035)return;
 const b=m.board[shot.slot],ray=aimGuide(active(m,shot.slot),b,shot.angle,shot.power);
 // The tip is the true guide endpoint. Use one outline so that the shaft
 // never overshoots it, even at minimum pull. Clip only to the visible frame:
 // pointing toward the rail still gives the correct initial disc direction.
 const dx=ray.endX-ray.x,dy=ray.endY-ray.y,L=Math.hypot(dx,dy);
 if(!L)return;
 const head=Math.min(b.r*1.04,L*.68),wing=Math.min(b.r*.52,head*.60),shaft=Math.min(wing*.53,b.r*.15);
 c.save();c.globalAlpha=.88;c.translate(ray.x,ray.y);c.rotate(Math.atan2(dy,dx));
 // A very short arrow can hide behind the ball or outside the canvas
 // at a rail. Mark that same release angle inside the selected rim.
 if(L<24||b.x<54||b.x>W-54||b.y<54||b.y>H-54){
  c.beginPath();c.moveTo(-2,0);c.lineTo(-11,-6);c.lineTo(-11,6);c.closePath();
  c.strokeStyle='#112628';c.lineWidth=2.5;c.stroke();c.fillStyle='#ffe574';c.fill();
 }
 const tint=c.createLinearGradient(0,0,L,0);tint.addColorStop(0,'#fff2a1');tint.addColorStop(.63,'#ffb647');tint.addColorStop(1,'#ff7b32');
 c.beginPath();c.moveTo(0,-shaft);c.lineTo(L-head,-shaft);c.lineTo(L-head,-wing);c.lineTo(L,0);
 c.lineTo(L-head,wing);c.lineTo(L-head,shaft);c.lineTo(0,shaft);c.closePath();
 c.lineJoin='round';c.lineWidth=Math.min(4,wing*.8);c.strokeStyle='#112628cc';c.stroke();c.fillStyle=tint;c.fill();
 c.restore();
}
const backdrops=[];
function drawPitch(c,shape){
 let backdrop=backdrops[shape];
 if(!backdrop){
  const scale=2;backdrop=document.createElement('canvas');backdrop.width=(W+144)*scale;backdrop.height=(H+64)*scale;
  // Na grafisch herstel is het canvas nog geldig, maar zijn de pixels weg.
  backdrop.addEventListener('contextlost',()=>{
   if(backdrops[shape]===backdrop)delete backdrops[shape];
  },{once:true});
  const ctx=backdrop.getContext('2d');ctx.scale(scale,scale);ctx.translate(72,32);pitch(ctx,shape);backdrops[shape]=backdrop;
 }
 c.drawImage(backdrop,-72,-32,W+144,H+64);
}
function draw(canvas,m,{selected=-1,shot=null,rotate=false,celebration=null,visible=null,effects=null,occasion='',spot21=false}={}){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const d=Math.min(devicePixelRatio||1,2),cw=Math.round(rect.width*d),ch=Math.round(rect.height*d);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 const c=canvas.getContext('2d');const dir=spot21&&m.turn===1?-1:1,mid=spot21?(m.turn===1?150:W-150):W/2;
 const vw=spot21?440:W+144,vh=spot21?320:H+36,scale=Math.min(cw/(rotate?vh:vw),ch/(rotate?vw:vh));
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#102637';c.fillRect(0,0,cw,ch);c.translate(cw/2,ch/2);c.scale(scale,scale);if(rotate)c.rotate(-dir*Math.PI/2);c.translate(-mid,-H/2);
 const bodies=celebration?.board||m.board;
 const rules=m.replayRules??(m.series?.stage==='rolling'?m.series.rules13??4:
  m.phase==='rolling'?m.currentShot?.rules??m.rules13??4:modCorePhysics.RULES);
 const shape=rules>=10?10:rules>=8?8:rules===4?4:0;
 drawPitch(c,shape);if(celebration)celebrationFrame(c,celebration);scarves(c,m.teams.map(supporterColor),performance.now(),quietMotion(),celebration?.side,occasion);bodies.slice(0,10).forEach((b,i)=>{if(!b.off21&&(!visible||visible.includes(i)))drawDisc(c,b,m.teams[b.side],b.side,selected===i,b.side===m.turn,rotate?dir:0)});
 // A nearby disc should not hide the requested direction. Keep the ball on top.
 guide(c,m,shot);ball(c,bodies[10],m.ballRotation??ballPose(canvas,bodies[10]));if(!quietMotion())effects?.paint(c);
 return e=>{
  // Invert the actual backing-store transform, including pixel rounding.
  // This also works for dialogs with letterboxing and for either penalty side.
  const box=canvas.getBoundingClientRect();
  if(!box.width||!box.height)return null;
  const dx=((e.clientX-box.left)/box.width-.5)*cw/scale,dy=((e.clientY-box.top)/box.height-.5)*ch/scale;
  return rotate?{x:mid-dy*dir,y:H/2+dx*dir}:{x:mid+dx,y:H/2+dy};
 };
}

return {draw,ballRotations};
})();
