// Meet de betaalde rechten op dezelfde biedingen en laat de kalender
// afzonderlijk vanuit dezelfde stand met beide besluiten doorlopen.
import {engine} from '../tests/bundle.mjs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';

const [folder,trial,output,season='1',start='19',stop='22',mode='basis',interim,club]=process.argv.slice(2);
const year=+season,first=+start,last=+stop;
assert.ok(year>0&&first>=0&&first<last&&['basis','proef','club'].includes(mode));
const src=resolve(folder),ref=resolve(src,'../site'),next=resolve(trial),out=resolve(output);
assert.ok(src!==out&&!out.startsWith(src+'/'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const digest=(dir,kind)=>hash(readFileSync(join(dir,'world/game-'+kind+'.js')));
const build=digest(ref,'worker'),adjusted=digest(next,'worker'),round=digest(ref,'round');
assert.equal(digest(next,'round'),round);
assert.notEqual(build,adjusted);
const load=day=>{
 const s=deserialize(gunzipSync(readFileSync(join(src,'before-'+year+'-'+day+'.v8.gz'))));
 assert.deepEqual([s.build,s.roundBuild,s.w.year,s.w.day,s.w.exact],[build,round,year,day,true]);
 assert.ok(s.w.unemployed20&&!s.w.owner21?.active&&!s.w.coach);
 return s.w;
};
const w=load(first);
const trialRun=mode==='proef';
if(mode==='club')assert.ok(club&&w.teams[club],'Geef na de tussenversie de clubcode.');
// Gebruik één gedeelde registratie van huur, kalender en lopende biedingen.
// Een tweede actieve motor zou eigen tijdelijke indexen bijhouden die bij
// clubwisselingen in de eerste motor niet automatisch worden bijgewerkt.
const version=dir=>readFileSync(join(dir,'world/game-worker.js'),'utf8');
const range=text=>{
 const start=text.indexOf('function strategy42(w,t,p,need,sport,offer){');
 const end=text.indexOf('\n}\n',start)+2;
 assert.ok(start>0&&end>start);
 return text.slice(start,end);
};
const oldVersion=version(ref),newVersion=version(next);
assert.ok(oldVersion.replace(range(oldVersion),'')===newVersion.replace(range(newVersion),''),
 'Beperk de vergelijking tot de waardering zelf.');
const middle=interim?version(resolve(interim)):newVersion;
assert.ok(oldVersion.replace(range(oldVersion),'')===middle.replace(range(middle),''));
const detailed=process.env.SSL_KOOP11==='1';
const deals=new WeakMap(),rentals=new Map(),prices=new Map();
const rentalKey=(team,id,fee,terms)=>JSON.stringify([team,id,fee,terms.share,terms.end,terms.option,!!terms.must]);
if(detailed)globalThis.huuroffer11=(buyer,p,event)=>{
 // Foreign agencies call the same internal valuation with a neutral
 // partnership. Keep their complete player route from check42.
 if(buyer.outside42||event.minutes==null)return;
 rentals.set(rentalKey(buyer.id,p.id,event.fee,event),{day:w.day,...event});
};
const observe=source=>{
 const before='return {score:sport-penalty,sport,penalty,upfront,instalment:';
 assert.equal(source.split(before).length,2);
 if(detailed&&source.includes('const idle=')){
  // Save the marginal effects without modifying the assessed terms.
  source=source.replace(before,'globalThis.offer11({relief,route,retention,pressure,service,idle,regular:uncovered*caution/flexibility,sport,exposure:exposed,recovery:recoverable,heldPay,sellOn,release:deal.options20?.buyout,available:d.ready42,school:school?.length||0});'+before);
 }
 return source.replace(before,'return {pendingRisk:typeof overlap==="number"?overlap/(1+pressure):0,use,games:expected.games,share:expected.share,minutes:expected.minutes,rank:x.rank,score:sport-penalty,sport,penalty,upfront,instalment:');
};
let recent;
if(detailed)globalThis.offer11=row=>{recent=row};
process.env.SSL_SITE=trialRun?next:ref;
const api=await engine(undefined,undefined,s=>{
 if(detailed){
  const marker='return {score:unfunded?-Infinity:score-(timing?.penalty??0),loss,interest,burden,continuity,opportunity,resources,roomAfter,extra,unfunded,timing';
  assert.equal(s.split(marker).length,2);
  s=s.replace(marker,'globalThis.huuroffer11(buyer,p,{fee:terms.fee,share:terms.share,weekly,minutes:pact.minutesAway,possible:pact.possible,end:terms.end42,unfunded,service,fraction,option:terms.option,must:terms.must28}); '+marker);
  const foreign='q={lease44:true,weekly:wage(p)*share,years:1,fee:0,role:away.role,share42:route.away';
  assert.equal(s.split(foreign).length,2);
  s=s.replace(foreign,'globalThis.huuroffer11(buyer,p,{fee,share,weekly:wage(p)*share,minutes:route.minutesAway,possible:route.possible,fraction:1-D.portion11(w)}); '+foreign);
 }
 const main=range(s),target='strategy42,building42,payment42,';
 assert.equal(s.split(target).length,2);
 const second=observe(range(newVersion)).replace('function strategy42(','function vergelijking11(');
 const first=observe(range(middle)).replace('function strategy42(','function onbenut11(');
 return s.replace(main,observe(main)+'\n'+second+'\n'+first).replace(target,'onbenut11,vergelijking11,'+target);
});
const {world_career:C,world_recruitment:R,world_market:M,world_competitions:T,world_finance:F,core_players:Q}=api;
const entry=g=>({score:g.score,penalty:g.penalty,use:g.use,exposed:money(g.exposed)});
const costly=[],signed=[],opening={},closing={},bids=[],daily=[];
// Observe the registration that follows the last offers on day 17.
// A morning snapshot alone cannot tell whether the five were admitted.
let registration=null;
const register=T.registration22;
T.registration22=function(w){
 const news=register.apply(this,arguments);
 if(w.day===17){
  assert.equal(registration,null);
  registration=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,
   {pending:!!t.pending22,closed:!!t.insolvent22,gap:T.registrationGap42(w,t),count:t.roster.length}]));
 }
 return news;
};
const old=R.strategy42,review=R.vergelijking11;
const money=x=>Math.round(x*1000);
R.strategy42=function(w,t,p,need,sport,offer){
 const a=old.apply(this,arguments);
 if(!Number.isFinite(a.score)||t.outside42)return a;
 const b=trialRun?a:review.apply(this,arguments);
 const effects=recent;
 const mid=!trialRun&&interim?R.onbenut11.apply(this,arguments):b;
 for(const key of ['games','minutes','share','sport','cost','annual','placement','rank'])
  assert.equal(a[key],b[key],key+' wijkt buiten de economische vergelijking af');
 if(interim&&!offer.fee&&!offer.deal.fee)assert.equal(a.score,mid.score);
 assert.ok(b.exposed>=mid.exposed&&b.score<=mid.score+1e-10);
 assert.equal(b.use,mid.use);
 const role=offer.deal.role;
 if(offer.fee||a.score>0||b.score>0){
  if(detailed){
   assert.ok(effects&&Number.isFinite(effects.pressure));
   const {regular,pressure,sport}=effects;
   effects.idleRisk=Math.max(0,sport)*(pressure/(1+pressure)-regular/(1+regular));
   assert.ok(effects.idleRisk>=-1e-10);
   deals.set(offer.deal,costly.length);
  }
  costly.push({
  day:w.day,club:t.id,id:p.id,name:p.name,terms:offer.deal.years,role,age:p.age,division:t.division+1,
  ready:need.depth.ready42,gap:T.registrationGap42(w,t),count:t.roster.length,
  fee:money(offer.fee),sign:money(offer.deal.fee),weekly:money(offer.deal.weekly),
  weeks:a.weeks,cost:money(a.cost),instalment:money(a.instalment),cash:money(t.cash),annual:money(a.annual),
  ranking:a.rank+1,scouted:Q.overall(p),relative:Q.overall(p)-need.q,games:a.games,minutes:a.minutes,
  marketable:a.marketable,loan:a.placement,development:a.development,share:a.share,
  summer:!!offer.summer42,waiting:t.division===4,pendingRisk:b.pendingRisk,prior:entry(a),minutesOnly:entry(mid),current:entry(b),
  effects:detailed?effects:undefined});
 }
 return mode==='club'&&t.id===club?b:a;
};
const hold=M.hold28;
M.hold28=function(w,t,b){
 const held=hold.apply(this,arguments);
 bids.push({day:w.day,club:t.id,id:b.p.id,fee:money(b.fee),held,index:deals.get(b.deal)});
 return held;
};
function clubSnapshot(to){
 for(const t of Object.values(w.teams)){
  const plan=F.budgetForecast(w,t);
  to[t.id]={name:t.name,division:t.division+1,pending:!!t.pending22,closed:!!t.insolvent22,
   gap:T.registrationGap42(w,t),cash:money(t.cash),expected:money(plan?.closing??0),
   pendingBids:(w.tenders28||[]).filter(x=>x.buyer===t.id).map(x=>[x.id,x.due,x.fee]),
   players:t.roster.map(p=>[p.id,p.name,p.age,Q.overall(p),p.contract,p.loan?.owner,p.mood17?.role,money(Q.wage(p)),p.school29?.[4],p.school29?.[3]])};
 }
}
clubSnapshot(opening);
while(!w.finished&&w.day<last){
 const d=w.day;
 C.advance(w,{until:d,stop:false});
 assert.equal(w.day,d+1);
 daily.push([d,w.moves,w.youth,w.retired]);
 console.log(mode,w.year,w.day,w.moves,w.youth,costly.length,bids.length);
}
assert.equal(w.day,last);
if(first<=17&&last>17)assert.ok(registration);
const same=trialRun?undefined:isDeepStrictEqual(w,load(last));
if(mode==='basis')assert.ok(same,'De proef wijkt af van de originele eindstand.');
if(mode==='club')console.log('Ongewijzigde eindstand',same);
clubSnapshot(closing);
for(const m of w.globe20.transfers||[])if(m[0]===year&&m[1]>=first&&m[1]<last)signed.push(m);
if(detailed){
 for(const [year,day,id,name,from,to,fee,type] of signed){
  if(type!=='Huur'||!closing[to])continue;
  const p=w.teams[to].roster.find(a=>a.id===id);
  const info=p?.loan;
  if(!info)continue;
  assert.equal(info.owner,from);
  const key=rentalKey(to,id,fee,{share:info.share,end:info.end42,option:info.option,must:info.must28});
  const offer=rentals.get(key);
  prices.set(id,{from,to,fee,day,share:info.share,end:info.end42,option:info.option,must:info.must28,weekly:Q.wage(p),offer});
 }
 delete globalThis.huuroffer11;
 delete globalThis.offer11;
}
mkdirSync(out,{recursive:true});
writeFileSync(join(out,['biedingen',mode==='club'?club:mode,year,first,last].join('-')+'.json.gz'),
 gzipSync(JSON.stringify({build,adjusted,interim:interim&&hash(middle),mode,same,club,year,first,last,opening,registration,closing,signed,daily,bids,costly,
  rentals:detailed?Object.fromEntries(prices):undefined})));
console.log(mode,'gereed',year,first,last,signed.length);
