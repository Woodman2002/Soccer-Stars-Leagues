// Read-only replay. A bounded historical feed cannot prove what was
// discarded, but the public licensing register is an independent list.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {media} from '../tests/financieel32.mjs';
const [basis,...files]=process.argv.slice(2);
assert.ok(basis&&files.length);
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_news:N}=await engine('ui/game.js','ui/career.js');
const now=await engine();
process.env.SSL_SITE=basis;
const was=await engine();
delete process.env.SSL_SITE;
function repeated(rows){
 const unique=new Set(),words=new Set(),groups=new Map();
 let duplicate=0,later=0;
 for(const [year,day,kind,title,club='',id=''] of rows){
  const key=JSON.stringify([year,day,kind,title,club,id]);
  if(unique.has(key)){duplicate++;continue}
  unique.add(key);
  const label=JSON.stringify([year,kind,title,club,id]);
  if(words.has(label))later++;
  words.add(label);
  if(!groups.has(title))groups.set(title,new Set());
  groups.get(title).add(year+'/'+day);
 }
 return {rows:rows.length,duplicate,later,identicalTitlesOnDifferentDates:[...groups.values()].filter(x=>x.size>1).length};
}
function replay(api,rows){
 const w={globe20:{news:[]}},totals=[];
 for(const [year,day,kind,title,club,id] of rows){
  Object.assign(w,{year,day});
  const first=w.globe20.news[0];
  api.world_deals.news20(w,kind,title,club,id);
  if(w.globe20.news[0]!==first)totals.push(w.globe20.news[0]);
 }
 assert.ok(w.globe20.news.length<=180);
 return repeated(totals);
}
for(const path of files){
 const {w}=deserialize(gunzipSync(readFileSync(path)));
 const decisions=(w.decisions11||[]).map(q=>[q.year,q.day,'Toezicht',q.name+' · '+q.title+
  (q.points?' (−'+q.points+' pt)':'')+(q.reason?' · '+q.reason:''),q.id]);
 const before=JSON.stringify([w.globe20.news,w.globe20.yearly,w.decisions11,w.news]);
 const articles=N.events(w);
 const selected=articles.filter(x=>x.financial);
 const observed=selected.map(q=>[q.year,q.date,q.kind,q.title,q.teams[0]]);
 const present=new Set(observed.map(x=>JSON.stringify(x)));
 const missing=decisions.filter(x=>!present.has(JSON.stringify(x)));
 assert.equal(missing.length,0);
 assert.equal(JSON.stringify([w.globe20.news,w.globe20.yearly,w.decisions11,w.news]),before);
 const valid=(title,date)=>typeof title==='string'&&title.trim()&&!/\b(?:undefined|null|NaN)\b|[·–]$/.test(title.trim())&&Number.isInteger(date);
 assert.ok(articles.every(x=>x.source&&x.kind&&valid(x.title,x.date)));
 assert.ok(w.news.every(x=>valid(x.msg,x.day)));
 console.log(JSON.stringify({year:w.year,day:w.day,news:articles.length,post:w.news.length,
  source:repeated(decisions),before:replay(was,decisions),after:replay(now,decisions),financial:repeated(observed),missing:missing.length}));
}
const {w:sample,t}=media();
for(const approve of [false,true]){
 const states=[];
 for(const api of [was,now]){
  const w=structuredClone(sample),F=api.world_finance,D=api.world_deals,team=w.teams[t.id];
  D.news20(w,'Bestuur','Jaaroverleg',t.id);
  D.news20(w,'Bestuur','Jaaroverleg',t.id);
  w.day++;
  D.news20(w,'Bestuur','Jaaroverleg',t.id);
  assert.ok(F.decideMedia44(w,team,approve,F.mediaKey44(team.media44)));
  const news=w.globe20.news.splice(0);
  states.push({news:repeated(news),w});
 }
 assert.deepEqual(states[0].w,states[1].w);
 console.log(JSON.stringify({approve,before:states[0].news,after:states[1].news,same:true}));
}
