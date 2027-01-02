// Gebruik via reeks240.py. De oude kalender loopt in stappen van 14 dagen
// met dezelfde uitvoer van de gebundelde twee workers uit de oude Pages-ZIP.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,renameSync,statfsSync} from 'node:fs';
import {serialize,deserialize} from 'node:v8';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
const {engine}=await import(pathToFileURL(process.cwd()+'/tests/bundle.mjs'));
const {roundPool}=await import(pathToFileURL(process.cwd()+'/tools/round-pool.mjs'));
const {world_career:C,world_deals:D,world_finance:F,world_player_dialogue:R,core_players:P}=await engine();
const pool=roundPool(1);
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync('dist/site/world/game-worker.js'));
const seed=23901,half=20,limit=Number(process.argv[2]);
const meta={build,roundBuild:pool.hash,seed,half,club:'c0',node:process.versions.node};
const emit=x=>console.log(JSON.stringify({time:new Date().toISOString(),...x}));
const eur=v=>Number.isFinite(v)?Math.round(v*1000):null;
const save=(name,data)=>{
 const tmp=name+'.'+process.pid;
 writeFileSync(tmp,data,{flag:'wx'});
 renameSync(tmp,name);
};
const json=(name,data)=>save(name+'.json.gz',gzipSync(JSON.stringify(data),{level:3}));
let w,renewals=[],schedules=[],matches=0;
// A pre-signature callback is shared by direct and local renewals. The
// matching post-signature callback occurs after updating terms and role.
function observe(){
 const pending=new WeakMap(),before=R.complete,after=D.relations21.check;
 // A renewal inside planWindow20 uses the local sign17 binding and pays
 // fees via the finance module immediately before that call. In the annual
 // round the public signature receives the actual offer, including its fee.
 const post=F.flow,sign=D.sign17;
 let latest,signing;
 F.flow=function(t,key,amount){
  latest=key==='fees'?{t,amount,year:w.year,day:w.day}:undefined;
  return post.apply(this,arguments);
 };
 D.sign17=function(p,t,a,offer){
  signing={p,t,offer};
  try{return sign.apply(this,arguments)}finally{signing=undefined}
 };
 assert.equal(typeof before,'function');assert.equal(typeof after,'function');
 R.complete=function(t,p){
  if(w.globe20&&p.mood17?.club===t.id&&!p.loan){
   const early=latest?.t===t&&latest.year===w.year&&latest.day===w.day;
   const proposal=signing?.p===p&&signing.t===t?signing.offer:null;
   const amount=proposal?.fee??(early?latest.amount:null);
   pending.set(p,{year:w.year,day:w.day,atClose:!!w.finished,club:t.id,level:t.division+1,
    fee:eur(amount),source:proposal?'contract':early?'directe boeking':'onbekend',
    minimum:eur(proposal?.minimum),negotiation:t.board20?.negotiation,finance:t.board20?.finance,
    security:D.persona20(p).security,listed:p.available20===w.year,request:p.mood17?.request,
    name:p.name,id:p.id,age:p.age,rating:P.overall(p),contract:p.contract,weekly:eur(P.wage(p)),role:p.mood17.role,
    existing:structuredClone(p.terms20),market:eur(D.initialWage12(t,p)),cash:eur(t.cash),debt:eur(t.debt20||0),
    watch:t.watch11?.level,arrears:eur((t.playerDue11||0)+(t.salaryDue22||0))});
  }
  return before.apply(this,arguments);
 };
 D.relations21.check=function(a,t,p,why){
  if(why==='contract'&&pending.has(p)){
   const r=pending.get(p);pending.delete(p);
   renewals.push({...r,renewed:p.contract,rate:eur(P.wage(p)),newRole:p.mood17.role,terms:structuredClone(p.terms20)});
  }
  return after.apply(this,arguments);
 };
}
function opening(){
 const groups=[];
 for(const t of Object.values(w.teams)){
  const players=t.roster.map(p=>({id:p.id,name:p.name,age:p.age,owner:p.loan?.owner,
    rating:P.overall(p),weekly:eur(P.wage(p)),original:eur(D.initialWage12(t,p)),
    sameRole:eur(D.initialWage12(t,p,p.mood17?.role)),role:p.mood17?.role,contract:p.contract}));
  groups.push({id:t.id,name:t.name,country:t.country,level:t.division+1,cash:eur(t.cash),debt:eur(t.debt20||0),
   arrears:eur((t.playerDue11||0)+(t.salaryDue22||0)),players});
 }
 const sum=key=>groups.flatMap(t=>t.players).reduce((s,p)=>s+52*p[key],0);
 emit({year:w.year,clubs:groups.length,cash:groups.reduce((s,t)=>s+t.cash,0),
   annual:sum('weekly'),original:sum('original'),sameRole:sum('sameRole')});
 json('opening-'+w.year,{meta,year:w.year,groups});
}
function checkpoint(closed){
 const space=statfsSync('.');
 assert.ok(space.bavail*space.bsize>512*1024*1024,'Minder dan 512 MiB ruimte over.');
 const bytes=gzipSync(serialize({meta,w,schedules,renewals,matches}),{level:1});
 if(closed)save('after-'+closed+'.v8.gz',bytes);
 save('resume.v8.gz',bytes);
}
const expected=[
 [2252,1,1,3,3,1,5,1],[2269,1,1,3,2,3,4,8],[2315,4,1,2,2,3,5,2],
 [2366,1,1,5,2,4,5,2],[2316,2,1,2,2,8,5,2],[2269,4,1,2,3,3,5,2],
 [2307,3,1,2,3,2,5,2],[2358,6,3,1,2,5,5,2],[2302,5,1,5,2,6,5,0],[2258,5,4,1,2,7,5,0]];
