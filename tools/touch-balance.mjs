// node tools/touch-balance.mjs old/site [64] [23801] [4] [c68] [c33] [fixed level]
// SSL_SITE selects the opponent and UI. With a pre-fine-aim opponent use
// dist/site for the controls, or select them explicitly with SSL_UI_SITE.
// This automated planner can test many more trajectories than a human.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {engine} from '../tests/bundle.mjs';

const [old,count='64',first='23801',pixels='4',home='c68',away='c33',level]=process.argv.slice(2);
// Optional fixed search level for the person making gestures, independent
// of their squad. It never replaces the opposing club's own trainer.
const reader=level==null?null:Number(level);
assert.ok(reader===null||Number.isInteger(reader)&&reader>=1&&reader<=99);
const n=Number(count),start=Number(first),step=Number(pixels)*840/1120;
assert.ok(old&&Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(start)&&step>0&&step<=22,
  'Gebruik node tools/touch-balance.mjs <uitgepakte site van 2.38> [aantal] [eerste seed] [stap in opnamepixels] [thuis-ID] [uit-ID] [vast niveau testspeler]');

const site=process.env.SSL_SITE||'dist/site';
const {core_ai:cpu,core_match:M,core_players:U,core_clock:K,data_clubs:{clubs}}=await engine();
const fineUI=dir=>readFileSync(dir+'/ui/game.js','utf8').includes('fineLever=1000');
const uiSite=process.env.SSL_UI_SITE||(fineUI(site)?site:'dist/site');
assert.ok(fineUI(uiSite),'Bouw eerst een versie met fijn richten of kies deze met SSL_UI_SITE.');
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
process.env.SSL_SITE=uiSite;
const {ui_shot_input:input,core_aim_guide:{aimGuide}}=await engine('ui/game.js','ui/month.js');
process.env.SSL_SITE=site;

// Adapt only the frozen player's in-memory search. Test attainable actions
// BEFORE scoring them. The 3-unit observation grid equals four recording
// pixels. The original probe uses the squad reading level by default.
const source=readFileSync(old+'/world/game-worker.js','utf8');
assert.equal(createHash('sha256').update(source).digest('hex'),
  'da6224be7a3b8e8dbf6a5ffb5359eb231f4743e6e067b9098a1e05cce802582c','Gebruik de originele 2.38-worker.');
const hook='function offer(a){\n  if(!a)return;';
const decision=source.slice(0,source.indexOf('const module14='))
  .replace(hook,hook+'\n  if(deep&&s===0)a=gesture(m,a);')
  .replace('const grid=planningGrid(level),','const grid=3,');
const makePlayer=Function('gesture',decision+'\nreturn {choose:module13.chooseShot,clock:module5};');

function gesture(m,a,fine){
  const reach=22+131*(a.power-.035)/.965;
  let dx=Math.round(Math.cos(a.angle)*reach/step)*step,dy=Math.round(Math.sin(a.angle)*reach/step)*step;
  if(Math.hypot(dx,dy)<22){
    if(Math.abs(dx)>=Math.abs(dy))dx+=Math.sign(dx)*step;
    else dy+=Math.sign(dy)*step;
  }
  const power=.035+.965*Math.min(1,(Math.hypot(dx,dy)-22)/131),raw=Math.atan2(dy,dx);
  const p=M.active(m,a.slot),diff=Math.atan2(Math.sin(a.angle-raw),Math.cos(a.angle-raw));
  // The same physical step moves the second finger across the arrow.
  const shift=fine&&Math.cos(a.angle-U.releaseAngle(p,raw))<1-1e-12?
    Math.max(-24,Math.min(24,Math.round(diff*1000/step)*step)):0;
  const heading=shift?Math.atan2(Math.sin(raw+shift/1000),Math.cos(raw+shift/1000)):raw;
  return {...a,dx,dy,power,angle:U.releaseAngle(p,heading),shift};
}

