import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_players:U,world_recruitment:R,world_career:C,world_prices:P}=await engine();

// Independent, literal greedy ranking. Re-evaluate the bonus at each
// selection the way 2.47 did. Equal values keep the first remaining slot.
function reference(t,group,load){
 const style=t.policy21?.wanted||(t.style<.33?'mass':t.style>.66?'power':'aim');
 const key=Object.hasOwn(U.attributes,style)?style:'aim';
 const rows=group.map(p=>{
  const mean=(p.power+p.aim+p.mass+p.stamina)/4;
  const shape=.10*(p[key]-mean)+.06*(p.aim-mean)+Math.min(.1,load*.025)*(p.stamina-mean);
  return {p,score:mean+shape-(1-U.capacity12(p.fit??100))*(mean*.28+load)};
 });
 const profiles=new Set();
 for(let i=0;i<rows.length;i++){
  const values=rows.slice(i).map(({p,score})=>{
   const distinct=p.profile&&!profiles.has(p.profile);
   const max=Math.max(p.power,p.aim,p.mass,p.stamina);
   return score+(distinct?Math.min(1.25,(max-U.overall(p))*.11):0);
  });
  const value=Math.max(...values),best=i+values.indexOf(value);
  [rows[i],rows[best]]=[rows[best],rows[i]];
  rows[i].value=value;
  profiles.add(rows[i].p.profile);
 }
 return rows;
}

test('Werving · dezelfde volgorde, variatie, vijfde plaats en vervanger bij elke selectieomvang',()=>{
 const field=Array.from({length:14},(_,i)=>Object.freeze({
  id:'speler'+i,power:60+(i%3)*9,aim:74-(i%3)*6,mass:64,stamina:62+(i%3),age:24,
  profile:[undefined,'Anker','Regisseur','Anker'][i%4],fit:i>11?39:100,contract:3
 }));
 for(const n of [0,1,4,5,6,7,9,13])for(const load of [0,1.3,4.1]){
  const roster=Object.freeze(field.slice(0,n));
  for(const policy21 of [null,{wanted:'stamina'},{wanted:'power'},{wanted:'onbekend'}]){
   const t={roster,style:.1,policy21};
   const a=reference(t,roster,load),rows=R.allocation42(t,roster,load,.48);
   assert.deepEqual(rows.map(({p,score,value})=>({p,score,value})),a);
   for(const p of [field[n],field[0],{...field[0],id:'nieuwe',aim:99,power:98}]){
    const base=roster.filter(x=>x.id!==p.id);
    const before=reference(t,base,load).slice(0,5),after=reference(t,[...base,p],load);
    const next=after.slice(0,5),rank=after.findIndex(x=>x.p.id===p.id);
    const displaced=rank<5?before.find(x=>!next.some(y=>x.p.id===y.p.id))?.p:null;
    const gain=before.length<5?0:next.reduce((s,x,i)=>s+x.value-before[i].value,0);
    const actual=R.marginal42(t,p,{players:roster,ranked:a,depth:{workload:load,plan:{rotation:.48}}});
    assert.equal(actual.gain,gain);
    assert.equal(actual.displaced,displaced??null);
    assert.equal(actual.vacancy,before.length<5);
    assert.equal(actual.rank,rank);
   }
  }
 }
});

test('Werving · een inschatting geldt alleen voor de onderzochte club en de lopende zoekronde',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 const p=t.roster[0],last=t.roster.at(-1);
 p.contract=1;last.contract=2;
 w.teams={c0:t,c1:w.teams.c1};
 const recruit=t.roster[1],buyer=w.teams.c1;
 w.forward14=[{from:t.id,to:buyer.id,id:recruit.id,day:0,start:164,year:w.year,
  weekly:3,years:2,role:4,signing:0,fee:10}];
 const leads=P.leads42;
 let observed=0;
 P.leads42=(world,team)=>{
  if(buyer===team){
   // A transfer with a future effective date needs an observation.
   // Change the information, never the player's actual ability.
   const confidence=()=>R.squad42(world,team,1).players.find(x=>x.id===recruit.id).confidence;
   const prior=team.eyes29,old=confidence();
   team.eyes29={...prior,[recruit.id]:[world.year,world.day,t.id,80]};
   try{assert.ok(confidence()>old)}finally{team.eyes29=prior}
   observed++;
  }
  if(t===team){
   const now=R.squad42(world,team),next=R.squad42(world,team,1);
   assert.ok(now.players.includes(p)&&!next.players.includes(p));
   assert.ok(next.players.includes(last));
   assert.ok(!R.squad42(world,world.teams.c1).players.includes(p));
   const other={...world,day:1};
   assert.equal(R.squad42(other,team).day,1);
   observed++;
  }
  return leads(world,team);
 };
 try{R.recruitBetweenSeasons(w,()=>.9,true)}finally{P.leads42=leads}
 assert.equal(observed,2);
 p.contract=2;last.suspended20=40;
 assert.ok(R.squad42(w,t,1).players.includes(p));
 assert.ok(R.squad42(w,t).unavailable.includes(last));
});
