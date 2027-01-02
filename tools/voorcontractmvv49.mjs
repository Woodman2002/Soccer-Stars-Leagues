// Dezelfde opening en voorwaarden in twee motoren. Alleen de lotgevallen
// van de oude werkgever veranderen. Geen wedstrijdresultaten nagebootst.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const oldSite=process.argv[2],site=process.env.SSL_SITE||'dist/site';
assert.ok(oldSite,'Geef de uitgepakte map van versie 2.43 op.');
const digest=folder=>createHash('sha256').update(readFileSync(join(folder,'world/game-worker.js'))).digest('hex');
assert.equal(digest(oldSite),'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
process.env.SSL_SITE=oldSite;
const old=await engine();
process.env.SSL_SITE=site;
const now=await engine();
const id='p1t52ekv-1',offer={role:7,weekly:.8,sign:3,years:1};
const base=old.world_career.createWorld('c32',23901);
assert.equal(base.club,'c32');
const evidence={old:digest(oldSite),current:digest(site),seed:base.seed,id,results:[]};

function run(mod,insolvent){
 const {world_market:M,world_competitions:K,world_licence:V}=mod;
 const w=structuredClone(base),t=w.teams.c32,s=w.teams.c230;
 const p=s.roster.find(a=>a.id===id);
 assert.equal(p.name,'Ilias Michiels');assert.equal(p.contract,1);
 assert.equal(t.name,'MVV Maastricht');assert.equal(t.division,4);
 w.day=86;t.cash=500;
 assert.match(M.preBid42(w,t,s,p,offer).reason,/sportieve/);
 assert.equal(t.cash,500);
 w.teams[K.division(w,t.country,3).at(-1)].division=4;t.division=3;
 const reply=M.preBid42(w,t,s,p,offer);
 assert.equal(reply.reason,'');
 w.day=reply.due;M.resolvePre42(w);
 const x=M.agreement14(w,p);
 assert.deepEqual([x.day,x.from,x.to,x.weekly,x.years,x.signing,t.cash],[87,s.id,t.id,.8,1,3,497]);
 if(insolvent)s.cash=-1e7;
 for(const day of [91,98,105]){w.day=day;V.distress22(w)}
 assert.equal(!!s.insolvent22,insolvent);
 assert.equal(w.free.includes(p),insolvent);
 assert.equal(t.cash,497);
 const valid=!!M.agreement14(w,p);
 assert.equal(valid,!insolvent||mod===now);
 const record={engine:mod===old?'2.43':'3.0',insolvent,valid,atDay105:w.free.includes(p)?'zonder club':s.name,spent:Math.round((500-t.cash)*1000)};
 // Klassementen dienen uitsluitend voor de financiële en administratieve
 // afsluiting. Beide motoren beslissen zelf over vrijgave en aansluiting.
 const positions={};
 w.day=172;w.finished=true;
 for(const country in K.initialCo){
  const tiers=Array.from({length:5},(_,i)=>K.division(w,country,i).sort());
  w.pyramid[country]=tiers;
  tiers.forEach((g,d)=>g.forEach((club,i)=>positions[club]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
 }
 M.annual(w,positions,t.id);
 assert.ok(w.free.includes(p));
 const amount=t.cash;
 w.year++;w.day=0;w.finished=false;
 M.arrivePre42(w);M.arrivePre42(w);
 const registrations=(w.globe20.transfers||[]).filter(r=>r[0]===2&&r[1]===0&&r[2]===id&&r[5]===t.id);
 assert.equal(t.cash,amount);
 assert.equal(registrations.length,Number(valid));
 assert.equal(t.roster.includes(p),valid);
 assert.equal(w.free.includes(p),!valid);
 if(valid)assert.deepEqual([p.week17,p.contract],[x.weekly,x.years]);
 assert.ok(!M.agreement14(w,p));
 evidence.results.push({...record,next:t.roster.includes(p)?t.name:'vrij',registered:registrations.length,events:p.life20.events});
}
for(const mod of [old,now])for(const failed of [false,true])run(mod,failed);

// De nieuwe wereld heeft een andere contractduur. Die opening apart toetsen.
const fresh=now.world_career.createWorld('c32',23901);
fresh.day=86;
const buyer=fresh.teams.c32,prior=fresh.teams.c230,target=prior.roster.find(x=>x.id===id);
assert.ok(target&&target.contract>1);
const result=now.world_market.preBid42(fresh,buyer,prior,target,offer);
assert.match(result.reason,/laatste zes contractmaanden/);
evidence.fresh={years:target.contract,reason:result.reason};
console.log(JSON.stringify(evidence,null,1));