function release(m,a){
  const field={getBoundingClientRect:()=>({width:688,height:1312,left:0,top:0}),setPointerCapture(){}};
  let submitted,shown,selected;
  input.bindShotInput(field,{
    project:e=>e.p,center:i=>m.board[i],legal:()=>true,
    select:p=>{const hit=input.pickDisc(m.board,p);if(hit>=0)selected=hit;return {slot:selected}},
    preview:shot=>{if(shot)shown=shot},submit:shot=>{submitted=shot}
  });
  const touch=(kind,pointerId,p)=>field['onpointer'+kind]({pointerId,p,pointerType:'touch',button:0,preventDefault(){}});
  // Tap to preselect, then drag in empty space even for discs at the rail.
  const b=m.board[a.slot];
  touch('down',1,b);touch('up',1,b);
  let origin;
  for(let x=208;x<=632&&!origin;x+=36)for(let y=168;y<=312;y+=36){
    if(input.pickDisc(m.board,{x,y})<0&&Math.hypot(x-a.dx-b.x,y-a.dy-b.y)>70){origin={x,y};break}
  }
  assert.ok(origin);
  const end={x:origin.x-a.dx,y:origin.y-a.dy};
  touch('down',2,origin);touch('move',2,end);
  if(a.shift){
    const raw=Math.atan2(a.dy,a.dx);
    touch('down',3,b);
    touch('move',3,{x:b.x-a.shift*Math.sin(raw),y:b.y+a.shift*Math.cos(raw)});
  }
  touch('up',2,end);
  assert.equal(submitted,shown);
  assert.equal(submitted.slot,a.slot);
  assert.ok(Math.abs(submitted.power-a.power)<1e-10);
  const p=M.active(m,a.slot),ray=aimGuide(p,b,submitted.angle,submitted.power);
  assert.ok(Math.cos(Math.atan2(ray.endY-ray.y,ray.endX-ray.x)-a.angle)>1-1e-12);
  assert.ok(Math.cos(U.releaseAngle(p,submitted.angle)-a.angle)>1-1e-12);
  return submitted;
}

for(const fine of [false,true]){
  const player=makePlayer((m,a)=>gesture(m,a,fine));
  const result={wins:0,draws:0,losses:0,gf:0,ga:0,winsBy3Plus:0,cleanSheets:0,touches:0,adjusted:0,counterGoalsAgainst:0};
  for(let seed=start;seed<start+n;seed++){
    const team=(id,offset)=>U.teamFrom(clubs.find(c=>c.id===id),seed+offset);
    const m=M.createMatch(team(home,0),team(away,7),{seed,perHalf:20});
    M.setupCoaches(m,[0]);m.coaches17=[false,true];
    while(m.phase!=='done'){
      assert.ok(m.count<500);
      if(m.phase==='break'){M.autoSub(m,1);M.resumeHalf(m);continue}
      const side=m.turn,clock=side?K:player.clock;
      M.advanceAim(m,Math.max(0,clock.preparation(m)-m.clock.aim));
      if(m.phase!=='aim'||m.turn!==side)continue;
      if(side)M.autoSub(m,side);
      const a=side?cpu.chooseShot(m):player.choose(m,reader);
      const manual=!side&&!a.skip21;
      if(manual){result.touches++;if(a.shift)result.adjusted++}
      assert.ok(M.shoot(m,manual?release(m,a):a));
      while(m.phase==='rolling')M.tick(m);
    }
    const [gf,ga]=m.score;
    result[gf>ga?'wins':gf===ga?'draws':'losses']++;
    result.gf+=gf;result.ga+=ga;
    if(gf-ga>=3)result.winsBy3Plus++;
    if(!ga)result.cleanSheets++;
    result.counterGoalsAgainst+=m.actions20.filter(a=>a.s===1&&a.counter&&a.goal===1).length;
  }
  console.log(JSON.stringify({site,uiSite,home,away,n,start,reader,pixels:Number(pixels),fine,...result}));
}
