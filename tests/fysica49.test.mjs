import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.location=new URL('https://localhost/');
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {core_physics:P,core_players:U,core_match:M,data_clubs:{clubs}}=await engine();
const {ui_pitch:V}=await engine('ui/game.js','ui/live.js');
const {W,H,HZ,BALL,R}=P;
const disc=(x,y,vx=0,vy=0,m=2,side=0,slot=0)=>({...P.body(x,y,R,m,side,slot),vx,vy});
const ball=(x,y,vx=0,vy=0)=>({...P.body(x,y,BALL,.68,-1,10),vx,vy});
const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol,JSON.stringify({x,y,tol}));
const energy=b=>b.reduce((z,v)=>z+.5*v.m*(v.vx**2+v.vy**2),0);
const speed=b=>Math.hypot(b.vx,b.vy);
function flight(start,frame=[1000/HZ],show){
 const events=[],b=P.cloneBoard(start),steps=[];
 let calls=0,tick=0,credit=0,drawn=0;
 while(++calls<10000){
  credit+=Math.min(250,frame[(calls-1)%frame.length]);
  let result=-2;
  while(credit+1e-8>=1000/HZ){
   const initial=energy(b);tick++;
   result=P.step(b,(kind,a,c,v,da,db)=>{
    events.push({tick,kind,actor:a.slot,other:c?.slot,point:[a.x,a.y],v,da,db,vector:[a.vx,a.vy],second:c&&[c.vx,c.vy]});
    if(kind==='disc'){
     near(a.m*da,c.m*db);
     near(Math.hypot(a.x-c.x,a.y-c.y),a.r+c.r,1e-6);
    }
   });
   assert.ok(energy(b)<=initial+1e-7,'geen energiewinst op stap '+tick);
   for(const [i,t] of b.entries()){
    if(t.off21)continue;
    for(const o of b.slice(0,i))if(!o.off21)assert.ok(Math.hypot(o.x-t.x,o.y-t.y)>=o.r+t.r-1e-6,'overlap op stap '+tick);
   }
   credit=Math.max(0,credit-1000/HZ);
   steps.push(b.map(o=>[o.x,o.y,o.vx,o.vy]));
   if(result!==-2)break;
  }
  if(show){show(b);drawn++}
  if(result!==-2)return {steps,events,result,tick,b,drawn};
 }
 assert.fail('Lichamen bleven te lang bewegen');
}
const light=U.bodyMass({mass:1}),heavy=U.bodyMass({mass:99});
test('01-01/03/04/13 · kracht, massa en contactpunt in beide richtingen',()=>{
 assert.deepEqual([W,H,HZ,R,BALL,P.GOAL,P.POST,P.DEPTH,P.CORNER],[840,480,120,27,10,86,4,62,44]);
 const m=M.createMatch(...[1,5].map(i=>U.teamFrom(clubs[i],5)),{seed:9,first:0});
 assert.deepEqual(m.board.map(t=>t.r),[...Array(10).fill(27),10]);
 const summary=[];
 for(const oblique of [0,.83])for(const fraction of [.035,.5,1])for(const k of [1,99]){
  const launch=U.powerLimit({power:k,fit:100})*fraction,dx=(R+BALL)*Math.sqrt(1-oblique**2);
  const blocked=[];
  for(const mass of [light,heavy]){
   let left;
   for(const sign of [-1,1]){
    const a=disc(W/2-sign*(dx+.1),H/2+(R+BALL)*oblique,0,0,mass);
    const b=[a,ball(W/2,H/2)];
    P.launch(b,{angle:sign===1?0:Math.PI,power:fraction,slot:0},launch/fraction);
    near(speed(a),launch);
    const r=flight(b),impact=r.events[0];
    assert.equal(impact.kind,'disc');near(impact.point[0],W/2-sign*dx);
    near(impact.v,Math.abs(impact.vector[0])*Math.sqrt(1-oblique**2));
    near(impact.da+impact.db,impact.v*P.BALL_IMPACT);
    if(sign===-1)left=r;
    else{
     assert.equal(left.tick,r.tick);assert.equal(r.result<0?-1:1-r.result,left.result);
     near(left.b[1].x+r.b[1].x,W,1e-5);near(left.b[1].y,r.b[1].y,1e-5);
     blocked.push({mass,ball:impact.db,shooter:impact.da,steps:r.tick});
    }
   }
  }
  assert.ok(blocked[1].ball>blocked[0].ball&&blocked[1].shooter<blocked[0].shooter);
  summary.push({oblique,fraction,k,launch,blocked});
 }
 for(const offset of [0,41])for(const dir of [-1,1]){
  const move=(a,b)=>{
   const x=300-dir*(Math.sqrt((2*R)**2-offset**2)+.1);
   const v=flight([disc(x,200+offset,dir*200,0,a),disc(300,200,0,0,b,1,1)]);
   return Math.hypot(v.b[1].x-300,v.b[1].y-200);
  };
  assert.ok(move(light,heavy)<move(heavy,light));
  console.log('blokkeren',offset,dir,move(light,heavy),move(heavy,light));
 }
 console.log('impact',JSON.stringify(summary));
});
test('01-05/07/15 · drie contacten, een opgesloten bal en een scheve uitweg',()=>{
 const first=disc(220,300,450),second=disc(300,300,0,0,2,1,1),third=disc(365,300,0,0,1.3,1,2);
 const start=[first,second,third,ball(410,300)];
 const goal=flight(start);
 assert.equal(goal.result,0);
 assert.equal(P.settle(P.cloneBoard(start)).goal,goal.result);
 // Repeat outside the goal mouth to measure rolling all the way to rest.
 start.forEach(t=>t.y=380);
 const r=flight(start);assert.ok(r.events.length>=3);
 assert.deepEqual(r.events.slice(0,3).map(e=>[e.actor,e.other]),[[0,1],[1,2],[2,10]]);
 assert.ok(r.b.every(t=>!speed(t)));
 assert.deepEqual(P.settle(P.cloneBoard(start)).goal,r.result);
 console.log('ketting',JSON.stringify({contacts:r.events,steps:r.tick,penultimate:r.steps.at(-3)}));
 for(const delay of [0,1e-6,.01,.5])for(const gap of [0,1]){
  const b=[disc(383-gap,220,150,0,1,0,0),disc(457+gap+delay,220,-150,0,1,1,5),ball(420,220)];
  const v=flight(b),reverse=flight([b[1],b[0],b[2]]);
  near(v.b[2].x,reverse.b[2].x,1e-5);
  if(!delay)near(v.b[2].x,420);
  assert.ok(v.b.every(t=>!speed(t)));
 }
 const small=U.powerLimit({power:1,fit:100});
 for(const fraction of [.035,.04,.05]){
  const r=flight([disc(82,80,small*fraction)]);
  assert.ok(r.b[0].x>82&&r.b[0].x<85);
 }
 const out=flight([disc(200,45,small*.8,-small*.6),ball(282,45)]);
 assert.ok(out.events[0].kind==='rail'&&out.events.some(e=>e.kind==='disc'));
 assert.ok(out.b[1].x>282);
});
test('01-08 · bal op beide doellijnen en een fractie ervoor en erover',()=>{
 for(const s of [0,1])for(const delta of [-.0001,0,.0001]){
  const dir=s?1:-1,edge=s?W:0;
  const b=ball(edge+dir*(BALL-1+delta),H/2,120*dir);
  const result=P.step([b]);
  assert.equal(result,delta<0?-2:s?0:1);
  if(delta>=0)assert.equal(b.x,edge+dir*BALL);
 }
});
test('01-09/10 · volle helft, gedeeltelijk en volledig achter de lijn, opslag en tweede herstel',()=>{
 for(const s of [0,1])for(let seed=1;seed<=64;seed++){
  const depth=d=>s?W-d:d;
  const board=[0,-.00001,-20].map((x,i)=>({...disc(depth(x),178+60*i,0,0,2,s,5*s+i),restartSeed:seed}));
  for(let i=0;i<7;i++)board.push(disc(depth(80+90*(i%4)),120+Math.floor(i/4)*205,0,0,2,i<2?s:1-s,i+3));
  board.push(ball(depth(180),240));
  const loaded=JSON.parse(JSON.stringify(board)),before=structuredClone(board),returns=[];
  assert.equal(P.step(board,(kind,b)=>returns.push([kind,b.slot])),-1);
  assert.equal(returns.length,2);
  P.restoreDiscs(loaded);
  assert.deepEqual(loaded,board);
  P.restoreDiscs(loaded);assert.deepEqual(loaded,board);
  for(const [i,b] of board.entries()){
   if(i!==1&&i!==2){assert.deepEqual(b,before[i]);continue}
   assert.ok(depth(b.x)>R&&depth(b.x)<W/2-R);
   assert.ok(P.fitsCorner(b.x,b.y,R));
   for(const o of board)if(o!==b)assert.ok(Math.hypot(o.x-b.x,o.y-b.y)>o.r+b.r);
  }
 }
});
test('01-02/06/11/14 · tekening, projectie en afloop op vier schermfrequenties en bij vertraagde frames',()=>{
 // Observe actual pitch drawing commands. Pixels are checked separately in Chromium.
 const arc=[],posts=[],bends=[],nets=[];
 const stub=()=>new Proxy({
   arc:(x,y,r)=>{if(r===BALL&&x)arc.push([x,y]);if(r===P.POST)posts.push([x,y])},
   arcTo:(...args)=>bends.push(args),
   strokeRect:(...args)=>nets.push(args),
   createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})
  },{get(t,key){return t[key]??(()=>{})}});
 const context=stub();
 globalThis.Image=class extends EventTarget {};
 document.createElement=()=>({addEventListener(){},getContext:stub});
 const m=M.createMatch(...[1,5].map(i=>U.teamFrom(clubs[i],5)),{seed:9,first:0});
 for(const b of m.board)b.off21=true;
 m.phase='rolling';m.rules13=P.RULES;
 const table=[
  ['open',ball(12,169,-93),1],
  ['paal',ball(21,158,-111),-1],
  ['hoek',ball(175,70,-1350,-430),-1],
  ['langs de band',ball(160,10.05,850,-1),-1],
  ['twee banden',ball(140,365,635,-1680),0]
 ];
 for(const [name,b,goal] of table){
  const base=flight([b]);
  assert.equal(base.result,goal,name);
  if(name==='paal')assert.ok(base.events.some(e=>e.kind==='post'));
  if(name==='hoek')assert.ok(base.events.some(e=>e.point.every(v=>v<P.CORNER)));
  if(name==='twee banden')assert.ok(base.events.length>=2);
  const frames=[];
  for(const [i,timing] of [[1000/30],[1000/60],[1000/90],[1000/144],[17,426,12,8,194,71]].entries()){
   const [width,height,pixel]=[[320,568,1],[844,390,2],[390,844,2.7],[1371,752,1.25],[520.4,289.1,1.55]][i];
   globalThis.devicePixelRatio=pixel;
   const box={width,height,left:22.3,top:36.4};
   const canvas={getContext:()=>context,getBoundingClientRect:()=>box};
   const rotate=width<height;
   const r=flight([b],timing,([current])=>{
    m.board[10]=current;arc.length=0;
    const project=V.draw(canvas,m,{rotate});
    assert.deepEqual(arc.at(-1),[current.x,current.y]);
    const d=Math.min(pixel,2),cw=Math.round(width*d),ch=Math.round(height*d);
    const scale=Math.min(cw/(rotate?516:984),ch/(rotate?984:516));
    const dx=(current.x-W/2)*scale,dy=(current.y-H/2)*scale;
    const click=project({clientX:box.left+width*(.5+(rotate?dy:dx)/cw),clientY:box.top+height*(.5+(rotate?-dx:dy)/ch)});
    near(click.x,current.x);near(click.y,current.y);
   });
   assert.deepEqual(r.steps,base.steps);
   assert.deepEqual(r.events,base.events);
   assert.equal(r.result,base.result);
   frames.push(r.drawn);
  }
  console.log('beelden',name,base.tick,frames,base.events.map(e=>[e.kind,e.tick]));
 }
 for(const x of [-P.POST,W+P.POST])for(const y of [H/2-P.GOAL,H/2+P.GOAL])
  assert.ok(posts.some(p=>p[0]===x&&p[1]===y));
 assert.ok(bends.filter(a=>a[4]===P.CORNER).length>=4);
 assert.equal(nets.filter(a=>Math.abs(a[2])===P.DEPTH&&a[3]===2*(P.GOAL-P.POST)).length,2);
});
