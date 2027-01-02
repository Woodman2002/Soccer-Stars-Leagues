// Ditzelfde onderzoek gebruikt historische offertes met de bekende,
// toenmalige publieksverwachting. Wedstrijden worden niet overgespeeld.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {gunzipSync as unpack,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine,observeFinance} from '../tests/bundle.mjs';

const [site,out,...inputs]=process.argv.slice(2);
assert.ok(site&&out&&inputs.length,'SITE UIT BRON...');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const {world_career:C,world_finance:F,world_facilities:G,core_players:P,data_clubs:database}=await engine(undefined,undefined,observeFinance('autoSponsor42'));
const source=C.createWorld('c0',23901),outcomes=[],checks=[];
// A historical offer belongs to its original club. Never map an old ID
// to the team that happened to take that place in a newer starting list.
const originals=new Map(Object.entries(source.teams));
for(const spec of database.former||[]){
 assert.ok(!originals.has(spec.id));
 const team=P.teamFrom(spec,source.seed,0,false);
 G.initialiseGround(team);
 originals.set(spec.id,team);
}
const money=n=>Math.round((n||0)*1000);
for(const input of inputs){
 const raw=read(input),data=JSON.parse(unpack(raw));
 const {year,tag}=data;
 assert.equal(data.seed,source.seed);
 checks.push({year,tag,build:data.build,round:data.round,checks:data.checks,rows:data.rows.length,absent:data.absent});
 for(const r of data.rows){
  assert.equal(r.day,18);
  if(!r.offers.length){assert.ok(!r.desk?.signed);continue}
  const {basis}=r.desk;
  assert.ok(basis&&!r.prior&&!r.pending&&!r.insolvent);
  const original=originals.get(r.id);
  assert.equal(original?.id,r.id,r.name);
  assert.equal(original.country,r.country,r.id);
  assert.equal(original.name,r.name,r.id);
  const t={...original,board20:r.board20,division:r.level-1,cash:r.cash,playerDue11:r.playerDue11,salaryDue22:r.salaryDue22,
   crowds9:[[year-1,0,basis.fill,1,1]],commerce9:null,sponsor42:{year,asked:{},open:true,basis}};
  const w={...source,unemployed20:true,year,day:18,owner21:null,teams:{[t.id]:t},
   fixtures:Array.from({length:basis.games},()=>({type:'euro',h:t.id,a:'away'}))};
  // Every original offer and every historical response has to be exact,
  // even when different choices would lead to different final terms.
  const quoted=F.sponsors42(w,t);
  assert.deepEqual(JSON.parse(JSON.stringify(quoted)),r.offers);
  t.sponsor42.asked={...r.desk.asked};
  assert.deepEqual(JSON.parse(JSON.stringify(F.sponsors42(w,t))),r.bids);
  t.sponsor42.asked={};
  F.autoSponsor42(w,t);
  const current=F.sponsors42(w,t);
  const choice=(desk,bids)=>{
   const best=bids.find(x=>x.id===desk.signed?.id);
   if(best)assert.ok(best.reply!=null&&best.deal===desk.signed.deal);
   else assert.ok(!bids.some(x=>x.reply!=null));
   return {id:best?.id??null,name:best?.name||'',expected:money(best?.expected),guarantee:money(best?.guarantee),
    price:money(best?.deal),bonus:money(best?.variable),
    asked:Object.keys(desk.asked).length,withdrawn:bids.filter(x=>x.reply==null).length,unchanged:best&&best.asked==null,
    unprofitable:bids.filter(x=>x.asked>0&&F.sponsorAmount42(x.price*(1+x.asked/100))<=x.price).length};
  };
  const old=choice(r.desk,r.bids),now=choice(t.sponsor42,current);
  assert.equal(t.cash,r.cash);assert.equal(now.unprofitable,0);
  outcomes.push({year,tag,id:r.id,club:r.name,division:r.level,cash:money(t.cash),arrears:money(t.playerDue11+t.salaryDue22),old,now});
 }
 console.log(tag,year,outcomes.length);
}
save(out,gzipSync(JSON.stringify({build,checks,outcomes})));
