// ui/stadium.js
const modUiStadium=(()=>{
// The stands use only the existing 18-unit margin beyond each touchline.
const {W,H,GOAL,DEPTH}=modCorePhysics;
const fans=[];
let pattern=8147;
function sample(){pattern=(Math.imul(pattern,1664525)+1013904223)>>>0;return pattern/4294967296}
const jerseys=['#86b0a7','#b2a46e','#708a9c','#967969','#9da8ba','#829784'];
for(const sign of [-1,1])for(let row=0;row<2;row++)for(let seat=0;seat<82;seat++){
 if(sample()<.09||seat%21===0)continue;
 fans.push({x:9+seat*10+(row?3:0)+sample()*1.7,y:sign<0?-7-row*6:H+7+row*6,sign,
  shirt:jerseys[Math.floor(sample()*jerseys.length)],skin:sample()<.47?'#c29878':'#99765e',phase:sample()*6});
}
function person(c,f,lift,shirt=f.shirt){
 const y=f.y+f.sign*lift;
 c.fillStyle=shirt;c.fillRect(f.x-2.7,y-1.6,5.4,3);
 c.fillStyle=f.skin;c.beginPath();c.arc(f.x,y+f.sign*1.6,1.45,0,Math.PI*2);c.fill();
 if(lift>.6){c.strokeStyle=shirt;c.lineWidth=1.25;c.beginPath();for(const d of [-1,1]){c.moveTo(f.x+d*2,y);c.lineTo(f.x+d*3.5,y-f.sign*lift*1.6)}c.stroke()}
}
function stands(c){
 for(const y of [-17,H+3]){c.fillStyle='#192e38';c.fillRect(0,y,W,14)}
 for(const fan of fans)person(c,fan,0);
}
function scarves(c,colors,time,quiet=false,goalSide=-1,occasion=''){
 // Sparse scarf rows use the margin already painted in the pitch backdrop.
 const beat=quiet?0:Math.floor(time/160)*.16;
 for(let i=0;i<fans.length;i+=7){
  const fan=fans[i],block=Math.floor(fan.x/105),side=(block<5?0:1);
  const lift=quiet?0:(1+Math.sin(beat*(side===goalSide?8:1.55)+fan.phase))*(side===goalSide?2.3:.52);
  person(c,fan,lift,colors[side]);
  if(occasion&&i%42===0){
   const y=fan.y+fan.sign*4;c.fillStyle='#c9d6c6';c.fillRect(fan.x,y-3,1,7);
   c.fillStyle=colors[side];c.beginPath();c.moveTo(fan.x+1,y-3);c.lineTo(fan.x+8,y-2+Math.sin(beat+fan.phase));c.lineTo(fan.x+1,y+1);c.fill();
  }
  if(i%21===0){
   c.fillStyle=colors[side];c.fillRect(fan.x-5,fan.y+fan.sign*(3+lift),10,2.4);
  }
 }
}
function celebrationFrame(c,e){
 if(e.quiet)return;
 const t=e.elapsed/1000,direction=e.side===0?1:-1,goal=e.side===0?W:0;
 c.save();
 for(const y of [-17,H+3]){c.fillStyle='#192e38';c.fillRect(0,y,W,14)}
 for(const f of fans){
  const dist=Math.abs(goal-f.x)/W;
  const phase=t-dist*.42,amplitude=phase>0?Math.max(0,1.4-phase)*1.6:0;
  person(c,f,amplitude*(.55+.45*Math.sin(phase*14+f.phase)));
 }
 // Restrict the shimmer to the scored-in net. The goal frame and the pitch keep their size.
 const wave=Math.exp(-4.3*t)*Math.sin(t*21),top=H/2-GOAL,bottom=H/2+GOAL;
 c.beginPath();c.rect(Math.min(goal,goal+direction*DEPTH),top,DEPTH,2*GOAL);c.clip();
 c.strokeStyle='rgba(228,248,237,'+Math.max(0,.64-t*.6)+')';c.lineWidth=1.25;
 for(let y=top+7;y<bottom;y+=10){
  const bulge=wave*12*Math.exp(-Math.abs(y-e.impact)/42);
  c.beginPath();c.moveTo(goal,y);c.quadraticCurveTo(goal+direction*DEPTH*.6,y+bulge,goal+direction*DEPTH,y);c.stroke();
 }
 c.restore();
}

return {celebrationFrame,scarves,stands};
})();
