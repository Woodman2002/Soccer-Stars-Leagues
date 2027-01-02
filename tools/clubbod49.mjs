// Verander bij één club op één dag de keuze om één kandidaat te benaderen.
// Laat de andere clubs, latere biedingen en de rest van de kalender vrij.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [archive,site,out,year,first,through,player,monitor,decline='-',day]=process.argv.slice(2);
assert.ok(archive&&site&&out&&+year>=1&&+first>=0&&+through>+first&&player&&monitor,'ARCHIEF SITE UIT JAAR START EINDE SPELER CLUBS [WEIGERAAR DAG]');
const clubs=monitor.split(',');
if(decline!=='-')assert.ok(clubs.includes(decline)&&+day>=+first&&+day<+through);
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const checks=[];
function load(d){
 const raw=read(archive+'/before-'+year+'-'+d+'.v8.gz');
 const s=deserialize(unpack(raw));
 assert.deepEqual([s.build,s.roundBuild,s.w.seed,s.w.year,s.w.day,s.w.exact,s.w.perHalf],[build,round,23901,+year,d,true,20]);
 checks.push([d,hash(raw)]);
 return s.w;
}
const w=load(+first);
process.env.SSL_SITE=site;
const {world_career:C,world_finance:F,world_recruitment:R,world_market:M,core_players:Q}=await engine();
const grade=R.strategy42,hold=M.hold28;
const amount=n=>Number.isFinite(n)?Math.round(1000*n):null;
const state=[],quotes=[],proposals=[],purchases=[];
let refusal=0;
function observe(){
 for(const id of clubs){
  const t=w.teams[id],plan=F.wagePlan10(w,t),rank=t.roster.map(Q.overall).sort((a,b)=>b-a);
  const five=rank.slice(0,5).reduce((a,b)=>a+b)/5;
  state.push({day:w.day,id,club:t.name,cash:amount(t.cash),players:rank.length,five,bench:rank.slice(5),
   annual:amount(plan.capacity),wages:amount(plan.weekly*52),debt:amount(t.playerDue11||0)+amount(t.salaryDue22||0),
   target:t.roster.some(p=>p.id===player),roster:t.roster.map(p=>({p:p.id,name:p.name,age:p.age,quality:Q.overall(p),
    pay:amount(Q.wage(p)),years:p.contract,owner:p.loan?.owner,share:p.loan?.share,through:p.loan?.end42,
    changes:p.life20?.events?.filter(x=>x[0]===w.year&&x[1]>=+first)}))});
 }
}
R.strategy42=function(w,t,p,need,sport,offer){
 const result=grade.apply(this,arguments);
 if(!clubs.includes(t.id)&&p.id!==player)return result;
 const skip=decline===t.id&&p.id===player&&w.day===+day&&result.score>0;
 quotes.push({day:w.day,id:t.id,player:p.id,name:p.name,score:result.score,sport,price:amount(offer.fee),
  weekly:amount(offer.deal.weekly),sign:amount(offer.deal.fee),years:offer.deal.years,role:offer.deal.role,skip});
 if(!skip)return result;
 refusal++;
 return {...result,score:0};
};
M.hold28=function(w,t,b){
 const weekly=amount(b.deal?.weekly),sign=amount(b.deal?.fee);
 const retained=hold.apply(this,arguments);
 if(clubs.includes(t.id)||b.p.id===player)proposals.push({day:w.day,id:t.id,club:t.name,player:b.p.id,name:b.p.name,
  price:amount(b.fee),weekly,sign,held:retained});
 return retained;
};
observe();
while(w.day<+through){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.equal(w.day,d+1);
 if(decline==='-'&&w.day===22&&w.day<+through)assert.deepEqual(w,load(w.day));
 observe();
 for(const [stamp,when,p,name,from,to,fee,kind]of w.globe20.transfers){
  if(stamp!==w.year||when!==d||!clubs.includes(to)&&!clubs.includes(from)&&p!==player)continue;
  const x=w.teams[to]?.roster.find(a=>a.id===p);
  purchases.push({day:when,p,name,from,to,price:amount(fee),kind,weekly:amount(x?.week17),years:x?.contract});
 }
 console.log(decline,w.day,refusal,quotes.length,proposals.length,purchases.length);
}
if(decline==='-')assert.deepEqual(w,load(+through));
else assert.equal(refusal,1,'Onderzoek precies één afzonderlijk positief gewaardeerd bod');
save(out,JSON.stringify({seed:w.seed,year:w.year,build,round,checks,first:+first,end:+through,decline,day:+day,player,refusal,
  state,quotes,proposals,purchases})+'\n');
