// Vraagprijzen zijn geen contracten. Leg de feitelijke tegenprestatie,
// resterend recht en tekengeld apart vast van precontract of huur.
import {engine} from '../tests/bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync,createReadStream} from 'node:fs';
import {gunzipSync,gzipSync,createGunzip} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
const [src,dir,output,...years]=process.argv.slice(2);
assert.ok(src&&dir&&output&&years.length,'SIMULATIEMAP SITE UIT JAAR [...]');
process.env.SSL_SITE=dir;
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=name=>hash(readFileSync(dir+'/world/game-'+name+'.js'));
const reference=digest('worker'),round=digest('round');
const api=await engine(),D=api.world_deals,M=api.world_market,C=api.core_players;
const euro=x=>Math.round(x*1000);
const key=(d,p,b)=>[d,p,b].join('/');
mkdirSync(output,{recursive:true});
for(const year of years.map(Number)){
 function saved(day){
  const state=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-'+day+'.v8.gz')));
  const w=state.w;
  assert.deepEqual([state.build,state.roundBuild,w.year,w.day,w.exact,!!w.unemployed20,w.seed],
    [reference,round,year,Number(day.split('-')[0]),true,true,23901]);
  return w;
 }
 const w=saved('164'),end=saved('172-close');
 assert.equal(end.finished,true);
 const available=new Map(),sales=[],jobs=new Map(),all=[];
 for(const t of Object.values(w.teams)){
  for(const p of t.roster){
   if(!D.canRelease11(w,t,p))continue;
   const player={year,id:p.id,name:p.name,club:t.id,level:1+t.division,oldYears:p.contract,option:!!p.terms20?.extend,
    value:euro(C.value(p)),age:p.age,rating:C.overall(p),oldPay:euro(C.wage(p)),clause:euro(api.world_prices.clause28(p))};
   assert.ok(!available.has(p.id));
   available.set(p.id,{player,p,t});
   all.push(player);
  }
 }
 const input=createReadStream(src+'/season-'+year+'-events.jsonl.gz').pipe(createGunzip());
 for await(const line of createInterface({input,crlfDelay:Infinity})){
  if(!line.includes('"event":"signed"'))continue;
  const event=JSON.parse(line);
  if(event.year!==year||event.day<164||event.day>172)continue;
  if(!available.has(event.player))continue;
  const k=key(event.day,event.player,event.club);
  const items=jobs.get(k)||[];
  items.push(event);
  jobs.set(k,items);
 }
 let moves=0;
 for(const [season,day,pid,name,from,to,fee,type] of end.globe20.transfers){
  if(year!==season||day<164||day>172||type!=='Transfer')continue;
  moves++;
  const src=available.get(pid);
  if(!src||src.t.id!==from)continue;
  const k=key(day,pid,to),items=jobs.get(k)?.filter(o=>o.prior===from);
  assert.equal(items?.length,1,[k,name,from].join(' '));
  const e=items[0],player=src.player;
  const share=src.p.sellOn&&w.teams[src.p.sellOn.club]?D.resaleShare(src.p,from,fee):0;
  const portion=D.portion11(w,day),years=e.years-1,sign=e.signing||0;
  const wages=e.weekly*52*(1-portion+years);
  assert.ok(years>=1&&years<=4&&Number.isFinite(wages)&&e.contract>0);
  sales.push({...player,day,to,external:!w.teams[to],priorYears:e.contract,same:e.contract===player.oldYears,
   transferValue:euro(e.marketValue),fee:euro(fee),net:euro(fee-share),share:euro(share),
   saved:euro((e.previous??player.oldPay/1000)*52*(1-portion)),portion,years,role:e.role,pay:euro(e.weekly),
   sign:euro(sign),wages:euro(wages),committed:euro(fee+wages+sign)});
 }
 const path=output+'/verkoop-'+year+'.json.gz';
 writeFileSync(path,gzipSync(JSON.stringify({reference,round,year,moves,all,sales})));
 console.log(JSON.stringify({year,moves,market:all.length,signed:sales.length,external:sales.filter(x=>x.external).length,
  expiring:all.filter(x=>x.oldYears===1).length,endSales:sales.filter(x=>x.priorYears===1).length}));
}
