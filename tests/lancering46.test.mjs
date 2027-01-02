import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.location=new URL('https://localhost/');
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {core_physics:F,core_players:P,core_aim_guide:G,core_match:M,ui_shot_gauge:U,data_clubs:{clubs}}=await engine('ui/game.js','ui/live.js');
function draw(p,power){
 const nodes={};
 const el=q=>nodes[q]??={style:{},setAttribute(name,value){this[name]=value}};
 U.updateGauge({querySelector:el},p,power);
 return {fill:parseFloat(el('#pfill').style.width),max:parseFloat(el('#pmax').style.left),
  range:el('#travel').textContent,request:el('#pvalue').textContent};
}
test('De richtlijn, de krachtmeter en de eerste snelheid gebruiken voor alle spelers één schaal',()=>{
 const initial=M.createMatch(P.teamFrom(clubs[1],5),P.teamFrom(clubs[6],7),{seed:2381,first:0,perHalf:20});
 const cap=P.powerLimit({power:99,fit:100});
 for(const power of [1,33,67,73,99])for(const aim of [1,63,99])for(const fit of [25,100]){
  for(const pull of [.035,.25,.5,1]){
   const m=structuredClone(initial),p=M.active(m,0),b=m.board[0];
   Object.assign(p,{fit,power,aim});
   const angle=.3365,ray=G.aimGuide(p,b,angle,pull),ui=draw(p,pull);
   const length=Math.hypot(ray.endY-ray.y,ray.endX-ray.x);
   const speed=pull*P.powerLimit(p);
   assert.ok(Math.abs(length/speed-.235)<1e-10);
   assert.equal(ui.request,pull===.035?'3,5%':Math.round(pull*100)+'%');
   assert.equal(ui.range,F.freeRange(speed)?F.freeRange(speed)+'%':'<1%');
   assert.ok(Math.abs(ui.max-100*P.powerLimit(p)/cap)<.01,JSON.stringify(ui));
   assert.ok(Math.abs(ui.fill-100*speed/cap)<.01);
   assert.ok(M.shoot(m,{slot:0,angle,power:pull}));
   assert.ok(Math.abs(b.vx-speed*(ray.endX-ray.x)/length)<1e-7);
   assert.ok(Math.abs(b.vy-speed*(ray.endY-ray.y)/length)<1e-7);
  }
 }
 assert.equal(draw(null,0).fill,0);
 assert.equal(draw(null,0).range,'–');
 assert.equal(draw({power:67,fit:100},0).range,F.freeRange(P.powerLimit({power:67,fit:100}))+'%');
});

test('Kleine tikken en bijna volle inzet blijven herkenbaar zonder extra nullen',()=>{
 for(const [power,label] of [[.035,'3,5%'],[.0351,'3,5%'],[.04,'4%'],[.04296875,'4,3%'],[.09,'9%'],[.1,'10%'],[.995,'99,5%'],[1,'100%']]){
  assert.equal(draw({power:80,fit:95},power).request,label);
 }
});
