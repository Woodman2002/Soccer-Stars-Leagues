// Op zichzelf staande controle op de volgorde van de afrekening. Geen loopbanen simuleren.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const {engine}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/bundle.mjs')));
const {world_coach_record:R,hall32:H,world_coach_market:Z,core_random:rng}=await engine();
const hash=createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const fields=['attack','defence','management','youth','social','market','finance','adapt'];
const topics={tactics:['attack','defence','management','adapt'],youth:['youth'],social:['social'],market:['market','finance']};
const mean=a=>Math.round(fields.reduce((s,k)=>s+a[k],0)/fields.length);
const personality={ambition:47,loyalty:62,discipline:77,stubborn:32,pressure:40,leadership:55,risk:68,direct:41,security:70,academy:46,experienced:51,patience:63,thrift:29,learning:86};
const dossier=(seed,level,id='me',games=12,net=0,load=7)=>{
 const year=2;
 const record={year,club:'c0',w:Math.floor(games/3),l:Math.floor(games/3),d:games-2*Math.floor(games/3),opposition:(65+load)*games,base:65*games};
 const boss20={id,style:.42,year:1,craft32:Object.fromEntries(fields.map(k=>[k,level])),values32:{...personality},reputation:level,record22:[record]};
 const t={id:'c0',roster:[{id:'p',age:20}],boss20,manager:level,style:boss20.style};
 const w={seed,year,day:1,teams:{c0:t},club:'c0',history:[],globe20:{coaches:[],nations:{}},hall32:{people:{[id]:{}}}};
 const y=H.current(w);
 y.form[id]=Array.from({length:games},(_,i)=>[i,'c0','league/Nederland/0',1,1,net,65+load,0,65,'c2']);
 y.grade[id]=[.35,2];
 return {t,b:boss20,w,y,record};
};
const original=rng.hash;
const summary={hash,seeds:128,beoordeling:[],samen:[]};
function run(seed,level,id,withStudy,net=0,load=7){
 const {t,b,w,y,record}=dossier(seed,level,id,12,net,load);
 // Alleen de gewone vakloting gelijkzetten. De lesloting blijft die van de persoon. Beide originele rekenroutes blijven intact.
 const value=x=>typeof x==='string'&&x.endsWith('/vak')?x.replace('/'+id+'/','/zelfde/'):x;
 rng.hash=x=>original(value(x));
 try{
  if(withStudy){
   for(const k of Object.keys(topics))assert.ok(R.study49.certify(w,b,k,.8));
   for(let i=1;i<=12;i++){
    w.day=i*7;
    R.study49.match(w,t,b,{stats:[[10,8,4,2],[9,7,3,1]],changes:[{side:0}]},0,[{id:'p',minutes:90}]);
    if(i<=7)R.study49.session(w,t,t.roster[0],1);
    R.study49.contact(w,t,i%4?3:-1);
    R.study49.report(w,t);
   }
   assert.ok(R.study49.valid(w.practice49));
  }
  w.day=170;
  Z.learn25(w,t);
  assert.equal(b.learn32,2);
  assert.equal(record.skillStart25,level);
  const ordinary={...b.craft32};
  assert.equal(record.skillEnd25,mean(ordinary));
  H.review(w);
  assert.deepEqual(b.craft32,ordinary);
  const reputation=b.reputation;
  const predicted={},credit={};
  if(withStudy){
   const retention=(personality.learning+personality.discipline+100-personality.stubborn)/300;
   for(const [key,names] of Object.entries(topics)){
    const q=w.practice49[id][key];
    for(const [j,k] of names.entries()){
     const min=R.minimum[k],room=Math.sqrt(Math.max(0,1-(ordinary[k]/99)**2));
     const rate=key==='social'?.75:1;
     const expectation=Math.log1p(q.work[j]/min)*Math.sqrt(min/names.length)*retention*room*rate*.8;
     const draw=rng.random(original([seed,2,id,key,k,'toepassing'].join('/')));
     let potential=0,left=expectation;
     while((left+=Math.log(draw()))>0)potential++;
     const previous=Math.max(0,ordinary[k]-level);
     predicted[k]=Math.min(99,ordinary[k]+Math.max(0,potential-previous));
     credit[k]=Math.min(previous,potential);
    }
   }
  }
  H.development(w);
  assert.deepEqual(b.craft32,withStudy?predicted:ordinary);
  if(withStudy)assert.ok(R.study49.valid(w.practice49));
  assert.equal(t.manager,mean(b.craft32));
  assert.equal(record.skillEnd25,t.manager);
  assert.equal(y.progress[id][0],t.manager);
  assert.equal(w.hall32.people[id].q,t.manager);
  assert.deepEqual(w.hall32.people[id].f,b.craft32);
  if(id==='me'){
   assert.deepEqual(y.skills34.management,[12,12*net/100]);
   assert.equal(y.training49?.length,withStudy?4:undefined);
  }
  const after=structuredClone(b),studied=structuredClone(w.practice49);
  const restored=JSON.parse(JSON.stringify(w));
  for(const x of [w,restored]){
   Z.learn25(x,x.teams.c0);
   H.development(x);
   assert.deepEqual(x.teams.c0.boss20,after);
   assert.deepEqual(x.practice49,studied);
  }
  return {ordinary,final:b.craft32,credit,reputation,assessment:y.progress[id][2]};
 }finally{rng.hash=original}
}
const sign=(n,d)=>n<d?'lower':n>d?'higher':'equal';
for(const initial of [35,60,85]){
 const marks={initial,lower:0,equal:0,higher:0};
 const combined={initial,extra:0,included:0,aiExtra:0,aiIncluded:0,identical:0,loadDifference:0,representative:null};
 for(let seed=1;seed<=summary.seeds;seed++){
  const a=run(seed,initial,'me',true),b=run(seed,initial,'other',true);
  assert.deepEqual(a.ordinary,b.ordinary);
  assert.equal(a.reputation,b.reputation);
  assert.equal(a.assessment,b.assessment);
  const c=run(seed,initial,'me',false),low=run(seed,initial,'me',false,-80),high=run(seed,initial,'me',false,80);
  const withLoad=run(seed,initial,'me',false,0,15);
  assert.deepEqual(c.final,a.ordinary);
  assert.deepEqual(c.final,low.final);
  assert.deepEqual(c.final,high.final);
  assert.ok(high.assessment>low.assessment&&high.reputation>low.reputation);
  marks[sign(c.ordinary.management,initial)]++;
  if(fields.some(k=>c.final[k]!==withLoad.final[k]))combined.loadDifference++;
  const added=fields.reduce((s,k)=>s+a.final[k]-a.ordinary[k],0);
  const included=Object.values(a.credit).reduce((s,n)=>s+n,0);
  combined.extra+=added;
  combined.included+=included;
  combined.aiExtra+=fields.reduce((s,k)=>s+b.final[k]-b.ordinary[k],0);
  combined.aiIncluded+=Object.values(b.credit).reduce((s,n)=>s+n,0);
  if(!added)combined.identical++;
  if(!combined.representative&&added&&included)combined.representative={seed,...a};
 }
 summary.beoordeling.push(marks);summary.samen.push(combined);
}
const saved=JSON.parse(readFileSync(resolve(process.argv[3]||'bijdragen341.json'),'utf8'));
const entered=[];
for(const [id,name,boss,coach,initial,marks] of saved.data){
 const {w,b,y}=dossier(23901,initial,'me',marks.length);
 y.form.me.forEach((r,i)=>r[5]=marks[i]);delete y.grade.me;
 R.development(w);
 assert.equal(b.craft32.management,initial);
 const total=marks.reduce((s,m)=>s+Math.max(-100,Math.min(100,m)),0);
 assert.deepEqual(y.skills34.management,[marks.length,total/100]);
 entered.push(id);
}
summary.replay={n:entered.length,extra:0};
console.log(JSON.stringify(summary,null,2));
