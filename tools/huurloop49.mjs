// Meet de echte carrière zonder bestuurderskeuzes of wedstrijden over te nemen.
// Hervatten kan alleen met exact dezelfde rekenkern, wedstrijdworker en Node.
import {engine} from '../tests/bundle.mjs';
import {season,marketSnapshot,cashSnapshot} from './season-audit.mjs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {kasmeting332} from './kasmeting332.mjs';
import {observeLineups} from './lineup-audit.mjs';
import {roundPool} from './round-pool.mjs';
import {readFileSync as file,writeFileSync,mkdirSync,renameSync,existsSync,statfsSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync,gunzipSync} from 'node:zlib';
import {serialize,deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [dir,limit='10',slots='2',start='23901',control]=process.argv.slice(2);
const site=process.env.SSL_SITE||'dist/site';
const seed=Number(start);
const hash=src=>createHash('sha256').update(src).digest('hex');
const build=hash(file(join(site,'world/game-worker.js')));
const pool=roundPool(Number(slots),site);
const source={seed,build,ui:hash(file(join(site,'ui/game.js'))),round:pool.hash,node:process.versions.node};
const {world_tactics:tactics,world_international_duty:duty,world_market:M,world_career:C,world_deals:D,world_loans:L,world_emergency:E,core_players:Q,world_finance:finance,world_jobs:jobs,world_licence:licence}=await engine();
// Separate research control. The ordinary run never overrides an engine
// method. Record the intervention in every snapshot and recovery file.
const mode=process.argv[7];
assert(mode==null||mode==='zonder-tips'||mode==='zonder-partners');
if(mode){
 source.ingreep=mode;
 if(mode==='zonder-tips'){
  assert.equal(typeof M.partners49.tip,'function');
  M.partners49.tip=()=>undefined;
 }else{
  // No new invitations. Direct contacts, loan and payment memory,
  // listed players, competition and all budgets remain in force.
  assert.equal(typeof M.partners49.day,'function');
  M.partners49.day=()=>[];
 }
}
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
assert(dir&&Number.isSafeInteger(seed)&&Number.isSafeInteger(+limit)&&+limit>0);
mkdirSync(dir,{recursive:true});
const state=join(dir,'laatste.v8.gz');
const kas332=control==='jaarboeken';
if(kas332)source.journaal332=true;
const depth331=kas332||control==='opstellingen';
assert(control==null||depth331||control==='controle');
if(depth331)source.opstellingen=true;
const audit=control?{players:Q,finance,storage:S,jobs}:null;
let w,prior;
if(existsSync(state)){
 const saved=deserialize(gunzipSync(file(state)));
 assert.deepEqual(saved.source,source);
 w=saved.w;
 if(depth331){
  prior=saved.observations;
  assert(prior?.rows instanceof Map&&prior.absences instanceof Map);
 }
}else{
 w=C.createWorld(null,seed);
 w.exact=true;w.perHalf=20;
}
const observed=depth331?observeLineups({players:Q,tactics,duty,deals:D,depth331},prior?.rows,prior?.absences):null;
const journal=kas332?kasmeting332(w,{finance,deals:D,licence,loans:L,market:M,career:C},dir,source,prior?.kas):null;
function save(path,data){
 const stats=statfsSync(dir);
 if(stats.bavail*stats.bsize<data.length+48*1024**2)throw Error('Onvoldoende vrije ruimte om de proef veilig voort te zetten.');
 writeFileSync(path+'.new',data);renameSync(path+'.new',path);
}
function measure(){
 const teams=Object.values(w.teams), ids=new Set(), loans=[],clubs=[];
 assert.equal(teams.filter(t=>!t.applicant11).length,272);
 assert(w.exact&&w.perHalf===20&&w.unemployed20&&!w.coach&&!w.owner21?.active&&w.seed===seed);
 const pairs=Object.entries(w.partners49?.pairs||{}).filter(([,p])=>p.until>=w.year);
 const partners=new Set(pairs.map(([k])=>k));
 if(mode==='zonder-partners')assert.equal(Object.keys(w.partners49?.pairs||{}).length,0);
 for(const t of teams){
  assert(Number.isFinite(t.cash)&&!D.controls42(w,t.id));
  const players=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
  const own=players.filter(p=>!p.loan),ready=players.filter(p=>E.playable(w,t,p));
  for(const p of players){
   assert(!ids.has(p.id));ids.add(p.id);
   if(p.loan){
    const l=p.loan,q=L.progress27(w,t,p);
    assert((l.outside42?w.globe20?.nations?.['n'+l.owner.slice(3)]?.employer42?.id===l.owner:w.teams[l.owner])&&l.owner!==t.id&&Number.isFinite(q.minutes)&&q.available>=0);
    loans.push({id:p.id,club:t.id,owner:l.owner,name:p.name,age:p.age,weekly:Q.wage(p),
     partner:partners.has([l.owner,t.id].sort().join('/')),start:l.start,fee:l.fee,
     end:l.end42,option:l.option,promise:l.pact27?.pledge,...q});
   }
  }
  const five=xs=>xs.length<5?null:xs.map(p=>Q.overall(p)).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b)/5;
  clubs.push({id:t.id,name:t.name,division:t.division,cash:t.cash,ready:ready.length,size:players.length,
    own:own.length,quality:five(players),ownQuality:five(own),roster:players.map(p=>p.id),links:t.loanLinks27});
 }
 const played=w.fixtures.filter(f=>f.sc);
 assert(played.every(f=>!f.quick13&&f.sc.length===2&&f.sc.every(x=>Number.isSafeInteger(x)&&x>=0)));
 if(w.finished)assert.equal(played.length,w.fixtures.length);
 assert(S.validWorld(JSON.parse(JSON.stringify(w))),'Ongeldige opgeslagen wereld');
 const common={...source,year:w.year,day:w.day,finished:!!w.finished,games:played.length};
 if(audit){
  const phase=w.finished?'last-match':({0:'opening',17:'deadline',27:'after-window'})[w.day];
  if(phase)marketSnapshot(structuredClone(w),audit,dir,build,phase);
  const bytes=Buffer.byteLength(JSON.stringify(w));
  const gameHash=hash(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
  save(join(dir,w.year+'-'+w.day+'-opslag.json'),Buffer.from(JSON.stringify({...common,bytes,gameHash})));
 }
 const moves=(w.globe20.transfers||[]).filter(m=>m[0]===w.year&&m[7]==='Huur');
 const settled=[];
 for(const p of [...teams.flatMap(t=>t.roster),...w.free]){
  for(const e of p.life20?.events||[])if(e[0]===w.year&&e[6]&&['Terug na huur','Koopoptie'].includes(e[2]))settled.push([p.id,e]);
 }
 save(join(dir,w.year+'-'+w.day+(w.finished?'-slot':'')+'.json.gz'),
  gzipSync(JSON.stringify({...common,pairs,clubs,loans,settled,moves})));
 const observations=observed?{rows:observed.rows,absences:observed.absences}:undefined;
 if(journal)observations.kas=journal.state;
 const raw=gzipSync(serialize(observations?{source,w,observations}:{source,w}),{level:3});
 save(state,raw);
 // On a fresh opening check the real export and import before the
 // next market starts. Season files never depend on reading a moving
 // checkpoint from a background process.
 if(observed&&w.day===0){
  if([1,2,5,8].includes(w.year))save(join(dir,'opening-'+w.year+'.v8.gz'),raw);
  const check=name=>execFileSync(process.execPath,[fileURLToPath(new URL(name,import.meta.url)),state,dir],
    {maxBuffer:24*1024**2,stdio:['ignore','pipe','inherit']});
  if(seed===23901){
   const exported=check('herlaad327.mjs');
   const row=JSON.parse(exported);
   assert(row.valid&&row.sourceHash===hash(raw)&&row.year===w.year&&row.day===0);
   save(join(dir,'herlaad-'+w.year+'.json'),exported);
  }
  if(w.year>1)save(join(dir,'jaren.json'),check('jaarwissels327.mjs'));
 }
 console.log(JSON.stringify({...common,partners:pairs.length,loans:loans.length,settled:settled.length,
   high:clubs.filter(t=>t.size-t.own>=4).length,small:clubs.filter(t=>t.ready<7).length,
   available:loans.filter(p=>p.available>0).length,below:loans.filter(p=>p.gap>0).length}));
}
try{
 if(w.day===0)journal?.opening();
 measure();
 while(w.year<=+limit){
  if(w.finished){
   const year=w.year;
   journal?.slot();
   if(audit){
    if(observed){
     const x=observed.finish(w,dir,build);
     assert.equal(x.missing,0);
     assert.equal(x.recorded+x.forfeits,w.fixtures.filter(f=>f.type!=='intl').length);
    }
    const summary=season(w,audit,dir,build);
    assert(summary.technical.valid);
    assert.deepEqual(summary.technical.nonfinite,[]);
    assert.deepEqual(summary.technical.problems,[]);
   }
   assert(C.newSeason(w)&&w.year===year+1&&w.history[0].year===year);
   if(audit){
    const cash=cashSnapshot(w,dir,build),h=w.history[0];
    const books=Object.values(h.clubs).map(t=>t.money).filter(Boolean).concat(Object.values(h.unrankedMoney22||{}));
    const delta=books.reduce((s,m)=>s+m[3]-m[4],0);
    const external=(w.foreignFlows42||[]).filter(s=>s.year===year).reduce((s,x)=>s+x.fee,0);
    const euros=x=>Math.round(x*1000)||0;
    const record={...source,year,checked:cash.checked,issues:cash.issues,books:books.length,
     players:euros(books.reduce((s,m)=>s+m[1],0)),net:euros(delta),outside:euros(external),
     difference:euros(delta-external),estates:w.estates22?.filter(e=>e.year===year).length||0};
    save(join(dir,year+'-controle.json'),Buffer.from(JSON.stringify(record)));
    assert.deepEqual(cash.issues,[]);
    assert.equal(record.difference,0);
    assert.equal(books.length,272);
   }
   journal?.close();journal?.opening();
   measure();continue;
  }
  const day=w.day;
  const until=[16,18,26,40,54,68,82,96,110,124,138,152,163,172].find(d=>d>=day);
  assert.notEqual(until,undefined);
  journal?.day();
  await C.advanceInBatches(w,{until,stop:false},matches=>{
   assert(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(matches);
  },journal?()=>{if(!w.finished)journal.day()}:undefined);
  assert(w.finished||w.day===until+1);
  measure();
 }
}finally{await pool.close()}