function validate(){
 const teams=Object.values(w.teams);
 const club=name=>teams.find(t=>t.name===name)?.id;
 const keys=['Bayern München','FC Barcelona','Real Madrid','Roda JC Kerkrade','Helmond Sport'].map(club);
 if(keys.some(x=>!x))throw Error('Controleer clubnamen '+teams.map(t=>t.name).filter(s=>/Bayern|Barcelona|Real Mad|Roda|Helmond/.test(s)));
 assert.equal(w.seed,seed);assert.equal(w.perHalf,half);assert.equal(w.exact,false);
 if(w.year===1&&w.day===0){
  assert.equal(w.club,'c0');assert.equal(w.teams.c0.name,'PSV');
  assert.equal(teams.length,272);assert.equal(teams.reduce((s,t)=>s+eur(t.cash),0),2749454000);
 }
 return keys;
}
try{
 emit(meta);
 if(existsSync('resume.v8.gz')){
  const s=deserialize(gunzipSync(readFileSync('resume.v8.gz')));
  assert.deepEqual(s.meta,meta);
  ({w,schedules,renewals,matches}=s);
  emit({resume:w.year,day:w.day});
  assert.ok(schedules.every((series,i)=>JSON.stringify(series)===JSON.stringify(expected[i])));
 }else{
  w=C.createWorld('c0',seed);w.perHalf=half;
  validate();opening();checkpoint(0);
 }
 const ids=validate();
 observe();
 while(w.year<=limit){
  const y=w.year,d=w.day;
  await C.advanceInBatches(w,{until:d+13,stop:false},async games=>{
   assert.ok(games.every(m=>m.clock.regular===120*240));
   matches+=games.length;
   return pool.batch(games);
  });
  const fixtures=w.fixtures.filter(f=>f.sc);
  assert.ok(w.finished||w.day>d);
  const closed=!!w.finished;
  emit({year:y,day:w.day,games:fixtures.length,matches,closed,renewals:renewals.length});
  if(closed){
   assert.equal(fixtures.length,w.fixtures.length);
   const sequence=hash(JSON.stringify(fixtures.map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
   const market=structuredClone(w.globe20.transfers.filter(x=>x[0]===y));
   const books=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,{cash:eur(t.cash),posted:t.flows}]));
   assert.ok(C.newSeason(w)&&w.year===y+1&&w.history[0].year===y);
   const h=w.history[0];
   const [bayern,barca,real,roda,helmond]=ids.map(id=>h.clubs[id]);
   const rows=[fixtures.length,bayern.place,barca.place,real.place,roda.division+1,roda.place,
    helmond.division+1,helmond.uncontested22?0:helmond.place];
   schedules.push(rows);
   for(const t of Object.values(w.teams)){
    const book=books[t.id]??={};
    book.ledger=t.ledger;
    book.position=h.clubs[t.id];
    book.actual=h.clubs[t.id]?.money??h.unrankedMoney22?.[t.id];
   }
   const declared=w.globe20.yearly[0].market.renew;
   const sums=k=>renewals.reduce((s,r)=>s+52*r[k],0);
   emit({year:y,rows,expected:expected[y-1],sequence,records:renewals.length,declared,
    previous:sums('weekly'),renewed:sums('rate')});
   json('slot-'+y,{meta,y,rows,expected:expected[y-1],sequence,books,market,renewals,declared});
   renewals=[];
   opening();
  }
  checkpoint(closed?y:0);
  if(y===1&&w.day===14)json('eerste14',{world:hash(JSON.stringify(w)),cases:renewals});
  if(closed)assert.deepEqual(schedules[y-1],expected[y-1],'Stop. Historische reeks wijkt af in S'+y);
 }
}finally{await pool.close()}
