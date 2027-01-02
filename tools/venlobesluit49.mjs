// Herhaal de twee marktdagen uit dezelfde ochtenden en lees de officiële antwoordroutes.
// Alle meetgegevens blijven buiten de spelwereld. Afzonderlijke controles variëren
// één begrotingsinvoer of trekken één voorstel in, nooit een al getekend contract.
import {readFileSync as file,writeFileSync as save} from 'node:fs';
import {deserialize,serialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync} from 'node:zlib';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {zonderNiveau49} from './venloniveau49.mjs';

const [run,oldSite,newSite,archive,fixedSite='dist/site',follow]=process.argv.slice(2);
const previous=follow?file(follow,'utf8').trim().split('\n').map(line=>JSON.parse(line)).filter(x=>x.soort==='markt'):null;
const digest=x=>createHash('sha256').update(x).digest('hex');
const state=w=>digest(JSON.stringify(w));
const euro=x=>x==null?null:Math.round(1000*x);
const builds=['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
              'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'];
const modes=['121','257','257-zonder-divisiewissel-VVV','correctie','correctie-zonder-divisiewissel-VVV','correctie-zonder-divisiewissel-c98'];
if(fixedSite){
 const corrected=digest(file(join(fixedSite,'world/game-worker.js')));
 assert.ok(!builds.includes(corrected));
 builds.push(corrected);
}
const variants=fixedSite?[0,1,2,3,4]:[0,1,2];
const who='c28';
const subjects=new Set(['p8y4czv-6','p8o4raw-7']);
// Only extend the observer. No candidate is added to the game's search.
for(const x of previous||[])for(const q of x.ochtenden.at(-1).open)if(q.naar===who)subjects.add(q.id);
const moments=[];
function output(x){
 console.log(JSON.stringify(x));
 console.error(new Date().toISOString(),x.soort,x.motor,x.vanaf??x.voor.dag);
}
const pact=x=>({id:x.id,van:x.from,naar:x.to,dag:x.day,week:euro(x.weekly),rol:x.role,
                jaren:x.years,teken:euro(x.signing??x.sign),beslisdag:x.due});
const amount=q=>({week:euro(q.weekly),rol:q.role,jaren:q.years,teken:euro(q.sign??q.fee)});
const status=w=>({dag:w.day,kas:euro(w.teams[who].cash),vergoeding:euro(w.teams[who].flows.fees),
  selectie:w.teams[who].roster.map(x=>x.id),getekend:(w.summer42||[]).filter(x=>x.to===who).map(pact),
  open:(w.preBids42||[]).filter(x=>x.to===who||subjects.has(x.id)).map(pact)});
const plan=q=>({toegelaten:q.ok,reden:q.reason||'',jaar:q.rows.map(r=>({S:r.year,
  omzet:euro(r.income),loon:euro(r.payroll),kas:euro(r.cash),tegenvaller:euro(r.downside)}))});
