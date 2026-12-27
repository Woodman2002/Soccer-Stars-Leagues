// Recheck actual agreements from the interrupted run on e50c9a6. No
// calendar progression, and no effect on files or any subsequent career.
// node tools/huurweging44.mjs ../Onderzoek-2.44/poging3/sim-23901-20
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const dir=process.argv[2]??'../Onderzoek-2.44/poging3/sim-23901-20';
const {world_deals:D,world_loans:L,world_recruitment:R}=await engine();
const source='4883fa33b2cca8df5ff458acffb5e568b1d5f3156cfe4fc52a135ebe8fe81412';
const worker=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
function read(day){
 const {w,build}=deserialize(gunzipSync(readFileSync(dir+'/before-1-'+day+'.v8.gz')));
 assert.equal(build,source);
 assert.deepEqual([w.seed,w.year,w.day,w.perHalf],[23901,1,day,20]);
 return w;
}
const sample=read(84),loans=[];
let w=read(0);
for(let day=0;day<=26;day++){
 const after=read(day===26?28:day+1);
 for(const [year,d,id,name,from,to,fee,type] of after.globe20.transfers||[]){
  if(year!==1||day!==d||type!=='Huur'||!w.teams[from]||!w.teams[to])continue;
  const s=w.teams[from],t=w.teams[to],p=s.roster.find(x=>x.id===id);
  const x=after.teams[to].roster.find(x=>x.id===id),l=x.loan,a=l.pact27;
  assert.equal(l.owner,from);
  const review=L.review42(w,s,t,p);
  const period=R.minutes42(w,t,review.report,undefined,'now',undefined,l.end42);
  const all=R.minutes42(w,t,review.report,undefined,'now');
  const answer=D.proposal(w,t,p,s,2,undefined,'loan');
  const option=l.option!=null;
  const terms={...a,must28:l.must28,fee28:fee};
  const pact=L.offer27(w,s,t,p,l.share,option,terms,0,review);
  const opinion=L.preference42(w,s,t,p,{...l,pact},answer);
  const auto=L.offer27(w,s,t,p,l.share,option,null,0,review);
  const manual=[1,2].map(side=>L.offer27(w,s,t,p,l.share,option,terms,side,review).ok);
  const active=sample.teams[to].roster.find(q=>q.id===id&&q.loan?.owner===from);
  const progress=active?L.progress27(sample,sample.teams[to],active):null;
  loans.push({day,id,name,from:s.name,to:t.name,feeEuro:fee*1000,optionEuro:l.option==null?null:1000*l.option,wageShare:l.share,rights:a.rights,until:l.end42,
   actualGoal:a.goal,recheckedGoal:auto.goal,fullGames:all.games,fullShare:all.share,
   games:period.games,share:period.share,assessment:review.chance,accepted:pact.ok,manual,
   preference:pact.preference,relativeToStaying:opinion.player,minutesHome:pact.minutesHome,minutesAway:pact.minutesAway,
   minutes84:progress?.minutes,available84:progress?.available});
 }
 w=after;
}
assert.equal(loans.length,173);
const negative=loans.filter(x=>x.relativeToStaying<0);
const short=loans.filter(x=>x.until);
const outside=short.filter(x=>Math.abs(x.share-x.assessment)>1e-8);
const inconsistent=negative.filter(x=>x.accepted||x.manual.some(Boolean));
const logged=gunzipSync(readFileSync(dir+'/season-1-events.jsonl.gz')).toString().split('\n')
 .filter(line=>line.includes('"event":"loan-list"')).map(line=>JSON.parse(line));
// Isolate previously discussed domestic loans only, with no automatic
// substitution for a permanent transfer or a foreign employer's offer.
const desks=[];
for(const [day,buyer] of [[11,'c145'],[20,'c108']]){
 const w=read(day),t=w.teams[buyer],row=logged.find(x=>x.club===buyer&&x.day===day);
 const desk=D.loanSearch42(w),depth={...R.view14(w,t)};
 depth.wageRoom-=row.heldPay;
 const seen=new Set(row.options.map(x=>x[0]));
 const order={held:row.held,heldPay:row.heldPay,choices:[],seen,pledged:new Set(),discussed:seen,heldBids:0};
 const bids=desk.shortlist(t,depth,R.recruitmentNeed(t,depth),order);
 const options=bids.map(x=>({name:x.p.name,wageShare:x.share,feeEuro:x.fee*1000,
  optionEuro:x.option==null?null:x.option*1000,goal:x.pact.goal,rights:x.pact.rights,relativeToStaying:x.player}));
 const before=t.cash;
 desk.settle(new Map([[t,order]]));
 desks.push({day,club:t.name,prior:row.player,options,joined:t.roster.find(x=>seen.has(x.id))?.name??null,
  cashChange:Math.round((t.cash-before)*1000)});
}
console.log(JSON.stringify({source,worker,loans:loans.length,short:short.length,
 consentConflicts:inconsistent.length,calendarMismatches:outside.length,negative,
 affectedShort:short.filter(x=>Math.abs(x.share-x.fullShare)>1e-8),desks},null,2));
if(source!==worker){
 assert.equal(inconsistent.length,0);
 assert.equal(outside.length,0);
 assert.ok(desks.every(d=>d.options.every(x=>x.relativeToStaying>=0)));
}
