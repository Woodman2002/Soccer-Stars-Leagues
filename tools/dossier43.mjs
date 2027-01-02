// Complements the event log from immutable, completed steps. Never load an
// untrusted V8 file. All amounts in this intermediate file are thousands.
import {existsSync, readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const dir=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.43/data';
mkdirSync(out,{recursive:true});
const {world_career:C,world_finance:F,world_licence:V}=await engine();
const check=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const rows=[],byYear=[];
for(let n=0;n<=10;n++){
 const file=dir+'/after-'+n+'.v8';
 if(n&&!existsSync(file))break;
 const input=dir+'/before-1-0.v8.gz';
 const saved=n?deserialize(readFileSync(file)):existsSync(input)?deserialize(gunzipSync(readFileSync(input))):null;
 if(saved)assert.equal(saved.build,check);
 const w=saved?saved.w:C.createWorld('c0',23901);
 if(!n)w.perHalf=20;
 assert.equal(w.year,n+1);
 assert.equal(w.day,0);
 assert.equal(w.seed,23901);
 const clubs={},h=w.history[0];
 for(const [id,t] of Object.entries(w.teams)){
  const a=V.report11(w,t),q=h?.clubs[id],ledger=q?.money||h?.unrankedMoney22?.[id];
  const loan=F.charges10(w,t);
  const admit=q?.licence??t.licence;
  clubs[id]={
   opening:{cash:t.cash,credit:a.credit,available:a.available,arrears:a.arrears,reserve:a.reserve,
    claims:a.claims,near:a.near,due:a.due,deficit:a.deficit,recurring:a.recurring,debt:t.debt20||0,
    service:loan.due,interest:a.interest,level:a.level,players:a.recovery43?.players,property:a.recovery43?.property,
    shortfall:a.shortfall,forecast:a.forecast,reason:a.reason},
   prior:n?{place:q?.place,division:q?.division,next:q?.next,admitted:q?.admitted42,
    money:ledger,licence:admit,watch:t.watch11?.level,points:q?.points}:undefined
  };
 }
 if(n){
  const summary=JSON.parse(readFileSync(dir+'/season-'+n+'.json','utf8')).matches;
  const games=h.scores.map(([h,a,x,y,day,type,code,stage,prizes,gate,forfeit14])=>
   ({h,a,sc:[x,y],day,type,code,stage,prizes,gate,forfeit14})).concat(h.reports);
  const awarded=games.filter(f=>f.forfeit14);
  assert.equal(games.length,summary.games);
  assert.equal(awarded.length,summary.forfeits);
  const scores={},types={};
  for(const f of games){
   const key=f.sc.join('-');
   scores[key]=(scores[key]||0)+1;
   types[f.type]=(types[f.type]||0)+1;
  }
  assert.deepEqual(scores,summary.scores);
  assert.deepEqual(types,summary.byType);
  for(const f of awarded){
   assert.deepEqual(f.sc,f.forfeit14.score);
   assert.ok(f.forfeit14.available.some(x=>x<5));
  }
  byYear.push({year:n,games:games.length,forfeits:awarded,club:w.history[0].club,
   coach:w.unemployed20?.year??null,entities:Object.keys(w.teams).length});
 }
 const estates=(w.estates22||[]);
 for(const e of estates){
  const creditors=e.creditors11||[],sum=key=>F.round9(creditors.reduce((v,r)=>v+(r[key]||0),0));
  assert.equal(sum('paid'),e.paid11);
  assert.ok(sum('amount')>=sum('paid'));
  assert.equal(new Set(e.released11).size,e.players);
 }
 rows.push({year:w.year,clubs,estates,placements:(w.placements11||[]).filter(p=>p.year===w.year)});
 console.log(n,Object.keys(clubs).length,estates.length);
}
writeFileSync(out+'/dossiers.json.gz',gzipSync(JSON.stringify(rows)));
writeFileSync(out+'/uitslagen43.json',JSON.stringify(byYear,null,2));
