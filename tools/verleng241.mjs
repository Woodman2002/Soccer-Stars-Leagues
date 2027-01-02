// 26-18. Read genuine 2.41 checkpoints and call only the original end-of-year
// engine. The export path does not alter shipped files or the running game.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gzipSync,gunzipSync} from 'node:zlib';
import {existsSync,readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [base,from,out,y,check=from,log]=process.argv.slice(2);
const year=Number(y);
assert.ok(base&&from&&out&&year>0&&year<=10,'node tools/verleng241.mjs BRON SIMULATIE UIT JAAR [CONTROLEPUNTEN [LOG]]');
const build='787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d';
const roundBuild='fe68fb8fc7d97fc31bd1d31f15dd21b9670b09c715d425948c3a31f760e63b3a';
const hash=x=>createHash('sha256').update(x).digest('hex');
const opening=w=>hash(JSON.stringify(Object.values(w.teams).map(t=>[t.id,t.cash,...t.roster.map(p=>[p.id,p.contract,p.week17])])));
const file=resolve(base,'dist/site/world/game-worker.js'),code=read(file,'utf8');
assert.equal(hash(code),build);
assert.equal(hash(read(resolve(base,'dist/site/world/game-round.js'))),roundBuild);
const report=k=>JSON.parse(gunzipSync(read(resolve(from,k+'.json.gz'))));
const closed=report('season-'+year+'-players'),next=report('season-'+(year+1)+'-opening');
assert.deepEqual([closed.year,closed.seed,next.year,next.day,next.seed,next.build],[year,23901,year+1,0,23901,build]);
const eligible=new Map(closed.rows.filter(p=>p.status==='active').map(e=>[e.id,e]));
const euro=q=>Math.round(q*1000);
const amount=q=>{assert.ok(Number.isFinite(q)&&Math.abs(euro(q)-q*1000)<1e-6);return euro(q)};
const keys=['appearance','goal28','title28','europe28','promotion'];
const orders=new WeakMap(),deals=new Map(),audit=[];
const bonus=o=>keys.filter(k=>o?.[k]>0);
function load(path){
 const src=read(path);
 const data=deserialize(path.endsWith('.gz')?gunzipSync(src):src);
 assert.deepEqual([data.build,data.roundBuild,data.node,data.seed,data.half],[build,roundBuild,process.versions.node,23901,20]);
 return data.w
}
async function worker(){
 const mods=JSON.parse(read(resolve(base,'src/bundles.json')))['world/game-worker.js'];
 const refs=['world/career.js','world/deals.js','core/players.js','world/market.js'];
 const aliases=refs.map((p,i)=>{const j=mods.indexOf(p);assert.ok(j>=0);return 'module'+j+' as '+['C','D','P','M'][i]});
 const temp=mkdtempSync(resolve(out,'temp-')),js=temp+'/control.mjs';
 globalThis.self={};
 try{
  write(js,code+'\nexport {'+aliases.join(',')+'};\n');
  return await import(pathToFileURL(js));
 }finally{if(existsSync(js))unlinkSync(js);rmdirSync(temp)}
}
mkdirSync(out,{recursive:true});
const start=[172,168].map(day=>resolve(check,'voor-'+year+'-'+day+'.v8.gz')).find(f=>existsSync(f));
const end=[resolve(check,'na-'+year+'-0.v8.gz'),resolve(from,'after-'+year+'.v8'),resolve(from,'after-'+year+'.v8.gz')].find(f=>existsSync(f));
assert.ok(start||year===1&&end,'Geen controlepunt vlak vóór de jaarovergang');
const logRows=log?read(log,'utf8').split('\n').filter(s=>s.startsWith('{"seed":')&&s.endsWith('}'))
 .map(s=>JSON.parse(s)).filter(r=>r.year===year&&r.finished):[];
const w=load(start||end);
let planned=0,early;
const earlier=new WeakSet(),lastDay=[];
const finalDay=([a,day,k])=>a===year&&day===172&&k==='Verlenging';
if(start){
 const {C,D,P,M}=await worker();
 assert.equal(w.year,year);
 if(w.day===168){
  // Some playoffs are played after day 168. Use the same match worker
  // as the career run, then verify every recorded score before proceeding.
  const {roundPool}=await import(pathToFileURL(resolve(base,'tools/round-pool.mjs')));
  const pool=roundPool(1,resolve(base,'dist/site'));
  try{
   assert.equal(pool.hash,roundBuild);
   await C.advanceInBatches(w,{until:w.day+13,stop:false},pool.batch);
  }finally{await pool.close()}
 }
 assert.ok(w.finished&&w.day===172&&w.fixtures.every(f=>f.sc));
 if(log){
  const scores=hash(JSON.stringify(w.fixtures.map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
  assert.ok(logRows.length&&logRows.every(r=>r.scores===scores&&r.games===w.fixtures.length),
            'Afwijkende einduitslagen');
 }
 // The last transfer day and the annual settlement share a date. A club
 // can still sign an early renewal before the year-end worker is called.
 // Keep the exact existing event objects, never exclude a player by ID.
 early=w.globe20.activity.early||0;
 assert.equal(w.globe20.activity.renew,early);
 for(const t of Object.values(w.teams))for(const p of t.roster){
  for(const event of p.life20?.events||[])if(finalDay(event)){
   const e=eligible.get(p.id);
   assert.ok(e&&e.contract===p.contract&&p.contract>1);
   assert.equal(e.owner||e.team,event[3]);assert.equal(e.wage,event[4]);
   earlier.add(event);
   lastDay.push({id:p.id,club:event[3],salary:amount(event[4]),years:p.contract});
  }
 }
 assert.ok(lastDay.length<=early);
 const renew=D.renewPlan20,sign=D.sign17;
 // Save the selected terms right after planning. Signatures can still fail.
 D.renewPlan20=(state,t,p,d,...rest)=>{
  const offer=renew(state,t,p,d,...rest);
  if(!offer)return offer;
  assert.ok(w===state&&w.finished&&eligible.has(p.id));
  const {role,years,fee,options20:x,minimum,weekly}=offer;
  const oldRole=p.mood17.role,was=P.wage(p);
  assert.equal(p.mood17.club,t.id);
  assert.equal(p.contract,1);
  function quote(span,position,flags=x){
   return D.negotiate20(w,t,p,D.proposal(w,t,p,t,span,position),flags)
  }
  const raw=D.proposal(w,t,p,t,years,role),ask=quote(years,role);
  // Only the price may have changed after the actual negotiation. The
  // chosen role, term, fees, willingness and every clause must still agree.
  assert.deepEqual({...ask,weekly},offer);
  assert.ok(ask.willing&&weekly>=minimum&&weekly<=ask.weekly);
  const fixed=quote(years,role,{...x,...Object.fromEntries(keys.map(k=>[k,0]))});
  // Change one variable at a time. The ordinary proposal can itself
  // reprice the signing payment when the term or role changes.
  const fixedFee={...x,sign28:fee};
  const short=quote(1,role,fixedFee),same=quote(years,oldRole,fixedFee);
  assert.equal(fixed.fee,fee);assert.equal(short.fee,fee);assert.equal(same.fee,fee);
  const normal=D.euros17(minimum+(ask.weekly-minimum)*(1-t.board20.negotiation));
  const pressure=t.watch11?.level>=2||t.salaryDue22>0||t.playerDue11>0||d.pressure>0;
  const forced=!pressure&&weekly!==normal;
  const oldPermit=D.renewPermit11(w,t,p,fee,was),normalPermit=D.renewPermit11(w,t,p,fee,normal);
  if(forced)assert.equal(normalPermit.ok,false);
  assert.equal(weekly,(pressure||forced)?minimum:normal);
  assert.ok(!bonus(x).length||fixed.weekly>=ask.weekly);
  if(!bonus(x).length)assert.equal(fixed.weekly,ask.weekly);
  if(years===1)assert.equal(short.weekly,ask.weekly);
  if(role===oldRole)assert.equal(same.weekly,ask.weekly);
  const row={before:amount(was),scale:D.base17(p)*1000,reference:(w.labour11?.[P.overall(p)]||D.base17(p))*1000,
   raw:amount(raw.weekly),ask:amount(ask.weekly),minimum:amount(minimum),normal:amount(normal),fee:amount(fee),
   pressure,forced,oldBlocked:!oldPermit.ok,normalBlocked:!normalPermit.ok,watch:t.watch11?.level||0,arrears:amount((t.salaryDue22||0)+(t.playerDue11||0)),
   ratio:d.pressure,starter:!!d.starter,oldRole,former:bonus(p.terms20),adjust:!!p.terms20?.adjust,
   noBonus:amount(fixed.weekly),oneYear:short?.willing?amount(short.weekly):null,
   sameRole:same?.willing?amount(same.weekly):null,exit:!!x.release,option:!!x.extend,step:!!x.adjust,buyout:!!x.buyout};
  // The final wage-cover check in 2.41 market.annual can still discard a
  // genuine plan. Retain its identity, but never include it in paid fees.
  const exposed=t.playerDue11||t.salaryDue22||t.cash<D.due20(w,t)||t.watch11?.level>=3;
  const refused=!!((exposed||d.pressure>0)&&weekly>=was&&!M.wageCover11(w,t,weekly-was,fee));
  const trace={id:p.id,club:t.id,player:p.name,fee:amount(fee),refused,paid:null};
  audit.push(trace);
  orders.set(offer,{row,t,p,cash:t.cash,ledger:t.flows?.fees||0,trace});planned++;
  return offer
 };
 D.sign17=(p,t,state,offer,...rest)=>{
  const plan=orders.get(offer);
  if(!plan)return sign(p,t,state,offer,...rest);
  assert.ok(plan.p===p&&plan.t===t&&!deals.has(p.id));
  assert.ok(Math.abs((plan.cash-t.cash)*1000-plan.row.fee)<1e-5);
  assert.equal(plan.trace.refused,false);
  plan.trace.paid=amount((t.flows?.fees||0)-plan.ledger);
  assert.equal(plan.trace.paid,plan.row.fee,'Boeking tekengeld wijkt af van voorstel');
  const result=sign(p,t,state,offer,...rest);
  assert.equal(p.week17,offer.weekly);assert.equal(p.contract,offer.years);
  assert.deepEqual(p.terms20,offer.options20);
  deals.set(p.id,plan.row);
  return result
 };
 assert.ok(C.newSeason(w));
}
assert.deepEqual([w.year,w.day,w.perHalf],[year+1,0,20]);
const fingerprint=opening(w);
if(log&&year>=3)assert.ok(logRows.every(r=>r.verleng241===fingerprint),'Afwijkende vingerafdruk in jaarlog');
else if(start&&end)assert.equal(fingerprint,opening(load(end)));
const expected=hash(JSON.stringify(Object.entries(next.clubs).map(([id,t])=>[id,t.cash,...t.roster.map(p=>[p.id,p.contract,p.weekly])])));
assert.equal(fingerprint,expected,'Kas, speler, contract of loon wijkt af van de originele opening.');
const market=w.globe20.yearly.find(a=>a.year===year)?.market||w.globe20.yearly[0].market;
if(start)assert.equal(market.early||0,early);
const seen=new Set(),rows=[];
for(const t of Object.values(w.teams))for(const p of t.roster){
 for(const event of p.life20?.events||[]){
  if(!finalDay(event)||earlier.has(event))continue;
  const [,,,club,pay]=event;
  const e=eligible.get(p.id);
  assert.ok(e&&e.contract===1&&!seen.has(p.id));
  assert.equal(e.owner||e.team,club);assert.equal(club,t.id);
  assert.equal(pay,p.week17);assert.ok(p.contract>=1);
  const plan=deals.get(p.id);
  if(start)assert.ok(plan,'Handtekening zonder voorstel: '+p.id);
  const record={club,id:p.id,year,player:p.name,age:e.age,
   role:p.mood17.role,oldRole:e.role,end:amount(e.wage),salary:amount(p.week17),years:p.contract,
   move:e.owner?null:Math.sign(closed.teams[club].division-t.division),bonus:bonus(p.terms20),...plan};
  if(plan&&record.before!==record.end){
   assert.ok(record.move&&plan.adjust);
   assert.equal(record.before,Math.round(record.end*(record.move>0?1.12:.88)));
  }
  seen.add(p.id);rows.push(record)
 }
}
assert.equal(rows.length,market.renew-(market.early||0));
if(start){
 assert.equal(rows.length,deals.size);
 assert.equal(planned,audit.length);
 assert.equal(new Set(audit.map(x=>x.id)).size,planned);
 for(const x of audit){
  assert.equal(x.refused,!deals.has(x.id));
  assert.equal(x.paid,x.refused?null:deals.get(x.id).fee);
 }
 // Keep the historical proposal export byte-for-byte comparable.
 write(resolve(out,'boekingen-'+year+'.json.gz'),gzipSync(JSON.stringify(audit)));
}
const result={year,build,roundBuild,fingerprint,source:hash(read(start||end)),linked:!!start,planned,
 market:market.renew,early:market.early||0,...(lastDay.length?{lastDay}:{}),rows};
write(resolve(out,'verleng-'+year+'.json.gz'),gzipSync(JSON.stringify(result)));
console.log(year,rows.length,'getekend,',planned,'voorstellen gevolgd,',fingerprint);
