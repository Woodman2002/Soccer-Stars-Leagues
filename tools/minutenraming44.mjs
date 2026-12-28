// Passieve vergelijking op dezelfde ochtend en dezelfde opgeslagen wedstrijden.
// node tools/minutenraming44.mjs ../Onderzoek-2.44/poging7/sim-23901-20
// Tweede argument optioneel: map met uitgepakte historische site uit 804c5a1.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';

const sim=process.argv[2]||'../Onderzoek-2.44/poging7/sim-23901-20';
const read=p=>unpack(file(resolve(sim,p)));
const opening=deserialize(read('before-1-26.v8.gz'));
const lineups=JSON.parse(read('season-1-lineups.json.gz'));
const events=read('spelers44-1.jsonl.gz').toString('utf8').trim().split('\n').map(l=>JSON.parse(l));
const source=opening.build,worker='world/game-worker.js';
assert.equal(source,'164bb7b3ce75b2da149a2e6a1ccdb324ca3e93ff40f1cd6b3c85a828458c05c8');
assert.equal(lineups.build,source);
assert.equal(opening.w.day,26);
assert.equal(opening.w.year,1);
assert.equal(lineups.missing,0);
assert.equal(lineups.forfeits,0);
const bytes=64*1024*1024;
const previous=process.argv[3]?file(resolve(process.argv[3],worker)):
 execFileSync('python3',['-c','import io,sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())).read(sys.argv[1]))',worker],
 {input:execFileSync('git',['show','804c5a12ce4ecff1b0ec81fb142a7346108b23f3:Soccer-Stars-Leagues-2.44-Pages.zip'],{maxBuffer:bytes}),maxBuffer:bytes});
const current=file(resolve(process.env.SSL_SITE||'dist/site',worker));
const sha=x=>createHash('sha256').update(x).digest('hex');
assert.equal(sha(previous),source);
const names=JSON.parse(file('src/bundles.json'))[worker];
async function modules(raw){
 const code=raw.toString('utf8');
 assert.equal([...code.matchAll(/^const module\d+=/gm)].length,names.length);
 const alias=(p,n)=>'module'+names.indexOf(p)+' as '+n;
 const body=code+'\nexport {'+alias('world/recruitment.js','R')+','+alias('core/players.js','Q')+'};\n';
 globalThis.self??={};
 return import('data:text/javascript;base64,'+Buffer.from(body).toString('base64'));
}
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const mean=(a,f)=>sum(a,f)/a.length;
const round=x=>Math.round(x*10000)/10000;
const cohort=events.filter(r=>r[2]==='antwoord'&&r[5]&&r[1]<164&&!r[5].startsWith('ext'));
const clubs=new Map();
for(const g of lineups.games)for(const t of g.teams){
 if(!clubs.has(t.club))clubs.set(t.club,[]);
 clubs.get(t.club).push({...t,day:g.day,fid:g.id});
}
const members=xs=>xs.map(q=>q.id).sort().join(',');
const registered=t=>members(t.entries.concat(t.unavailable));
const amounts=(games,id)=>sum(games,t=>t.entries.find(x=>x.id===id)?.minutes||0);
const pupils=[];
for(const [,day,,id,,club] of cohort){
 const q=events.find(x=>x[2]==='keuze'&&x[3]===id&&x[4]===club&&x[1]===day);
 assert.ok(q&&q[11]&&!q[10]);
 const games=clubs.get(club).filter(g=>g.day>=day);
 if(!games.length||games.some(t=>!t.entries.some(p=>p.id===id)))continue;
 pupils.push({id,club,role:q[8],estimate:q[9],played:amounts(games,id),
  stable:games.every(t=>registered(t)===registered(games[0])&&t.coach===games[0].coach)});
}
function summary(group){
 return {aantal:group.length,raming:round(sum(group,p=>p.estimate)),echt:round(sum(group,p=>p.played)),
  overschat:group.filter(p=>p.estimate>p.played).length,ongebruikt:group.filter(p=>!p.played).length};
}
async function compute(raw){
 const {R,Q}=await modules(raw);
 const w=structuredClone(opening.w),items=[];
 const calendar=new Set(w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day).map(f=>f.id));
 for(const [id,all] of clubs){
  const t=w.teams[id],roster=members(t.roster);
  const games=all.filter(g=>g.day>=w.day);
  const stable=games.every(g=>g.coach===t.boss20.id&&registered(g)===roster);
  // A postponed fixture retains its original identity.
  const known=games.filter(g=>calendar.has(g.fid));
  for(const p of t.roster){
   const forecast=R.minutes42(w,t,p,undefined,'now');
   // Een korte huur heeft een eigen venster. Vergelijk die contracten afzonderlijk.
   const short=Boolean(p.loan?.end42);
   const term=short?known.filter(g=>g.day<p.loan.end42):known;
   assert.ok(term.length&&term.length===forecast.games,id+' kalender');
   const total=sum(term,t=>sum(t.entries,p=>p.minutes));
   const actual=5*amounts(term,p.id)/total;
   const estimate=forecast.share;
   const rank=1+t.roster.filter(q=>Q.overall(q)>Q.overall(p)).length;
   items.push({id,p:p.id,short,stable,rank,actual,estimate,squared:(actual-estimate)**2,error:Math.abs(actual-estimate),
     allFit:games.every(g=>!g.unavailable.length),young:cohort.some(r=>r[3]===p.id&&r[5]===id&&r[1]<=w.day),country:t.country});
  }
 }
 return items;
}
const old=await compute(previous),fresh=await compute(current);
const ids=items=>items.map(x=>[x.p,x.id,x.actual]);
assert.deepEqual(ids(old),ids(fresh));
function report(all){
 const items=all.filter(x=>!x.short),stable=items.filter(x=>x.stable);
 function slice(rows){
  if(!rows.length)return null;
  return {clubs:new Set(rows.map(x=>x.id)).size,spelers:rows.length,werkelijk:round(mean(rows,x=>x.actual)),
   raming:round(mean(rows,x=>x.estimate)),absoluteFout:round(mean(rows,x=>x.error)),kwadratischeFoutWortel:round(Math.sqrt(mean(rows,x=>x.squared)))};
 }
 function groups(key){
  return Object.fromEntries(Object.entries(Object.groupBy(stable,key)).map(([k,g])=>[k,slice(g)]));
 }
 return {alle:slice(all),kortGehuurd:slice(all.filter(x=>x.short)),helePeriode:slice(items),stabiel:slice(stable),zonderUitval:slice(stable.filter(x=>x.allFit)),
  eersteContract:slice(stable.filter(x=>x.young)),landen:groups(x=>x.country),positie:groups(x=>x.rank)};
}
const group=p=>p.role<4;
const compared=old.map((a,i)=>fresh[i].error-a.error);
console.log(JSON.stringify({bron:source,spelversie:sha(current),jaar:1,dag:26,
  uitleg:'De gemiddelde absolute fout betreft een aandeel van een plaats. De echte minuten worden per club gedeeld door een vijfde van alle speelminuten in de eerder bekende duels.',
  eersteContractenVoorDag164:{aantal:cohort.length,steedsSelecteerbaar:summary(pupils),perRol:Object.fromEntries(Object.entries(Object.groupBy(pupils,p=>p.role)).map(([k,g])=>[k,summary(g)])),
   reserve:summary(pupils.filter(group)),reserveStabiel:summary(pupils.filter(x=>x.stable&&group(x)))},
  voor:report(old),na:report(fresh),kleinereFout:compared.filter(x=>x<0).length,grotereFout:compared.filter(x=>x>0).length},null,2));
