import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_tournament_panels:T,world_career:C}=await engine('ui/game.js','ui/month.js');
test('Een oude naam, verdwenen club, eigen rang, strafpunten en ontbrekende reputatie zijn onafhankelijk van vandaag',()=>{
 const w=C.createWorld('c0',23903);
 const before='Oude naam & zonen',after='Andere naam',gone='Gestopt & weg';
 w.teams.c0.name=after;
 w.defunct22={c999999:{name:gone,country:'Nederland'}};
 const entry=(year,rep)=>({year,club:'c0',winners:{Nederland:'c999999'},champions:{Nederland:'c0'},
  clubs:{c0:{place:1,division:0,next:0,staff20:['Oude trainer',rep],points42:{earned:35,deducted:2,total:33}},
    c999999:{place:8,division:0,next:1,points42:{earned:7,deducted:0,total:7}}},
  track32:{clubs:{c0:['Nederland',0,before]}},reports:[],
  scores:[['c999999','c0',3,2,141,'cup','Nederland',5]]});
 const h=entry(3,96);w.history=[h,entry(2,null),entry(1,95)];
 assert.equal(T.title33(w,h,'c0'),before);
 assert.equal(T.title33(w,h,'c999999'),gone);
 assert.equal(T.final33(h,'Nederland').action,'archscore:3:0');
 assert.equal(T.final33(h,'Engeland'),undefined);
 const html=T.archiveView(w,3,'c0');
 assert.match(html,/Oude naam &amp; zonen/);
 assert.match(html,/Nu Andere naam/);
 assert.match(html,/Gestopt &amp; weg/);
 assert.match(html,/2 strafpunten/);
 assert.match(html,/33 pt/);
 assert.match(html,/Seizoen 2 · onbekend/);
 assert.doesNotMatch(html,/height:0%/);
 assert.match(html,/height:95%/);
 assert.match(html,/height:96%/);
 assert.match(html,/old20:3:c999999/);
 const retired=T.archiveView(w,3,'c999999');
 assert.match(retired,/Degradatie/);
 assert.match(retired,/archscore:3:0/);
});
