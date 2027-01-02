// core/physics.js
const modCorePhysics=(()=>{
// Distances are table units. All consumers call this exact step, including search.
const {random,hash}=modCoreRandom;
const W=840,H=480, R=27, BALL=10, GOAL=86, DEPTH=62, POST=4, HZ=120, DT=1/HZ;
const top=H/2-GOAL, bottom=H/2+GOAL;
function body(x,y,r,m,side,slot){
 return {x,y,vx:0,vy:0,r,m,side,slot};
}
function cloneBoard(board){return board.map(b=>({...b}))}
function post(b,x,y,event){
 const dx=b.x-x,dy=b.y-y,rr=b.r+POST,sq=dx*dx+dy*dy;
 if(sq>=rr*rr)return;
 const d=Math.sqrt(sq)||.00001,nx=d>.00001?dx/d:(x===0?1:-1),ny=dy/d;
 b.x=x+nx*rr;b.y=y+ny*rr;
 const v=b.vx*nx+b.vy*ny;if(v<0){event?.('post',b,null,-v,-1.72*v);b.vx-=1.72*v*nx;b.vy-=1.72*v*ny}
}
// Three straight half-planes near a corner. The centre of a circular body
// remains at least r from all three faces. No rotation or curved path.
const LEGACY_CORNER=19;
function railE(b,rules,normal,base){
 if(rules<4||b.side>=0)return base;
 return base-(base-.49)*normal*normal/Math.max(1,b.vx*b.vx+b.vy*b.vy);
}
function wall21(b,nx,ny,event){
 const v=-(b.vx*nx+b.vy*ny);
 if(v<=0)return;
 const e=railE(b,4,v,!ny?.82:!nx?.84:.91);
 const relative=b.vy*nx-b.vx*ny;
 const impulse=(1+e)*v;
 const friction=nx&&ny?Math.sign(relative)*Math.min(Math.abs(relative),impulse*.105):0;
 b.vx+=impulse*nx+friction*ny;
 b.vy+=impulse*ny-friction*nx;
 if(event)event('rail',b,null,v,Math.hypot(impulse,friction));
}
function advanceCorner(b,event,remaining=DT){
 const sx=b.x<W/2?1:-1,sy=b.y<H/2?1:-1,k=Math.SQRT1_2;
 for(let i=0;i<6;i++){
  const x=sx===1?b.x:W-b.x,y=sy===1?b.y:H-b.y;
  const u=b.vx*sx,v=b.vy*sy;
  const a=x-b.r,d=y-b.r,c=(x+y-LEGACY_CORNER)*k-b.r;
  if(c< -1e-8||a< -1e-8||d< -1e-8){
   if(a<0){b.x-=sx*a;wall21(b,sx,0,event)}
   if(d<0){b.y-=sy*d;wall21(b,0,sy,event)}
   const z=c-k*(Math.min(0,a)+Math.min(0,d));
   if(z<0){b.x-=sx*k*z;b.y-=sy*k*z;wall21(b,sx*k,sy*k,event)}
   continue;
  }
  if(remaining<=0)break;
  const ta=u<0?-Math.max(0,a)/u:Infinity,tb=v<0?-Math.max(0,d)/v:Infinity;
  const tc=u+v<0?-Math.max(0,c)/((u+v)*k):Infinity;
  const time=Math.min(ta,tb,tc,remaining);
  b.x+=b.vx*time;b.y+=b.vy*time;
  remaining-=time;
  if(tc===time)wall21(b,sx*k,sy*k,event);
  else if(ta===time)wall21(b,sx,0,event);
  else if(tb===time)wall21(b,0,sy,event);
  else break;
 }
}
function edges(b,event,rules){
 if(rules>=4&&(b.x<80||b.x>W-80)&&(b.y<80||b.y>H-80)){advanceCorner(b,event,0);return -1;}
 const r=b.r;
 if(b.y<r){event?.('rail',b,null,Math.abs(b.vy),1.84*Math.abs(b.vy));b.y=r;b.vy=Math.abs(b.vy)*railE(b,rules,b.vy,.84)}
 if(b.y>H-r){event?.('rail',b,null,Math.abs(b.vy),1.84*Math.abs(b.vy));b.y=H-r;b.vy=-Math.abs(b.vy)*railE(b,rules,b.vy,.84)}
 if(b.x>r+POST&&b.x<W-r-POST)return -1;
 const left=b.x<W/2,edge=left?0:W;
 const px=rules<4?edge:edge+(left?-POST:POST);
 post(b,px,top,event);post(b,px,bottom,event);
 const behind=left?-b.x:b.x-W;
 if(b.side>=0&&behind>=0){
  if(b.y<top+r){b.y=top+r;b.vy=Math.abs(b.vy)*.8}
  if(b.y>bottom-r){b.y=bottom-r;b.vy=-Math.abs(b.vy)*.8}
  if(behind>DEPTH-r){b.x=left?r-DEPTH:W+DEPTH-r;b.vx=(left?1:-1)*Math.abs(b.vx)*railE(b,rules,b.vx,.82)}
  return -1;
 }
 if(b.side>=0&&b.y>top&&b.y<bottom)return -1;
 if(b.side<0){
   if(b.y>top&&b.y<bottom){
     if(left?b.x<=-r:b.x>=W+r)return left?1:0;
     return -1;
   }
 }
 if(b.x<r){event?.('rail',b,null,Math.abs(b.vx),1.82*Math.abs(b.vx));b.x=r;b.vx=Math.abs(b.vx)*railE(b,rules,b.vx,.82)}
 if(b.x>W-r){event?.('rail',b,null,Math.abs(b.vx),1.82*Math.abs(b.vx));b.x=W-r;b.vx=-Math.abs(b.vx)*railE(b,rules,b.vx,.82)}
 return -1;
}
function contact(a,b,event){
 if(a.off21||b.off21)return;
 const dx=b.x-a.x,rr=a.r+b.r;if(dx>=rr||dx<=-rr)return;
 const dy=b.y-a.y;if(dy>=rr||dy<=-rr)return;
 const sq=dx*dx+dy*dy;if(sq>=rr*rr)return;
 const d=Math.sqrt(sq),nx=d?dx/d:1,ny=d?dy/d:0,ma=1/a.m,mb=1/b.m,sum=ma+mb;
 const overlap=(rr-d)/sum;
 a.x-=nx*overlap*ma;a.y-=ny*overlap*ma;b.x+=nx*overlap*mb;b.y+=ny*overlap*mb;
 const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
 if(rel>=0)return true;
 const j=-(1+(a.side<0||b.side<0?.85:.72))*rel/sum;
 event?.('disc',a,b,-rel,j*ma,j*mb);
 a.vx-=j*nx*ma;a.vy-=j*ny*ma;b.vx+=j*nx*mb;b.vy+=j*ny*mb;return true;
}
function insideOwnGoal(b){
 return b.side===0?b.x<0:b.side===1&&b.x>W;
}
function returnDisc(board,b,event,rules){
 // Store the stream position on the disc; copied boards and saved shots
 // therefore draw the same free spot as the live physics and headless search.
 const count=(b.returns||0)+1;
 const rng=random(hash([b.restartSeed??0,b.slot,count].join('/')));
 const margin=b.r+2;
 const free=(x,y)=>board.every(o=>o===b||o.off21||(o.x-x)**2+(o.y-y)**2>(o.r+b.r+2)**2);
 const place=(depth,y)=>{
  const x=b.side===0?depth:W-depth;
  if(!free(x,y)||rules>=8&&!fitsCorner(x,y,margin))return false;
  b.x=x;b.y=y;b.vx=0;b.vy=0;b.returns=count;event?.('return',b,null,0);return true;
 };
 for(let i=0;i<32;i++){
  if(place(margin+rng()*(W/2-2*margin),margin+rng()*(H-2*margin)))return;
 }
 // The eleven regulation bodies cannot cover all of these candidate centres.
 for(let y=margin;y<=H-margin;y+=8)for(let x=margin;x<=W/2-margin;x+=8)if(place(x,y))return;
 throw Error('Geen vrije terugzetplek op eigen helft');
}
function restoreDiscs(board,event=null,rules=RULES){
 for(const b of board)if(!b.off21&&insideOwnGoal(b))returnDisc(board,b,event,rules);
}
// Rules 5 introduced continuous collisions. Rules 6 adjust rolling loss only.
const DISC_DRAG=.52,DISC_FRICTION=158,BALL_FRICTION=108,BALL_DRAG=.00046;
const BALL_IMPACT=1.85;
// Rule 9: constant rolling resistance and quadratic drag for the ball.
// The velocity term fades quickly after a rebound. Very fast shots still
// lose speed, without changing the impulse or angle at the cushion.
function speedRatio(v,isBall,rules){
 if(isBall&&rules>=9)return v>0?Math.max(0,1-DT*(BALL_FRICTION/v+BALL_DRAG*v)):0;
 const a=isBall?BALL_FRICTION:rules<6?148:DISC_FRICTION;
 const k=rules<6?(isBall?.55:.78):(isBall?.42:DISC_DRAG);
 return Math.max(0,1-DT*(a/Math.max(1,v)+k));
}
// Planning estimate. All actual contacts, previews and releases use the 120 Hz steps.
function rollDistance(speed,ball=false,rules=RULES){
 if(ball&&rules>=9)return Math.log1p(speed*speed*BALL_DRAG/BALL_FRICTION)/(2*BALL_DRAG);
 const k=rules<6?(ball?.55:.78):(ball?.42:DISC_DRAG);
 const a=ball?BALL_FRICTION:rules<6?148:DISC_FRICTION;
 return speed/k-a/(k*k)*Math.log1p(speed*k/a);
}
function slow(b,rules=RULES){
   const v=Math.sqrt(b.vx*b.vx+b.vy*b.vy);
   const ratio=speedRatio(v,b.side<0,rules);
   b.vx*=ratio;b.vy*=ratio;
   // In old replays the last sub-unit of ball speed decays asymptotically.
   // Stop only once the next integration cannot change either coordinate
   // in floating point. Otherwise the turn waits for underflow (~300 ticks).
   if(rules<9&&b.side<0&&Math.abs(b.vx)<1e-8&&Math.abs(b.vy)<1e-8&&
      b.x+b.vx*DT===b.x&&b.y+b.vy*DT===b.y)b.vx=b.vy=0;
}
// -2 = play continues, -1 = settled, 0/1 = scoring side.
function legacyStep(board,event,rules){
 let moving=false;
 for(let i=0;i<board.length;i++){
   const b=board[i];if(b.off21)continue;if(rules===2&&insideOwnGoal(b)){returnDisc(board,b,event,rules);continue}
   if(!b.vx&&!b.vy)continue;
   moving=true;
   if(rules>=4&&(b.x<80||b.x>W-80)&&(b.y<80||b.y>H-80)){
    advanceCorner(b,event);slow(b,rules);continue;
   }
   b.x+=b.vx*DT;b.y+=b.vy*DT;
   const goal=edges(b,event,rules);if(goal>=0)return goal;
   if(rules===2&&insideOwnGoal(b)){returnDisc(board,b,event,rules);continue}
   slow(b,rules);
 }
 if(!moving){if(rules>=3)restoreDiscs(board,event,rules);return -1;}
 for(let i=0;i<board.length;i++)for(let j=i+1;j<board.length;j++)contact(board[i],board[j],event);
 for(const b of board)if(!b.off21){
   const g=edges(b,event,rules);if(g>=0)return g;
   if(rules===2&&insideOwnGoal(b))returnDisc(board,b,event,rules)
 }
 return -2;
}
// Rule 5. Integrate the same 120 Hz clock, with the time of each impact
// resolved inside the tick. A single time axis covers posts, goals, rails
// and moving circles. The score and the team identities never enter it.
const RULES=10,CORNER=44;
// Tangent planes every 5 degrees approximate a quarter circle to within
// 0.05 units. A grazing shot can follow the bend without infinitely many
// zero-time contacts. The straight rails supply the two end normals.
const bend=Array.from({length:17},(_,i)=>({
 x:Math.sin((17-i)*Math.PI/36),y:Math.sin((i+1)*Math.PI/36)
}));
function fitsCorner(x,y,r){
 const dx=CORNER-Math.min(x,W-x),dy=CORNER-Math.min(y,H-y);
 return dx<=0||dy<=0||bend.every(n=>dx*n.x+dy*n.y<=CORNER-r+1e-8);
}
function bendHit(b,dt,r=b.r){
 const sx=b.x<W/2?1:-1,sy=b.y<H/2?1:-1;
 const dx=(sx>0?b.x:W-b.x)-CORNER,dy=(sy>0?b.y:H-b.y)-CORNER;
 const u=b.vx*sx,v=b.vy*sy;
 let hit=null;
 for(const n of bend){
  const closing=-(u*n.x+v*n.y);
  if(closing<=SPEED_EPS)continue;
  const gap=CORNER-r+dx*n.x+dy*n.y;
  // A pre-8 save may start behind the new cushion. Allow it to leave
  // freely, but reflect further inward motion without relocating the body.
  const t=gap/closing;
  if(t<=dt&&(!hit||t<hit.t))hit={t,nx:sx*n.x,ny:sy*n.y};
 }
 return hit;
}
function bounceBend(b,nx,ny,event,rules){
 const speed=-(b.vx*nx+b.vy*ny);
 const impulse=(1+railE(b,rules,speed,.82+.02*ny*ny))*speed;
 event?.('rail',b,null,speed,impulse);
 b.vx+=impulse*nx;b.vy+=impulse*ny;
}
const TIME_EPS=1e-12, SPEED_EPS=1e-9;
function entryTime(x,y,u,v,r){
 const dot=x*u+y*v;
 if(dot>=-r*SPEED_EPS)return Infinity;
 const c=x*x+y*y-r*r;
 if(c<=0)return 0;
 const det=dot*dot-(u*u+v*v)*c;
 // A true tangent transfers no normal momentum. Use the small root
 // in a form that also works for bodies already almost touching.
 return det>0?c/(Math.sqrt(det)-dot):Infinity;
}
function rail13(b,nx,ny,event,net,rules){
 const u=b.vx,v=b.vy;
 const ix=nx&&nx*u<0?-(1+(net?.82:railE(b,rules,u,.82)))*u:0;
 const iy=ny&&ny*v<0?-(1+(net?.80:railE(b,rules,v,.84)))*v:0;
 // An exact corner has two perpendicular normals. Compute both losses
 // from the incoming vector before changing either component.
 if(ix){event?.('rail',b,null,Math.abs(u),Math.abs(ix));b.vx+=ix}
 if(iy){event?.('rail',b,null,Math.abs(v),Math.abs(iy));b.vy+=iy}
}
function move13(board,dt){
 for(let i=0;i<board.length;i++){
  const b=board[i];if(b.off21||(!b.vx&&!b.vy))continue;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
 }
}
// Closing pairs sharing the same instant must see the same incoming velocities.
// Solve for normal impulses together. Projected Jacobi uses a separate update
// for each iteration, so a lower roster index has no first-mover advantage.
function simultaneous13(board,pairs,event){
 const dv=board.map(()=>({x:0,y:0,n:0}));
 let degree=1;
 const impacts=pairs.map(([i,j])=>{
  const a=board[i],b=board[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  const x=d?dx/d:1,y=d?dy/d:0,u=dv[i],v=dv[j];
  degree=Math.max(degree,++u.n,++v.n);
  const speed=(a.vx-b.vx)*x+(a.vy-b.vy)*y;
  return {a,b,u,v,x,y,speed,target:Math.max(0,speed)*(a.side<0||b.side<0?BALL_IMPACT:1.72),impulse:0};
 });
 for(let pass=0;pass<256;pass++){
  let change=0;
  for(const p of impacts){
   const {a,b,u,v,x,y}=p;
   const applied=(v.x-u.x)*x+(v.y-u.y)*y;
   p.update=Math.max(-p.impulse,(p.target-applied)/(degree*(1/a.m+1/b.m)));
   change=Math.max(change,Math.abs(p.update));
  }
  for(const p of impacts){
   const {a,b,u,v,x,y,update}=p;
   p.impulse+=update;
   u.x-=x*update/a.m;u.y-=y*update/a.m;
   v.x+=x*update/b.m;v.y+=y*update/b.m;
  }
  if(change<1e-12)break;
 }
 for(const {a,b,speed,impulse} of impacts)if(impulse>SPEED_EPS)
  event?.('disc',a,b,speed,impulse/a.m,impulse/b.m);
 for(let i=0;i<dv.length;i++)if(dv[i].n){board[i].vx+=dv[i].x;board[i].vy+=dv[i].y}
}
function step13(board,event,rules){
 let left=DT;
 const n=board.length,netInset=rules>=10?POST:0;
 // A chain of almost touching discs may produce several contacts at t=0.
 // Bound the solver's work in a degenerate pile without forcing a bounce.
 for(let round=0;round<64&&left>0;round++){
  let pairs=null,first=Infinity,who=-1,other=-1,kind='',px=0,py=0,nx=0,ny=0,net=false,playing=false;
  for(let i=0;i<n;i++){
   const b=board[i],vx=b.vx,vy=b.vy;
   if(b.off21||(!vx&&!vy))continue;
   playing=true;
   const x=b.x,y=b.y,r=b.r;
   const xEnd=x+vx*left,yEnd=y+vy*left;
   if(Math.min(y,yEnd)<=r||Math.max(y,yEnd)>=H-r||Math.min(x,xEnd)<=r||Math.max(x,xEnd)>=W-r){
    let tx=Infinity,ty=Infinity,wallX=0,wallY=0,isNet=false;
    if(vy<0&&yEnd<=r){ty=(r-y)/vy;wallY=1}
    if(vy>0&&yEnd>=H-r){ty=(H-r-y)/vy;wallY=-1}
    if(Math.min(x,xEnd)<=r||Math.max(x,xEnd)>=W-r){
     const dir=x<W/2?1:-1,edge=dir===1?0:W;
     const depth=(x-edge)*dir,speed=vx*dir,postX=edge-dir*POST;
     const postY=y<H/2?top:bottom;
     if(Math.abs(y-postY)<=r+POST+Math.abs(vy)*left){
      const t=entryTime(x-postX,y-postY,vx,vy,r+POST);
      if(t<=left&&t<first){first=t;who=i;kind='post';px=postX;py=postY}
     }
     if(speed<0){
      const t=Math.max(0,(r-depth)/speed),at=y+t*vy;
      if(at<=top||at>=bottom){
       tx=t;wallX=dir;
      }else if(b.side<0){
       const g=Math.max(0,(-r-depth)/speed),lineY=y+g*vy;
       if(g<=left&&g<first&&lineY>=top+r&&lineY<=bottom-r){who=i;first=g;kind='goal';nx=dir}
      }else{
       tx=(r-DEPTH-depth)/speed;wallX=dir;isNet=true;
      }
     }
     // Rule 10 joins the side of the net to the inside tangent of the
     // post. Only the exposed arc can deflect a disc coming back out.
     // Check the depth at impact, even when crossing the join in one tick.
     if(netInset&&vy&&y>=top&&y<=bottom){
      const sideY=vy<0?top+netInset+r:bottom-netInset-r;
      const t=Math.max(0,(sideY-y)/vy);
      if(t<=left&&depth+speed*t<=-POST){
       ty=t;wallY=vy<0?1:-1;isNet=true;
      }
     }else if(!netInset&&depth<=0&&y>=top&&y<=bottom){
      isNet=true;
      if(vy<0&&yEnd<=top+r){ty=(top+r-y)/vy;wallY=1}
      if(vy>0&&yEnd>=bottom-r){ty=(bottom-r-y)/vy;wallY=-1}
     }
    }
    const t=Math.max(0,Math.min(tx,ty));
    if(t<=left&&t<first){
     who=i;kind='rail';first=t;net=isNet;
     nx=tx<=ty+TIME_EPS?wallX:0;ny=ty<=tx+TIME_EPS?wallY:0;
    }
   }
   if(rules>=8&&(Math.min(x,xEnd)<CORNER||Math.max(x,xEnd)>W-CORNER)&&
      (Math.min(y,yEnd)<CORNER||Math.max(y,yEnd)>H-CORNER)){
    const hit=bendHit(b,left);
    if(hit&&Math.max(0,hit.t)<first){
     who=i;kind='bend';first=Math.max(0,hit.t);nx=hit.nx;ny=hit.ny;
    }
   }
   for(let j=0;j<n;j++){
    if(i===j)continue;
    const a=board[j];if(a.off21||j<i&&(a.vx||a.vy))continue;
    const dx=a.x-x,rr=a.r+r,u=a.vx-vx;
    if(Math.abs(dx)>rr+Math.abs(u)*left)continue;
    const dy=a.y-y,v=a.vy-vy;
    if(Math.abs(dy)>rr+Math.abs(v)*left)continue;
    const t=entryTime(dx,dy,u,v,rr);
    if(t<=left){
     if(kind==='disc'&&Math.abs(t-first)<=TIME_EPS){
      (pairs??=[[who,other]]).push([Math.min(i,j),Math.max(i,j)]);
      first=Math.min(first,t);
     }else if(t<first){
      pairs=null;kind='disc';first=t;who=Math.min(i,j);other=Math.max(i,j);
     }
    }
   }
  }
  if(!playing){if(!round){restoreDiscs(board,event,rules);return -1}break}
  if(who<0){move13(board,left);break}
  if(first>0){move13(board,first);left-=first}
  const a=board[who];
  if(kind==='goal'){a.x=nx===1?-a.r:W+a.r;return nx===1?1:0}
  if(kind==='rail'){
   if(nx)a.x=nx===1?a.r-(net?DEPTH:0):W-a.r+(net?DEPTH:0);
   if(ny)a.y=ny===1?a.r+(net?top+netInset:0):(net?bottom-netInset:H)-a.r;
   rail13(a,nx,ny,event,net,rules);
  }else if(kind==='bend'){
   bounceBend(a,nx,ny,event,rules);
  }else if(kind==='post'){
   const dx=a.x-px,dy=a.y-py,d=Math.sqrt(dx*dx+dy*dy);
   const ux=d?dx/d:(px<0?1:-1),uy=d?dy/d:0;
   a.x=px+ux*(a.r+POST);a.y=py+uy*(a.r+POST);
   const v=a.vx*ux+a.vy*uy;
   if(v<0){event?.('post',a,null,-v,-1.72*v);a.vx-=1.72*v*ux;a.vy-=1.72*v*uy}
  }else if(pairs){
   simultaneous13(board,pairs,event);
  }else{
   const b=board[other],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy);
   const ux=d?dx/d:1,uy=d?dy/d:0;
   const rel=(b.vx-a.vx)*ux+(b.vy-a.vy)*uy;
   if(rel<0){
    const ma=1/a.m,mb=1/b.m,j=-(a.side<0||b.side<0?BALL_IMPACT:1.72)*rel/(ma+mb);
    event?.('disc',a,b,-rel,j*ma,j*mb);
    a.vx-=j*ux*ma;a.vy-=j*uy*ma;b.vx+=j*ux*mb;b.vy+=j*uy*mb;
   }
  }
 }
 for(let i=0;i<n;i++){
  const b=board[i];if(!b.off21&&(b.vx||b.vy))slow(b,rules);
 }
 return -2;
}
function step(board,event=null,rules=RULES){
 if(rules<5)return legacyStep(board,event,rules);
 return step13(board,event,rules);
}
function launch(board,action,speed){
 const b=board[action.slot];b.vx=Math.round(Math.cos(action.angle)*speed*action.power*1e10)/1e10;b.vy=Math.round(Math.sin(action.angle)*speed*action.power*1e10)/1e10;
}
// A preview can integrate several quiet ticks per moving body at once.
// Drag only shortens the straight-line displacement before first contact.
// Compute conservative bounds against walls, stationary discs and the
// separating plane of two moving discs. Never jump over a possible impact.
// No change to move13, slow, the collision solver or the live tick.
function freeSteps(board){
 let seconds=96*DT,moving=false;
 for(let i=0;i<board.length;i++){
  const a=board[i],vx=a.vx,vy=a.vy;
  if(a.off21||(!vx&&!vy))continue;
  moving=true;
  const r=a.r+1e-6;
  if(a.x<=r||a.x>=W-r){
   // The strip between the inner post tangents also clears both sides
   // of the net. End the batch before exiting that strip or reaching
   // the scoring line (ball) or the back of the net (disc).
   const lo=top+POST+r,hi=bottom-POST-r;
   if(a.y<=lo||a.y>=hi)return 0;
   if(vy<0)seconds=Math.min(seconds,(lo-a.y)/vy);
   else if(vy>0)seconds=Math.min(seconds,(hi-a.y)/vy);
   const end=a.side<0?-a.r+1e-6:r-DEPTH;
   if(vx<0)seconds=Math.min(seconds,(end-a.x)/vx);
   else if(vx>0)seconds=Math.min(seconds,(W-end-a.x)/vx);
  }else{
   if(vx<0)seconds=Math.min(seconds,(r-a.x)/vx);
   else if(vx>0)seconds=Math.min(seconds,(W-r-a.x)/vx);
  }
  if(vy<0)seconds=Math.min(seconds,(r-a.y)/vy);
  else if(vy>0)seconds=Math.min(seconds,(H-r-a.y)/vy);
  // Stop batching before entering a corner square, even if neither
  // straight rail is in reach yet.
  const dx=Math.min(a.x,W-a.x)-CORNER,dy=Math.min(a.y,H-a.y)-CORNER;
  if(dx<=0&&dy<=0){
   // Stay in this quadrant so the corner's inward normals remain valid.
   // The inflated radius stops batching before the actual cushion.
   if(vx)seconds=Math.min(seconds,(W/2-CORNER)/Math.abs(vx));
   if(vy)seconds=Math.min(seconds,(H/2-CORNER)/Math.abs(vy));
   const hit=bendHit(a,seconds,r);
   if(hit)seconds=hit.t;
  }else if(dx<=Math.abs(vx)*seconds&&dy<=Math.abs(vy)*seconds){
   seconds=Math.min(seconds,Math.max(dx>0?dx/Math.abs(vx):0,dy>0?dy/Math.abs(vy):0));
  }
  if(seconds<2*DT)return 0;
  const speed2=vx*vx+vy*vy;
  for(let j=0;j<board.length;j++){
   if(j===i)continue;
   const b=board[j];if(b.off21)continue;
   const dx=b.x-a.x,dy=b.y-a.y,rr=r+b.r;
   const dot=dx*vx+dy*vy;
   if(!b.vx&&!b.vy){
    if(dot<=0)continue;
    const cross=dx*vy-dy*vx,det=rr*rr*speed2-cross*cross;
    if(det<=0)continue;
    seconds=Math.min(seconds,(dx*dx+dy*dy-rr*rr)/(dot+Math.sqrt(det)));
   }else if(j>i){
    const closing=Math.max(0,dot)+Math.max(0,-dx*b.vx-dy*b.vy);
    if(closing<=0)continue;
    const sq=dx*dx+dy*dy;
    seconds=Math.min(seconds,(sq-rr*Math.sqrt(sq))/closing);
   }
   if(seconds<2*DT)return 0;
  }
 }
 return moving?Math.floor(seconds/DT):0;
}
function settle(board,trackSide=-1){
 let near=Infinity;
 const goalX=trackSide===0?W:0,ball=board.at(-1);
 for(let n=1;n<=1200;n++){
   const safe=freeSteps(board);
   if(safe){
    let elapsed=0;
    for(let i=0;i<board.length;i++){
     const a=board[i];if(a.off21||(!a.vx&&!a.vy))continue;
     let ticks=0,x=a.x,y=a.y,vx=a.vx,vy=a.vy;
     const isBall=a.side<0,track=trackSide>=0&&a===ball;
     while(ticks<safe&&(vx||vy)){
      x+=vx*DT;y+=vy*DT;
      const ratio=speedRatio(Math.sqrt(vx*vx+vy*vy),isBall,RULES);
      vx*=ratio;vy*=ratio;
      ticks++;
      if(track)near=Math.min(near,Math.hypot(goalX-x,Math.max(0,Math.abs(y-H/2)-GOAL)));
     }
     a.x=x;a.y=y;a.vx=vx;a.vy=vy;
     elapsed=Math.max(elapsed,ticks);
    }
    if(trackSide>=0)near=Math.min(near,Math.hypot(goalX-ball.x,Math.max(0,Math.abs(ball.y-H/2)-GOAL)));
    n+=elapsed-1;continue;
   }
   const out=step(board);
   if(trackSide>=0)near=Math.min(near,Math.hypot(goalX-ball.x,Math.max(0,Math.abs(ball.y-H/2)-GOAL)));
   if(out!==-2)return {goal:out,steps:n,near};
 }
 throw new Error('Physics did not settle');
}

// Distance in free space, using the same fixed steps and drag as a real disc.
function freeRange(speed){
 const disc={vx:speed,vy:0,side:0};let distance=0;
 for(let i=0;i<1200&&disc.vx>0;i++){distance+=disc.vx*DT;slow(disc)}
 return Math.round(100*distance/W);
}

return {BALL,BALL_IMPACT,RULES,rollDistance,LEGACY_CORNER,CORNER,fitsCorner,DEPTH,DT,GOAL,H,HZ,POST,R,W,body,cloneBoard,freeRange,launch,restoreDiscs,settle,step};
})();
