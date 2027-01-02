import {engine} from './bundle.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
const folder=process.argv[2];
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_market:M,world_deals:D,world_prices:P}=await engine();
const {ui_desk:B,world_storage:S,ui_shared:U}=await engine('ui/game.js','ui/month.js');
const w=C.createWorld('c0',123);
w.day=35;
const {c0:buyer,c26:seller}=w.teams,p=seller.roster.find(a=>a.id==='p1uheia2-0');
const price=P.askingPrice(w,seller,p,0,buyer),deal=D.aiDeal(w,buyer,p,seller,price);
assert.ok(deal);
p.sellOn={holder:seller.id,club:buyer.id,percent:10,price:price-5};
assert.ok(M.schedule14(w,buyer,seller,p,price,deal));
for (const stage of ['voor','na']){
 if(stage==='na'){
  w.day=164;
  M.processForward14(w);
 }
 assert.ok(S.validWorld(w));
 const file=await S.backupFile({format:'ssl-backup-1',w});
 writeFileSync(join(folder,stage+'.json.gz'),Buffer.from(await file.arrayBuffer()));
 if(stage==='na'){
  const lines=B.reportHTML(w,buyer).split('<h2>Transfers dit seizoen</h2>').at(-1).split('<h2>Weekloon van de selectie</h2>')[0];
  assert.ok(lines.includes('Aankoop en huur</td><td>'+U.changeCash49(-price)));
  assert.ok(lines.includes('Verkoop en verhuur</td><td>'+U.changeCash49(.5)));
 }
}
writeFileSync(join(folder,'getallen.json'),JSON.stringify({name:p.name,price,day:w.day,cash:buyer.cash,amount:U.changeCash49(-price),share:U.changeCash49(.5)}));
