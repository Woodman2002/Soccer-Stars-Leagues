import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const title={focus(){document.activeElement=this}};
const sheet={
 open:true,contains(node){return node===title},
 setAttribute(key,value){assert.equal(key,'aria-labelledby');this.label=value},
 querySelector(selector){return selector==='#sheetTitle49'?title:null},
 querySelectorAll(){return []}
};
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}},querySelector:q=>q==='#sheet'?sheet:null};
globalThis.location=new URL('https://localhost/');
const {core_match:M,core_penalties:P,world_career:C,ui_team_sheet:S}=await engine('ui/game.js','ui/month.js');
const w=C.createWorld('c0',23901),f=w.fixtures.find(x=>x.type==='league'&&x.h==='c0');
const start=(n,side=0)=>{
 const m=M.createMatch(w.teams[f.h],w.teams[f.a],{first:side});
 m.teams[side].roster.length=n;
 m.teams[side].roster.forEach((p,i)=>p.name='Speler-'+i);
 m.count=4;m.kick=false;m.clock.elapsed=m.clock.regular/3;
 return m;
};
function render(m,side=0){
 const restored=JSON.parse(JSON.stringify(m)),old=structuredClone(restored);
 document.activeElement=null;
 S.teamSheet(w,f,restored,side,true);
 assert.equal(sheet.label,'sheetTitle49');
 assert.match(sheet.innerHTML,/<h2 id="sheetTitle49">[^<]+<\/h2>/);
 assert.equal(document.activeElement,title);
 assert.equal(title.tabIndex,-1);
 assert.deepEqual(restored,old);
 return sheet.innerHTML;
}
function injury(m,side){
 m.injuries21=[{s:side,id:1,severity:3,days:20,kind:'Enkelbandletsel'}];
 M.injured21(m);
}
test('Bij hervatten blijft de lege plek na uitval zichtbaar zonder een vijfde veldspeler te suggereren',()=>{
 for(const [side,n] of [[0,5],[1,8]]){
  const m=start(n,side);
  if(n>5){
   assert.ok(M.substitute(m,side,2,5));assert.ok(M.substitute(m,side,3,6));
   assert.equal(M.remainingSubs(m,side),0);
  }
  injury(m,side);
  assert.ok(m.board[5*side+1].off21);
  const html=render(m,side);
  assert.equal(html.match(/class="shirt22"/g).length,4);
  assert.doesNotMatch(html,/class="shirt22"[^>]*>2<|De eerste vijf/);
  assert.match(html,/class="shirt22"[^>]*>5</);
  assert.match(html,/Uitgevallen · Speler-1/);
  assert.equal(html.match(/Speler-1/g).length,1);
  if(n>5){
   assert.match(html,/Beide wissels zijn gebruikt/);
   assert.doesNotMatch(html,/Speler-7/);
  }else assert.match(html,/Geen wisselspelers beschikbaar/);
 }
});
test('Na een noodwissel staat de invaller op het veld en is één wissel over',()=>{
 const m=start(7);
 injury(m,0);
 assert.equal(m.lastSub,undefined,'Een verplichte noodwissel is geen afweging van de trainer');
 const into=m.on[0][1],other=into===5?6:5;
 assert.ok(into>=5);
 const html=render(m);
 assert.equal(html.match(/class="shirt22"/g).length,5);
 assert.ok(html.includes('<b>'+(into+1)+'</b>Speler-'+into));
 assert.doesNotMatch(html,/class="shirt22"[^>]*>2</);
 const bench=html.split('Beschikbare wissels')[1];
 assert.ok(bench.includes('Speler-'+other));
 assert.ok(!bench.includes('Speler-'+into));
 assert.match(bench,/1 wissel over/);
});
test('De twee gekozen rustwissels zijn nog aanpasbaar en tellen na hervatten precies eenmaal',()=>{
 const m=start(8);
 m.phase='break';m.clock.elapsed=m.clock.regular/2;
 assert.ok(M.substitute(m,0,1,5));assert.ok(M.substitute(m,0,2,6));
 const plan=render(m);
 assert.match(plan,/ingepland/);
 assert.doesNotMatch(plan,/Speler-7|Beide wissels zijn gebruikt/);
 M.resumeHalf(m);
 const html=render(m);
 assert.match(html,/Beide wissels zijn gebruikt/);
 assert.doesNotMatch(html,/Speler-7|ingepland/);
});
test('In een hervatte strafschoppenserie zijn de reserves geen beschikbare wissels',()=>{
 const m=start(7);
 P.beginSeries(m);
 const html=render(m);
 assert.match(html,/strafschoppenserie/i);
 assert.doesNotMatch(html,/Speler-5|Speler-6/);
});

test('Een eenmalige opstelling behoudt eigen rugnummers bij terugkeer uit de wedstrijd',()=>{
 const m=start(7),club=w.teams[m.teams[0].id];
 const old=club.shirts14;
 try{
  club.shirts14={[m.teams[0].roster[4].id]:99};
  [m.on[0][0],m.on[0][4]]=[4,0];
  const html=render(m);
  assert.match(html,/<b>99<\/b>Speler-4/);
  assert.match(html,/class="shirt22"[^>]*>99</);
  assert.deepEqual(club.shirts14,{[m.teams[0].roster[4].id]:99});
 }finally{
  if(old===undefined)delete club.shirts14;else club.shirts14=old;
 }
});
