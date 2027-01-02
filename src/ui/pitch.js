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
// The pitch is cached per ruleset and stand allocation. Texture uses its
// own fixed sequence, independent of the teams, simulation or live clock.
function turf346(c,shape){
 c.save();railPath21(c,0,shape);c.clip();
 const grass=c.createRadialGradient(W*.44,H*.4,H*.08,W*.46,H*.5,W*.58);
 grass.addColorStop(0,'#2d914f');grass.addColorStop(.58,'#187647');grass.addColorStop(1,'#0b4a36');
 c.fillStyle=grass;c.fillRect(0,0,W,H);
 for(let i=0;i<12;i++){
  const x=i*W/12;
  const strip=c.createLinearGradient(x,0,x+W/12,H*.04);
  strip.addColorStop(0,i%2?'#0c321519':'#c6f77319');strip.addColorStop(1,i%2?'#092f1610':'#bdf8880f');
  c.fillStyle=strip;c.fillRect(x,0,W/12,H);
 }
 let grain=48931;const sample=()=>{grain=(Math.imul(grain,1664525)+1013904223)>>>0;return grain/4294967296};
 for(const tint of ['#031c1b16','#ebff9e14']){
  c.fillStyle=tint;
  for(let i=0;i<21000;i++)c.fillRect(sample()*W,sample()*H,.8+sample()*2.2,.7+sample()*.8);
 }
 c.lineWidth=7;c.strokeStyle='#071d2242';railPath21(c,3,shape);c.stroke();
 c.restore();
 const rail=c.createLinearGradient(0,0,0,H);
 rail.addColorStop(0,'#a4bdbe');rail.addColorStop(.06,'#57787a');rail.addColorStop(.78,'#34565f');rail.addColorStop(1,'#142d37');
 c.lineWidth=5;c.strokeStyle=rail;railPath21(c,-2.5,shape);c.stroke();
 c.lineWidth=2.2;c.strokeStyle='#efffebce';railPath21(c,1.1,shape);c.stroke();
 line(c,W/2,1,W/2,H-1);circle(c,W/2,H/2,65);c.stroke();
 c.fillStyle='#f0ffeb';circle(c,W/2,H/2,2.4);c.fill();
}
function goal346(c,x,shape){
 const {POST}=modCorePhysics,dir=x? -1:1,mid=H/2;
 const net=shape>=10?GOAL-POST:GOAL,postX=shape? -POST:0;
 c.save();c.translate(x,mid);c.scale(dir,1);
 // Frame and side walls sit outside the legal net. Leave a single thin
 // painted goal line at x = 0, not a second rail across the goal mouth.
 c.lineWidth=2.1;c.strokeStyle='#efffebce';
 for(const [depth,half] of [[112,132],[39,65]]){
  c.beginPath();c.moveTo(1,-half);c.lineTo(depth,-half);c.lineTo(depth,half);c.lineTo(1,half);c.stroke();
 }
 const arc=Math.acos((112-85)/50);
 c.beginPath();c.arc(85,0,50,-arc,arc);c.stroke();
 c.fillStyle='#edfbe9';circle(c,85,0,2.4);c.fill();
 const mesh=c.createLinearGradient(0,0,-DEPTH,0);
 mesh.addColorStop(0,'#356356');mesh.addColorStop(.35,'#193d42');mesh.addColorStop(1,'#0b222e');
 c.fillStyle=mesh;c.fillRect(-DEPTH,-net,DEPTH,2*net);
 c.save();c.beginPath();c.rect(-DEPTH,-net,DEPTH,2*net);c.clip();
 c.strokeStyle='#d3eded88';c.lineWidth=1.15;
 c.beginPath();
 for(let i=-net-DEPTH;i<=net;i+=13){
  c.moveTo(-DEPTH,i);c.lineTo(0,i+DEPTH);
  c.moveTo(0,i);c.lineTo(-DEPTH,i+DEPTH);
 }
 c.stroke();c.restore();
 // The painted line follows the exact legal rectangle. Draw the posts
 // in world coordinates too, so both sides share the same light source.
 c.restore();
 c.save();
 c.strokeStyle='#f9fff8cc';c.lineWidth=1.6;c.strokeRect(x,mid-net,-dir*DEPTH,2*net);
 c.lineWidth=3.4;c.strokeStyle='#d3e1e3';c.lineJoin='round';
 const px=x+dir*postX,back=x-dir*(DEPTH+1.7);
 c.beginPath();c.moveTo(px,mid-net-1.7);c.lineTo(back,mid-net-1.7);
 c.lineTo(back,mid+net+1.7);c.lineTo(px,mid+net+1.7);c.stroke();
 for(const y of [mid-GOAL,mid+GOAL]){
  const cap=c.createRadialGradient(px-1,y-1,0,px,y,POST);
  cap.addColorStop(0,'#ffffff');cap.addColorStop(.7,'#fff6df');cap.addColorStop(1,'#c4b799');
  c.fillStyle=cap;circle(c,px,y,POST);c.fill();
 }
 c.restore();
}
function pitch(c,shape,crowd){
 c.fillStyle='#071a27';c.fillRect(-72,-32,W+144,H+64);
 stands(c,crowd);turf346(c,shape);
 for(const x of [0,W])goal346(c,x,shape);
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
 c.lineWidth=.76;c.strokeStyle='#526773';c.stroke();
 c.fillStyle='#0b1c2b';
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
 pattern(c,r,quietMotion()?upright:q);
 const gleam=c.createRadialGradient(-r*.34,-r*.42,0,-r*.27,-r*.32,r*.66);
 gleam.addColorStop(0,'#ffffff80');gleam.addColorStop(1,'#ffffff00');
 c.fillStyle=gleam;c.fillRect(-r,-r,r*2,r*2);c.restore();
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
function drawPitch(c,shape,crowd){
 let backdrop=backdrops[shape];
 if(!backdrop||backdrop.crowd!==crowd){
  const scale=2;backdrop=document.createElement('canvas');backdrop.width=(W+144)*scale;backdrop.height=(H+64)*scale;
  // Na grafisch herstel is het canvas nog geldig, maar zijn de pixels weg.
  backdrop.addEventListener('contextlost',()=>{
   if(backdrops[shape]===backdrop)delete backdrops[shape];
  },{once:true});
  const ctx=backdrop.getContext('2d');ctx.scale(scale,scale);ctx.translate(72,32);pitch(ctx,shape,crowd);backdrop.crowd=crowd;backdrops[shape]=backdrop;
 }
 c.drawImage(backdrop,-72,-32,W+144,H+64);
}
// Draw only the portion already played. Keep the line behind the discs,
// trace every bounce and fade in groups instead of stroking every sample.
function replayTrail(c,{frames,step,all,striker}){
 if(striker!=null){
  c.save();c.lineCap='round';c.lineJoin='round';c.setLineDash([6,8]);
  c.lineWidth=4;c.strokeStyle='#e2f7ff';c.beginPath();
  for(const v of frames){
   if(v.step>step)break;
   const player=v.board[striker];
   c.lineTo(player.x,player.y);
  }
  c.stroke();c.restore();
 }
 const length=modCorePhysics.HZ*1.5;
 const begin=all?0:Math.max(0,step-length);
 c.save();c.lineJoin='round';c.lineCap='round';
 let prev,band=-1;
 function stroke(){
  if(band<0)return;
  c.globalAlpha=all?.87:.08+.82*(band+1)/8;
  c.lineWidth=7;c.strokeStyle='#123942';c.stroke();
  c.lineWidth=3.5;c.strokeStyle='#fff4a8';c.stroke();
 }
 for(const v of frames){
  if(v.step>step)break;
  const ball=v.board[10];
  if(prev&&v.step>=begin&&(ball.x!==prev.x||ball.y!==prev.y)){
   const next=all?7:Math.max(0,7-Math.floor((step-v.step)*8/length));
   if(next!==band){stroke();band=next;c.beginPath();c.moveTo(prev.x,prev.y)}
   c.lineTo(ball.x,ball.y);
  }
  prev=ball;
 }
 stroke();c.restore();
}
function draw(canvas,m,{selected=-1,shot=null,rotate=false,celebration=null,visible=null,effects=null,occasion='',spot21=false,crowd}={}){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const d=Math.min(devicePixelRatio||1,2),cw=Math.round(rect.width*d),ch=Math.round(rect.height*d);
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 const c=canvas.getContext('2d');const dir=spot21&&m.turn===1?-1:1,mid=spot21?(m.turn===1?150:W-150):W/2;
 const vw=spot21?440:W+144,vh=spot21?320:H+36,scale=Math.min(cw/(rotate?vh:vw),ch/(rotate?vw:vh));
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#071a27';c.fillRect(0,0,cw,ch);c.translate(cw/2,ch/2);c.scale(scale,scale);if(rotate)c.rotate(-dir*Math.PI/2);c.translate(-mid,-H/2);
 const bodies=celebration?.board||m.board;
 const rules=m.replayRules??(m.series?.stage==='rolling'?m.series.rules13??4:
  m.phase==='rolling'?m.currentShot?.rules??m.rules13??4:modCorePhysics.RULES);
 const shape=rules>=10?10:rules>=8?8:rules===4?4:0;
 drawPitch(c,shape,crowd);if(m.path49)replayTrail(c,m.path49);if(celebration&&!quietMotion())celebrationFrame(c,celebration,crowd);scarves(c,m.teams.map(supporterColor),performance.now(),quietMotion(),celebration?.side,occasion,crowd);bodies.slice(0,10).forEach((b,i)=>{if(!b.off21&&(!visible||visible.includes(i)))drawDisc(c,b,m.teams[b.side],b.side,selected===i,b.side===m.turn,rotate?dir:0)});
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

return {draw,ballRotations,replayTrail};
})();
