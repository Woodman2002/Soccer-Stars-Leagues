import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

const {world_deals:D,world_finance:F}=await engine();
const receipt=JSON.parse(file('docs/meting-3.0/markt/koster-rekeningen.json','utf8'));
const {events,player}=JSON.parse(gunzipSync(file('docs/meting-3.0/markt/koster.json.gz')));
const entries=events.filter(r=>r[2]==='sign');
const bids=events.filter(r=>r[2]==='bid');
const w=oudeBeginstand(23901);
// An identical controlled proposal in each worker. The original sequence
// records the signed package, not the pre-negotiation asking range or board.
// Use only known individual fields and a fixed board from the stored start.
function view(i){
 const [year,day,,club,id,before,ok,role,years,weekly,fee,terms]=entries[i];
 assert.equal(id,player);assert.equal(ok,true);
 const report=events.find(r=>r[1]===day&&r[2]==='ai'&&r[3]===club&&r[4]===id&&r[6]);
 const t={...w.teams[club],cash:report[10]},p={id,age:before[6],contract:before[4]};
 const q={weekly,fee,role,years};
 const amount=bids[i][6];
 const trial=(api,sum)=>api.clauseAmounts42({year,day},t,p,q,sum,fee);
 return {club,day,amount,terms,trial};
}
test('H-M12 · Koster, denkbeeldige identieke voorstellen en het effect van de vaste prijs',async()=>{
 let old;
 if(process.env.SSL243_SITE){
  const before=process.env.SSL_SITE;
  try{
   process.env.SSL_SITE=process.env.SSL243_SITE;
   const code=file(join(process.env.SSL_SITE,'world/game-worker.js'));
   assert.equal(createHash('sha256').update(code).digest('hex'),'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
   old=(await engine()).world_deals;
  }finally{
   if(before===undefined)delete process.env.SSL_SITE;
   else process.env.SSL_SITE=before;
  }
 }
 for(const i of [0,1,3,4]){
  const {day,amount,terms,club,trial}=view(i);
  const free=trial(D,0),bid=trial(D,amount);
  if(old){
   assert.deepEqual(trial(old,amount),trial(old,0));
   assert.deepEqual(trial(old,amount),free);
  }
  if(amount){
   assert.ok(bid.buyout>free.buyout);
   if(day===19)assert.ok(free.buyout<amount&&bid.buyout>amount);
   assert.ok(bid.dropPrice42>free.dropPrice42);
  }else assert.deepEqual(bid,free);
  console.log('H-M12',JSON.stringify({day,club,amount,actual:terms.buyout,without:free.buyout,including:bid.buyout,old:!!old}));
 }
});

test('H-M12 · Koster, een nieuwe transfer wist voorwaardelijke promotiegelden niet',()=>{
 assert.deepEqual(events.filter(r=>r[2]==='transactions').flatMap(r=>r[3]),receipt.moves);
 const world={year:2,day:0,teams:{},globe20:{bills:[]}};
 for(const [i,entry]of entries.entries()){
  const [year,day,,club,id,before,,,,,,terms]=entry;
  const report=events.find(r=>r[1]===day&&r[2]==='ai'&&r[3]===club&&r[4]===id&&r[6]);
  const buyer=world.teams[club]={id:club,division:report[17]},seller=world.teams[before[0]];
  assert.equal(year,world.year);
  world.day=day;
  D.spread20(world,buyer,seller,{name:entry[14],id},bids[i][6],terms);
 }
 const bills=world.globe20.bills;
 assert.equal(receipt.bills.length,2);
 assert.deepEqual(bills,receipt.bills);
 assert.deepEqual(bills.map(b=>F.billDue29(world,b)),[false,false]);
 world.year=3;world.day=1;
 for(const forest of [0,1])for(const brentford of [0,1]){
  world.teams.c47.division=forest;
  world.teams.c44.division=brentford;
  assert.deepEqual(bills.map(b=>F.billDue29(world,b)?b.amount:0),[forest?0:97,brentford?0:116]);
 }
});