function standing(w,K){
 const t=w.teams[who],rows=K.standings(w,t.country,t.division);
 const games=w.fixtures.filter(x=>x.type==='league'&&x.code===t.country+'/'+t.division&&!x.withdrawn22);
 assert.ok(games.every(x=>x.sc&&x.day<w.day));
 for(const row of rows){
  const l=w.teams[row.id].licence;
  let points=l?.points>0&&(l.year==null||l.year===w.year)?-l.points:0;
  for(const f of games){
   const side=[f.h,f.a].indexOf(row.id);
   if(side<0||f.forfeit14?.double)continue;
   const ours=f.sc[side],theirs=f.sc[1-side];
   points+=ours>theirs?3:ours===theirs?1:0;
  }
  assert.equal(points,row.pts);
 }
 // Het openbare klassement omvat ook eventuele puntenstraffen.
 return {divisie:t.division+1,gepubliceerd:!!w.pyramid?.[t.country],duels:games.length,laatste:Math.max(...games.map(g=>g.day)),
  reglementair:games.filter(g=>g.forfeit14).length,aftrek:rows.reduce((n,x)=>n+(x.deduction||0),0),
  lager:K.division(w,t.country,t.division+1).length,clubs:rows.map(r=>[r.id,w.teams[r.id].name,r.pts])};
}
function mark(label,w,extra={}){
 const bytes=serialize(w);
 const info={label,bron:state(w),...extra};
 if(archive&&label.startsWith('voorstel')){
  save(join(archive,label+'.v8.gz'),gzipSync(bytes,{level:1}),{flag:'wx'});
  save(join(archive,label+'.json'),JSON.stringify(info),{flag:'wx'});
 }
 moments.push({...info,bytes});
}
function watch(obj,key,fn){
 const saved=obj[key];
 assert.equal(typeof saved,'function');
 obj[key]=function(...args){return fn(args,()=>saved.apply(this,args))};
}
async function load(mode,book,capture=false){
 const which=mode===0?0:mode>=3?2:1,site=resolve([oldSite,newSite,fixedSite][which]);
 process.env.SSL_SITE=site;
 const hash=digest(file(site+'/world/game-worker.js'));
 assert.equal(hash,builds[which]);
 const {world_market:M,world_finance:F,world_recruitment:R,world_career:C,world_competitions:K}=await engine(undefined,undefined,s=>{
  if(mode===2||mode===4||mode===5)s=zonderNiveau49(s,mode===5?'c98':'c28');
  if(previous){
   for(const [target,log] of [
    ['if(!searchNow&&!prepare&&!calls)return;', 'if(buyer.id==="c28")globalThis.venloZoek49(w,{nu:!!searchNow,zomer:!!prepare,vragen:calls?.map(p=>p.id)||[]});'],
    ['if(!active&&!later&&!calls)return;', 'if(buyer.id==="c28")globalThis.venloZoek49(w,{actief:!!active,later:!!later});'],
    ['const refused=[],proposals20=matchOffers9(w,desks20,refused);','globalThis.venloLijst49(w,desks20);']
   ]){
    assert.equal(s.split(target).length,2,target);
    s=s.replace(target,log+target);
   }
  }
  const check='const check=preCheck42(w,buyer,seller,p,a);';
  const sport='if(!(sport>0))return;';
  assert.equal(s.split(check).length,2);assert.equal(s.split(sport).length,2);
  return s.replace(check,'globalThis.venloBefore49(w,buyer,seller,p,a);'+check+'globalThis.venloCheck49(w,buyer,p,a,check);')
          .replace(sport,'globalThis.venloSport49(w,t,p,sport);'+sport);
 });
 book.motor=modes[mode];book.build=hash;
 let context,stage;
 const record=(w,value)=>(book.dossier??=[]).push({dag:w.day,...value});
 globalThis.venloZoek49=(w,info)=>record(w,{stap:'zoeken',...info});
 globalThis.venloLijst49=(w,desks)=>{
  for(const {buyer,choices} of desks)if(buyer.id===who){
   record(w,{stap:'volgorde',keuzes:choices.map(x=>({naam:x.p.name,id:x.p.id,club:x.seller?.name||'vrij',
    zomer:!!x.pre42,uitstel:!!x.deferred,voorkeur:x.fit,week:euro(x.deal?.weekly),teken:euro(x.deal?.fee)}))});
  }
 };
 globalThis.venloBefore49=(w,t,s,p,a)=>{
  if(capture&&stage==='afhandeling'&&t.id===who&&subjects.has(p.id)&&
     w.summer42.some(o=>o.to===who&&subjects.has(o.id)))mark('na-eerste',w,{speler:p.id,club:s.id,bod:{...a}});
 };
 globalThis.venloCheck49=(w,t,p,bid,reply)=>{
  if(previous&&w.day===153&&t.id==='c98'&&p.id==='p8y4czv-6'&&!book.dresden){
   book.dresden={geldig:!!reply.deal,reden:reply.reason||''};
  }
  if(stage==='afhandeling'&&subjects.has(p.id))record(w,{stap:'geldigheid',id:p.id,club:t.id,
    kas:euro(t.cash),getekend:(w.summer42||[]).filter(x=>x.to===t.id).map(x=>x.id),
    geldig:!!reply.deal,reden:reply.reason||''});
 };
 globalThis.venloSport49=(w,t,p,fit)=>{
  if(context&&t.id===who&&context.id===p.id)context.sport=fit;
 };
 watch(R,'preCandidate42',([w,t,s,p,report,need,pledges],next)=>{
  if(t.id!==who||!subjects.has(p.id))return next();
  const entry=context={stap:'afweging',id:p.id,club:t.id,naam:p.name,
    gereserveerd:euro(pledges?.held),toekomstig_weekloon:euro(pledges?.futurePay)};
  const result=next();
  entry.kandidaat=!!result;
  context=undefined;
  record(w,entry);return result;
 });
 watch(M,'preCheck42',([w,t,s,p,b],next)=>{
  const reply=next();
  if(t.id===who&&context?.id===p.id){
   context.voorstel=amount(b);
   context.geweigerd=reply.reason||'';
  }
  return reply;
 });
 watch(R,'strategy42',([w,t,p,need,sport,offer],next)=>{
  const result=next();
  if(t.id===who&&context?.id===p.id&&offer.summer42){
   context.beleid=Number.isFinite(result.score)?result.score:'afgewezen';
  }
  return result;
 });
 watch(F,'commitment42',([w,t,p,terms],next)=>{
  const result=next();
  if(t.id===who&&subjects.has(p?.id)&&terms?.summer42){
   if(context&&context.id===p.id)(context.begrotingen??=[]).push(plan(result));
   else if(stage==='afhandeling'||stage==='controle')
    record(w,{stap:stage,id:p.id,kas:euro(t.cash),...plan(result)});
  }
  return result;
 });
 watch(M,'preBid42',([w,t,s,p,b],next)=>{
  if(t.id!==who&&!subjects.has(p.id))return next();
  if(capture&&t.id===who&&subjects.has(p.id))mark('voorstel'+w.day,w,{speler:p.id,club:s.id,bod:{...b}});
  const result=next();
  record(w,{stap:'indiening',id:p.id,club:t.id,van:s.id,kas:euro(t.cash),...amount(b),
   ingediend:!!result.deal,reden:result.reason||'',beslisdag:result.due});
  return result;
 });
 watch(M,'resolvePre42',([w],next)=>{
  const live=w.preBids42?.filter(x=>x.due<=w.day&&subjects.has(x.id));
  if(!live?.length)return next();
  if(capture)mark('beslissingen',w);
  const before=status(w);
  stage='afhandeling';
  const result=next();
  stage=undefined;
  const after=status(w);
  const decisions=[...new Set(live.map(x=>x.id))].map(id=>{
   const d=result?.get(id);
   return {id,geldig:d?.valid??0,keuze:d?.choice,oud:d?.home,
    winnaar:w.summer42.find(x=>x.id===id)?.to??null};
  });
  record(w,{stap:'antwoord',ervoor:before,erna:after,keuzes:decisions});
  return result;
 });
 function inspect(w,x){
  const t=w.teams[who],f=F.wagePlan10(w,t);
  book.inkomen=euro(f.next);
  book.vervolgklasse=f.outlook.field49?.division+1||null;
  book.voor=status(w);
  if(x.speler){
   const s=w.teams[x.club],p=s.roster.find(a=>a.id===x.speler);
   stage='controle';
   const q=M.preCheck42(w,t,s,p,x.bod);
   stage=undefined;
   book.speler=p.id;book.bod=amount(x.bod);
   book.toegelaten=!!q.deal;book.reden=q.reason||'';
   // Controleer ook de afzonderlijke financiële toelating, zelfs als de speler al nee zegt.
   const terms={fee:x.bod.sign,weekly:x.bod.weekly,years:x.bod.years,start:172,summer42:true};
   book.toestemming=M.preFunds42(w,t,p,terms).reason||'';
   book.begroting=plan(F.commitment42(w,t,p,terms));
   assert.equal(state(w),x.bron,'De losse begroting heeft de wereld gewijzigd');
  }else{
   if(x.intrekken){
    // Onafhankelijke keuzeproef. Trek één voorstel van de koper in via de
    // gewone route. Rivalen, speler en oorspronkelijke werkgever beslissen zelf.
    const expected=w.preBids42.filter(o=>o.id!==x.intrekken||o.to!==who);
    const digestBefore=digest(JSON.stringify(expected)),n=w.preBids42.length;
    assert.equal(M.preDrop42(w,t,x.intrekken),true);
    assert.equal(w.preBids42.length,n-1);
    assert.equal(digest(JSON.stringify(w.preBids42)),digestBefore);
    book.ingetrokken=x.intrekken;
    book.naIntrekking=status(w);
    assert.deepEqual(book.naIntrekking,{...book.voor,open:book.voor.open.filter(o=>o.id!==x.intrekken||o.naar!==who)});
   }
   M.resolvePre42(w);
   book.na=status(w);
  }
 }
 return {C,inspect,site,K,record};
}
function day(d){
 const x=deserialize(unpack(file(join(run,'voor-'+d+'.v8.gz'))));
 assert.deepEqual([x.build,x.w.seed,x.w.year,x.w.day,x.w.perHalf,x.w.exact,!!x.w.unemployed20],
                  [builds[0],23901,4,d,20,true,true]);
 return x.w;
}
async function natural(mode,first){
 const book={soort:'markt',vanaf:first},capture=mode===0;
 const {C,site,K,record}=await load(mode,book,capture);
 const {roundPool}=await import(resolve(site,'../../tools/round-pool.mjs'));
 const w=day(first),pool=roundPool(1,site);
 book.wedstrijd=pool.hash;
 book.bron=state(w);book.stand=standing(w,K);book.ochtenden=[status(w)];book.herkomst=[book.bron];
 try{
  let last=previous?156:154;
  for(let d=first;d<=last;d++){
   await C.advanceInBatches(w,{until:d,stop:false},batch=>{
    assert.ok(batch.every(x=>!x.quick13&&x.clock.regular===120*240));
    return pool.batch(batch);
   });
   assert.equal(w.day,d+1);
   book.ochtenden.push(status(w));
   const hash=state(w);book.herkomst.push(hash);
   if(capture)assert.equal(hash,state(day(d+1)),'Verschil na dag '+d);
   if(previous&&d<=154&&mode!==5){
    const measured=previous.find(x=>x.vanaf===first&&x.motor===book.motor);
    assert.deepEqual(book.herkomst,measured.herkomst.slice(0,book.herkomst.length));
   }
   if(previous){
    const tenders=(w.tenders28||[]).filter(x=>x.buyer===who);
    if(d===154)last=Math.max(last,...tenders.map(x=>x.due||0));
    if(tenders.length)record(w,{stap:'lopende biedingen',over:tenders.map(x=>({id:x.id,van:x.owner,dag:x.due}))});
   }
  }
 }finally{await pool.close()}
 book.slot=book.herkomst.at(-1);
 if(!previous&&archive&&mode===3&&first===153){
  const next={build:book.build,roundBuild:book.wedstrijd,seed:w.seed,half:w.perHalf,node:process.versions.node,w};
  save(join(archive,'correctie155.v8.gz'),gzipSync(serialize(next)),{flag:'wx'});
 }
 output(book);
}
async function direct(mode,x){
 const book={soort:x.label,bron:x.bron};
 const {inspect}=await load(mode,book);
 const w=deserialize(x.bytes);
 assert.equal(state(w),x.bron);
 inspect(w,x);
 output(book);
}
if(previous){
 for(const first of [153,154])for(const mode of first===153?[1,3,4,5]:[1,3,4]){
  globalThis.gc?.();
  await natural(mode,first);
 }
}else{
 await natural(0,153);
 assert.deepEqual(moments.map(x=>x.label),['voorstel153','voorstel154','beslissingen','na-eerste']);
 for(const x of moments)for(const mode of variants){
  globalThis.gc?.();
  await direct(mode,x);
 }
 const decisions=moments.find(x=>x.label==='beslissingen');
 for(const id of subjects)for(const mode of variants.filter(x=>x===0||x===1||x===3)){
  globalThis.gc?.();
  await direct(mode,{...decisions,label:'zonder-'+id,intrekken:id});
 }
 moments.length=0;
 for(const first of [153,154])for(const mode of variants.slice(1)){
  globalThis.gc?.();
  await natural(mode,first);
 }
}
