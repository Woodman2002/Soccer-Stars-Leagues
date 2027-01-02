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
// Each figure represents a share of the open seats. Rank the locations
// once, independently of any match randomness. A larger attendance fills
// more seats, including on a replay of the current goal.
const seats49=fans.map(f=>({...f,ticket:sample()})).sort((a,b)=>a.ticket-b.ticket);
const neutral49=fans.map(f=>({...f,side:f.x<525?0:1}));
function standPlan49(seats){
 if(!Number.isFinite(seats?.attendance))return neutral49;
 const {capacity,attendance,away}=seats;
 if(attendance<=0||capacity===0)return [];
 if(!(capacity>0))return neutral49;
 const count=Math.max(1,Math.round(seats49.length*Math.min(1,attendance/capacity)));
 const occupied=seats49.slice(0,count).sort((a,b)=>a.x-b.x);
 if(!Number.isFinite(away))return occupied.map(f=>({...f,side:f.x<525?0:1}));
 const visitors=Math.max(0,Math.min(count,Math.round(count*away/attendance)));
 return occupied.map((f,i)=>({...f,side:i<count-visitors?0:1}));
}
function person(c,f,lift,shirt=f.shirt){
 const y=f.y+f.sign*lift;
 c.fillStyle=shirt;c.fillRect(f.x-2.7,y-1.6,5.4,3);
 c.fillStyle=f.skin;c.beginPath();c.arc(f.x,y+f.sign*1.6,1.45,0,Math.PI*2);c.fill();
 if(lift>.6){c.strokeStyle=shirt;c.lineWidth=1.25;c.beginPath();for(const d of [-1,1]){c.moveTo(f.x+d*2,y);c.lineTo(f.x+d*3.5,y-f.sign*lift*1.6)}c.stroke()}
}
function stands(c,crowd=neutral49){
 for(const y of [-17,H+3]){c.fillStyle='#192e38';c.fillRect(0,y,W,14)}
 for(const fan of crowd)person(c,fan,0);
}
function scarves(c,colors,time,quiet=false,goalSide=-1,occasion='',crowd=neutral49){
 // Sparse scarf rows use the margin already painted in the pitch backdrop.
 const beat=quiet?0:Math.floor(time/160)*.16;
 for(let i=0;i<crowd.length;i++){
  const fan=crowd[i],side=fan.side;
  if(i%7!==0&&crowd[i-1]?.side===side)continue;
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
function celebrationFrame(c,e,crowd=neutral49){
 if(e.quiet)return;
 const t=e.elapsed/1000,direction=e.side===0?1:-1,goal=e.side===0?W:0;
 c.save();
 for(const y of [-17,H+3]){c.fillStyle='#192e38';c.fillRect(0,y,W,14)}
 for(const f of crowd){
  const dist=Math.abs(goal-f.x)/W;
  const phase=t-dist*.42,amplitude=f.side===e.side&&phase>0?Math.max(0,1.4-phase)*1.6:0;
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

return {celebrationFrame,scarves,stands,standPlan49};
})();
