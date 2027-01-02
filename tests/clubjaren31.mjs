// Check the recorded journey independently of the observer in tools/clubjaren31.mjs.
// Use saved observations and both real backup round trips. Do not advance a day.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
const [initial,...folders]=process.argv.slice(2);
assert.ok(initial&&folders.length,'Geef de startkopie en alle meetmappen in de volgorde van hervatten.');
const euros=x=>Math.round(x*1000);
const first=deserialize(gunzipSync(readFileSync(initial)));
const {source,build,node,start,club,academy}=first;
const old=first.w;
const keys={source,build,node,start,club,academy};
const each=r=>{for(const [k,v] of Object.entries(keys))assert.equal(r[k],v,k)};
const opening=old.teams[club],trainee=opening.roster.find(p=>p.id===academy);
assert.ok(trainee&&trainee.school29[4]===club&&trainee.role42.by==='Eigenaar');
assert.ok(old.year===start&&old.day===0&&old.unemployed20&&!old.finished);
assert.ok(old.owner21.active===club&&old.owner21.portfolio[club].pct>50);
assert.equal(old.owner21.book.filter(m=>m.id===club&&m.amount<0).length,1);
const reports=[];
const order=['start','hervat','mandaten','kalender','afsluiting'];
for(const folder of folders){
 const rows=readdirSync(folder).filter(n=>/^S\d+-\d+-\w+\.json$/.test(n)).map(n=>JSON.parse(readFileSync(join(folder,n))))
  .sort((a,b)=>a.year-b.year||a.day-b.day||order.indexOf(a.stage)-order.indexOf(b.stage));
 const resume=rows.shift();
 assert.equal(resume.stage,'start');
 if(reports.length)assert.deepEqual({...resume,stage:null,choices:[]},{...reports.at(-1),stage:null,choices:[]},'Onderbreking leverde een afwijkende stand op.');
 else reports.push(resume);
 reports.push(...rows);
}
function recorded(name){
 const paths=folders.map(d=>join(d,name+'.v8.gz')).filter(p=>existsSync(p));
 assert.equal(paths.length,1,name+' ontbreekt of komt dubbel voor');
 const r=deserialize(gunzipSync(readFileSync(paths[0])));
 each(r);
 return r.w;
}
function verifyWorld(w,r){
 const t=w.teams[club];
 assert.ok(w.exact&&w.unemployed20&&!w.coach);
 assert.deepEqual([w.year,w.day,w.owner21.active,w.owner21.portfolio[club].pct,t.boss20.id,t.cash,w.private21.cash],
  [r.year,r.day,r.active,r.shares.pct,r.coach,r.cash,r.private]);
 const places=new Map();
 for(const a of Object.values(w.teams))for(const p of a.roster){
  assert.ok(!places.has(p.id),'Dubbele inschrijving van '+p.id);
  places.set(p.id,a.id);
 }
 assert.deepEqual(r.roster,t.roster.map(p=>[p.id,p.name,p.contract,p.week17,p.loan?.owner??null]));
 let money=0;
 for(const [, , ,receipt,balance] of w.private21.entries.slice().reverse()){
  money+=euros(receipt);
  assert.equal(money,euros(balance));
 }
 assert.equal(money,euros(w.private21.cash));
 assert.deepEqual(w.owner21.book.slice(-old.owner21.book.length),old.owner21.book);
 const recent=w.owner21.book.slice(0,w.owner21.book.length-old.owner21.book.length);
 assert.equal(money-euros(old.private21.cash),recent.reduce((s,r)=>s+euros(r.amount),0));
 return t;
}
verifyWorld(old,reports[0]);
for(const r of reports){
 each(r);
 assert.ok(r.exact&&r.half===old.perHalf&&r.seed===old.seed);
 assert.ok(r.employee===null&&r.anchor===old.club&&r.anchor!==club&&r.active===club);
 assert.ok(r.coach&&r.coach!=='me');
 assert.equal(r.shares.pct,old.owner21.portfolio[club].pct);
 assert.equal(r.offers.length,0);
 if(['start','hervat'].includes(r.stage))assert.equal(r.policy.youth42,undefined);
 else if(r.policy.youth42){
  assert.ok(!r.temporary);
  assert.deepEqual(r.policy.youth42,{scope:'school',coach:r.coach,year:r.year,day:0});
 }
 assert.equal(new Set(r.roster.map(p=>p[0])).size,r.roster.length);
 for(const [, , , ,trainer,manual] of r.games){
  assert.ok(trainer&&trainer!=='me');
  assert.equal(manual,null);
 }
}
let opened=old;
for(let year=start;year<start+2;year++){
 const season=reports.filter(r=>r.year===year);
 assert.equal(season[0].day,0);
 const decision=season[1];
 assert.equal(decision.stage,'mandaten');
 assert.equal(decision.day,0);
 assert.ok(decision.policy.sponsorMandate);
 if(!decision.temporary)assert.ok(decision.policy.youth42);
 let last=decision;
 for(const r of season.slice(2)){
  assert.ok(['afsluiting','kalender'].includes(r.stage));
  assert.ok(r.day-last.day>0&&r.day-last.day<=14,'Ontbrekende periode in de kalender');
  const games=new Map(r.games.map(f=>[f[0],f]));
  assert.equal(games.size,r.games.length);
  for(const previous of last.games)assert.deepEqual(games.get(previous[0]),previous);
  last=r;
 }
 console.log('Periode',year,'t/m',last.day,'duels',last.games.length,'trainer',last.coachName);
 assert.equal(last.stage,'afsluiting','Deze proef is nog niet afgelopen.');
 const end=recorded('slot-S'+year),before=verifyWorld(end,last);
 const continuation=reports.find(r=>r.year===year+1);
 assert.ok(continuation?.stage==='hervat'&&continuation.day===0);
 const next=recorded('opening-S'+(year+1)),after=verifyWorld(next,continuation);
 assert.ok(end.finished&&!next.finished);
 assert.ok(!after.policy21.youth42);
 const facts=end.fixtures.filter(f=>f.sc&&[f.h,f.a].includes(club));
 assert.deepEqual(last.games,facts.map(f=>[f.id,f.h,f.a,f.sc,f.trainers22[club],f.human22??null]));
 const past=next.history.find(h=>h.year===year);
 assert.ok(past.unemployed20&&past.club===end.club&&past.club!==club);
 const archived=past.reports.filter(f=>[f.h,f.a].includes(club));
 const details=f=>[f.id,f.day,f.h,f.a,f.sc];
 assert.deepEqual(archived.map(details),facts.filter(f=>f.stats).map(details));
 assert.equal(archived.length,facts.length);
 const line=past.clubs[club],accounts=after.ledger;
 assert.equal(accounts.year,year);
 assert.equal(euros(accounts.opening),euros(opened.teams[club].opening));
 assert.equal(euros(accounts.closing)-euros(accounts.opening),euros(accounts.net));
 assert.equal(euros(accounts.closing),euros(line.money[0]));
 assert.equal(euros(accounts.closing),euros(after.opening));
 assert.equal(euros(accounts.balance9.cash),euros(accounts.closing));
 const p=after.roster.find(p=>p.id===academy);
 if(p){
  assert.equal(p.week17,trainee.week17);
  assert.equal(p.contract,trainee.contract+start-next.year);
 }
 const movements=end.globe20.transfers.filter(m=>m[0]===year&&[m[4],m[5]].includes(club));
 console.log({year,trainer:[...new Set(last.games.map(f=>f[4]))],games:archived.length,place:line.place,
  nextDivision:line.next+1,sponsor:last.sponsor?.name,opening:euros(accounts.opening),
  net:euros(accounts.net),closing:euros(accounts.closing),private:euros(next.private21.cash),
  coach:euros(accounts.coach21||0),transfers:movements,academy:trainee.name,
  years:p?.contract,minutes:p?.life20?.min,appearances:p?.life20?.gp,openingCoach:after.boss20.name,
  newRoster:after.roster.length,employer:next.unemployed20?null:next.club});
 opened=next;
}
assert.equal(reports.at(-1).year,start+2);
assert.equal(reports.at(-1).day,0);
console.log('Beide jaarwisselingen gecontroleerd',club,build);
