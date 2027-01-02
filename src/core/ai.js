// core/ai.js
const modCoreAi=(()=>{
const {automateSeries}=modCorePenalties;
const {boundary,preparation,ensureClock,turnLimit}=modCoreClock;
const {gamePlan}=modCoreStrategy;
const {W,H,R,BALL,DEPTH,GOAL,cloneBoard,launch,settle,restoreDiscs}=modCorePhysics;
const {powerLimit,releaseAngle,angleIncrement}=modCorePlayers;
const {active,autoSub,shoot,tick,resumeHalf,advanceAim}=modCoreMatch;
const {clamp}=modCoreRandom;
const {minPower}=modCoreExecution;
const dist=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y;return Math.sqrt(dx*dx+dy*dy)};
function distanceToSegment(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
 const u=p.x-a.x-dx*t,v=p.y-a.y-dy*t;return Math.sqrt(u*u+v*v);
}
function surface(board,side,plan,weights){
 const ball=board[10],sign=side?-1:1,goal={x:side?0:W,y:H/2},own={x:W-goal.x,y:H/2};
 const forward=(ball.x-W/2)*sign/W, central=1-Math.abs(ball.y-H/2)/(H/2);
 let ours=Infinity,theirs=Infinity,cover=0,danger=0,attack=0;
 for(let i=0;i<10;i++){
  const p=board[i],d=dist(p,ball);if(p.off21)continue;
  if(p.side===side){
   ours=Math.min(ours,d);
   if((p.x-ball.x)*sign<0)cover=Math.max(cover,1-clamp(distanceToSegment(p,ball,own)/95,0,1));
   else attack+= (1-Math.min(1,d/350))*.2;
  }else{
   theirs=Math.min(theirs,d);
   const dx=ball.x-p.x,dy=ball.y-p.y;
   if(dx*sign<0&&Math.abs(dx)>5){
    const y=ball.y+(own.x-ball.x)*dy/dx;
    if(Math.abs(y-H/2)<GOAL)danger=Math.max(danger,1-clamp(d/660,0,.92));
   }
  }
 }
 // The opponent moves next. A distant ball at the rail is only valuable
 // when it is on the attacking end and difficult for them to reach.
 // Evaluate the visible fraction of the goal, including both posts. A single
 // central defender cannot cover a wide angle close to the goal.
 let lanes=0,ready=0,straight=0;
 for(const f of [-.78,-.39,0,.39,.78]){
  const target=throughMouth(ball,own.x,H/2+GOAL*f);if(!target)continue;
  let clearance=1;
  for(let i=side*5;i<side*5+5;i++)if(!board[i].off21)clearance=Math.min(clearance,clamp((distanceToSegment(board[i],ball,target)-BALL-board[i].r+5)/18,0,1));
  lanes+=clearance/5;
  // A clear path for the ball only matters if a rival can get behind it.
  if(clearance>.1){
   const reach=dist(ball,target)||1,ux=(target.x-ball.x)/reach,uy=(target.y-ball.y)/reach;
   const ghost={x:ball.x-ux*(board[0].r+BALL),y:ball.y-uy*(board[0].r+BALL)};
   for(let j=(1-side)*5;j<(1-side)*5+5;j++){
    if(board[j].off21)continue;const opp=board[j],d=dist(opp,ghost)||1;
    const line=((ghost.x-opp.x)*ux+(ghost.y-opp.y)*uy)/d;
    if(line<.46||d>plan.ranges[j]+2)continue;
    const open=1-clamp(blockers(board,opp,ghost,j,opp.r*2)*2.5,0,1);
    straight=Math.max(straight,open*clearance*line**2*clamp(1.35-(d+reach*.46)/(plan.ranges[j]||1),0,1)*(j===plan.mark?1+.24*plan.repeated:1));
   }
  }
 }
 for(let i=side*5;i<side*5+5;i++){
  if(board[i].off21)continue;const p=board[i],length=dist(ball,p)||1;
  if((ball.x-p.x)*sign<0||length>370)continue;
  const alignment=((goal.x-ball.x)*(ball.x-p.x)+(goal.y-ball.y)*(ball.y-p.y))/(dist(goal,ball)*length||1);
  const value=Math.max(0,alignment)*(1-length/410)*clamp((plan.ranges[i]+p.r+BALL-length)/120,0,1);
  if(value>ready){
   // A good angle behind the ball is only useful when a disc can reach
   // it. Count the unblocked route, not the name of the intended action.
   const path=blockers(board,p,ball,i,p.r*2);
   ready=Math.max(ready,value*clamp(1-2*path,0,1));
  }
 }
 const free=window19(board,side);
 const access=clamp(forward+.5,0,1)*free*(.3+.7*ready);
 const exposure=lanes*clamp(.53-forward,0,1)*clamp(1.25-theirs/450,0,1);
 const secure=clamp((theirs-ours+65)/180,0,1);
 const corner=(1-central)*clamp(forward*2,0,1)*secure;
 return access*(35+plan.stalled*16+plan.block*18+plan.chase*16)+ready*plan.press*12-straight*(116-68*plan.buildup+plan.protect*85-plan.chase*45)-exposure*(58+plan.protect*34+plan.stress*30+plan.banks*12)+ready*(12+24*plan.buildup+plan.stalled*14)+forward*(96+68*plan.buildup+plan.pressure*36)+central*forward*(28+plan.chase*22)
  +(theirs-ours)*(.040+plan.protect*.035)+cover*(weights.cover+11+plan.hard*10-16*plan.buildup+plan.protect*34)
  +attack*(14+30*plan.buildup+plan.chase*18)-danger*(.25+.75*lanes)*(weights.danger+plan.protect*45)+corner*(10+plan.protect*105);
}
// Common tactical evaluation, before game-plan adjustments. These scores
// compare opportunities on the visible board, independently of the result.
const defaultWeights={
 cover:17,   // reward a defended line back to goal
 danger:48,  // cost of giving away an open attacking lane
 reply:.48   // discount a projected (uncertain) counter-move
};
// Closed-form stopping distance for the moving disc. Discrete physics
// remains authoritative. This inverse is only for proposing plausible power.
const rollingRange=modCorePhysics.rollDistance;
// Eight bisections yield a 1/256 interval. Reuse the same range
// thresholds across the full decision tree for the same launch speed.
const ranges20=new Map();
function approachPower(distance,speed){
 if(!(speed>0))return 1; // No velocity available, avoid 0/0 on a projected reply.
 let table=ranges20.get(speed);
 if(!table){
  if(ranges20.size>=64)ranges20.clear();
  ranges20.set(speed,table=new Float64Array(256));
 }
 let lo=0,hi=256;
 for(let i=0;i<8;i++){
  const v=(lo+hi)/2,range=table[v]||=rollingRange(speed*v/256);
  if(range<distance)lo=v;else hi=v;
 }
 // Even a few percent can carry a powerful disc past a nearby ball.
 // Only the shared release limit applies to a short approach.
 return clamp(hi/256,minPower,1);
}
// Invert free rolling on each side of an impact separately. The remaining
// range of the disc at contact plus its run-up gives the initial range.
// This only proposes an input. Every candidate still goes through settle().
function contactPower(run,travel,transfer,speed){
 if(!(transfer>0)||!(speed>0))return 1;
 let lo=0,hi=speed*transfer;
 if(modCorePhysics.rollDistance(hi,true)<travel)return 1;
 for(let j=0;j<9;j++){
  const mid=(lo+hi)/2;
  if(modCorePhysics.rollDistance(mid,true)<travel)lo=mid;else hi=mid;
 }
 return approachPower(run+rollingRange(hi/transfer),speed);
}
// Enumerate only legal release angles inside the visible contact arc.
// A channel between markers need not line up with a predefined goal target.
// Evaluate clearance before spending simulations on an actual shot.
function directLines(b,i,player,side,range,offer,spread){
 const d=b[i],ball=b[10],sign=side?-1:1,gx=side?0:W;
 const dx=ball.x-d.x,dy=ball.y-d.y,r=d.r+BALL,delta=gx+sign*BALL-ball.x;
 const step=angleIncrement(player),speed=powerLimit(player);
 const len=Math.hypot(dx,dy),base=Math.atan2(dy,dx);
 const arc=Math.asin(Math.min(1,r/len));
 const lo=Math.ceil((base-arc)/step),hi=Math.floor((base+arc)/step);
 let best=null,margin=-Infinity;
 if(!(len>0&&speed>0&&sign*delta>0))return;
 for(let k=lo;k<=hi;k++){
  const angle=k*step,ux=Math.cos(angle),uy=Math.sin(angle);
  const cross=dx*uy-dy*ux,along=dx*ux+dy*uy;
  if(along<=0||Math.abs(cross)>=r)continue;
  const run=Math.max(0,along-Math.sqrt(r*r-cross*cross));
  if(run>range)continue;
  const nx=(dx-run*ux)/r,ny=(dy-run*uy)/r;
  if(nx*sign<=0)continue;
  const travel=delta/nx,end=throughMouth(ball,gx,ball.y+travel*ny);
  if(!end)continue;
  const hit={x:d.x+run*ux,y:d.y+run*uy};
  // Measure the actual room on both legs. Include posts and teammates.
  // Allow for error amplification on long or very oblique shots.
  const normal=ux*nx+uy*ny;
  if(!(normal>0))continue;
  const magnify=1+travel/(r*normal);
  let room=Infinity;
  for(const post of [-1,1]){
   const gap=distanceToSegment({x:gx+sign*modCorePhysics.POST,y:H/2+post*GOAL},ball,end)-BALL-modCorePhysics.POST;
   room=Math.min(room,gap/magnify);
  }
  for(let j=0;j<10&&room>0;j++){
   const q=b[j];if(j===i||q.off21)continue;
   const enter=distanceToSegment(q,d,hit)-d.r-q.r;
   const exit=distanceToSegment(q,ball,end)-q.r-BALL;
   const distance=Math.min(travel,dist(ball,q));
   room=Math.min(room,enter,exit/(1+distance/(r*normal)));
  }
  if(!(room>0))continue;
  const transfer=modCorePhysics.BALL_IMPACT*d.m/(d.m+ball.m)*normal;
  const power=contactPower(run,travel+2*BALL,transfer,speed);
  if(power===1){
   // A predicted straight path must retain enough speed to cross the line.
   const remaining=range-run;
   if(remaining<=0)continue;
   let low=0,high=speed;
   for(let j=0;j<9;j++){
    const mid=(low+high)/2;
    if(rollingRange(mid)<remaining)low=mid;else high=mid;
   }
   if(modCorePhysics.rollDistance(high*transfer,true)<travel)continue;
  }
  const score=Math.min(room,2*spread)-power;
  if(score>margin){margin=score;best={slot:i,angle,power,type:'doel'}}
 }
 if(best){offer(best);if(best.power<.96)offer({...best,power:1})}
}
// Plan with public, current capacities. Cache only for the lifetime of a
// decision. Projected replies do not know future fitness losses or injuries.
function positionPlan(m,s){
 const plan=gamePlan(m,s);
 plan.ranges=m.board.slice(0,10).map((b,j)=>b.off21?0:rollingRange(powerLimit(active(m,j))));
 return plan;
}
// Fraction of the mouth a rolling ball can pass through. Include both teams:
// knocking a marker aside is worthless if our own disc plugs the same gap.
// A sightline ends when the whole ball has crossed. At a sharp angle
// the end wall or the round post may block a seemingly open part of the net.
function throughMouth(ball,gx,y){
 const sign=gx===0?-1:1,dx=(gx-ball.x)*sign+BALL,dy=y-ball.y;
 if(dx<=0)return null;
 const at=ball.y+Math.max(0,1-2*BALL/dx)*dy;
 if(Math.abs(at-H/2)>=GOAL)return null;
 const end={x:gx+sign*BALL,y};
 const postY=H/2+(dy<0?GOAL:-GOAL);
 if(distanceToSegment({x:gx+sign*modCorePhysics.POST,y:postY},ball,end)<BALL+modCorePhysics.POST)return null;
 return end;
}
function window19(board,side){
 const ball=board[10],gx=side?0:W;
 let opening=0;
 for(let f=-2;f<=2;f++){
  const dst=throughMouth(ball,gx,H/2+GOAL*.39*f);if(!dst)continue;
  let clear=1;
  for(let j=0;j<10;j++){
   const d=board[j];if(d.off21||(gx-ball.x)*(d.x-ball.x)<0)continue;
   clear=Math.min(clear,clamp((distanceToSegment(d,ball,dst)-d.r-BALL+4)/13,0,1));
   if(!clear)break;
  }
  opening+=clear;
 }
 return opening/5;
}
// Seek a playable contact on a defender in a scoring lane, or on an
// attacker lined up with our goal. A thin collision can open a lane without
// replacing the defender by the moving disc. The final board decides.
function challenges(m,board,s,i,plan,add){
 const ball=board[10],b=board[i],gx=s?0:W,ox=W-gx,sign=s?-1:1;
 const r=b.r,speed=powerLimit(active(m,i));
 for(let j=(1-s)*5;j<(1-s)*5+5;j++){
  const d=board[j];if(d.off21)continue;
  const length=dist(b,d),gap=dist(ball,d);
  if(length>plan.ranges[i]+r*2)continue;
  const ahead=sign*(d.x-ball.x);
  const shield=ahead>0&&distanceToSegment(d,ball,{x:gx,y:H/2})<r+BALL+GOAL*clamp(ahead/Math.max(1,Math.abs(gx-ball.x)),0,1);
  const threat=ahead>-r&&gap<plan.ranges[j]+r+BALL&&
   (distanceToSegment(ball,d,{x:ox,y:H/2})<2*r+GOAL*.55||j===plan.mark);
  if(!shield&&!threat)continue;
  const angle=Math.atan2(d.y-b.y,d.x-b.x);
  for(const delta of shield?[0,-.52,.52,-.86,.86]:[-.86,.86,0]){
   const target={x:d.x-(d.r+r-.4)*Math.cos(angle+delta),y:d.y-(d.r+r-.4)*Math.sin(angle+delta)};
   const length=dist(b,target);
   const cost=blockersExcept(board,b,target,i,j,r*2)*28;
   const rank=12+length*.035+cost-(j===plan.mark?plan.repeated*6:0)-(shield?plan.block*6+plan.stalled*5:plan.protect*4);
   const extra=(delta?142:88)*d.m/b.m;
   add(target,approachPower(length+extra,speed),rank,shield?'blok openbreken':'dreiging wegnemen');
   if(delta||shield)add(target,1,rank+4,'schijf wegspelen');
  }
 }
}
function blockersExcept(board,start,end,i,except,radius){
 let cost=0;
 for(let j=0;j<10;j++){
  if(j===i||j===except||board[j].off21)continue;
  const clearance=distanceToSegment(board[j],start,end);
  if(clearance<radius)cost+=1-clearance/radius;
 }
 return cost;
}
// Work backwards from the far post through two opposite rails. Only use
// restitution to propose a direction. The real integrator checks the path.
function railTargets(ball,gx,r){
 const targets=[];
 for(const sign of [-1,1]){
  const rail=sign<0?BALL:H-BALL,second=H-rail;
  let e1=.72,e2=.76,y;
  for(let k=0;k<4;k++){
   y=rail+((rail-second)+(H/2-second)/e2)/e1;
   const dy2=(y-ball.y)**2,dx2=(gx-ball.x)**2;
   e1=.84-.35*dy2/Math.max(1,dx2+dy2);
   e2=.84-.35*e1*e1*dy2/Math.max(1,dx2+e1*e1*dy2);
  }
  const len=Math.hypot(gx-ball.x,y-ball.y)||1;
  targets.push({x:ball.x-(r+BALL-.2)*(gx-ball.x)/len,y:ball.y-(r+BALL-.2)*(y-ball.y)/len});
 }
 return targets;
}
function blockers(board,start,end,ignore,radius){return blockersExcept(board,start,end,ignore,-1,radius)}
const nearAttackingRail=(ball,gx)=>Math.min(ball.y,H-ball.y)<68&&Math.abs(gx-ball.x)<W*.44;
function moveKey(a){
 return (a.slot*10000000+Math.round(a.angle*1e6))*10001+Math.round(a.power*1e4);
}
function candidates(m,board,s,level,plan=positionPlan(m,s),deep=true){
 const R=board[s*5].r,ball=board[10],gx=s?0:W,ox=W-gx;
 const moves=[],rails=deep?railTargets(ball,gx,R):[];
 for(let i=s*5;i<s*5+5;i++){
  if(board[i].off21)continue;const b=board[i],p=active(m,i),speed=powerLimit(p),toBall=dist(b,ball);
  if(!(speed>0)&&m.on[s].some(i=>{
   const other=m.teams[s].roster[i];return !other.out21&&other.fit>0;
  }))continue;
  const range=rollingRange(speed);
  const add=(target,power,rank,type)=>{
   // A shortfall in physical range can still leave a useful shape, but
   // avoid spending all trials on different cuts one disc cannot reach.
   rank+=Math.max(0,dist(b,target)-range-2)*.22;
   const angle=releaseAngle(p,Math.atan2(target.y-b.y,target.x-b.x));
   moves.push({slot:i,angle,power:clamp(power,minPower,1),rank,type});
  };
  if(!m.decider){
   challenges(m,board,s,i,plan,add);
   for(const g of rails){
    const d=dist(b,g)||1,alignment=((g.x-b.x)*(ball.x-g.x)+(g.y-b.y)*(ball.y-g.y))/(d*(R+BALL));
    if(alignment>.26)add(g,1,16+d*.034+(1-alignment)*24+blockers(board,b,g,i,2*R)*32,'dubbele band');
   }
   if(toBall<range+R+BALL){
    // Roll just through contact, even from a nearly touching position.
    const d=Math.max(0,toBall-R-BALL);
    add(ball,approachPower(d+6,speed),12+d*.04+blockers(board,b,ball,i,2*R)*30,'zachte tik');
   }
  }
  for(const fraction of deep?[0,-.8,.8,-.4,.4]:[0,-.7,.7]){
   const destination={x:gx,y:H/2+fraction*GOAL};
   for(const wall of [0,-1,1]){
    if(wall&&fraction!==0)continue;
    const rail=wall<0?BALL:H-BALL;
    // The rolling ball retains horizontal speed at the long rail. Its
    // normal component loses energy, so the bank point is asymmetric.
    let targetY=destination.y;
    if(wall){
     let e=.84;
     for(let k=0;k<3;k++){
      targetY=rail+(rail-destination.y)/e;
      const normal=(targetY-ball.y)**2;
      e=.84-.35*normal/Math.max(1,(gx-ball.x)**2+normal);
     }
    }
    const dx=gx-ball.x,dy=targetY-ball.y,len=Math.hypot(dx,dy)||1;
    const ghost={x:ball.x-(R+BALL)*dx/len,y:ball.y-(R+BALL)*dy/len};
    const travel=dist(b,ghost)||1,align=((ghost.x-b.x)*dx+(ghost.y-b.y)*dy)/(travel*len);
    const bank=wall?{x:ball.x+dx*(rail-ball.y)/dy,y:rail}:destination;
    const obstruction=blockers(board,b,ghost,i,R*2)*38+
     (blockers(board,ball,bank,i,R+BALL)+(wall?blockers(board,bank,destination,i,R+BALL):0))*23;
    const rank=travel*.031+(1-align)*45+Math.abs(fraction)*1.5+obstruction+(wall?10-plan.stalled*6:0)-5*(plan.direct-.5);
    add(ghost,1,rank,wall?'bal via band':'doel');
    add(ghost,Math.max(.44,approachPower(travel+len*.48,speed)),rank+5,'controle');
    if(!wall&&fraction===0){
     for(const railY of [R,H-R])add({x:ghost.x,y:railY+(railY-ghost.y)/.84},1,rank+24,'schijf via band');
    }
   }
  }
  if(!m.decider&&toBall<330&&nearAttackingRail(ball,gx)){
   // Test going behind the last defender by way of the end of the rail.
   const inset=modCorePhysics.CORNER-(modCorePhysics.CORNER-BALL)*Math.SQRT1_2;
   const corner={x:gx+(s?1:-1)*inset,y:ball.y<H/2?inset:H-inset};
   const v=dist(ball,corner);
   if(v>8){
    const ux=(corner.x-ball.x)/v,uy=(corner.y-ball.y)/v;
    const ghost={x:ball.x-(R+BALL-1)*ux,y:ball.y-(R+BALL-1)*uy};
    const align=((ghost.x-b.x)*ux+(ghost.y-b.y)*uy)/(dist(b,ghost)||1);
    if(align>0)add(ghost,1,7+dist(b,ghost)*.029+(1-align)*30,'via de hoek');
   }
  }
  if(!m.decider){
   // Weight short, diagonal passes to either touchline by contact distance.
   for(const flank of [-1,1])for(const gain of [.42,.82]){
    const dx=(s?-1:1)*gain,dy=flank*Math.sqrt(1-gain*gain);
    const ghost={x:ball.x-dx*(R+BALL-1),y:ball.y-dy*(R+BALL-1)};
    const reach=dist(b,ghost)||1,align=((ghost.x-b.x)*dx+(ghost.y-b.y)*dy)/reach;
    if(align<.18)continue;
    const rank=10-6*plan.buildup+reach*.032+(1-align)*18+blockers(board,b,ghost,i,R*2)*26;
    add(ghost,approachPower(reach+44+40*gain,speed),rank,'breed leggen');
    add(ghost,approachPower(reach+125+75*plan.chase,speed),rank+2,'dieptepass');
   }
  }
  // Just outside the goal mouth a defender in front of the ball can
  // become an involuntary striker. Try stepping out across the lane, or
  // pushing the ball wide past the post. Test these as ordinary releases.
  if(!m.decider&&Math.abs(ball.x-ox)<2*GOAL&&Math.abs(ball.y-H/2)<GOAL+2*R&&toBall<range+R+BALL){
   const f=s?-1:1;
   if(toBall<2*R+BALL&&(b.x-ball.x)*f>0){
    for(const flank of [-1,1]){
     const escape={x:b.x-f*R,y:b.y+flank*3*R};
     add(escape,approachPower(dist(b,escape),speed),4+blockers(board,b,escape,i,2*R)*10,'loskomen bij doel');
    }
   }
   for(const flank of [-1,1])for(const forward of [.08,.48]){
    const across=flank*Math.sqrt(1-forward*forward);
    const ghost={x:ball.x-f*forward*(R+BALL-1),y:ball.y-across*(R+BALL-1)};
    const reach=dist(b,ghost)||1,alignment=((ghost.x-b.x)*f*forward+(ghost.y-b.y)*across)/reach;
    if(alignment<=.08)continue;
    const run=GOAL+2*R-flank*(ball.y-H/2);
    const impulse=modCorePhysics.BALL_IMPACT*b.m/(b.m+ball.m)*alignment;
    const rank=reach*.018+12*(1-alignment)+blockers(board,b,ghost,i,2*R)*26;
    add(ghost,contactPower(reach,run/Math.abs(across),impulse,speed),rank,'langs de paal ruimen');
   }
  }
  // A ball on our line can be swept sideways across the face of goal.
  // Limit these additional trials to a genuine emergency and a reachable disc.
  if(!m.decider&&Math.abs(ball.x-ox)<62&&Math.abs(ball.y-H/2)<GOAL+15&&toBall<250){
   const forward=s?-1:1;
   // Reflect a clearance off the back of our own net, allowing for restitution.
   const wallX=ox-forward*(DEPTH-R),half=GOAL-modCorePhysics.POST-R;
   for(const flank of [-1,0,1]){
    const targetX=ball.x-forward*(R+BALL-2)*(flank?.8:1);
    const targetY=ball.y+flank*(R+BALL-2)*.6;
    const reflected={x:wallX-(targetX-wallX)/.82,y:targetY};
    const hitY=b.y+(reflected.y-b.y)*(wallX-b.x)/(reflected.x-b.x||1);
    if(Math.abs(hitY-H/2)<half&&dist(b,reflected)<range)
     add(reflected,1,7+dist(b,reflected)*.05,'netkaats');
    // Unfold both walls. Each reflection damps its own normal component,
    // so the order depends on which wall is reached first. Ignore virtual
    // side contacts outside the net. A coach can recognise the same
    // rebound in a reply. The normal simulation tests the posts.
    if((targetX-wallX)*forward<0||Math.abs(targetY-H/2)>half)continue;
    for(const wing of [-1,1]){
     const wallY=H/2+wing*half;
     const both={x:reflected.x,y:wallY+(wallY-targetY)/.8};
     const t=(wallY-b.y)/(both.y-b.y);
     if(!(t>0&&t<1))continue;
     const at=(b.x+(both.x-b.x)*t-wallX)*forward;
     const depth=DEPTH-R-(at<0?-.82*at:at);
     if(depth<modCorePhysics.POST||dist(b,both)>range)continue;
     add(both,1,9+dist(b,both)*.05,'via zijnet');
    }
   }
   for(const flank of [-1,1])for(const fraction of [.03,.28,.66]){
    const across=Math.sqrt(1-fraction*fraction);
    const ghost={x:ball.x-forward*fraction*(R+BALL-1),y:ball.y-flank*across*(R+BALL-1)};
    const tangent=dist(b,ghost)||1,alignment=((ghost.x-b.x)*forward*fraction+(ghost.y-b.y)*flank*across)/tangent;
    if(alignment<=.06)continue;
    const rank=toBall*.022+(1-alignment)*12+blockers(board,b,ghost,i,R*2)*22;
    add(ghost,.68,rank,'doellijn ruimen');add(ghost,1,rank+.5,'doellijn ruimen');
   }
  }
  if(plan.protect>.16&&!m.decider){
   for(const y of [BALL+8,H-BALL-8]){
    const target={x:gx+(s?1:-1)*32,y},length=dist(ball,target)||1;
    const ghost={x:ball.x-(R+BALL-1)*(target.x-ball.x)/length,y:ball.y-(R+BALL-1)*(target.y-ball.y)/length};
    const travel=dist(b,ghost)||1,alignment=((ghost.x-b.x)*(target.x-ball.x)+(ghost.y-b.y)*(target.y-ball.y))/(travel*length);
    const rank=12+travel*.031+(1-alignment)*37+blockers(board,b,ghost,i,R*2)*28;
    add(ghost,approachPower(travel+length*.74,speed),rank,'hoek opzoeken');
   }
  }
  if(!m.decider){
   const sign=s?-1:1;
   // Intercept the most exposed angle without touching the ball, or move
   // behind it at a distance that leaves room for a subsequent strike.
   for(const flank of [-1,1]){
    const anchor={x:ox+sign*clamp(Math.abs(ball.x-ox)*.38,34,170),y:H/2+(ball.y-H/2)*.38+flank*GOAL*.39};
    const setup={x:clamp(ball.x-sign*105,R,W-R),y:clamp(ball.y+flank*62,R,H-R)};
    for(const [target,kind] of [[anchor,'schietlijn sluiten'],[setup,'aansluiten']]){
     const d=dist(b,target);if(d<28)continue;
     add(target,approachPower(d,speed),19+d*.032+blockers(board,b,target,i,R*2)*22,kind);
    }
   }
   for(let j=s*5;j<s*5+5;j++){
    const mate=board[j];if(j===i||mate.off21||(mate.x-ball.x)*sign<40)continue;
    const target={x:mate.x+sign*68,y:mate.y*.8+H*.1},length=dist(ball,target)||1;
    const ghost={x:ball.x-(R+BALL-1)*(target.x-ball.x)/length,y:ball.y-(R+BALL-1)*(target.y-ball.y)/length};
    const travel=dist(b,ghost);
    add(ghost,approachPower(travel+length*.62,speed),15+travel*.03+blockers(board,b,ghost,i,R*2)*20,'vrijspelen');
   }
  }
  const cover={x:ox+(ball.x-ox)*.20,y:H/2+(ball.y-H/2)*.20};
  add(cover,approachPower(dist(b,cover),speed),16+dist(b,cover)*.034,'dekking');
  // Cover either post from the ball's line of sight. A backwards shot
  // can leave the opponent with possession but no clear shot.
  for(const flank of [-1,1]){
   const y=H/2+flank*GOAL*.55, anchor={x:ox+(ball.x-ox)*.22,y:y+(ball.y-y)*.22};
   add(anchor,approachPower(dist(b,anchor),speed),16+dist(b,anchor)*.03,'terugzakken');
  }
  add(ball,1,13+toBall*.044,'ruimen');
  for(const mate of board.slice(0,10)){
   if(mate.off21||mate===b||dist(mate,ball)>210)continue;
   const md=dist(mate,ball)||1;
   const contact={x:mate.x-(ball.x-mate.x)/md*R*2,y:mate.y-(ball.y-mate.y)/md*R*2};
   const via=dist(b,contact),cross=blockersExcept(board,b,contact,i,board.indexOf(mate),2*R);
   add(contact,1,14+via*.035+md*.02+cross*22,'combinatie');
   if(!deep||via>range||md<1)continue;
   // Send another disc onto the intended ball contact, rather than into
   // the centre of the ball. Both opponents and teammates can be used.
   const len=dist(ball,{x:gx,y:H/2})||1;
   const ghost={x:ball.x-(gx-ball.x)*(R+BALL)/len,y:ball.y-(H/2-ball.y)*(R+BALL)/len};
   const distance=dist(mate,ghost)||1,ux=(ghost.x-mate.x)/distance,uy=(ghost.y-mate.y)/distance;
   if(((mate.x-b.x)*ux+(mate.y-b.y)*uy)>R)
    add({x:mate.x-ux*2*R,y:mate.y-uy*2*R},1,11+via*.03+distance*.028+cross*23,'doorkaatsen');
  }
 }
 const seen=new Set();
 return moves.sort((a,b)=>a.rank-b.rank).filter(a=>{
  // Preserve distinct short approaches below one percentage point.
  const key=moveKey(a);
  if(seen.has(key))return false;
  seen.add(key);return true;
 });
}
// One estimate for all branches. Use fixed, nested landmarks around
// midfield. A small fitness change can refine an estimate a little without
// moving the entire grid underneath a distant player. The clock always
// uses the ordinary landmarks at 15% of a ball diameter.
const visualGrid=BALL*.3;
function planningGrid(level){
 return visualGrid*clamp(level<=65?2**((65-level)/20):3**((65-level)/17),1/9,2);
}
// A rough estimate uses a half-step only if the previous landmark lies
// outside the tolerance. On a finer read, subdivide cells in three so
// coarse and fine boundaries coincide. The coarse position cannot give
// away which side of a fine cell the centre was on as it did with halves.
function landmark(v,grid){
 const value=Math.abs(v);
 if(grid>=visualGrid){
  const step=2*visualGrid,near=step*Math.round(value/step);
  return Math.sign(v)*(Math.abs(value-near)<=grid/2?near:visualGrid*Math.round(value/visualGrid));
 }
 const fine=grid<visualGrid/3?visualGrid/9:visualGrid/3;
 const n=value/fine,near=Math.round(n),far=3*Math.round(n/3);
 return Math.sign(v)*fine*(near+(far-near)*(grid-fine)/(2*fine));
}
function perceived(m,grid=visualGrid){
 const board=cloneBoard(m.board);
 const snap=v=>landmark(v,grid);
 for(const body of board){
  // Predict a possible legal return, never look up the hidden live
  // stream that would place a disc after an excursion into its own net.
  if(body.side>=0){body.restartSeed=m.count;body.returns=0}
  body.x=W/2+snap(body.x-W/2);
  body.y=clamp(H/2+snap(body.y-H/2),body.r,H-body.r);
  // The straight end rails stop at the goal mouth. A disc inside the
  // net can be behind the line, but never beyond the back of the net.
  if(Math.abs(body.y-H/2)>=GOAL)body.x=clamp(body.x,body.r,W-body.r);
  else if(body.side>=0)body.x=clamp(body.x,body.r-DEPTH,W+DEPTH-body.r);
 }
 return board;
}
// Read the available approaches and the width of the visible target.
// Use the board at the start of the turn, before a search or substitution.
// A resumed turn gets the same estimate, independent of CPU speed.
function readingTime(m){
 const board=perceived(m),s=m.turn,ball=board[10];
 const goal={x:s?0:W,y:H/2},length=dist(ball,goal)||1;
 const onLine=(s?W-ball.x:ball.x)<DEPTH&&Math.abs(ball.y-H/2)<GOAL+BALL;
 let best=Infinity,second=Infinity;
 for(let i=5*s;i<5*s+5;i++){
  const d=board[i];if(d.off21)continue;
  const run=dist(d,ball)||1;
  const align=((ball.x-d.x)*(goal.x-ball.x)+(ball.y-d.y)*(goal.y-ball.y))/(run*length);
  const cut=m.kick?0:clamp(1-align,0,1);
  const traffic=blockers(board,d,ball,i,d.r*2);
  const cost=Math.max(0,run-d.r-BALL)/500+cut*.8+traffic;
  if(cost<best){second=best;best=cost}
  else if(cost<second)second=cost;
 }
 // A direct kickoff cannot score. The central third matters there, not
 // a gap between the posts. A rescue requires checking the return route.
 if(m.kick)return 1.05+1.25*Math.min(1,best)+1.55*.45;
 const target=onLine?1:1-window19(board,s);
 const travel=onLine?0:clamp((length-120)/W,0,1);
 // With no clear shot, compare similarly promising approaches. If one
 // stands out there is less to weigh. Use the original costs before
 // capping effort so two blocked routes need not look equally good.
 const compare=Number.isFinite(second)?clamp(1-(second-best),0,1):0;
 return 1.05+.8*Math.min(1.6,best)+(1.25+compare)*target+.95*travel;
}
// How much time is worth spending on a fallback if the ball stays here?
// Look only at visible approach lanes and the exposed part of our own goal.
function counterRisk(m){
 if(m.kick)return 0;
 const board=perceived(m),s=1-m.turn,ball=board[10];
 const goal={x:s?0:W,y:H/2},length=dist(ball,goal)||1;
 let pressure=0;
 for(let i=5*s;i<5*s+5;i++){
  const d=board[i];if(d.off21)continue;
  const run=dist(d,ball)||1;
  const align=((ball.x-d.x)*(goal.x-ball.x)+(ball.y-d.y)*(goal.y-ball.y))/(run*length);
  const access=clamp(1-(run-d.r-BALL)/(H/2)-blockers(board,d,ball,i,d.r*2),0,1);
  pressure=Math.max(pressure,access*(.5+.5*Math.max(0,align)));
 }
 return pressure*(.5+.5*window19(board,s));
}
// Only the voluntary kick can be known ahead of time. Estimate its cost
// with the physical load model, without mutating the actor or rolling injury.
function effort20(player,power){
 return modCorePlayers.exert12({age:player.age,fit:player.fit,stamina:player.stamina},modCorePlayers.kickCost12(power));
}
function explore(m,b,s,search,budget,kick,weights,plan,{deep=false,spent=0}={}){
 const {level,read,contactSpread}=search;
 const pool=candidates(m,b,s,level,plan,deep);
 const nearLine=Math.abs(b[10].x-(s?W:0))<62&&Math.abs(b[10].y-H/2)<GOAL+15;
 // Rank within a family before mixing solutions. Slightly different powers
 // at the same angle must not crowd out a bank or a defensive intervention.
 const types=['doel','bal via band','combinatie','dekking','controle','dieptepass'];
 const exposed=Math.abs(b[10].x-(s?W:0))<2*GOAL&&Math.abs(b[10].y-H/2)<GOAL+2*R;
 if(exposed)types.unshift('langs de paal ruimen','loskomen bij doel');
 if(nearLine)types.unshift('doellijn ruimen','netkaats','via zijnet');
 if(plan.protect>.16)types.push('hoek opzoeken','dreiging wegnemen');
 if(plan.block>.1||plan.stalled>.12||deep)types.push('blok openbreken');
 if(budget>=12)types.push('terugzakken','schijf via band','zachte tik','via de hoek');
 if(budget>=18)types.push('breed leggen','schietlijn sluiten','vrijspelen','aansluiten');
 if(deep)types.push('doorkaatsen','dubbele band','dreiging wegnemen','schijf wegspelen');
 const shortlist=[],seen=new Set();
 function offer(a){
  if(!a)return;
  // Relative refinements can fall below the shortest legal pull.
  // Simulate the legal input, not a weaker, unplayable one.
  if(a.power<minPower)a={...a,power:minPower};
  const key=moveKey(a);
  if(seen.has(key))return;
  seen.add(key);shortlist.push(a);
 }
 budget=Math.max(3,budget);
 for(const a of pool.slice(0,Math.ceil(budget*.32)))offer(a);
 for(const type of types){
  if(shortlist.length>=budget)break;
  offer(pool.find(x=>x.type===type));
 }
 if(deep){
  for(const kind of ['doel','bal via band','blok openbreken','combinatie','doorkaatsen']){
   if(shortlist.length>=budget)break;
   offer(pool.find(x=>x.type===kind&&!shortlist.includes(x)));
  }
 }
 for(const a of pool){if(shortlist.length>=budget)break;offer(a)}
 // At reply depth test the nearest unobstructed direct contact as well
 // as target-specific angles, including potential long clearances.
 if(!deep&&!kick)offer(pool.find(x=>x.type==='ruimen'));
 const left=m.decider||!m.clock?Infinity:boundary(m)-m.clock.elapsed-spent;
 const allowance=turnLimit(m,s);
 // Late in the period a move must either threaten now or leave time
 // for the other side to play and for us to release the next shot.
 const rush=deep?plan.urgency:0;
 const reactions=modCoreClock.reaction(m,s)+modCoreClock.reaction(m,1-s);
 const closing=rush>0&&left<allowance;
 const evaluate=a=>{
   const player=active(m,a.slot),copy=cloneBoard(b);
   launch(copy,a,powerLimit(player));
   const {goal,near,steps}=settle(copy,m.decider||closing&&!kick?s:-1);
   let score=goal<0?surface(copy,s,plan,weights):kick?-100:goal===s?900:-950;
   if(goal<0){
    // Cost of the actual effort. Reserve matters less with little game left.
    const expense=effort20(player,a.power);
    const later=clamp((left-steps)/allowance,0,1);
    // Compare the loss in useful reach with the territorial gain. A
    // powerful player may still need that reach to cover the next turn.
    const shortfall=plan.ranges[a.slot]-rollingRange(powerLimit(player,player.fit-expense));
    score-=later*shortfall*(96+68*plan.buildup+plan.pressure*36)/W;
    score-=expense*(.3+.7*later)*(2.2+plan.protect*1.6-plan.chase*.8+(100-player.fit)*.022);
    if(!m.decider&&!kick&&nearLine){
     const after=s?W-copy[10].x:copy[10].x;
     const clearance=Math.hypot(Math.max(0,after),Math.max(0,Math.abs(copy[10].y-H/2)-GOAL));
     score+=55*clamp(clearance/120,0,1);
    }
    if(rush){
     score-=rush*rush*6*Math.min(steps,left)/modCorePhysics.HZ;
     if(closing){
      const another=clamp((left-steps-reactions)/allowance,0,1);
      const last=1-another;
      // A kickoff can never score. Elsewhere a near miss is preferable
      // to setting up an opening which disappears at the whistle.
      if(kick)score-=rush*(last*90+(steps+reactions>=left?160:0));
      else{
       const start=Math.hypot(s?W-b[10].x:b[10].x,Math.max(0,Math.abs(b[10].y-H/2)-GOAL));
       score+=rush*last*120*clamp((start-near)/Math.max(start,BALL),0,1);
      }
     }
    }
    if(m.decider)score=200-near*.6+score*.025;
   }
   return {a,copy,goal,steps,score};
 };
 if(deep&&exposed&&!kick&&!m.decider){
  // Scan emergency releases from distinct discs before spending the
  // remaining search on small variations of a single route.
  const tried=new Set();
  for(const a of pool){
   if(!['langs de paal ruimen','doellijn ruimen','dieptepass'].includes(a.type)||tried.has(a.slot))continue;
   if(plan.ranges[a.slot]+R+BALL<dist(b[a.slot],b[10]))continue;
   tried.add(a.slot);
   offer(a);offer({...a,power:1});
  }
 }
 if(deep&&budget>=20&&!m.decider){
  for(const a of pool.filter(x=>x.power>.94).slice(0,4)){
   const reach=Math.max(0,dist(b[a.slot],b[10])-b[0].r-BALL);
   for(const extra of [62,172]){
    const power=approachPower(reach+extra,powerLimit(active(m,a.slot)));
    if(power<.95)offer({...a,power,type:'plaatsen'});
   }
  }
  // Include genuine side contacts when a blocker is shielding the net.
  // Limit representatives per actor so a central strike cannot crowd
  // out an available angle from the flank.
  if(!kick&&window19(b,s)<.7){
   const slots=new Set();
   for(const a of pool){
    if(a.type!=='blok openbreken'||slots.has(a.slot))continue;
    slots.add(a.slot);
    const partners=pool.filter(x=>x.type===a.type&&x.slot===a.slot);
    for(const trial of partners.slice(0,3))offer(trial);
    if(slots.size===2)break;
   }
  }
  // Sample off-centre cuts across the reachable contact arc, without
  // prescribing a destination or assuming a particular sequence of ricochets.
  const possible=b.slice(0,10).map((d,j)=>({d,j,len:dist(d,b[10])})).filter(({d,j,len})=>d.side===s&&!d.off21&&plan.ranges[j]>0&&len<=plan.ranges[j]+d.r+BALL);
  possible.sort((u,v)=>u.len-v.len);
  for(const {d,j,len} of possible.slice(0,Math.round(2*read))){
   const base=Math.atan2(b[10].y-d.y,b[10].x-d.x),span=Math.asin(Math.min(1,(d.r+BALL)/len));
   const count=2+Math.floor((level+plan.flex*30+plan.stalled*55+plan.block*30)/30);
   for(let k=0;k<count;k++){
    const angle=releaseAngle(active(m,j),base+span*((2*k+1)/count-1));
    const cut={angle,slot:j,power:1,type:'snijden'};
    offer(cut);
    // A tangent needs a longer run-up than a central contact. Probe a
    // controlled roll after the actual contact distance of this angle.
    const normal2=(d.r+BALL)**2-(len*Math.sin(angle-base))**2;
    if(normal2<=0)continue;
    const run=Math.max(0,len*Math.cos(angle-base)-Math.sqrt(normal2));
    const normal=Math.sqrt(normal2)/(d.r+BALL);
    const power=approachPower(run+W*.18/Math.max(.35,normal),powerLimit(active(m,j)));
    if(power<.96)offer({...cut,power});
   }
  }
 }
 // Compare distinct legal contact angles. A small change around a
 // defender can turn a blocked shot into a bank, deflection or clearance.
 // Narrow arcs are often just a few of the player's release increments.
 if(!kick&&!m.decider&&!nearLine){
  const ball=b[10],options=[];
  for(let i=5*s;i<5*s+5;i++){
   const d=b[i],len=dist(d,ball);
   if(d.off21||!plan.ranges[i]||len>plan.ranges[i]+d.r+BALL)continue;
   const cost=blockers(b,d,ball,i,2*d.r);
   options.push({i,d,len,blocked:cost>.65,cost:len*(1+cost*3)});
  }
  options.sort((a,b)=>a.cost-b.cost);
  const closed=deep?1-window19(b,s):0;
  // The straight shot in the pool is always available. Exhaustively
  // solving every legal contact past posts and markers takes extra study.
  for(const {i} of options.slice(0,Math.round((deep?5:3)*read)))
   directLines(b,i,active(m,i),s,plan.ranges[i],offer,contactSpread);
  const cap=deep?Math.round(read*(9+closed*(5+plan.block*6))):Math.round(8*read);
  for(const [rank,{i,d,len}] of options.filter(o=>!o.blocked).slice(0,deep?3:2).entries()){
   const player=active(m,i),step=angleIncrement(player),base=Math.atan2(ball.y-d.y,ball.x-d.x);
   const arc=Math.asin(Math.min(1,(d.r+BALL)/len));
   const lo=Math.ceil((base-arc)/step),hi=Math.floor((base+arc)/step),n=Math.min(Math.round(cap*read**rank),hi-lo+1);
   for(let j=0;j<n;j++){
    const angle=(lo+Math.floor((j+.5)*(hi-lo+1)/n))*step;
    const a={slot:i,angle,power:1,type:'snijden'};
    offer(a);
    if(deep){
     const root=(d.r+BALL)**2-(len*Math.sin(angle-base))**2;
     const run=Math.max(0,len*Math.cos(angle-base)-Math.sqrt(Math.max(0,root)));
     const cosine=Math.sqrt(Math.max(0,root))/(d.r+BALL);
     const transfer=modCorePhysics.BALL_IMPACT*d.m/(d.m+ball.m)*cosine;
     const travel=dist(ball,{x:s?0:W,y:H/2});
     const power=contactPower(run,travel,transfer,powerLimit(player));
     if(power<.96)offer({...a,power});
    }
   }
  }
 }
 // Inspect unused legal contact directions only if the basic search did
 // not already produce a finish. Interleave gaps across reachable discs.
 const ranked=shortlist.map(evaluate).sort((a,b)=>b.score-a.score);
 // Include a long return via the back wall in a considered reply.
 // A clearance from the defending third may become a counterattack
 // even when a direct route through the middle is unavailable.
 const rebound=!deep&&!kick&&read>.5&&(s?W-b[10].x:b[10].x)<W/3;
 if((deep&&budget>=24||rebound)&&!ranked.some(x=>x.goal===s&&!kick)){
  if(!kick){
   const budgetCuts=Math.round(32*read**2);
   const original=shortlist.length;
   const ball=b[10],cuts=[];
   if(budgetCuts)for(let i=5*s;i<5*s+5;i++){
    const d=b[i],len=dist(d,ball);
    if(d.off21||!plan.ranges[i]||len>plan.ranges[i]+d.r+BALL||blockers(b,d,ball,i,2*d.r)>.85)continue;
    const player=active(m,i),step=angleIncrement(player),base=Math.atan2(ball.y-d.y,ball.x-d.x);
    const arc=Math.asin(Math.min(1,(d.r+BALL)/len)),lo=Math.ceil((base-arc)/step),hi=Math.floor((base+arc)/step);
    if(hi>=lo)cuts.push({i,step,lo,hi,len})
   }
   cuts.sort((x,y)=>x.len-y.len);
   for(let j=1;j<=budgetCuts*2&&cuts.length&&shortlist.length-original<budgetCuts;j++){
    const {i,step,lo,hi}=cuts[(j-1)%cuts.length];
    const frac=(Math.ceil(j/cuts.length)*.61803398875)%1;
    const angle=(lo+Math.floor(frac*(hi-lo+1)))*step;
    offer({angle,slot:i,power:1,type:'snijden'});
   }
   if(shortlist.length>original){
    ranked.push(...shortlist.slice(original).map(evaluate));
    ranked.sort((a,b)=>b.score-a.score);
   }
  }
  if(rebound)return ranked;
  // Refine promising lines using the acting player's legal release grid.
  const original=shortlist.length;
  for(const entry of ranked.slice(0,clamp(Math.round((level-20)/18),2,4))){
   const a=entry.a,p=active(m,a.slot),step=angleIncrement(p);
   const contact=b[a.slot].r+BALL;
   const span=.55*contact/Math.max(contact,dist(b[a.slot],b[10]));
   const delta=step*Math.max(1,Math.round(span/step));
   const tries=[[-delta,a.power],[delta,a.power],[0,a.power*.79],[0,Math.min(1,a.power*1.17)]];
   // Refine by a single legal step even if the coarse probe spans many.
   if(delta>step)tries.push([-step,a.power],[step,a.power]);
   if(level>=76)tries.push([-delta,a.power*.82],[delta,a.power*.82]);
   for(const [offset,power] of tries)offer({...a,power,angle:releaseAngle(p,a.angle+offset)});
  }
  ranked.push(...shortlist.slice(original).map(evaluate));
  ranked.sort((a,b)=>b.score-a.score);
 }
 // Compare stopping points along the actual line before planning
 // replies. Include both short approaches and deep passes even if the
 // cross-field strike was first found by a full-speed angle probe.
 if(deep&&!m.decider&&ranked[0]?.goal<0){
  const start=shortlist.length;
  const unique=new Set();
  for(const {a} of ranked.slice(0,Math.round(6+6*read))){
   if(a.power<.6)continue;
   const d=b[a.slot],ux=Math.cos(a.angle),uy=Math.sin(a.angle);
   let run=Infinity;
   for(const body of b){
    if(body===d||body.off21)continue;
    const dx=body.x-d.x,dy=body.y-d.y,along=ux*dx+uy*dy;
    const normal2=(d.r+body.r)**2-(ux*dy-uy*dx)**2;
    if(along>0&&normal2>=0)run=Math.min(run,Math.max(0,along-Math.sqrt(normal2)));
   }
   if(!Number.isFinite(run))continue;
   const speed=powerLimit(active(m,a.slot)),range=rollingRange(speed*a.power);
   if(range-run<BALL)continue;
   const key=a.slot+'/'+a.angle;
   if(unique.has(key))continue;
   unique.add(key);
   for(const f of [.09,.42,.76]){
    const power=approachPower(run+(range-run)*f,speed);
    if(power<a.power)offer({...a,power});
   }
   if(unique.size>=Math.round(2+2*read))break;
  }
  ranked.push(...shortlist.slice(start).map(evaluate));
  ranked.sort((a,b)=>b.score-a.score);
 }
 if(deep&&!kick&&!m.decider&&ranked[0]?.goal===s){
  // Include lower-energy executions of scoring lines in the same robustness
  // test. No rescaling of the chosen shot after evaluation.
  const start=shortlist.length;
  for(const {a,goal} of ranked.slice(0,clamp(Math.round((level-15)/10),4,8))){
   if(goal!==s)break;
   if(a.power<.42)continue;
   const run=Math.max(0,dist(b[a.slot],b[10])-b[a.slot].r-BALL);
   const min=approachPower(run,powerLimit(active(m,a.slot)));
   if(min>=a.power)continue;
   for(const f of [.28,.57,.8])offer({...a,power:min+(a.power-min)*f});
  }
  ranked.push(...shortlist.slice(start).map(evaluate));
  ranked.sort((a,b)=>b.score-a.score);
 }
 return ranked;
}
// Four symmetric probes on the perceived pitch. Both axes have unit
// variance and zero covariance. Only the distribution is known to the
// planner. Even a very narrow line can still be worth the risk.
function executionRisk(board,a,p,pressure,side){
 const sigma=modCoreExecution.spread(p,pressure);
 let goals=0,own=0;
 for(const sign of [-1,1])for(const axis of [0,1]){
  const trial=cloneBoard(board);
  const shot=modCoreExecution.vary(a,p,sigma,axis?0:sign*Math.SQRT2,axis?sign*Math.SQRT2:0);
  launch(trial,shot,powerLimit(p));
  const result=settle(trial);
  if(result.goal===side)goals++;
  else if(result.goal>=0)own++;
 }
 return {goals,own,tries:4};
}
// Can a teammate actually shoot through this gap? Check both the contact
// direction and the final board. A view of open net alone is insufficient.
function shotThrough20(m,b,s,plan){
 const ball=b[10],gx=s?0:W;
 let trials=0;
 for(const f of [0,-.39,.39,-.78,.78]){
  const dst=throughMouth(ball,gx,H/2+GOAL*f);if(!dst)continue;
  if(blockers(b,ball,dst,-1,R+BALL)>.02)continue;
  const length=dist(ball,dst)||1,ux=(dst.x-ball.x)/length,uy=(dst.y-ball.y)/length;
  const ghost={x:ball.x-(R+BALL)*ux,y:ball.y-(R+BALL)*uy};
  for(let i=s*5;i<s*5+5;i++){
   const d=b[i];if(d.off21)continue;
   const travel=dist(d,ghost)||1,align=((ghost.x-d.x)*ux+(ghost.y-d.y)*uy)/travel;
   if(align<.38||travel>plan.ranges[i]||blockers(b,d,ghost,i,R*2)>.02)continue;
   const player=active(m,i),trial=cloneBoard(b);
   const a={slot:i,angle:releaseAngle(player,Math.atan2(ghost.y-d.y,ghost.x-d.x)),power:1};
   launch(trial,a,powerLimit(player));
   if(settle(trial).goal===s)return a;
   if(++trials>=4)return;
  }
 }
}
function counterLane321(m,b,s,plan,spread){
  const ball=b[10],sign=s?-1:1;
  for(let i=5*s;i<5*s+5;i++){
   const d=b[i];
   if(d.off21||!plan.ranges[i]||(d.x-ball.x)*sign>d.r+BALL||dist(d,ball)>plan.ranges[i]+d.r+BALL)continue;
   let scoring=false;
   directLines(b,i,active(m,i),s,plan.ranges[i],a=>{
    if(scoring)return;
    const trial=cloneBoard(b);
    launch(trial,a,powerLimit(active(m,i)));
    scoring=settle(trial).goal===s;
   },spread);
   if(scoring)return true;
  }
  return false
 }
// Check either an adjacent legal release or a small difference in the
// perceived contact point. These are probes only, never execution noise.
function nearbyShot(board,a,p,sign,spread=0,contact=10){
 const trial=cloneBoard(board);
 if(spread){
  trial[contact].x-=spread*sign*Math.sin(a.angle);
  trial[contact].y+=spread*sign*Math.cos(a.angle);
 }else a={...a,angle:releaseAngle(p,a.angle+sign*angleIncrement(p))};
 launch(trial,a,powerLimit(p));
 return trial;
}
// Distinguish an open counter from a single lucky ricochet. Try a second
// line if the first is narrow, skipping power variants of the same line.
function counterThreat(m,board,s,replies,plan,weights,spread){
 const best=replies[0].a;
 let danger=0,lines=0;
 for(const {a,goal} of replies){
  if(goal!==s)break;
  if(lines&&a.slot===best.slot&&a.angle===best.angle)continue;
  const player=active(m,a.slot);
  let total=530;
  // Check fragile deflections in a reply as carefully as our own shot.
  const probes=[[0,10]];
  if(spread)probes.push([spread,10],[spread,a.slot]);
  for(const [radius,contact] of probes)for(const sign of [-1,1]){
   const trial=nearbyShot(board,a,player,sign,radius,contact);
   const result=settle(trial).goal;
   total+=result===s?530:result<0?surface(trial,s,plan,weights):-90;
  }
  danger=Math.max(danger,total/(1+2*probes.length));
  lines++;
  if(danger>=530||lines===2)break;
 }
 return danger;
}
// Read the current five after any substitutions. The coach directs play,
// players recognise the line and judge the contact under fatigue. Neither
// the club's starting rating nor its opponent sets the search horizon.
function clubReading(m,side,plan){
 const {management,adapt,attack,defence}=plan.skills;
 const coach=.42*management+.18*adapt+.40*(plan.pressure>0?attack:defence);
 let players=0,count=0;
 for(let i=side*5;i<side*5+5;i++){
  const p=active(m,i);
  if(m.board[i].off21||p.out21||p.fit<=0)continue;
  players+=.8*modCorePlayers.precision12(p)+.2*modCorePlayers.insight(p);
  count++;
 }
 // The coach can prepare more lines to consider, but cannot give a
 // player sharper vision of the ball or improve the release mechanism.
 return {sight:count?players/count:plan.field,tactics:.32*coach+.68*plan.field};
}
// A follow-up cannot count on the launch speed of a rested player.
// Only the two chosen releases are known. Forecast their voluntary
// exertion on a private roster, never a collision, injury or substitution.
function followUp42(m,entry,reply,side,search,weights,plan,both,budget){
 const teams=m.teams.slice(),ranges=plan.ranges.slice();
 for(const a of [entry.a,reply.a]){
  const slot=a.slot,s=slot<5?0:1,index=m.on[s][slot%5];
  const roster=m.teams[s].roster.slice(),player={...roster[index]};
  player.fit-=effort20(player,a.power);
  roster[index]=player;
  teams[s]={...teams[s],roster};
  ranges[slot]=rollingRange(powerLimit(player));
 }
 const view={...m,teams,board:reply.copy};
 return explore(view,reply.copy,side,search,budget,false,weights,{...plan,ranges},{spent:entry.steps+reply.steps+both})[0];
}
// Every leading move seems to give away a goal. Retry the recognised
// counters on previously considered positions, within the time and
// reading budget. A changed position can defeat a particular shot and
// still be unsafe. Newly shortlisted moves go through the full ordinary
// reply search. No future turn, execution error or actual board is read.
function reconsiderCover49(m,ranked,finalists,counters,replyTime,left,{read},budget,trace){
 const initial=finalists.length,limit=Math.round(budget*read);
 // Pay for the normal reply shortlist for every additional branch.
 // Use the time needed by the earlier alternatives as a bound as well.
 const cost=Math.round(10+11*read);
 let checked=0,reserved=0;
 next:for(const e of ranked){
  if(e.goal>=0||finalists.includes(e))continue;
  const slot=e.a.slot;
  const last=e.steps+replyTime>=left;
  if(finalists.some(o=>o.a.slot===slot&&(o.steps+replyTime>=left)===last&&
     dist(o.copy[10],e.copy[10])<BALL&&dist(o.copy[slot],e.copy[slot])<R))continue;
  if(last){
   // A legal shot may roll past the whistle. It needs no reply
   // probes but still gets the usual risk test for shorter rolls.
   finalists.push(e);break;
  }
  if(checked+reserved+cost+counters.length>limit)continue;
  for(const r of counters){
   const trial=cloneBoard(e.copy);
   launch(trial,r,powerLimit(active(m,r.slot)));
   checked++;
   if(settle(trial).goal===1-m.turn)continue next;
  }
  reserved+=cost;
  finalists.push(e);
 }
 if(trace)trace.coverSearch={initial,threats:counters.length,limit,checked,reserved,extra:finalists.length-initial};
}

// Extra analysis is spent on off-centre contacts and further replies.
// Everyone can still see the same pitch and try a direct shot or bank.
function chooseShot(m,level=null,weights=defaultWeights,trace=null){
 const side=m.turn;
 if(!m.decider&&!m.practice&&m.on[side].every(i=>{
  const p=m.teams[side].roster[i];return p.out21||p.fit<=0;
 }))return {skip21:true,type:'Geen inzetbare energie'};
 const focus=m.ko||modCoreClock.objective19(m,side).stake||m.context?.[side]?.importance>.6;
 const plan20=positionPlan(m,side),opposition=positionPlan(m,1-side);
 // Explicit quick-match settings replace reading, never strength or launch physics.
 const reading=clubReading(m,side,plan20);
 const sight=clamp(level??reading.sight,1,99);
 level=clamp(level??reading.tactics,1,99);
 // The goal line and posts are fixed visible references. Slow down
 // to line up a clearance against them, even with limited vision.
 const {ticks,normal}=modCoreClock.timing(m);
 const study=Math.sqrt(clamp((m.clock.aim||ticks)/Math.max(1,normal),0,1));
 const coarse=planningGrid(sight);
 const board=perceived(m,coarse);
 const range=Math.hypot(side?W-board[10].x:board[10].x,Math.max(0,Math.abs(board[10].y-H/2)-GOAL));
 const urgency=!m.kick&&!m.decider&&Math.abs(board[10].y-H/2)<GOAL+2*R?study*clamp((3*GOAL-range)/(2*GOAL),0,1):0;
 const grid=coarse/(1+urgency),contactSpread=grid/Math.sqrt(6);
 if(urgency){
  const local=perceived(m,grid);
  for(let i=0;i<board.length;i++)if(dist(board[i],board[10])<3*GOAL)board[i]=local[i];
 }
 restoreDiscs(board);
 const breadth=Math.max(0,(level-42)/40),read=Math.min(1,breadth)*study;
 // The coach imagining a reply is still the one doing the reading.
 const search={level,read,contactSpread};
 const budget=Math.round((18+breadth*(focus?38:30))*turnLimit(m)/1030*study);
 const ranked=explore(m,board,side,search,budget,m.kick,weights,plan20,{deep:true});
 const rush=modCoreExecution.pressure(m);
 const replyTime=modCoreClock.reaction(m,1-side),both=replyTime+modCoreClock.reaction(m,side);
 const left=m.decider||!m.clock?Infinity:boundary(m)-m.clock.elapsed;
 if(trace){
  // Requested by decision diagnostics only. Copy the observed positions
  // before the search results leave this call. Never append them to m.
  trace.observed=board.map(b=>[b.x,b.y]);
  trace.plan={...plan20};delete trace.plan.ranges;
  trace.sight=sight;trace.tactics=level;trace.level=level;trace.grid=coarse;trace.localGrid=grid;trace.study=study;trace.budget=budget;trace.left=left;trace.trials=ranked.map(e=>({...e.a,score:e.score,goal:e.goal,steps:e.steps}));
 }
 const finish=(a,entries=ranked)=>{
  if(trace){
   trace.chosen={...a};
   trace.finalists=entries.slice(0,12).map(e=>({...e.a,score:e.score,goal:e.goal,steps:e.steps,risk:e.risk,robust:e.robust,counter321:e.counter321,threat:e.threat,
    route:e.route,pressure:e.pressure,reply:e.reply&&{...e.reply.a,score:e.reply.score,goal:e.reply.goal,steps:e.reply.steps},follow:e.follow,alternative:e.alternative}));
  }
  return a;
 };
 if(!ranked.length)return finish({skip21:true,type:'Geen inzetbare speler'});
 // Test the robustness of a predicted goal even when there is just
 // one. A fragile cut leaving a counter can lose to an actual build-up.
 const chances=m.kick?[]:ranked.filter(e=>e.goal===side);
 if(chances.length){
  const tested=[];
  // Give each plausible shooter one look before spending the rest of the
  // same budget on alternate angles from the same disc.
  const limit=Math.max(2,Math.round(study*clamp(Math.round((level-15)/10),4,8)));
  for(const distinct of [true,false]){
   for(const e of chances){
    if(tested.length>=limit)break;
    if(tested.some(t=>t.a.slot===e.a.slot&&(distinct||t.a.angle===e.a.angle)))continue;
    tested.push(e);
   }
  }
  for(const e of chances){
   if(!tested.includes(e)&&tested.some(t=>t.a.slot===e.a.slot&&t.a.angle===e.a.angle))tested.push(e);
  }
  for(const entry of tested){
   const a=entry.a,p=active(m,a.slot);
   // Moving only the ball in a probe can miss a fragile first contact
   // in a combination. With time to study it, also vary the approach.
   const probes=[[contactSpread,10],[0,10]];
   if(read>.5)probes.push([contactSpread,a.slot]);
   const samples=1+2*probes.length;
   let scores=1,concede=0,continuation=0;
   for(const [radius,contact] of probes)for(const sign of [-1,1]){
    const trial=nearbyShot(board,a,p,sign,radius,contact);
    const {goal,steps}=settle(trial);
    if(goal===side)scores++;
    else if(goal>=0)concede++;
    else if(steps+replyTime<left&&shotThrough20(m,trial,1-side,opposition))continuation-=240;
    else continuation+=surface(trial,side,plan20,weights);
   }
   // Prefer a small run-out beyond the line to a finish that only just
   // gets there. Once the ball has a diameter in reserve, save energy.
   const end=entry.copy[10],speed=Math.hypot(end.vx,end.vy);
   const reserve=modCorePhysics.rollDistance(speed,true)*Math.abs(end.vx)/(speed||1);
   const hand=executionRisk(board,a,p,rush,side);
   if(trace)entry.robust={scores,concede,samples,reserve,hand};
   // Pool motor and observation trials. A line with more margin now
   // beats a precisely cut one when the taker is tired or rushed.
   const scoreValue=530+120*plan20.chase,concedeCost=560+170*plan20.protect;
   entry.score=((scores+hand.goals)*scoreValue-(concede+hand.own)*concedeCost+continuation)/(samples+hand.tries)
                -effort20(p,a.power)*(1+(100-p.fit)*.04)-8*Math.max(0,1-reserve/(2*BALL));
   // Compare time to the line only among physically simulated finishes.
   // Preserve time for another goal. A final shot can roll past the whistle.
   entry.score-=plan20.urgency**2*(plan20.short>1?12:5)*Math.min(entry.steps,left)/modCorePhysics.HZ;
  }
  // Untested predictions have no reliability estimate. Only include the
  // tested options when comparing against other kinds of continuation.
  ranked.splice(0,ranked.length,...ranked.filter(e=>e.goal!==side),...tested);
  ranked.sort((a,b)=>b.score-a.score);
  if(ranked[0].goal===side&&ranked[0].score>=175)return finish(ranked[0].a);
 }
 if(m.decider)return finish(ranked[0].a);
 const ourDepth=side?W-board[10].x:board[10].x;
 if(!m.kick&&!m.decider&&ourDepth<62&&Math.abs(board[10].y-H/2)<GOAL+15){
  // Test shooting past either post with a small uncertainty in the observed
  // ball position. A spectacular but fragile rescue can still be an own goal.
  const entries=ranked.slice(0,Math.max(6,Math.round((level-10)/6)));
  for(const entry of entries){
   const spread=contactSpread;
   let total=0,worst=Infinity;
   for(const [dx,dy] of [[0,0],[1,.5],[-1,-.5],[.5,-1],[-.5,1]]){
    const trial=cloneBoard(board);trial[10].x+=spread*dx;trial[10].y+=spread*dy;
    launch(trial,entry.a,powerLimit(active(m,entry.a.slot)));
    const {goal}=settle(trial),b=trial[10];
    const distance=Math.hypot(Math.max(0,side?W-b.x:b.x),Math.max(0,Math.abs(b.y-H/2)-GOAL));
    const value=goal===side?500:goal===1-side?-420:Math.min(210,distance)*1.25;
    total+=value;worst=Math.min(worst,value);
   }
   entry.score+=.66*total/5+.34*worst;
  }
  // A clearance can still give the opponent a free strike. Include the
  // counterplay before committing to an emergency rescue.
  ranked.sort((a,b)=>b.score-a.score);
 }
 const plan=plan20;
 const finalists=[];
 // Compare newly exposed shooting lanes, including indirect collisions.
 // Use the resulting positions for any action, never a reward for touching
 // a defender. A teammate also needs time to take a subsequent turn.
 if(!m.kick&&left>both){
  // Along the attacking rail, a cutback can open a shot just as well
  // as moving a marker. Give both the same checks against replies.
  const rail=nearAttackingRail(board[10],side?0:W);
  const before=window19(board,side);
  let checked=0;
  if(before<.95)for(const e of ranked){
   if(!rail&&dist(e.copy[10],board[10])>BALL)continue;
   if(e.goal>=0||e.steps+both>=left||e.score<ranked[0].score-100)continue;
   const open=window19(e.copy,side);
   if(open<=before+.05)continue;
   // Include the best threats outside the normal shortlist as well.
   if((side?W-e.copy[10].x:e.copy[10].x)<W*.35)continue;
   e.route=shotThrough20(m,e.copy,side,plan);
   if(e.route){finalists.push(e);if(finalists.length>=2)break}
   if(++checked>=6)break;
  }
 }
 const extra=finalists.length;
 // Avoid checking the same counter repeatedly after near-identical finishes.
 for(const e of ranked){
  if(finalists.some(o=>o.a.slot===e.a.slot&&dist(o.copy[10],e.copy[10])<12&&dist(o.copy[e.a.slot],e.copy[e.a.slot])<20))continue;
  finalists.push(e);if(finalists.length>=extra+Math.max(3,Math.round(study*clamp(Math.round((level-6)/12),3,8))))break;
 }
 {
  const kinds=plan.protect>.24||plan.stress>.1?['schietlijn sluiten','dekking']:['vrijspelen','aansluiten'];
  if(plan.stalled>.18)kinds.push('bal via band');
  if(plan.block>.1||plan.stalled>.2)kinds.push('blok openbreken');
  if(plan.mark>=0)kinds.push('dreiging wegnemen');
  for(const kind of kinds){
   const pick=ranked.find(e=>e.a.type===kind&&e.goal<0);
   if(pick&&!finalists.includes(pick))finalists.push(pick);
  }
 }
 if(!m.kick&&ourDepth<2*GOAL&&Math.abs(board[10].y-H/2)<GOAL+2*R){
  for(const kind of ['langs de paal ruimen','loskomen bij doel']){
   const pick=ranked.find(e=>e.a.type===kind&&e.goal<0);
   if(pick&&!finalists.includes(pick))finalists.push(pick);
  }
 }
 if(plan.protect>.16&&!m.kick){
  const retreat=ranked.find(e=>e.a.type==='terugzakken'||e.a.type==='dekking');
  if(retreat&&!finalists.includes(retreat))finalists.push(retreat);
 }
 // Compare the best actual ball advance even if the top group consists
 // of off-ball variations. Same risk checks and same opponent search.
 if(!m.kick&&finalists.some(e=>dist(e.copy[10],board[10])<BALL)){
  const direct=ranked.find(e=>e.goal<0&&dist(e.copy[10],board[10])>2*BALL&&
   (e.copy[10].x-board[10].x)*(side?-1:1)>0);
  if(direct&&!finalists.includes(direct))finalists.push(direct);
 }
 // The main reply carries at least half the weight. Include confirmed
 // counters from neighbouring contacts without pricing a goal twice.
 const replyWeight=weights.reply*(1.15-.26*plan.buildup+plan.protect*.64-plan.chase*.23);
 function weighReply(entry,danger){
  if(entry.exposure&&(!entry.reply||entry.reply.goal<0))danger+=read*entry.exposure*(530-danger)/2;
  if(trace)entry.threat=danger;
  entry.score-=replyWeight*danger;
 }
 const initialCount=finalists.length;
 const counters=[];
 for(let index=0;index<finalists.length;index++){
  const entry=finalists[index];
  if(entry.goal>=0)continue;
  // Even a gentle pass can leave an opponent unmarked in front of goal.
  const a=entry.a,player=active(m,a.slot);
  if(!m.decider&&(a.power>.50||urgency||dist(entry.copy[10],board[10])>BALL)){
   const radius=contactSpread*read+(1-read)*(1.1+(100-modCorePlayers.precision12(player))*.048);
   let worst=0,avg=0,concede=0,exposed=0;
   // With the same study as for combinations, check both sides of
   // the ball and of the approach. A small miss can leave it in place,
   // a wider one can hit a marker before it reaches the ball.
   const detailed=read>.5||ourDepth<2*GOAL&&Math.abs(board[10].y-H/2)<GOAL+2*R;
   const probes=detailed?[[radius*.5,10],[radius*1.5,a.slot]]:[[radius,10]];
   const samples=2*probes.length;
   for(const [spread,contact] of probes)for(const sign of [-1,1]){
    const trial=nearbyShot(board,a,player,sign,spread,contact);
    const {goal,steps}=settle(trial);
    // A kickoff through either goal gives the other team a new kickoff.
    let value=goal<0?surface(trial,side,plan,weights):m.kick?-100:goal===side?150:-360;
    if(goal<0&&steps+replyTime<left&&read>.1&&counterLane321(m,trial,1-side,opposition,contactSpread)){
     if(detailed)exposed++;
     else value-=read*weights.reply*530;
     if(trace)entry.counter321=(entry.counter321||0)+1;
    }
    if(!m.kick&&goal===1-side)concede++;
    const loss=clamp(entry.score-value,0,320);
    worst=Math.max(worst,loss);avg+=loss/samples;
   }
   entry.exposure=exposed/samples;
   // Observation and execution are distinct. Offsetting the estimated
   // position and the angle together could cancel a real threat.
   let hand;
   if(!m.kick&&(ourDepth<W/3||urgency)){
    hand=executionRisk(board,a,player,rush,side);
    entry.score-=hand.own/hand.tries*(530+plan.protect*78);
   }
   if(trace)entry.risk={worst,avg,concede,samples,hand};
   // Chasing a goal can justify leaving space. It does not make
   // directly knocking a ball into our own net any less costly.
   const appetite=clamp(1+.65*plan.protect-.66*plan.chase+(.5-plan.riskAppetite)*.32,.35,1.65);
   entry.score-=(.08*worst+.12*avg)*(.65+level*.005)*appetite+
    concede/samples*(530+plan.protect*78);
  }
  // Reserve at least the opponent's reaction time. A route for our
  // next turn needs both players to aim and both moves to finish.
  const spent=entry.steps+replyTime;
  if(spent>=left){
   // A shorter deflection may still allow a reply before the whistle.
   if(entry.exposure)weighReply(entry,0);
   continue;
  }
  const replies=explore(m,entry.copy,1-side,search,Math.round(10+11*read),false,weights,opposition,{spent});
  const reply=replies[0];if(!reply)continue;
  entry.reply=reply;
  if(!m.kick&&reply.goal<0&&entry.steps+reply.steps+both<left&&(side?W-entry.copy[10].x:entry.copy[10].x)>W*.3){
   // Apply the same assessment to every finalist, including ball moves.
   entry.route??=shotThrough20(m,entry.copy,side,plan);
  }
  if(entry.route&&reply.goal<0&&entry.steps+reply.steps+both<left){
   // Test the new chance against distinct plausible replies. If the
   // opponent can score or easily close it, the move has little value.
   let viable=0,total=0;
   const alternatives=[];
   for(const x of replies){
    if(x.goal>=0||x.score<reply.score-60)break;
    if(alternatives.some(y=>y.a.slot===x.a.slot&&dist(y.copy[10],x.copy[10])<BALL*2))continue;
    const weight=1/(1+(reply.score-x.score)/26);
    if(entry.steps+x.steps+both<left&&shotThrough20(m,x.copy,side,plan))viable+=weight;
    total+=weight;alternatives.push(x);
    if(alternatives.length===4)break;
   }
   // Even a refutable threat limits the other coach's freedom. Price
   // the need to intervene using the proximity and reach of their nearest
   // player. A loose ball within easy reach imposes almost no constraint.
   const ball=entry.copy[10];
   let clearing=0;
   for(let j=5*(1-side);j<5*(1-side)+5;j++){
    const d=entry.copy[j];if(d.off21)continue;
    const run=Math.max(0,dist(d,ball)-R-BALL);
    const open=clamp(1-2*blockers(entry.copy,d,ball,j,2*R),0,1);
    clearing=Math.max(clearing,open*clamp(1-run/Math.max(1,plan.ranges[j]),0,1));
   }
   // An open lane straight through the centre with several finishing
   // angles is harder to cover than one speculative cut at the post.
   const spread=window19(entry.copy,side);
   const forced=clamp((left-entry.steps-reply.steps-both)/turnLimit(m),0,1)*(1-clearing)*spread;
   entry.pressure=forced+(1-forced)*viable/Math.max(1,total);
   // An easily refuted lane does not equal a playable next shot.
   const survival=viable/Math.max(1,total);
   if(dist(entry.copy[10],board[10])<BALL)entry.pressure*=survival+(1-survival)*(1-clearing);
   entry.score+=entry.pressure*(88+plan.chase*45-plan.protect*34);
  }
  const next=replies.find(x=>x.a.slot!==reply.a.slot||dist(x.copy[10],reply.copy[10])>2*BALL);
  if(next?.goal<0&&reply.goal<0&&next.score>=reply.score-60)entry.second=next;
  if(!m.kick&&read>0&&index<initialCount&&reply.goal===1-side&&(index===0||counters.length)){
   for(const {a:r,goal} of replies){
    if(goal!==1-side)continue;
    if(!counters.some(q=>q.slot===r.slot&&q.angle===r.angle&&q.power===r.power))counters.push(r);
   }
  }
  const danger=reply.goal===1-side?counterThreat(m,entry.copy,1-side,replies,opposition,weights,read>.5?contactSpread:0):
   reply.goal===side?-90:next?.goal<0 ? .8*reply.score+.2*next.score : reply.score;
  weighReply(entry,danger);
  if(index===initialCount-1&&counters.length&&finalists.every(e=>e.reply?.goal===1-side))
   reconsiderCover49(m,ranked,finalists,counters,replyTime,left,search,budget,trace);
 }
 finalists.sort((a,b)=>b.score-a.score);
 // A third ply only for credible continuations. No access to the actual
 // opponent action, future randomness or hidden inputs.
 {
  const depth=Math.round(study*clamp(Math.floor((level+(focus?10:0)-45)/12),0,4));
  if(trace)trace.depth=depth;
  for(const e of finalists.filter(x=>x.reply?.goal<0&&x.steps+x.reply.steps+both<left).slice(0,depth)){
   const budget=Math.round(5+level*.105);
   const next=followUp42(m,e,e.reply,side,search,weights,plan,both,budget);
   if(!next)continue;
   if(trace)e.follow={...next.a,score:next.score,goal:next.goal};
   const reward=x=>x.goal===side?33:x.goal>=0?-40:clamp(x.score*.19,-16,16);
   let gain=reward(next);
   // A good passing lane can be closed by a different defender. Spend
   // remaining analysis on a distinct, credible alternative response.
   if(e.second&&depth>=3&&e.steps+e.second.steps+both<left){
    const alt=followUp42(m,e,e.second,side,search,weights,plan,both,budget);
    if(alt){
     gain+=(reward(alt)-gain)/(2+(e.reply.score-e.second.score)/26);
     if(trace)e.alternative={reply:{...e.second.a},follow:{...alt.a,goal:alt.goal}};
    }
   }
   e.score+=gain*(1+plan.chase*.3);
  }
  finalists.sort((a,b)=>b.score-a.score);
 }
 // Passing is also a legal choice for a human coach.
 if(!plan.short&&!m.kick&&!m.decider&&!m.practice&&plan.protect>.23&&ourDepth>W*.58&&m.passLog21?.at(-1)?.count!==m.count-2){
  const stay=surface(board,side,plan,weights);
  if(finalists[0].goal!==side&&stay>finalists[0].score+8){
   const reply=explore(m,board,1-side,search,16,false,weights,opposition)[0];
   if(reply?.goal<0&&stay-Math.max(0,reply.score)*weights.reply>finalists[0].score+5)return finish({skip21:true,type:'Beurt overslaan'},finalists)
  }
 }
 // The manager's risk and tempo preferences already enter the evaluation.
 // Never sample the live match seed to break a tie.
 return finish(finalists[0].a,finalists);
}

function direct13(m,trace=null){
 return chooseShot(m,null,defaultWeights,trace);
}
// Do not draw the hand during planning. The worker and the watched match
// release exactly once, with the same turn number, even after resuming.
function computerShot(m,level=null,weights=defaultWeights,trace=null){
 const aim=chooseShot(m,level,weights,trace);
 return aim.skip21?aim:modCoreExecution.release(m,aim,active(m,aim.slot));
}
function simulate(m,levels=null,weights=null){
 ensureClock(m);m.coaches17=[true,true];
 if(m.quick13&&!m.count&&!m.expected)m.expected=[[0,0],[0,0]];
 while(m.phase!=='done'){
  if(m.phase==='penalties'){automateSeries(m);continue}
  if(m.phase==='break'){for(let s=0;s<2;s++)autoSub(m,s);resumeHalf(m);continue}
  if(m.phase==='aim'){
   const turn=m.turn,decider=m.decider;
   advanceAim(m,Math.max(0,preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||turn!==m.turn||decider!==m.decider)continue;
   autoSub(m,m.turn);
   shoot(m,computerShot(m,levels?.[m.turn],weights?.[m.turn]??defaultWeights));
  }
  while(m.phase==='rolling')tick(m);
 }
 return m;
}

return {planningGrid,landmark,direct13,candidates,chooseShot,computerShot,defaultWeights,simulate,readingTime,counterRisk};
})();
