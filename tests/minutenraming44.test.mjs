import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,world_deals:D,world_abroad:B}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:UI}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',23901);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' tegenover '+b);
function field(points){
 return points.map((n,id)=>({id,power:n,aim:n,mass:n,stamina:n,fit:100,profile:'Allrounder'}));
}
function shares(t,list,rotation=.5,load=0){
 const m=new Map(R.allocation42(t,list,load,rotation).map(row=>[row.p.id,row.share]));
 close([...m.values()].reduce((total,n)=>total+n,0),list.length<5?0:5);
 assert.ok([...m.values()].every(n=>Number.isFinite(n)&&n>=0&&n<=1));
 return m;
}
test('Alle beschikbare minuten over vijf plaatsen. Gelijke spelers, volle sterkte, uitval en kleine selectie',()=>{
 const t=sample.teams.c0;
 for(const n of [4,5,6,9,14]){
  const equal=field(Array(n).fill(70));
  for(const x of shares(t,equal).values())close(x,n<5?0:5/n);
 }
 const xs=field([90,85,80,74,70,69,67,65,58]);
 const orig=structuredClone(xs),base=shares(t,xs),other=shares(t,[...xs].reverse());
 for(const [id,n] of base)close(n,other.get(id));
 assert.ok(base.get(4)>base.get(5)&&base.get(5)>base.get(6)&&base.get(6)>base.get(7));
 assert.ok(shares(t,xs.slice(1)).get(5)>base.get(5));
 assert.ok(shares(t,xs,1).get(6)>shares(t,xs,0).get(6));
 assert.ok(shares(t,xs,.5,2).get(6)>base.get(6));
 assert.deepEqual(xs,orig);
 for(const r of [0,.5,1])shares(t,field([99,99,99,99,99,1,1]),r);
});
test('De eerdere baan en buitenlandse schatting blijven onderscheiden van een echte clubopstelling',()=>{
 const w=structuredClone(sample),t=w.teams.c0,external=B.employer42(w,'extBRA');
 const xs=field([80,79,78,77,76,73,71,68]);
 const now=shares(t,xs),previous=shares({...t,historical44:true},xs),abroad=shares(external,xs);
 for(const [id,s] of previous)close(s,abroad.get(id));
 assert.ok(now.get(0)>previous.get(0)&&now.get(6)<previous.get(6));
 assert.ok(!JSON.stringify(w).includes('historical44'));
});
test('De spelerskaart volgt de eigen raming of de scout. De contractreactie blijft een zelfstandige afweging',()=>{
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c1;
 const roleBefore=t.roster.map(p=>[p.id,p.mood17?.role,p.week17,p.contract]);
 for(const [source,p] of [[t,t.roster[0]],[t,t.roster[7]],[s,s.roster[1]],[s,s.roster[7]]]){
  const report=source===t?p:R.report9(w,t,p);
  const a=R.minutes42(w,t,report,source===t?p.mood17?.role:undefined);
  const text=UI.knowledge20(w,p);
  const pct=a.share>0&&a.share<.01?'<1%':a.share>.99&&a.share<1?'>99%':Math.round(100*a.share)+'%';
  const min=a.minutes>0&&a.minutes<1?'<1':Math.round(a.minutes).toLocaleString('nl-NL');
  assert.ok(text.includes('Minutenraming '+pct+' · '+min+' min in '+a.games+' duels'),p.name);
  const actual=R.minutes42(w,t,p,a.role);
  const quote=D.proposal(w,t,p,source,3,a.role);
  close(quote.share42,actual.share);
  close(quote.credibility42,actual.credibility);
  assert.equal(quote.games42,actual.games);
  assert.equal(quote.role,a.role);
  console.log(source.name,p.name,a.games,Math.round(a.minutes),Math.round(actual.minutes),quote.willing);
 }
 assert.deepEqual(t.roster.map(p=>[p.id,p.mood17?.role,p.week17,p.contract]),roleBefore);
});
