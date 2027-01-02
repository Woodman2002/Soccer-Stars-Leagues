import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engine} from './bundle.mjs';

const {world_career:C,world_competitions:K,world_season_record:H,world_deals:D,world_finance:F,core_players:P}=await engine();
const sample=C.createWorld(null,23901);
const cases=JSON.parse(readFileSync(new URL('../docs/meting-3.0/duur327/sterkte/dominantie332.json',import.meta.url)));
const euro=n=>Math.round(n*1000);

// Inputs to specific decisions only. No fictional history is played or saved.
// Every contrast keeps the evaluation year fixed.
function history(w,t,years,rank,division=t.division,europe=0){
 const champion=rank===1&&division===0;
 t.titleRun20=champion?years:0;
 t.streak20=champion?14*years:0;
 w.history=Array.from({length:years},(_,i)=>({year:w.year-1-i,
  clubs:{[t.id]:{division,place:rank,next:division,money:[0,0,europe]}},
  champions:champion?{[t.country]:t.id}:{},winners:{}}));
}
function replay(s,years,rank,reverse=false){
 const {country,key,tiers,level,scores,playoffs}=s;
 const teams={};
 for(const [d,ids] of tiers.entries())for(const id of [...ids].reverse()){
  assert.equal(sample.teams[id].country,country);
  teams[id]={...sample.teams[id],division:d};
 }
 const fixtures=scores.map(([h,a,x,y])=>({type:'league',code:country+'/'+(level-1),h,a,sc:[x,y]}));
 for(const [stage,h,a,x,y] of playoffs){
  assert.notEqual(x,y);
  const sc=reverse&&(h===key||a===key)?[y,x]:[x,y];
  fixtures.push({type:'playoff',code:country,stage,h,a,sc,winner:sc[0]>sc[1]?h:a});
 }
 const ranks=structuredClone(tiers);
 ranks[level-1]=[];
 const w={...sample,year:31,day:172,finished:true,teams,fixtures,pyramid:{[country]:ranks},
  euroGroups:[],news:[],placements11:[],withdrawals22:[]};
 const t=w.teams[key];
 history(w,t,years,rank,rank===1?0:t.division);
 const table=K.standings(w,country,level-1);
 assert.ok(table.every(r=>r.gp===14));
 const order=table.map(r=>r.id);
 assert.deepEqual(order,tiers[level-1]);
 w.pyramid[country][level-1]=order;
 const records=H.clubSeasonRecords(w);
 K.reseat11(w,records);
 assert.equal(t.division,records[key].next);
 assert.equal(records[key].place,s.place);
 const market=F.marketIncome(w,t,t.division,true);
 const candidates=K.europeanCandidates44(w,country,K.europeanOrder44(w.pyramid[country]),null);
 const tickets=K.tickets(candidates.order,0,candidates.cup);
 return {table,tickets,market,next:t.division+1,record:records[key],divisions:tiers.slice(0,3).flat().map(id=>w.teams[id].division)};
}

test('H-105 en H-106 · historische standen en plaatsing met en zonder eerdere titels en stagnatie',()=>{
 assert.equal(cases.length,12);
 const checks=[];
 for(const s of cases){
  const r=replay(s,0,4);
  assert.equal(r.next,s.next);
  for(const years of [3,10,30])for(const rank of [1,4])assert.deepEqual(replay(s,years,rank),r);
  if(['c69','c1'].includes(s.key)&&r.record.playoff42){
   const inverse=replay(s,30,1,true);
   assert.deepEqual(inverse.table,r.table);
   assert.equal(inverse.next,r.next===1?2:1);
   assert.equal(inverse.market>r.market,inverse.next<r.next);
   checks.push([s.year,s.key,r.next,inverse.next]);
  }
 }
 assert.equal(checks.length,4);
 console.log('Zelfde rang, omgekeerde play-off',checks);
});

test('H-106 · een gewijzigd onderling resultaat kan juist verlenging van de reeks of promotie opleveren',()=>{
 for(const [key,other,sc,points,next] of [['c238','c239',[3,2],31,1],['c225','c228',[1,0],29,2]]){
  const s=structuredClone(cases.find(x=>x.key===key&&x.year===(key==='c238'?8:10)));
  const win=s.scores.find(g=>g[0]===key&&g[1]===other);
  assert.ok(win[2]<win[3]);
  win.splice(2,2,...sc);
  const order=s.tiers[s.level-1];
  assert.equal(order[0],other);
  order[s.place-1]=other;
  order[0]=key;
  s.place=1;
  const r=replay(s,key==='c238'?4:9,key==='c238'?1:4);
  assert.equal(r.table[0].pts,points);
  assert.equal(r.next,next);
  assert.deepEqual(replay(s,0,4),r);
 }
});

function forecast(key,years,rank,europe=0,fieldKnown=false){
 const t=structuredClone(sample.teams[key]);
 const w={...sample,year:31,teams:{...sample.teams,[key]:t}};
 history(w,t,years,rank,t.division,europe);
 if(fieldKnown)w.nextEntries41=[[],[],[]];
 const cash=t.cash,quality=P.quality(t),plan=F.wagePlan10(w,t);
 assert.equal(t.cash,cash);
 assert.equal(P.quality(t),quality);
 const p=t.roster[0];
 delete p.growth12;
 const terms=[];
 D.develop12(w,t,p,x=>terms.push(x));
 assert.equal(terms.length,4);
 return {cash,quality,rights:F.marketIncome(w,t),plan,terms};
}
test('H-106 · langere reeksen veranderen bij dezelfde laatste vier seizoenen de loonraming en groei niet',()=>{
 for(const id of ['c69','c238','c225'])for(const rank of [1,4,6]){
  if(rank===1&&sample.teams[id].division!==0)continue;
  const recent=forecast(id,4,rank);
  for(const years of [5,10,30])assert.deepEqual(forecast(id,years,rank),recent);
 }
});
test('H-106 · recente plaatsing en Europese premies kunnen de ruimte vergroten, totdat uitschakeling vaststaat',()=>{
 const weak=forecast('c238',4,6),good=forecast('c238',4,1),extra=forecast('c238',4,1,4850);
 const absent=forecast('c238',4,1,4850,true),never=forecast('c238',4,1,0,true);
 for(const x of [weak,good,extra,absent,never]){
  for(const key of ['cash','rights','quality','terms'])assert.deepEqual(x[key],good[key]);
 }
 assert.ok(good.plan.outlook.form>weak.plan.outlook.form);
 assert.ok(good.plan.capacity>weak.plan.capacity);
 assert.ok(extra.plan.outlook.repeat>good.plan.outlook.repeat);
 assert.ok(extra.plan.capacity>good.plan.capacity);
 assert.equal(absent.plan.capacity,never.plan.capacity);
 assert.ok(absent.plan.outlook.later>never.plan.outlook.later);
 for(const [label,x] of Object.entries({weak,good,extra,absent,never})){
  const {capacity,outlook}=x.plan;
  console.log(label,'loonruimte, raming vervolg, kas, markt',euro(capacity),euro(outlook.later),euro(x.cash),euro(x.rights));
 }
});
