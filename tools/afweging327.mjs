// Vergelijk twee onafhankelijke kopieën. Alleen een numerieke einddag activeert een korte historische herhaling.
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,current,y,day,...ids]=process.argv.slice(2);
const basepath=base+'/sim-23901-20/';
const snap=current==='slot'&&y==='10'?file(basepath+'after-10.v8'):
 gunzipSync(file(basepath+'before-'+(current==='slot'?((+y+1)+'-0'):y+'-'+day)+'.v8.gz'));
const hashes=['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f',
 '8ad180ca40a5cf5b6df0bdce7bac9dd773f9e3b80abe49db50ceeacc6b0650f0',
 '858d17b9e21b993173cac31c0b79d6edc22c1dca5ccd8429de3f8bc45c5f4674',
 'f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b'];
const hash=x=>createHash('sha256').update(x).digest('hex');
const val=x=>x==null?null:Math.round(x*1e4)/1e4;
const eur=x=>x==null?null:Math.round(x*1000);
function test(w,source,build){
 let D,M;
 const entry='function levelChoice41(';
 const end='function closed17(';
 const expose=(old,replacement)=>{
  assert.equal(source.split(old).length,2,old);
  source=source.replace(old,replacement);
 };
 expose(entry,'deal({persona20,league41,levelChoice41,europe41,relations21,wageAsk11,proposal,sellerOpen11,personalFit49,overall,wage});'+entry);
 expose(end,'market({closed17,terms28,promotionView42});'+end);
 expose('return {pressure,leave:europe.hard','return {belief,attachment,security,salary,pressure,leave:europe.hard');
 const bound=source.indexOf('const module'+(build===hashes[0]?48:49)+'=');
 assert.ok(bound>0);
 Function('self','deal','market',source.slice(0,bound))({},d=>D=d,m=>M=m);
 const lines=[],family=[],agreements=[];
 for(const t of Object.values(w.teams)){
  const players=t.roster.slice().sort((a,b)=>D.overall(b)-D.overall(a)||a.id.localeCompare(b.id));
  for(const [place,p] of players.entries()){
   if(day==='164'&&ids.includes(p.id)){
    const m=p.mood17,a=m?.promise20,d=m?.departure42;
    const q=D.levelChoice41(w,t,p);
    agreements.push({speler:p.id,club:t.id,naam:p.name,status:d?.status,reden:d?.reason,
     toets:val(q.pressure),hoger:q.leave,hard:q.hard,vertrouwen:val(D.relations21.bond(t,p)),
     afspraak:a?.kind,stevig:a?.hard,trainer:a?.coach,nu:t.boss20?.id,begonnen:a?.start,
     seizoen:a?.season,geloof:val(q.belief),zonder:q.belief!=null?q.hard||q.pressure+q.belief>3:null});
   }
   if(ids.includes(p.id)&&!ids.includes('--afspraak')){
    const u=D.persona20(p),q=D.levelChoice41(w,t,p,u),league=D.league41(w,t,p,t,u);
    const m=p.mood17,d=m?.departure42;
    const feasible=D.sellerOpen11(w,t,p,null,true),closed=M.closed17(w,t,p);
    const deal=M.terms28(w,t,p);
    const out={id:p.id,club:t.id,naam:p.name,week:eur(D.wage(p)),ref:eur(D.wageAsk11(w,p)),contract:p.contract,
     risico:val(q.pressure),hoger:q.leave,hard:q.hard,competitie:league.hard,rol:m?.role,stap:val(league.step),
     loonbijdrage:val(q.security),binding:val(q.attachment),geloof:val(q.belief),loyaal:val(u.loyal),ambitie:val(u.ambition),
     vertrouwen:val(D.relations21.bond(t,p)),verzoek:m?.request,reden:d?.cause,geblokkeerd:d?.noRenew,
     promotie:val(M.promotionView42(w,t)),verkoop:feasible,gesloten:closed,vervanger:deal.replace,
     richtprijs:eur(deal.ask),grens:eur(deal.floor),lijst:p.available20===w.year,uitstap:p.terms20?.step42===true,
     selectie:t.roster.length,huur:p.loan?.owner};
    if(day==='0'){
     for(const kind of ['try','yes']){
      const T=structuredClone(t),P=T.roster.find(a=>a.id===p.id);
      const W={...w,teams:{...w.teams,[t.id]:T}};
      if(!D.relations21.can(W,T,P,'promotion'))continue;
      const response=D.relations21.answer(W,T,P,kind+'-promotion');
      if(!response||P.mood17?.promise20?.kind!=='promotion')continue;
      const a=D.levelChoice41(W,T,P);
      out[kind]=[val(a.pressure),a.leave,val(a.belief),P.mood17.departure42?.status||'',P.mood17.request||''];
     }
    }
    lines.push(out);
   }
   if(day==='0'&&place<5&&t.change20===-1&&p.origin42?.family49){
    const details=D.personalFit49(w,t,p,D.persona20(p),D.overall(p));
    if(!details.family49)continue;
    const other=Object.values(w.teams).filter(x=>x.country!==t.country&&x.id!==t.id&&x.division===0&&
     D.personalFit49(w,x,p,D.persona20(p),D.overall(p)).appeal>0);
    for(const k of [t,...other]){
     const a=D.proposal(w,k,p,t,3,6);
     const address=p.origin42.family49;
     delete p.origin42.family49;
     const b=D.proposal(w,k,p,t,3,6);
     p.origin42.family49=address;
     if(!a||!b)continue;
     if(k!==t&&a.diff===b.diff)continue;
     family.push({speler:p.id,naam:p.name,nat:p.nat,familie:address,club:t.name,rol:place+1,sterkte:D.overall(p),tegen:k.name,
      eerder:a.preference49,met:eur(a.minimum),zonder:eur(b.minimum),vraagt:eur(a.weekly),akkoord:a.willing,
      akkoord_zonder:b.willing,waarom:a.reason,verschil:val(b.diff-a.diff)});
     if(k!==t)break;
    }
   }
  }
 }
 return {lines,family,agreements,build};
}
function next(){
 const {w,build}=deserialize(snap);
 assert.ok(hashes.slice(0,2).includes(build));
 assert.equal(hash(file(base+'/site/world/game-worker.js','utf8')),build);
 assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[+y+1,0,23901,20]);
 const rows=[];
 function person(id,team,life,term,week){
  if(!ids.includes(id))return;
  const events=(life?.events||[]).filter(e=>e[0]===+y&&['Optie gelicht','Verlenging','Voorcontract','Contract afgelopen','Contract ontbonden','Contract','Vertrek uitgesteld','Vertrekwens afgerond'].includes(e[2]));
  const pact=(life?.pacts34||[]).filter(a=>a.season===+y&&a.kind==='promotion');
  rows.push({id,team,events,term,week:eur(week),pact});
 }
 for(const t of Object.values(w.teams))for(const p of t.roster)person(p.id,t.id,p.life20,p.contract,p.week17);
 for(const p of w.free)person(p.id,'vrij',p.life20);
 for(const t of Object.values(w.globe20.nations))for(const p of t.depth21||[])person(p.id,t.employer42?.id||'extern',p.life20,p.contract,p.week17);
 for(const [id,,,,,,,,,body] of w.globe20.retired)if(ids.includes(id))person(id,'gestopt',typeof body==='string'?JSON.parse(body):null);
 assert.deepEqual(rows.map(x=>x.id).sort(),[...ids].sort());
 console.log(JSON.stringify(rows));
}

