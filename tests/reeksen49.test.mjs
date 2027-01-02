import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_ai:A,core_match:M,core_players:U,core_physics:P,core_execution:E,
       core_strategy:S,core_clock:K,data_clubs:{clubs}}=await engine();

function position(seed,side,kind){
 const m=M.createMatch(...[1,3].map(i=>U.teamFrom(clubs[i],5)),{seed,first:side,perHalf:20});
 m.recordReplays=true;m.kick=false;m.turn=side;
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
 const at=(i,x,y)=>Object.assign(m.board[i],{x:side?840-x:x,y});
 at(5*side,480,240);at(10,600,240);
 if(kind==='smal')at(10,600,257);
 if(kind==='via speler')at(5*(1-side),541,240);
 if(kind==='eigen doel'){at(5*side,310,240);at(10,190,240)}
 if(kind==='geblokkeerd')at(5*(1-side),735,240);
 return m;
}
function strike(m,kind,ai){
 const slot=5*m.turn,angle=Number(!!m.turn!==(kind==='eigen doel'))*Math.PI;
 const a={slot,angle,power:kind==='zacht'?.28:1};
 const turn=m.turn,score=m.score.slice();
 const launch=ai?E.release(m,a,M.active(m,slot)):a;
 assert.ok(M.shoot(m,launch));
 const initial=P.cloneBoard(m.board);
 const copy=P.cloneBoard(m.board),out=P.settle(copy);
 while(m.phase==='rolling')M.tick(m);
 assert.equal(m.count,1);
 const delta=m.score.map((n,s)=>n-score[s]);
 assert.equal(delta.indexOf(1),out.goal);
 return {launch,initial,copy,out,delta,scored:delta[turn],stats:m.stats,expected:m.expected};
}
function history(m,value){
 // These are traces of prior play, never a changed disc, shot or fatigue.
 m.score=[Math.max(0,value),Math.max(0,-value)];
 if(m.turn)m.score.reverse();
 const team=m.teams[m.turn];
 team.name=value>0?'Real Madrid':'MVV Maastricht';
 team.streak20=value>0?31:0;
 team.rating=value>0?94:51;
 m.opposition=[0,1].map(s=>({games:8,turns:200,faced:200,banks:47,
  on:(s===m.turn)===(value>0)?65:7,against:(s===m.turn)===(value>0)?7:65}));
 team.prestige=value>0?100:10;
 team.fans9=value>0?80000:500;
 m.occasion=value>0?'Bekerfinale':'De Klassieker';
 m.play20=[[],[]];
 m.play20[m.turn]=Array.from({length:10},()=>[false,true,value>0?2:0]);
}

test('05-21, H-109 · zelfde lancering en balbaan bij voorsprong, achterstand en tegengestelde voorgeschiedenis',()=>{
 const totals={};let runs=0;
 for(const kind of ['vrij','smal','via speler','eigen doel','geblokkeerd','zacht']){
  let scored=0;
  for(let seed=23901;seed<=23916;seed++)for(const turn of [0,1])for(const ai of [false,true]){
   const m=position(seed,turn,kind);
   const main=strike(structuredClone(m),kind,ai);
   scored+=main.scored;
   for(const margin of [-3,4]){
    const alternative=structuredClone(m);
    history(alternative,margin);
    assert.deepEqual(strike(alternative,kind,ai),main);
    runs++;
   }
  }
  totals[kind]=scored;
 }
 console.log({totals,runs});
});

test('V-6.08 · herhaal een legale lijn met dezelfde invoer na iedere eerdere treffer',()=>{
 const m=position(23901,0,'vrij'),trace={};
 const idea=A.chooseShot(structuredClone(m),null,A.defaultWeights,trace);
 const action={slot:idea.slot,power:idea.power,angle:idea.angle};
 // A practice repetition restores the same geometry and fitness. Only the
 // accumulated tally and the actual turn index rise between attempts.
 let previous=null;
 for(let i=0;i<80;i++){
  const n=structuredClone(m);
  n.score[0]=i;n.count=i;
  assert.ok(M.shoot(n,action));
  const result=P.cloneBoard(n.board);
  if(previous)assert.deepEqual(result,previous);
  previous=result;
  while(n.phase==='rolling')M.tick(n);
  assert.equal(n.score[0],i+1);
 }
 console.log('80 herhalingen van de door de trainer gevonden zet',action);
});

test('05-04 · ervaring, karakter en trainersvaardigheid veranderen de afweging, niet de uitvoering van één gegeven zet',()=>{
 const rows=[];
 const m=position(23905,0,'smal');
 const boss=m.teams[0].boss20??{id:'begeleider'};
 const craft=S.staff20(m.teams[0]);
 const player=M.active(m,0);
 const action={slot:0,angle:.01,power:.83};
 const release=E.release(m,action,player);
 for(const [name,minutes,risk,management] of [
   ['basis',0,50,45],['ervaring',8000,50,45],['risico',0,90,45],['trainer',0,50,90]]){
  const n=structuredClone(m),trace={};
  n.teams[0].boss20={...boss,values32:{...boss.values32,risk}};
  n.teams[0].staff20={...craft,management};
  for(const i of n.on[0])n.teams[0].roster[i].readingMinutes42=minutes;
  A.chooseShot(n,null,A.defaultWeights,trace);
  assert.deepEqual(E.release(n,action,M.active(n,0)),release);
  rows.push({name,field:trace.plan.field,sight:trace.sight,tactics:trace.tactics,
   risk:trace.plan.riskAppetite,pressure:trace.plan.pressure,budget:trace.budget,
   step:U.releaseAngle(M.active(n,0),action.angle),limit:K.turnLimit(n)});
 }
 console.log(rows);
 const [base,experience,risk,manager]=rows;
 for(const row of rows.slice(1)){
  assert.equal(row.sight,base.sight);
  assert.equal(row.step,base.step);
  assert.equal(row.limit,base.limit);
 }
 assert.ok(experience.field>base.field&&experience.tactics>base.tactics);
 assert.ok(risk.risk>base.risk&&risk.pressure>base.pressure);
 assert.equal(risk.tactics,base.tactics);
 assert.ok(manager.tactics>base.tactics);
 assert.equal(manager.field,base.field);
});

test('05-04 · spelinzicht en extra bedenktijd geven geen tweede kracht- of nauwkeurigheidsbonus',()=>{
 const original=position(23905,0,'vrij');
 const results=[];
 for(const upper of [false,true]){
  const m=structuredClone(original);
  for(const [index,p] of m.teams[0].roster.entries()){
   for(let id=0;id<1000;id++){
    p.id='test-'+index+'-'+id;
    const insight=U.insight(p);
    if(upper?insight>=90:insight<10)break;
   }
   assert.ok(upper?U.insight(p)>=90:U.insight(p)<10);
  }
  const tr={};A.chooseShot(m,null,A.defaultWeights,tr);
  const p=M.active(m,0),action={slot:0,angle:.01,power:.83};
  results.push({sight:tr.sight,tactics:tr.tactics,limit:K.turnLimit(m),
   output:[U.precision12(p),U.powerLimit(p),U.releaseAngle(p,action.angle),E.spread(p),E.release(m,action,p)]});
 }
 const [low,high]=results;
 assert.ok(low.sight<high.sight&&low.tactics<high.tactics&&low.limit<high.limit);
 assert.deepEqual(low.output,high.output);
 console.log('Zelfde uitvoering, andere lezing en tijd',results.map(({sight,tactics,limit})=>[sight,tactics,limit]));
});
