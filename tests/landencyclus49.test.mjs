import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
const {world_career:C,world_international:I,world_competitions:K,data_nations:N}=await engine();
const NL='Nations League ',WC='Wereldkampioenschap',EC='Europees kampioenschap';
const national={ [WC]:['',32],[EC]:['UEFA',16],'Copa América':['CONMEBOL',4],
 'Gold Cup':['CONCACAF',4],'Azië Cup':['AFC',8],'Afrika Cup':['CAF',8],
 ...Object.fromEntries(['A','B','C'].map(t=>[NL+t,['UEFA',4]]))};
const international=()=>({seed:23901,teams:{},year:0,day:0,fixtures:[],seq:0,winners:{}});
const groupOf=(w,t)=>w.natGroups.slice(t.start,t.start+t.count);
const tours=year=>year%2?[NL+'A',NL+'B',NL+'C','Afrika Cup','Azië Cup','Gold Cup']:year%4?[EC,'Copa América']:[WC];
function start(w,year){
 w.year=year;w.day=0;w.fixtures=[];w.tie21={};w.winners={};w.seq=0;
 I.setupInternational(w);
 return w;
}
function cycle(w,{tie=false,save=false}={}){
 const byName=Object.fromEntries(w.tournaments.map(t=>[t.title,t]));
 const finals=w.long16?300:162,last=w.long16?316:170;
 const old=Object.values(w.elo).reduce((a,b)=>a+b,0);
 for(let day=40;day<=last;day++){
  w.day=day;
  const games=w.fixtures.filter(f=>f.day===day);
  if(!games.length&&day!==97)continue;
  const ids=games.flatMap(f=>[f.h,f.a]);
  assert.equal(new Set(ids).size,ids.length);
  for(const f of games){
   const g=f.ko?null:w.natGroups[f.group];
   const home=g?g.indexOf(f.h)<g.indexOf(f.a):day%3!==0;
   const total=1+(f.group||0);
   f.sc=tie&&!f.ko?[0,0]:home?[total,0]:[0,total];
   f.winner=tie&&!f.ko?null:home?f.h:f.a;
   const a=w.elo[f.h],b=w.elo[f.a],result=f.winner==null?.5:home?1:0;
   const delta=Math.round((f.ko?30:18)*(result-1/(1+Math.exp((b-a)*Math.log(10)/400))));
   I.updateElo(w,f);
   assert.deepEqual([w.elo[f.h],w.elo[f.a]],[a+delta,b-delta]);
  }
  if(games.some(f=>f.tie21))K.settle21(w);
  if(day===97||day>=finals||games.some(f=>f.tie21))I.afterInternational(w,day);
  if(save&&[97,109,119,162,300].includes(day))w=JSON.parse(JSON.stringify(w));
 }
 for(const t of Object.values(byName)){
  const groupGames=w.fixtures.filter(f=>!f.ko&&f.code===t.title);
  const ko=w.fixtures.filter(f=>f.ko&&f.code===t.title);
  assert.equal(ko.length,t.places-1,t.title+' S'+w.year);
  const qualified=ko.filter(f=>f.stage===6).flatMap(f=>[f.h,f.a]);
  assert.equal(qualified.length,t.places);
  assert.equal(new Set(qualified).size,t.places);
  assert.equal(w.winners[t.title],ko.at(-1).winner);
  const candidates=[];
  for(const [index,group] of groupOf(w,t).entries()){
   const games=groupGames.filter(f=>f.group===index+t.start);
   assert.equal(games.length,group.length*(group.length-1)/2);
   const pairs=games.map(f=>[f.h,f.a].sort().join('-'));
   assert.equal(pairs.length,new Set(pairs).size);
   for(const [i,id] of group.entries()){
    const mine=games.filter(f=>f.h===id||f.a===id),n=mine.length;
    assert.equal(n,group.length-1);
    const wins=mine.filter(f=>f.winner===id).length;
    const goal=mine.reduce((sum,f)=>sum+f.sc[Number(f.a===id)],0),against=mine.reduce((sum,f)=>sum+f.sc[Number(f.h===id)],0);
    candidates.push({id,i,points:3*wins/n,diff:(goal-against)/n,goal:goal/n});
   }
  }
  if(!tie){
   candidates.sort((a,b)=>a.i-b.i||b.points-a.points||b.diff-a.diff||b.goal-a.goal);
   assert.deepEqual(new Set(qualified),new Set(candidates.slice(0,t.places).map(x=>x.id)));
   if(t.title.startsWith(NL))for(const [i,{id}] of candidates.entries()){
    const d='ABC'.indexOf(t.title.at(-1));
    assert.equal(w.nationsTiers[id],Math.min(2,Math.max(0,d+(i<3?-1:i>=9?1:0))));
   }
  }
 }
 assert.equal(Object.values(w.elo).reduce((a,b)=>a+b,0),old);
 return w;
}
test('24-01 · 87 landen met 87 vlaggen en acht piramides, spelersbronnen en werkgevers afzonderlijk',()=>{
 const w=C.createWorld(null,23901);
 const names=new Set(),codes=new Set(),flags=new Set(),byRegion={};
 for(const n of N.nations){
  assert.equal(N.byCode[n.c],n);
  assert.ok(n.n&&/^[A-Z]{3}$/.test(n.c)&&Number.isFinite(n.elo));
  const path=N.flagUrl(n.c);
  const raw=readFileSync('dist/site/'+path);
  assert.ok(path.endsWith('.png')?raw.readUInt32BE(0)===0x89504e47:raw.toString().includes('<svg'));
  names.add(n.n);codes.add(n.c);flags.add(path);
  byRegion[n.k]=(byRegion[n.k]||0)+1;
  assert.ok(w.globe20.nations['n'+n.c]?.coach);
 }
 assert.deepEqual([names.size,codes.size,flags.size],[87,87,87]);
 assert.deepEqual(byRegion,{UEFA:36,CONMEBOL:10,CONCACAF:10,CAF:15,AFC:12,OFC:4});
 assert.deepEqual(new Set(Object.keys(N.LEAGUE)),new Set(Object.keys(K.initialCo)));
 assert.deepEqual(new Set(Object.values(w.teams).map(t=>t.country)),new Set(Object.keys(K.initialCo)));
 const people=I.registered42(w);
 for(const p of people.values()){
  assert.ok(p.name&&codes.has(p.nat)&&codes.has(I.nation49(p)));
  if(p.origin42)assert.ok(codes.has(p.origin42.code));
 }
 console.log('Personen',people.size,'regio’s',byRegion);
});
test('24-06/07/08/09/10/15 · acht seizoenen, potten, ongelijke groepen en twee volledige cycli',()=>{
 let w=international();I.initNations(w);
 const titles={};
 for(let year=1;year<=8;year++){
  const prior=w.nationsTiers;
  start(w,year);
  assert.deepEqual(w.tournaments.map(t=>t.title),tours(year));
  const all=w.natGroups.flat();
  assert.equal(all.length,new Set(all).size);
  if(year%4===0)assert.equal(all.length,87);
  for(const t of w.tournaments){
   const [region,n]=national[t.title],groups=groupOf(w,t),ids=groups.flat();
   assert.equal(t.places,n);
   if(region)for(const id of ids)assert.equal(N.byCode[id.slice(1)].k,region);
   if(t.title.startsWith(NL)){
    assert.equal(ids.length,12);
    if(prior)for(const id of ids)assert.equal(prior[id],'ABC'.indexOf(t.title.at(-1)));
   }else assert.equal(ids.length,N.nations.filter(n=>!region||n.k===region).length);
   const ordered=ids.map(id=>w.elo[id]).sort((a,b)=>b-a);
   for(let j=0;j<5;j++)assert.deepEqual(groups.map(g=>g[j]).filter(Boolean).map(id=>w.elo[id]).sort((a,b)=>b-a),ordered.slice(j*t.count,(j+1)*t.count));
   titles[t.title]=(titles[t.title]||0)+1;
  }
  w=cycle(w);
  console.log('S'+year,w.fixtures.length,'duels',w.winners);
 }
 assert.equal(titles[WC],2);assert.equal(titles[EC],2);
});
for(const year of [1,2,4])test('24-09 · alle groepen gelijk op nul en hervatten tussen twee beslissingsduels S'+year,()=>{
 const w=international();I.initNations(w);start(w,year);
 const out=cycle(w,{tie:true,save:true});
 assert.ok(out.fixtures.some(f=>f.tie21?.startsWith('intl:')));
 assert.equal(out.fixtures.some(f=>f.tie21?.startsWith('cross:')),year!==2);
 for(const job of Object.values(out.tie21))assert.ok(job.done);
 console.log('S'+year,'binnen en tussen',...['intl:','cross:'].map(k=>out.fixtures.filter(f=>f.tie21?.startsWith(k)).length));
});
test('24-11 · oude WK-loopbaan zonder toernooilijst kan herladen na vastgelopen kwalificatie',()=>{
 const w=international();I.initNations(w);start(w,4);w.long16=true;
 const [tour]=w.tournaments;
 // Use the archive representation. Pass the original title and places
 // to the independent assertions, never to the legacy resolver.
 delete w.tournaments;
 let x=w;
 for(const day of [40,43,69,72,97,106,109,113,116,119,123,126,130,300,304,308,312,316]){
  x.day=day;
  const games=x.fixtures.filter(f=>f.day===day);
  for(const f of games){f.sc=f.ko?[2,1]:[0,0];f.winner=f.ko?f.h:null}
  if(games.some(f=>f.tie21))K.settle21(x);
  if(day===97||day>=300||games.some(f=>f.tie21))I.afterInternational(x,day);
  x=JSON.parse(JSON.stringify(x));
 }
 assert.ok(x.winners[tour.title]);
 assert.equal(x.fixtures.filter(f=>f.ko&&f.code===tour.title).length,31);
});
