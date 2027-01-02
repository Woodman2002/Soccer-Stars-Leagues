// V-5.03. Alleen in de afzonderlijke grensproef met een eerder meetbestand
// wordt na een volledig gereproduceerde weigering de kas op nul gezet.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_market:M,world_licence:V,core_players:Q}=await engine();
const seed=Number(process.argv[2]||23901);
const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const first=C.createWorld(null,seed),teams=Object.values(first.teams);
const order=(p,q)=>Q.wage(p)-Q.wage(q)||p.id.localeCompare(q.id);
assert.equal(teams.length,272);
const [low]=first.free.slice().sort(order),high=first.free.slice().sort(order).at(-1);
const refused=process.argv[3] && new Map(readFileSync(process.argv[3],'utf8').trim().split('\n')
 .map(l=>JSON.parse(l)).filter(x=>!x.placed).map(x=>[x.id,x]));
for(const {id,name} of teams){
 if(refused&&!refused.has(id))continue;
 const w=C.createWorld(id,seed),t=w.teams[id];
 assert.equal(w.day,0);assert.equal(w.club,id);assert.equal(t.name,name);
 assert(!w.unemployed20&&D.controls42(w,t));
 const cash=t.cash,roster=t.roster.map(x=>x.id);
 const sample=(p,years=3)=>{
  const quoted=D.proposal(w,t,p,null,years);
  const q=D.negotiate20(w,t,p,quoted,{});
  const permit=q?.willing?M.permitBid11(w,t,0,q.fee,q.weekly,false):null;
  return {player:p.name,id:p.id,years,requested:Math.round(q.weekly*1000),sign:q.fee*1000,role:q.role,
   playerOpen:q.willing,reason:q.reason,permit:permit?.ok,why:permit?.reason};
 };
 const player=id=>w.free.find(p=>p.id===id);
 const modest=sample(player(low.id)),costly=sample(player(high.id));
 const out={seed,build,id,name,country:t.country,division:t.division,cash:Math.round(cash*1000),
  banned:V.banned(t,w.year),modest,costly};
 const send=q=>M.offer(w,'free',q.id,0,q.years,0,q.role,q.requested/1000,{sign28:q.sign/1000});
 // Try the same expensive player when an identifiable barrier exists.
 if(!costly.playerOpen||!costly.permit){
  assert.equal(send(costly),false);
  assert.equal(w.offers.length,0);
 }
 const placed=send(modest);
 if(placed){
  assert.ok(modest.playerOpen&&modest.permit);
  assert.equal(w.offers.length,1);
  const [o]=w.offers;
  assert.equal(o.id,low.id);
  assert.equal(o.bid,0);
  assert.equal(o.state,'open');
  assert.equal(send(modest),false);
  assert.equal(w.offers.length,1);
  assert.ok(player(low.id));
 }
 assert.deepEqual(t.roster.map(x=>x.id),roster);
 assert.equal(t.cash,cash);
 const result={...out,placed};
 if(refused){
  assert.deepEqual(JSON.parse(JSON.stringify(result)),refused.get(id));
  assert.ok(cash<0&&!placed&&modest.playerOpen&&!modest.permit&&w.offers.length===0);
  t.cash=0;
  assert.ok(send(modest));
  assert.equal(w.offers.length,1);assert.equal(w.offers[0].state,'open');
  assert.equal(w.offers[0].id,low.id);
  assert.equal(t.cash,0);
  result.withZeroBalance=true;
  refused.delete(id);
 }
 console.log(JSON.stringify(result));
}
if(refused)assert.equal(refused.size,0);
