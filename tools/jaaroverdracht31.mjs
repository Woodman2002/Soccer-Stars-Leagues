// Geïsoleerde jaargrens uit een al gespeelde wereld. Geen schrijfbewerkingen op de meetreeks.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,talent29:Y}=await engine();
const sample=deserialize(gunzipSync(readFileSync(process.argv[2]))),world=sample.w;
assert.ok(world.unemployed20&&!world.owner21?.active&&!world.finished&&world.day===172&&world.prepared!==world.day);
assert.ok(S.validWorld(world));
function choose(w){
 for(const t of Object.values(w.teams)){
  if(t.insolvent22||t.boss20?.caretaker21||!Y.list(w,t).length||D.ownerValue21(w,t).max<51)continue;
  for(const p of Y.list(w,t)){
   if(p.race29||p.contact45)continue;
   const years=3,normal=Y.ask(w,t,t,p,undefined,years);
   for(const factor of [1,1.1,1.25,1.5]){
    const weekly=Math.round(normal.weekly*factor*1000)/1000,q=Y.ask(w,t,t,p,weekly,years);
    if(!(q.accept&&q.fee>0)||Y.blocked(w,t,t,p,q))continue;
    return {t,p,weekly,years,fee:q.fee};
   }
  }
 }
 throw Error('Geen uitvoerbaar jeugdvoorstel bij een overneembare club gevonden.');
}
const {t,p,weekly,years,fee}=choose(world);
const price=D.shareQuote22(world,t,51).ask,holding=t.cash;
D.payPrivate21(world,price,'Startsaldo geïsoleerde proef',t.id);
const answer=D.tradeOwner21(world,t,51,price);
assert.equal(world.owner21?.active,t.id,answer);
assert.equal(t.cash,holding);
assert.ok(Y.delegate42(world,t,true));
assert.equal(Y.offer(world,t,t,p,weekly,years,true),'');
assert.ok(Y.delegate42(world,t,false));
assert.equal(p.race29.due,172);
console.log('keuze',sample.build,world.seed,world.year,t.id,t.name,price,t.cash,p.id,p.name,weekly,years,fee);
C.advance(world,{until:172,single:true});
assert.ok(!world.finished&&world.prepared===172&&world.youthReply42?.some(([id,player])=>id===t.id&&player===p.id));
assert.ok(Y.approval42(world,t,p.race29.offers.find(x=>x.club===t.id)));
assert.ok(S.validWorld(world));
const backup=await S.backupFile({format:'ssl-backup-1',w:world});
console.log('onderbroken',world.day,backup.size,t.cash);
for(const yes of [false,true]){
 const w=(await S.readBackupFile(backup)).w,club=w.teams[t.id],player=Y.list(w,club).find(a=>a.id===p.id);
 const cash=club.cash;
 if(yes)assert.equal(Y.offer(D.office42(w,club),club,club,player,weekly,years),'');
 C.advance(w,{until:172,stop:false});
 assert.ok(w.finished&&S.validWorld(w));
 assert.ok(!w.youthReply42&&!player.race29);
 assert.equal(club.roster.includes(player),yes);
 assert.equal(Math.round((cash-club.cash)*1000),yes?fee*1000:0);
 console.log('einde',yes,club.cash,club.roster.includes(player),w.news.find(n=>n.msg?.includes(player.name))?.msg);
 assert.ok(C.newSeason(w));assert.ok(S.validWorld(w));
 assert.equal(w.year,world.year+1);assert.equal(w.day,0);
 assert.equal(w.owner21.active,club.id);assert.ok(!Y.delegated42(w,club));
 const registered=Object.values(w.teams).flatMap(a=>a.roster.filter(x=>x.id===p.id));
 assert.equal(registered.length,Number(yes));
 if(yes){assert.ok(club.roster.includes(registered[0]));assert.equal(registered[0].week17,weekly)}
 if(yes&&process.argv[3]){
  const build=createHash('sha256').update(readFileSync(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
  const record={source:sample.build,build,node:process.versions.node,club:t.id,academy:p.id,start:w.year,w};
  writeFileSync(process.argv[3],gzipSync(serialize(record),{level:1}),{flag:'wx'});
 }
 console.log('nieuw',yes,w.year,w.day,w.owner21.active,registered.length,registered[0]?.contract,registered[0]?.week17);
}