function inspect(first,last){
 const build=deserialize(snap).build;
 assert.ok(hashes.slice(0,2).includes(build));
 const n=build===hashes[0]?47:48;
 let source=file(base+'/site/world/game-worker.js','utf8');
 assert.equal(hash(source),build);
 source=source.slice(0,source.indexOf('const module'+(n+1)+'='));
 function append(marker,extra){
  assert.equal(source.split(marker).length,2,marker);
  source=source.replace(marker,marker+extra);
 }
 const rows=[];
 const tender='const r=module37.liveCandidate44(w,p,x);';
 if(n===48)append(tender,`
   if(r&&wanted.includes(p.id)){
    const o=r.best.deal;
    ranking.push({buyer:r.buyer.name,id:p.id,club:x.buyer,day:w.day,fee:x.fee,role:o.role,years:o.years,wage:o.weekly,minimum:o.minimum,
     reference:o.comparisonReference42??o.reference42,share:o.share42,...module22.package42(r.buyer,p,o)});
   }`);
 const ranking=[];
 source=source.replace('const choice=payment42(w,buyer,seller,p,{first:fee,',
  `const observation=see(p.id,buyer.id,buyer.name,w.day,ask,limit,fee);
   const choice=payment42(w,buyer,seller,p,{first:fee,`);
 append('({fee,now,plan,extra},review)=>{',`
    if(observation)observation.pogingen.push({fee,now,plan,extra,room:module16.bridgeRoom44(w,buyer,0,pending+reserve+now)-pending-reserve,review});`);
 const marker='if(fit>=0&&(choices.length<reach20||fit>choices.at(-1).fit)){';
 assert.equal(source.split(marker).length,2);
 source=source.replace(marker,`
    if(observation)Object.assign(observation.pogingen.at(-1),{fit,slots:reach20,used:choices.length,cut:choices.at(-1)?.fit});
    `+marker);
 const C=Function('self','wanted','ranking','see',source+'\nreturn module'+n+';')({},ids,ranking,(id,club,name,d,ask,limit,fee)=>{
  if(!ids.includes(id)||!(ask>0&&limit>=ask))return;
  const row={id,club,name,d,ask,limit,fee,pogingen:[]};
  rows.push(row);
  return row;
 });
 const w=deserialize(snap).w;
 assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[+y,+first,23901,20]);
 C.advance(w,{until:last-1,stop:false});
 assert.equal(w.day,last);
 if(+first===0&&last===1){
  const final=Object.values(w.teams).flatMap(t=>t.roster.filter(p=>ids.includes(p.id)).map(p=>[p.id,t.id,eur(p.week17),p.contract,p.mood17.role]));
  const moves=w.globe20.transfers.filter(a=>a[0]===+y&&ids.includes(a[2]));
  console.log(JSON.stringify({first,last,build,ranking,final,moves}));
  return;
 }
 const ref=deserialize(gunzipSync(file(base+'/sim-23901-20/before-'+y+'-'+last+'.v8.gz')));
 assert.equal(ref.build,build);
 const projection=w=>JSON.stringify([w.day,w.globe20.transfers,w.fixtures.map(f=>[f.id,f.h,f.a,f.day,f.sc]),
  Object.values(w.teams).map(t=>[t.id,t.cash,t.flows,t.roster.map(p=>[p.id,p.contract,p.week17,p.loan]),t.construction,t.parallel37])]);
 const signature=hash(projection(w));
 assert.equal(signature,hash(projection(ref.w)));
 console.log(JSON.stringify({first,last,build,signature,rows}));
}


