import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {engine} from '../tests/bundle.mjs';
import {createReadStream} from 'node:fs';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
const [src,next,out,start='0',end='17']=process.argv.slice(2);
assert.ok(src&&next&&out,'BRON KANDIDAAT UITMAP [DAG EINDDAG]');
const ref=src+'/../site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(ref+'/world/game-worker.js'));
const round=hash(read(ref+'/world/game-round.js'));
const candidate=hash(read(next+'/world/game-worker.js'));
function load(d){
 const {build:source,roundBuild,w}=deserialize(unpack(read(src+'/before-4-'+d+'.v8.gz')));
 assert.deepEqual([source,roundBuild,w.year,w.day,w.exact,w.seed],[build,round,4,d,true,23901]);
 return w
}
const input=createReadStream(src+'/season-4-events.jsonl.gz').pipe(createGunzip());
const data=[];
for await(const line of createInterface({input})){
 if(line.includes('"club":"c26"')&&(line.includes('"event":"free-proposal"')||line.includes('"event":"transfer-proposal"')))
  data.push(JSON.parse(line));
}
const offers=data.filter(r=>r.year===4&&r.day>=+start&&r.day<+end&&r.club==='c26'&&['free-proposal','transfer-proposal'].includes(r.event));
process.env.SSL_SITE=next;
const test=await engine();
process.env.SSL_SITE=ref;
const basis=await engine();
const C=basis.world_career,F=basis.world_finance,R=basis.world_recruitment,A=R.strategy42,B=test.world_recruitment.strategy42;
const money=x=>Math.round(x*1000);
const w=load(+start);
const grades=[],days=[];
function show(q){
 return {score:Number.isFinite(q.score)?q.score:String(q.score),sport:q.sport,penalty:q.penalty,share:q.share,minutes:q.minutes,games:q.games,
  exposed:money(q.exposed),cost:money(q.cost),annual:money(q.annual),free:money(q.free),timing:q.timing};
}
R.strategy42=function(w,t,p,need,sport,offer){
 const a=A.apply(this,arguments);
 if(t.id!=='c26'||offer.summer42)return a;
 const r=offers.find(x=>x.day===w.day&&x.player===p.id&&(x.fee||0)===offer.fee&&x.weekly===offer.deal.weekly);
 if(!r)return a;
 const {now,fee,deal,held,heldPay,start}=offer;
 const terms={...deal,fee:now+deal.fee,instalment:fee-now,start};
 const forecast=F.budgetForecast(w,t);
 const before=JSON.stringify(t);
 const b=B.apply(this,arguments);
 const proposal=test.world_finance.commitment42(w,t,p,terms);
 const s=proposal.rows[0];
 assert.equal(JSON.stringify(t),before,'Club mag bij waarderen niet veranderen.');
 grades.push({day:w.day,id:p.id,name:p.name,fee:money(fee),held:money(held),heldPay:money(heldPay),cash:money(t.cash),
  weekly:money(deal.weekly),years:deal.years,sign:money(deal.fee),before:show(a),after:show(b),end:money(forecast.closing),
  result:{closing:money(s.cash),low:money(s.downside),cover:money(s.cover),costs:money(s.costs),wages:money(s.payroll)},
  role:deal.role,age:p.age,scouted:basis.core_players.overall(p)});
 return a;
};
const output=out+'/vergelijk-'+start+'-'+end+'.json';
function write(same=null){save(output,JSON.stringify({build,round,candidate,offers,grades,days,same},null,2))}
for(;w.day<+end;){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.ok(w.day>d);
 const t=w.teams.c26;
 const b=F.budgetForecast(w,t);
 days.push({d,cash:money(t.cash),count:t.roster.length,wages:money(b.payroll),closing:money(b.closing),rows:grades.length});
 write();
 console.log(JSON.stringify(days.at(-1)));
}
assert.equal(offers.length,grades.length);
assert.ok(offers.length&&offers.every(r=>grades.filter(g=>g.id===r.player&&g.day===r.day).length===1));
const same=isDeepStrictEqual(w,load(+end));
write(same);assert.ok(same,'Controleer de aansluiting op de volgende opgeslagen ochtend.');
