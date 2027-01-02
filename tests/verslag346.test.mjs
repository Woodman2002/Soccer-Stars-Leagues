import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_ai:A,world_career:C,core_match_stats:M}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_statistics:ui}=await engine('ui/game.js','ui/month.js');
delete globalThis.document; // No image loading when rendering the match sheet.
const world=C.createWorld('c0',23901),f=world.fixtures.find(x=>x.type==='league'&&x.h==='c0');
world.day=f.day;
const match=A.simulate(C.matchFor(world,f));
assert(C.commitMatch(world,f,match.score,match.winner,match));
function render(game){
 const links={};
 const html=ui.matchDetail(game,['A','B'],(p,label)=>label&&p.id?'['+p.id+']':'',links);
 return {html,links};
}

test('Beide opslagvormen gebruiken dezelfde doelpunten, tijdstippen en spelers zonder de wedstrijd te veranderen',()=>{
 const before=structuredClone(f);
 const compact={...f,analysis21:null,packed23:M.packReport23(f.analysis21)};
 assert(f.goals.length>0);
 const goals=f.analysis21.actions.filter(a=>a[9]>=0).map(a=>a[0]);
 assert.equal(goals.length,f.goals.length);
 for(const game of [f,compact]){
  const {html,links}=render(game);
  assert.deepEqual(links.goals,goals);
  assert.equal((html.match(/class="chance346"/g)||[]).length,2);
  for(const p of f.analysis21.rows){
   const only=f.analysis21.rows.filter(row=>row.s===p.s&&row.name===p.name).length===1;
   assert.equal(links.name(p.s,p.name),only?'['+p.id+']':p.name);
  }
  assert.equal(links.name(1,'<onbekend>'),'&lt;onbekend&gt;');
 }
 assert.deepEqual(f,before);
});

test('Geen verwisseling van clubs of naamgenoten bij oudere of onvolledige uitslagen',()=>{
 const copy=structuredClone(f);
 const row=side=>copy.analysis21.rows.filter(p=>p.s===side);
 const home=row(0)[0],away=row(1)[0];
 const name='Naamgenoot';
 home.name=away.name=name;
 copy.goals=[{side:1,time:'19:47',own:true,player:name}];
 copy.sc=[0,1];
 // The artificial log may not be aligned with the real actions.
 copy.goals[0].half=4;
 let {html,links}=render(copy);
 assert.equal(links.name(0,name),'['+home.id+']');
 assert.equal(links.name(1,name),'['+away.id+']');
 assert(html.includes('['+home.id+'] (eigen doelpunt)'));
 assert.equal(links.goals,undefined);
 assert(!html.includes('goalTime346'));
 row(0)[1].name=name;
 ({html,links}=render(copy));
 assert.equal(links.name(0,name),name);
 assert.equal(links.name(1,name),'['+away.id+']');
 assert(html.includes('Naamgenoot (eigen doelpunt)'));
 const plain=render({...copy,analysis21:null,packed23:null});
 assert.equal(plain.links.name,undefined);
 assert(!plain.html.includes('goalTime346'));
});
