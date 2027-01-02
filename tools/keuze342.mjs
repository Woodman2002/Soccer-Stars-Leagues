// Voer uit vanuit de projectmap. Optioneel tweede argument voor de voorafgaande rekenkern.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {engine}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/bundle.mjs')));
const hash=()=>createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE,'world/game-worker.js'))).digest('hex');
process.env.SSL_SITE??='dist/site';
const site=process.env.SSL_SITE;
const {world_career:C,world_emergency:E,world_training:T,core_players:Q,core_strategy:S,core_ai:A,core_formations:F}=await engine();
const out={hash:hash(),seed:23901,clubs:0,program:0,series:{}};
let older;
if(process.argv[3]){
 process.env.SSL_SITE=process.argv[3];
 out.previous=hash();
 older=await engine();
 process.env.SSL_SITE=site;
}
const clone=structuredClone,w=C.createWorld(null,out.seed),all=Object.values(w.teams);
const strength=all.map(t=>t.prestige);
out.clubs=all.length;
const same=(a,b)=>a.join()===b.join();
function compare(kind,ref,trial,expect=false){
 const x=out.series[kind]??={clubs:0,pressure:0,order:0,selection:0,strength:0,rating:0,stronger:0,maxDiff:0};
 x.clubs++;
 if(expect)assert.deepEqual(trial,ref,kind);
 if(ref.pressure!==trial.pressure)x.pressure++;
 if(!same(ref.five,trial.five))x.order++;
 if(!same(ref.five.slice().sort(),trial.five.slice().sort()))x.selection++;
 if(ref.strength!==trial.strength)x.strength++;
 if(ref.rating!==trial.rating)x.rating++;
 if(ref.strength<trial.strength)x.stronger++;
 if(Math.abs(ref.strength-trial.strength)>x.maxDiff){
  x.maxDiff=Math.abs(ref.strength-trial.strength);
  x.example={ref,trial};
 }
}
const controlled=(obj,key,v,fn)=>{
 const had=Object.hasOwn(obj,key),before=obj[key];
 obj[key]=v;
 try{return fn()}finally{if(had)obj[key]=before;else delete obj[key]}
};
for(const t of all){
 const f=w.fixtures.filter(g=>g.type==='league'&&[g.h,g.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 if(!f)continue;
 const opp=w.teams[f.h===t.id?f.a:f.h];
 const rivalName=opp.name;
 const valid=t.roster.filter(p=>E.playable(w,t,p));
 assert.ok(valid.length>=6);
 out.program++;
 const inspect=(rotate=false,api=T,team=t,pool=valid)=>{
  const plan=api.health21.plan14(w,team,pool,f,rotate,true),roster=plan.players.slice(0,5);
  const five=roster.map(p=>p.id),strength=S.fieldStrength({teams:[{roster}],on:[[0,1,2,3,4]]},0);
  return {id:t.id,name:t.name,rival:rivalName,fixture:f.id,pressure:plan.pressure,five,strength,rating:Q.quality({roster})};
 };
 const ref=inspect(),rotate=inspect(true),ordinary=()=>inspect();

 const rival=(k,v)=>controlled(opp,k,v,ordinary);
 const min=Math.min(...strength),max=Math.max(...strength);
 const equal=(kind,trial)=>compare(kind,ref,trial,true);
 equal('reputatie eigen club',controlled(t,'prestige',t.prestige<60?max:min,ordinary));
 equal('reputatie tegenstander',rival('prestige',opp.prestige<60?max:min));
 equal('clubnaam',rival('name','Andere clubnaam'));
 equal('afkorting',rival('short','XAB'));
 equal('basislabel',rival('rating',opp.rating<60?90:35));
 equal('ongeslagen',rival('streak20',100));
 equal('titels',rival('titleRun20',30));
 for(const k of ['history','sport','world'])equal(k,rival('rep20',{...opp.rep20,[k]:95}));
 equal('archief',controlled(w.prestige36.initial,opp.id,[100,100,100,100],ordinary));
 equal('oud niveau',controlled(w,'history',[{year:0,clubs:{[opp.id]:{division:3,place:1}}}],ordinary));
 const hidden=opp.roster.slice().reverse().map(p=>({...p,fit:23,injuredUntil:f.day+7,health21:[w.year,w.day,0,0,0,50],mood17:{...p.mood17,state:1}}));
 equal('verborgen selectie',rival('roster',hidden));
 equal('reserves omgewisseld',rival('roster',opp.roster.slice().reverse()));
 compare('rotatie en reputatie',rotate,controlled(opp,'prestige',min,()=>inspect(true)),true);
 const level=delta=>opp.roster.map(p=>{
  const q={...p};
  for(const k of ['power','aim','mass','stamina'])q[k]=Math.max(1,Math.min(99,p[k]+delta));
  return q;
 });
 const down=rival('roster',level(-10)),up=rival('roster',level(10));
 assert.ok(down.pressure>=ref.pressure&&ref.pressure>=up.pressure);
 compare('lager en hoger tegenpeil',down,up);
 compare('rotatie',ref,rotate);
 compare('eerdere resultaten trainer',
  controlled(t.boss20,'record22',[{w:0,l:10,d:0}],ordinary),
  controlled(t.boss20,'record22',[{w:10,l:0,d:0}],ordinary));
 const pool=valid.filter(p=>p!==valid.slice().sort((a,b)=>Q.overall(b)-Q.overall(a))[0]);
 const short=inspect(false,T,{...t,roster:pool},pool),rest=inspect(false,T,t,pool);
 compare('dagselectie als bron advies',rest,short,true);
 const own=valid.slice();T.health21.arrange(w,t,own,f);
 assert.deepEqual(own.slice(0,5).map(x=>x.id),ref.five);
 if(older)compare('herziening zonder ingreep',inspect(false,older.world_training),ref);
}
assert.equal(out.program,256);
// Reële wedstrijd uit dezelfde opening. Herstel bij elke test de uitgangssituatie.
const id='c47',away='c45',fixture=w.fixtures.find(g=>g.id==='f58');
assert.ok([fixture.h,fixture.a].includes(id)&&[fixture.h,fixture.a].includes(away));
const play=(update,quick=false)=>{
 const x=clone(w),g=x.fixtures.find(z=>z.id===fixture.id),u=x.teams[away];update?.(x,u);
 const teams=C.matchTeams(x,g),m=C.matchFor(x,g,null,undefined,teams);
 const five=m.teams.map((t,i)=>m.on[i].map(j=>t.roster[j].id));
 const field=[0,1].map(s=>S.fieldStrength(m,s));
 const plans=[0,1].map(s=>S.gamePlan(m,s,true));
 const {score,stats,actions20,public41}=quick?C.projectLoad12(x,g,teams):A.simulate(m);
 assert.ok(actions20.length);
 return {five,field,plans,score,stats,actions20,public41};
};
const initial=play(),variants={
 naam:(x,t)=>{t.name='Andere clubnaam';t.short='XAB'},
 prestige:(x,t)=>{t.prestige-=10},
 rang:(x,t)=>{x.prestige36.initial[t.id].fill(100,0,3)},
 verleden:(x,t)=>{t.rep20.history=95},
 reeks:(x,t)=>{t.streak20=100},
 titels:(x,t)=>{t.titleRun20=30},
 startniveau:(x,t)=>{x.history=[{year:0,clubs:{[t.id]:{division:3,place:1}}}]}
};
for(const [kind,update] of Object.entries(variants))assert.deepEqual(play(update),initial,kind);
assert.deepEqual(play(variants.prestige,true),initial,'versnelde weergave');
out.duel={id:fixture.id,clubs:[fixture.h,fixture.a],variants:Object.keys(variants),five:initial.five,public41:initial.public41,field:initial.field,score:initial.score,actions:initial.actions20.length,quick:true};
{
 const x=clone(w),f=x.fixtures.find(z=>z.id===fixture.id),t=x.teams[id];
 x.club=id;delete x.unemployed20;
 const before=t.roster.map(p=>p.id),wanted=before.slice(1,6).reverse();
 f.start17={club:id,ids:wanted,points:F.teamForm(t),name:'Proef'};
 function run(){
  const club=C.matchTeams(x,f).find(c=>c.id===id);
  assert.deepEqual(t.roster.map(p=>p.id),before);
  return {five:club.roster.slice(0,5).map(p=>p.id),advice:T.health21.plan14(x,club,club.roster,f,false,true).pressure};
 }
 const a=run();
 assert.deepEqual(a.five,wanted);
 x.teams[away].prestige-=10;
 assert.deepEqual(run(),a);
 const absent=wanted[2];
 t.roster.find(p=>p.id===absent).injuredUntil=f.day+5;
 const b=run();
 assert.ok(!b.five.includes(absent));
 assert.equal(a.advice,b.advice);
 assert.equal(a.five.filter((p,i)=>b.five[i]===p).length,4);
 out.draft={a,absent,b};
}
console.log(JSON.stringify(out,null,2));
