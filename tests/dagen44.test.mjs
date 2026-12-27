import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_training:H,world_deals:D}=await engine();
const sample=C.createWorld(null,23901);
test('Dezelfde speler met extra sessies, huur, interland en verzuim houdt één afrekening',()=>{
 function trial(index,extra,loan,duty,hurt){
  const first=structuredClone(sample.teams.c0),second=structuredClone(sample.teams.c1);
  const p=first.roster[index],opening=p.aim,exposure=p.exposure42;
  first.roster=[p];second.roster=[];
  const w={...sample,fixtures:[],teams:{c0:first,c1:second},free:[]};
  const b={id:p.id,attr:'aim',start21:0,due:28,trained21:0,rest21:0};
  let min=100;
  for(let day=1;day<=172;day++){
   w.day=day;
   if(duty&&day===12){
    w.nationalCamp={end:12,members:{[p.id]:true}};
    D.record20(w,{id:'n'+p.nat},p,{type:'intl'},null,0,0,45);
   }
   if(hurt&&day===21){p.injuredUntil=31;p.life20.lost=10}
   if(loan&&day===41){
    first.roster.pop();second.roster.push(p);p.loan={owner:first.id};
    D.record20(w,second,p,{type:'cup',sc:[0,0]},null,0,0,90);
   }
   if(loan&&day===111){second.roster.pop();first.roster.push(p);delete p.loan}
   C.recover(w,first);C.recover(w,second);
   if(extra&&day<=28){
    H.health21.prepareBlock12(w,first,b);H.health21.prepareBlock12(w,first,b);
    if(day===28){H.finishBlock12(w,first,b);assert.equal(H.finishBlock12(w,first,b),null)}
   }
   min=Math.min(min,p.fit);
   D.instructionDay42(w);D.instructionDay42(w);
  }
  const growth=p.growth12,immediate=p.aim-opening;
  const row=D.develop12(w,first,p);
  assert.equal(row,D.develop12(w,first,p));
  assert.equal(p.exposure42,exposure);
  assert.equal(p.life20.min,loan?90:0);
  assert.equal(row.intl,duty?45:0);
  assert.equal(row.loanMinutes||0,loan?90:0);
  assert.equal(growth.extra[1],b.trained21);
  assert.deepEqual(growth.work42.slice(0,3),[172,172-10*hurt,172-10*hurt-duty]);
  if(extra)assert.equal(b.trained21+b.rest21,7);
  assert.equal(p.fit,100);
  return {id:p.id,extra,loan,duty,hurt,immediate,net:row.delta[1],fitLow:min,days:growth.work42[2],sessions:b.trained21,rest:b.rest21};
 }
 const lines=[];
 for(const index of sample.teams.c0.roster.keys())for(const a of [[false,false,false],[true,false,false],[true,true,false],[true,true,true]]){
  const usual=trial(index,false,...a),trained=trial(index,true,...a);
  assert.equal(usual.days,trained.days);
  assert.ok(trained.fitLow<usual.fitLow);
  assert.equal(trained.sessions,7-Number(a[1])-2*Number(a[2]));
  lines.push(usual,trained);
 }
 assert.ok(lines.some(x=>x.immediate>0));assert.ok(lines.some(x=>x.extra&&!x.immediate));
 console.log('Oefendagen en herstel',JSON.stringify(lines.filter(x=>x.id===sample.teams.c0.roster[5].id)));
});
