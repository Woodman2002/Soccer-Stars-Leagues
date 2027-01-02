// Heropen een bestaand openingsbestand van tests/cluboverdracht31.mjs na S3.
// De hoofdlijn gebruikt alleen het publieke eigenaarskantoor en de gewone kalender.
import {engine} from './bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_competitions:K,talent29:Y}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const [folder,actor='eigenaar']=process.argv.slice(2);
assert.ok(folder&&['eigenaar','mandaat'].includes(actor));
const euros=v=>Math.round((v||0)*1000);
const restore=async f=>(await S.readBackupFile(f)).w;
const save=async w=>S.backupFile({format:'ssl-backup-1',w});
const digest=v=>createHash('sha256').update(v).digest('hex');
const proof=JSON.parse(file(join(folder,'verschillen.json')));
const bytes=file(join(folder,'opening.ssl'));
console.log('opening',digest(bytes),'motor',digest(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))));
let w=await restore(new Blob([bytes]));
const club=w.owner21.active,old=proof.changed;
assert.equal(old.club,club);
assert.equal(old.year,w.year);
const account=JSON.stringify([w.owner21.book,w.private21.entries]);
function inspect(w,label){
 const t=w.teams[club],owner=D.office42(w,t);
 assert.ok(w.unemployed20&&!w.coach&&w.owner21.active===club&&w.club!==club&&t.boss20.id!=='me');
 assert.equal(w.owner21.portfolio[club].pct,51);
 assert.equal(JSON.stringify([w.owner21.book,w.private21.entries]),account);
 assert.equal(w.private21.cash,0);
 assert.ok(owner&&D.validOffice49(owner)&&owner.offers===t.offers22&&owner.offers!==w.offers);
 assert.ok(t.policy21.sponsorMandate);
 for(const [year,matches] of old.reports){
  const before=w.history.find(h=>h.year===year);
  assert.deepEqual(before.reports.filter(f=>f.h===club||f.a===club).map(f=>[f.id,f.day,f.sc]),matches);
 }
 assert.ok(S.validWorld(w));
 console.log(label,w.year,w.day,t.boss20.name,euros(t.cash),t.roster.length,K.registrationGap42(w,t),
  euros(t.flows.coach21),euros(t.flows.fees),euros(t.flows.academyFee29),Y.delegated42(w,t));
 return t;
}
let t=inspect(w,'hervat');
assert.ok(t.boss20.caretaker21&&!Y.delegated42(w,t));
assert.equal(K.registrationGap42(w,t),2);
assert.equal(euros(t.cash),old.cash);
assert.equal(Y.delegate42(w,t,true),false);
const candidate=D.ownerCandidates21(w,t).find(o=>!o.reason);
assert.ok(candidate);
assert.match(D.offerOwner21(w,t,candidate.id,candidate.pay,candidate.freedom),/^Aangesteld/);
assert.equal(t.boss20.id,candidate.id);
assert.equal(euros(t.cash),old.cash-euros(candidate.sign));
assert.equal(t.boss20.deal21.pay,candidate.pay);
assert.equal(t.boss20.deal21.until,w.year+1);
assert.ok(!Y.delegated42(w,t));
console.log('aanstelling',candidate.name,euros(candidate.pay),euros(candidate.sign),t.boss20.deal21.until);
if(actor==='mandaat')assert.ok(Y.delegate42(w,t,true));
const targets=Y.list(w,t).slice(0,2);
assert.equal(targets.length,2);
const bids=[];
for(const p of targets){
 const desk=D.office42(w,t),q=Y.ask(desk,t,t,p,undefined,2);
 assert.equal(Y.blocked(desk,t,t,p,q),'');
 if(actor==='eigenaar'){
  assert.match(Y.offer(w,t,t,p,q.weekly,q.years,true),/bevoegdheid/);
  assert.equal(Y.offer(desk,t,t,p,q.weekly,q.years),'');
 }else{
  // Alleen voor de gepaarde bevoegdheidsproef. Zelfde twee aanvragen
  // expliciet door de gemachtigde ingediend, geen vrije keuze van de AI.
  assert.equal(Y.offer(w,t,t,p,q.weekly,q.years,true),'');
 }
 const proposal=p.race29?.offers.find(o=>o.club===club);
 assert.ok(proposal);
 assert.equal(!!proposal.owner42,actor==='eigenaar');
 assert.equal(proposal.coach42,actor==='mandaat'?candidate.id:undefined);
 bids.push({id:p.id,name:p.name,offer:structuredClone(proposal),due:p.race29.due});
 console.log('aanbod',p.name,q.years,euros(q.weekly),euros(q.fee),p.race29.due,proposal.owner42,proposal.coach42);
}
const pending=await save(w);
w=await restore(pending);
t=inspect(w,'opnieuw geopend');
for(const bid of bids){
 const offer=Y.list(w,t).find(p=>p.id===bid.id).race29;
 assert.equal(offer.due,bid.due);assert.deepEqual(offer.offers.find(x=>x.club===club),bid.offer);
}
const last=Math.max(...bids.map(o=>o.due));
assert.ok(last<17);
while(w.day<=last){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.equal(w.day,d+1);
 console.log('ochtend',w.day,t.roster.length,euros(t.cash),euros(t.flows.academyFee29));
}
inspect(w,'na beslissingen');
for(const a of bids){
 const p=t.roster.find(x=>x.id===a.id);
 console.log('getekend',a.name,p?.role42?.day,p?.role42?.by,p?.week17,p?.contract);
}
w=await restore(await save(w));
t=inspect(w,'hervat na besluiten');
assert.equal(K.registrationGap42(w,t),0);
assert.equal(euros(t.flows.academyFee29),bids.reduce((n,b)=>n+euros(b.offer.fee),0));
for(const a of bids){
 const p=t.roster.find(x=>x.id===a.id);
 assert.ok(p,a.name);
 assert.equal(p.role42.day,a.due);
 assert.equal(p.week17,a.offer.weekly);
 assert.equal(p.contract,a.offer.years);
 assert.equal(p.role42.coach,candidate.id);
 assert.equal(p.role42.by,actor==='eigenaar'?'Eigenaar':candidate.name);
 assert.equal(Object.values(w.teams).flatMap(x=>x.roster).filter(q=>q.id===p.id).length,1);
}
