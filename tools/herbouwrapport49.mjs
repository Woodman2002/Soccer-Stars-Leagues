// X-16. Beide werkelijk uitgevoerde routes en de gespeelde wedstrijden
// worden van dezelfde lokale vertrouwde meetworker teruggelezen.
import {engine} from '../tests/bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const [src,trial,out,field]=process.argv.slice(2);
assert.ok(src&&trial&&out,'BRON PROEF UITVOER');
const sha=x=>createHash('sha256').update(x).digest('hex');
const raw=file=>gunzipSync(readFileSync(file));
const json=file=>JSON.parse(raw(file+'.json.gz'));
const choice=JSON.parse(readFileSync(trial+'/keuze.json','utf8'));
const {build,roundBuild,year,id}=choice.meta;
const site=process.env.SSL_SITE||'dist/site';
assert.equal(sha(readFileSync(site+'/world/game-worker.js')),build);
assert.equal(sha(readFileSync(site+'/world/game-round.js')),roundBuild);
assert.equal(sha(readFileSync(src+'/before-'+year+'-0.v8.gz')),choice.meta.source);
const {world_career:C,world_market:M,world_deals:D,world_prices:R,world_finance:F,world_loans:L,core_players:P}=await engine();
const asEuro=n=>Number.isFinite(n)?Math.round(n*1000):null;
const sum=xs=>xs.reduce((s,n)=>s+n,0);
function player(w,t,p){
 const u=D.persona20(p),m=p.mood17||{},x=p.terms20||{};
 const events=(p.life20?.events||[]).filter(e=>e[0]>=year||e[0]===year-1&&e[2]==='Verlenging');
 return {id:p.id,name:p.name,score:P.overall(p),age:p.age,owner:p.loan?.owner||t.id,share:p.loan?.share,loanEnds:p.loan?.end42,
  remaining:p.contract,weekly:asEuro(P.wage(p)),clause:asEuro(R.clause28(p)),relegation:x.adjust??false,step:x.step42??false,option:x.extend??false,
  role:m.role,mood:m.state,sporting:!!m.sport41,request:m.request,listed:p.available20===w.year,available:D.canRelease11(w,t,p),
  reserved:M.agreement14(w,p)?.to,interest:D.liveInterest42(w,t,p),loyal:u.loyal,ambition:u.ambition,home:u.home,
  family:p.dual49?.also,origin:p.nat,security:u.security,money:u.money,feel:p.rel21?.feel,reason:p.rel21?.lastKey,
  facts:p.rel21?.facts24,events};
}
function at(w,kind,stage){
 const before=sha(JSON.stringify(w));
 const club=w.teams[id],q=F.wagePlan10(w,club);
 const squad=club.roster.map(p=>player(w,club,p)).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 const loans=L.onLoan22(w,club).map(p=>({id:p.id,name:p.name,yearly:52*asEuro(P.wage(p)),share:p.loan?.share,
  score:P.overall(p),owner:p.loan?.owner,contract:p.contract}));
 assert.ok(loans.every(x=>x.owner===id));
 const own=squad.filter(p=>p.owner===id);
 const count=own.length+loans.length;
 const capacity=asEuro(q.capacity),annual=asEuro(q.weekly*52);
 const tx=w.globe20.transfers.filter(x=>x[0]===w.year&&(x[4]===id||x[5]===id));
 const ledger=Object.fromEntries(Object.entries(club.flows||{}).filter(([,n])=>Number.isFinite(n)).map(([key,n])=>[key,asEuro(n)]));
 const row={stage,kind,ledger,year:w.year,day:w.day,finished:!!w.finished,name:club.name,level:club.division+1,prestige:club.prestige,
  coach:club.boss20?.name,rank:w.history[0]?.clubs?.[id]?.place,registered:w.registered42===w.year,withdrawn:club.withdrawn22===w.year,
  excluded:!!club.pending22,cash:asEuro(club.cash),annual,capacity,margin:capacity-annual,wagePaid:asEuro(club.flows?.playerPaid11||0),
  transferSales:asEuro(club.flows?.sales||0),purchases:asEuro(club.flows?.signings||0),players:squad.length,owned:count,
  permanent:own.length,top5:squad.length>=5?sum(squad.slice(0,5).map(x=>x.score))/5:null,bench:squad.slice(5).map(x=>x.score),
  wishes:squad.filter(x=>x.request==='Transfer').length,sporting:squad.filter(x=>x.sporting).length,requests:squad.filter(x=>x.request).length,
  loans,squad,tx};
 assert.equal(before,sha(JSON.stringify(w)),'Waarneming veranderde de bron.');
 return {row,hash:before};
}
async function load(label,y,d,alt){
 const branch=!!alt;
 const part=branch?(label==='voorwedstrijd'?field:trial)+'/'+alt:src+'/before-'+y+'-'+(d===18?17:d)+(label==='einde'?'-close':'');
 const state=deserialize(raw(part+'.v8.gz'));
 const meta=state.meta??state;
 const w=state.w;
 assert.deepEqual([meta.build,meta.roundBuild,w.year,w.seed,w.exact,w.perHalf],[build,roundBuild,y,23901,true,20]);
 if(!branch&&d===18){
  // The registration itself happens on day 17. There is no game that
  // day in this world. Stop if that ever ceases to be true.
  assert.equal(w.day,17);
  await C.advanceInBatches(w,{until:17,stop:false},async games=>{assert.equal(games.length,0);return []});
 }
 assert.equal(w.day,d);
 if(d===18)assert.equal(w.registered42,w.year);
 return at(w,branch?'herbouw':'behoud',label);
}
const rows=[],checks=[];
for(const [stage,y,day,file]of [
 ['opening',year,0,'aanbod'],...[17,18,22,27,164,172].map(d=>['dag'+d,year,d,'dag'+d]),
 ['einde',year,172,'slotdag'],['volgend',year+1,0,'opening'],['inschrijving',year+1,17,'inschrijving'],['toelating',year+1,18,'toelating'],
 ...(field?[['voorwedstrijd',year+1,27,'dag27']]:[])]){
 if(stage==='voorwedstrijd')assert.ok(existsSync(field+'/dag27.v8.gz'));
 else
 if(!existsSync(trial+'/'+file+'.v8.gz'))break;
 const left=await load(stage,y,day,null),right=await load(stage,y,day,file);
 rows.push(left.row,right.row);
 const a=left.row,b=right.row;
 const check={stage,equal:left.hash===right.hash,cash:b.cash-a.cash,annual:b.annual-a.annual,
  roster:a.squad.map(x=>x.id).join()===b.squad.map(x=>x.id).join(),tx:JSON.stringify(a.tx)===JSON.stringify(b.tx)};
 checks.push(check);
 console.log(JSON.stringify(check));
}
const games=[];
function played(dir,kind,season=year){
 const lineups=json(dir+'/season-'+season+'-lineups');
 const duels=json(dir+'/duels-'+season);
 assert.equal(duels.build,build);assert.equal(lineups.build,build);
 assert.equal(lineups.missing,0);
 const ours=duels.results.filter(r=>r.a===id||r.h===id).sort((a,b)=>a.day-b.day);
 for(const d of ours){
  if(!d.sc)continue;
  const game=lineups.games.find(x=>x.id===d.id);
  if(d.forfeit){
   assert.ok(!game);
   games.push({kind,season,id:d.id,type:d.type,day:d.day,result:d.sc,forfeit:true});
   continue;
  }
  assert.ok(!game.quick);assert.deepEqual(game.score,d.sc);
  const own=game.teams.find(t=>t.club===id),opponent=game.teams.find(t=>t.club!==id);
  assert.ok(own&&opponent);
  assert.equal(own.entries.filter(p=>p.start).length,5);
  games.push({kind,season,id:d.id,type:d.type,day:d.day,opponent:opponent.name,home:d.h===id,score:d.sc,coach:own.coachName,
    top:own.top,starting:own.starting,effective:own.effective,fit:own.fit,bank:own.bench,unavailable:own.unavailable,entries:own.entries});
 }
 return {played:duels.results.length,team:ours.length,results:sha(JSON.stringify(duels.results)),// The newer optional passive observer records bonus payments and
  // goals per person too. Compare the fields available in both files.
  lineups:sha(JSON.stringify(lineups.games,(k,v)=>k==='bonus49'||k==='goals49'?undefined:v))};
}
const complete=checks.some(x=>x.stage==='toelating');
const totals=complete?[played(src,'behoud'),played(trial,'herbouw')]:[];
let follow=[];
if(field){
 const proof=JSON.parse(readFileSync(field+'/controle.json','utf8'));
 assert.deepEqual([proof.meta.build,proof.meta.roundBuild,proof.meta.year,proof.meta.id,proof.year],
  [build,roundBuild,year,id,year+1]);
 assert.equal(proof.meta.source18,sha(readFileSync(trial+'/toelating.v8.gz')));
 follow=[played(src,'behoud',year+1),played(field,'herbouw',year+1)];
 assert.ok(games.some(x=>x.season===year+1&&x.kind==='herbouw'&&x.id===proof.fixture));
}
mkdirSync(out,{recursive:true});
writeFileSync(out+'/route.json.gz',gzipSync(JSON.stringify({choice,complete,checks,rows,totals,follow,games})));
console.log({totals,complete});