function disputed(adjust){
 const {w,build}=deserialize(snap);
 assert.ok(hashes.slice(0,2).includes(build));
 assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[+y,+day,23901,20]);
 const source=file(current+'/world/game-worker.js','utf8');
 assert.ok(hashes.slice(2).includes(hash(source)));
 const end=source.indexOf('const module49=');
 let T,M,F;
 const name='function levelChoice41(';
 const prefix=source.slice(0,end).replace('return {pressure,leave:europe.hard','return {belief,pressure,leave:europe.hard').replace(name,'probe({planWindow20,levelChoice41,reviewLevel41,proposal});'+name);
 const factor='const belief=pact?';
 assert.equal(prefix.split(factor).length,2);
 const variant=adjust?prefix.replace(factor,'const belief=pact&&!(watched.includes(p.id)&&module35.promotionView42(w,t)===0)?'):prefix;
 [M,F]=Function('self','probe','watched',variant+'\nreturn [module35,module16];')({},f=>{T=f},ids);
 const trace=()=>Object.values(w.teams).flatMap(t=>t.roster.filter(p=>ids.includes(p.id)).map(p=>{
  const q=T.levelChoice41(w,t,p);
  const a=p.mood17?.promise20;
  const g=F.sportingRange49(w,t);
  const final=w.pyramid?.[t.country]?.[t.division];
  return {id:p.id,club:t.id,name:p.name,contract:p.contract,weekly:eur(p.week17),pressure:q.pressure,leave:q.leave,
   step:!!p.terms20?.step42,status:p.mood17?.departure42?.status,belief:val(q.belief),pact:a?.kind,blocked:p.mood17?.departure42?.noRenew,
   estimated:M.promotionView42(w,t),best:g?.best,worst:g?.worst,rank:final?.indexOf(t.id)+1,
   remaining:w.fixtures.filter(f=>f.day>=w.day&&(f.h===t.id||f.a===t.id)).map(f=>[f.day,f.type])};
 }));
 const initial=trace();
 T.planWindow20(w);
 return {build,worker:hash(source),adjust,initial,decision:trace()};
}


if(ids.includes('--vooruitzicht')){const a=disputed(false);console.log(JSON.stringify(a.worker===hashes[2]?[a,disputed(true)]:[a]))}
else if(current==='slot')next();
else if(/^\d+$/.test(current))inspect(+day,+current);
else{
const results=[];
for(const site of [base+'/site',current]){
 const {build,w}=deserialize(snap);
 const source=file(site+'/world/game-worker.js','utf8');
 const digest=hash(source);
 assert.ok(hashes.slice(0,2).includes(build));
 if(site===current)assert.ok(hashes.slice(2).includes(digest));
 else assert.equal(digest,build);
 assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[+y,+day,23901,20]);
 results.push(test(w,source,digest));
}
console.log(JSON.stringify(results));
}

