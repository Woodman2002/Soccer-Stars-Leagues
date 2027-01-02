/* Controle van echte oude voorstellen. Geef een of meer oudere dist/site-mappen
 * met bijbehorende src/bundles.json op. De huidige build volgt SSL_SITE. */
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_storage:S}=await engine('ui/game.js','ui/app.js');
const {world_training:T,world_prices:P,world_market:M}=await engine();
const dirs=process.argv.slice(2);
assert.ok(dirs.length,'Geef de oudere dist/site-map op');
for(const dir of dirs){
 process.env.SSL_SITE=resolve(dir);
 const {world_career:C,world_deals:D,world_prices:Q,world_market:old}=await engine();
 const {world_storage:prior}=await engine('ui/game.js','ui/app.js');
 const w=C.createWorld('c8',23901),t=w.teams.c8,s=w.teams.c21,p=s.roster.find(a=>a.id==='p18rug6r-3');
 const amount=Q.terms28(w,s,p,0,t).ask;
 const q=D.aiDeal(w,t,p,s,amount,0,{},amount);
 assert.ok(q);
 assert.ok(old.offer(w,s.id,p.id,amount,q.years,0,q.role,q.weekly,{...q.options20,sign28:q.fee},['c8','c5','c9']));
 assert.ok(old.standing14(w,t,w.offers[0],p));
 assert.equal(w.offers[0].lowOpening49,undefined);
 const file=await prior.backupFile({format:'ssl-backup-1',w});
 const history=(await S.readBackupFile(file)).w;
 assert.ok(S.validWorld(history));
 assert.deepEqual(history.offers,JSON.parse(JSON.stringify(w.offers)));
 const before=history.offers[0];
 for(const injury of [false,true]){
  const world=structuredClone(history),buyer=world.teams.c8,seller=world.teams.c21,player=seller.roster.find(a=>a.id===p.id);
  if(injury)T.health21.injury(world,seller.roster.find(x=>x.id==='p191u1vq-0'),{days:35},seller,'Training');
  world.day=before.due;
  const ask=P.terms28(world,seller,player,0,buyer).ask;
  const sold=seller.cash,bought=buyer.cash;
  M.settleOffers(world,true);
  if(injury){
   assert.ok(ask>amount);
   assert.equal(world.bidLog[0].state,'Afgewezen');
   assert.equal(P.terms28(world,seller,player,0,buyer).ask,ask);
   assert.equal(seller.cash,sold);
   assert.equal(buyer.cash,bought);
   assert.equal(seller.trades28?.[buyer.id],undefined);
   assert.ok(seller.roster.includes(player));
  }else{
   assert.equal(world.bidLog[0].state,'Afgerond');
   assert.ok(buyer.roster.includes(player));
   assert.equal(seller.cash,sold+amount);
  }
  assert.ok(S.validWorld(world));
  console.log(JSON.stringify({bron:createHash('sha256').update(readFileSync(dir+'/world/game-worker.js')).digest('hex'),
   naam:p.name,dag:world.day,geblesseerd:injury,geboden:amount,vraag:ask,besluit:world.bidLog[0].state}));
 }
}
