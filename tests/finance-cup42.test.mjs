import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F}=await engine();

function setup(){
 const w=C.createWorld('c0',23901),t=w.teams.c237,u=w.teams.c230;
 w.day=21;w.entries=[];w.history=[];
 t.board20.risk=.73;t.board20.ambition=.77;
 const f={type:'cup',h:t.id,a:u.id,id:'cup',stage:1,day:51};
 w.fixtures=[f];
 return {w,t,u,f};
}
test('Bekende loting beïnvloedt financiering, niet de maximale prijs of het kasboek',()=>{
 const {w,t,u,f}=setup(),level=w.strength[t.country][t.division];
 const cash=t.cash,flows=structuredClone(t.flows);
 const plan=()=>F.commitment42(w,t);
 u.prestige=level;
 const same=plan();
 assert.equal(same.outlook.cup,120);
 u.prestige=level-15;
 const weak=plan();
 u.prestige=level+25;
 const strong=plan();
 assert.ok(weak.outlook.current>same.outlook.current&&same.outlook.current>strong.outlook.current);
 assert.ok(weak.rows[0].cash>strong.rows[0].cash);
 assert.equal(weak.rows[0].upside,strong.rows[0].upside);
 assert.equal(weak.rows[0].downside,strong.rows[0].downside);
 assert.equal(t.cash,cash);assert.deepEqual(t.flows,flows);
 // The finance department knows the draw and public status only.
 u.roster=[];u.cash=1e6;
 assert.deepEqual(plan(),strong);
 f.a=t.id;f.h=u.id;assert.deepEqual(plan(),strong);
 // Hold cash and all terms fixed at a level at which the draw matters.
 t.cash=F.round9(t.cash-(weak.rows[0].cash+strong.rows[0].cash)/2);
 assert.equal(plan().ok,false);
 u.prestige=level-15;assert.equal(plan().ok,true);
});
test('Geen beschikbare premie na terugtrekking, uitschakeling of boeking. Gewonnen geld telt eenmaal',()=>{
 const {w,t,u,f}=setup();
 const plan=()=>F.wagePlan10(w,t).outlook;
 f.withdrawn22=true;const absent=plan();assert.equal(absent.cup,0);
 delete f.withdrawn22;f.sc=[0,2];f.winner=u.id;
 assert.deepEqual(plan(),absent);
 f.sc=[1,0];f.winner=t.id;const cash=t.cash;
 F.creditPrize(t,f,0);F.creditPrize(t,f,0);
 assert.equal(t.cash,cash+120);
 assert.equal(plan().cup,0);
 assert.equal(F.round9(plan().current-absent.current),120);
 delete f.sc;assert.equal(plan().cup,0);
});
test('Europa houdt bekend startgeld, resultaat en alleen een gelote finale uiteen',()=>{
 const {w,t,u,f}=setup();
 Object.assign(f,{type:'euro',code:'1',day:37,stage:0});
 const plan=()=>F.wagePlan10(w,t).outlook;
 u.prestige=30;const low=plan();
 u.prestige=90;const high=plan();
 assert.equal(low.entry,1634);assert.equal(low.entry,high.entry);
 assert.equal(low.prize,209);assert.equal(low.cup,0);
 assert.ok(high.current<low.current);
 Object.assign(f,{stage:5,day:143});
 const final=plan();assert.equal(final.entry,2584);assert.equal(final.prize,1900);
 f.sc=[0,1];f.winner=u.id;
 const cash=t.cash;
 F.creditPrize(t,f,0);F.creditPrize(t,f,0);
 assert.equal(t.cash,cash+2584);assert.equal(plan().entry,0);assert.equal(plan().prize,0);
});
