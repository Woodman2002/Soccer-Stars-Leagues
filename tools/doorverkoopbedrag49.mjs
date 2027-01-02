// Dezelfde bewaarde ochtend met een gebonden overdracht. Geen bod, speler,
// saldo of eerdere winstafspraak wordt voor de herhaling aangepast.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {readFileSync as file,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
const [src,site,out,mode,label=mode]=process.argv.slice(2);
assert.ok(src&&site&&out&&['oud','nieuw'].includes(mode),'BRON SITE UIT oud|nieuw');
assert.ok(label===mode||mode==='nieuw'&&label==='raming');
const hash=x=>createHash('sha256').update(x).digest('hex');
const original='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
process.env.SSL_SITE=site;
const worker=hash(file(site+'/world/game-worker.js')),ui=hash(file(site+'/ui/game.js'));
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem(){return null}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_market:M,world_deals:D,world_licence:V,world_finance:F}=await engine();
const sample=file(src+'/before-3-164.v8.gz');
const {w,build}=deserialize(gunzipSync(sample));
assert.deepEqual([build,w.seed,w.year,w.day],[original,23901,3,164]);
const id='pcbv6bx-2',owner='c95',buyer='c199',prior='c271';
const player=w.teams[owner].roster.find(x=>x.id===id);
const transfer=w.forward14.find(x=>x.id===id),clause=player.sellOn;
const part=D.resaleShare(player,owner,transfer.fee);
assert.equal(part,mode==='oud'?1:.5);
const funds=t=>({id:t.id,cash:F.round9(t.cash),sales:F.round9(t.flows.sales||0),signings:F.round9(t.flows.signings||0),
 deposit:t.deposits14?.find(x=>x.id===id)?.fee,holder:t.roster.some(p=>p.id===id),due:t.playerDue11||0});
const desks=[prior,owner,buyer];
const originalRows=w.forward14.filter(x=>desks.includes(x.from)||desks.includes(x.to))
 .map(x=>[x.id,x.from,x.to,x.fee,x.signing]);
const opening=desks.map(id=>{
 const t=w.teams[id];
 const sum=F.budgetForecast(w,t),review=V.report11(w,t).recovery43;
 return {...funds(t),proceeds:sum.proceeds,expected:sum.closing,cautious:sum.prudent29,secured:review.secured44};
});
const before=S.validWorld(w);
assert.ok(before);
assert.equal(opening[0].proceeds,label==='raming'?part:0);
M.processForward14(w);
const records=w=>{
 const clubs=desks.map(id=>funds(w.teams[id]));
 const events=w.deals.filter(x=>x.id===id);
 const sales=w.track32?.sales?.filter(x=>x[0]===id)||[];
 const buys=w.track32?.moves?.filter(x=>x.p===id).map(x=>[x.p,x.c,x.sale])||[];
 return {clubs,events,sales,buys};
};
const after=records(w),valid=S.validWorld(w);
assert.ok(valid);
assert.equal(after.events[0].share,part);
assert.equal(after.sales[0][3],transfer.fee-part);
M.processForward14(w);
assert.deepEqual(records(w),after);
const data={original,worker,ui,input:hash(sample),mode,id,clause,part,originalRows,opening,before,after,valid};
mkdirSync(out,{recursive:true});
writeFileSync(out+'/doorverkoopbedrag-'+label+'.json.gz',gzipSync(JSON.stringify(data)));
