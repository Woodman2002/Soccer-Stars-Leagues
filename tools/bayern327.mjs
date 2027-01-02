// Volg de autonome wereld tot de inschrijving. Bewaar geen kopieën van saves.
// De gevoeligheidsproeven gebruiken pas na de afloop de toestand vóór akkoord.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {readFileSync as file,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
const [checkpoint,dir]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const read=d=>JSON.parse(gunzipSync(file(dir+'/2-'+d+'.json.gz')));
const build='f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b';
if(checkpoint==='vervolg'){
 const raw=file(process.argv[4]||'docs/meting-3.0/duur327/krap/bayern.json');
 const {source,signed,moves}=JSON.parse(raw);
 const readSeason=name=>{
  const x=JSON.parse(gunzipSync(file(dir+'/'+name+'.json.gz')));
  assert.equal(x.build,build);assert.equal(x.seed,23901);
  return x;
 };
 assert.equal(source.build,build);
 const first=readSeason('season-1-players'),old=readSeason('1-172-slot');
 const owned=first.rows.filter(p=>p.owner==='c68');
 const last=owned.map(p=>{
  const record=old.loans.find(x=>x.id===p.id);
  assert.equal(record.owner,p.owner);assert.equal(record.club,p.team);
  return {id:p.id,name:p.name,club:p.team,goal:record.target,actual:record.minutes,available:record.available,
   potential:p.potential,rating:p.rating};
 });
 const ids=new Set(signed.flatMap(m=>[moves.find(z=>z.to===m.to&&z.day===13).p.id,...m.prior.map(x=>x.id)]));
 const loans=readSeason('2-17').loans.filter(l=>ids.has(l.id)&&['c38','c72'].includes(l.club));
 assert.equal(loans.length,6);assert(loans.every(l=>!l.partner||l.owner!=='c68'));
 const linked=new Map(loans.map(l=>[l.id,l]));
 const day97=readSeason('2-97');
 const exits=day97.settled.filter(([id])=>linked.has(id)).map(([id,e])=>({name:linked.get(id).name,day:e[1],
  owner:e[3],club:e[5],goal:e[6][0],minutes:e[6][1],available:e[6][2],reason:e[6][4],refund:e[6][7]}));
 assert.deepEqual(exits.map(x=>x.day).sort(),[84,86]);
 const days=[17,19,27,41,55,69,83,97].map(day=>{
  const x=readSeason('2-'+day),t=x.clubs.find(t=>t.id==='c68');
  const group=x.loans.filter(l=>linked.has(l.id));
  assert.equal(group.length,day>86?4:6);
  return {day,size:t.size,ready:t.ready,surviving:group.map(l=>[l.name,l.target,l.minutes,l.available])};
 });
 const after=readSeason('season-2-after-window').clubs.c68;
 assert.deepEqual(after.roster.map(x=>x.rating).sort((a,b)=>b-a),moves.at(-1).players);
 const contributions=signed.map(m=>{
  const {a,path}=m.replay,c=m.choice;
  assert(!c.option&&!c.lostDepth&&!c.futureLoss&&!c.send&&c.target<=c.covered);
  const values={opportunity:path.gain*(.36+a.youth*.38),wage:c.share*a.finance*.45,
   development:c.promised*a.youth*.42,return:c.returnValue,home:-c.home*a.now*.35,
   rights:-.12*c.protectionCost,standby:-c.standby};
  const subtotal=Object.values(values).reduce((a,b)=>a+b,0);
  assert(Math.abs(subtotal-m.pact.ownerValue)<1e-10);
  return {name:m.name,values,subtotal,compensation:c.compensation,total:subtotal+c.compensation};
 });
 const finish=readSeason('2-172-slot').loans.filter(l=>ids.has(l.id)).map(l=>
  ({id:l.id,name:l.name,club:l.club,goal:l.target,actual:l.minutes,available:l.available}));
 assert.equal(finish.length,4);
 const selected=readSeason('season-2-players').rows.filter(p=>['pphrvg4-2','p1ygul5m-5'].includes(p.id));
 assert.equal(selected.length,2);
 const returned=selected.map(p=>({id:p.id,name:p.name,minutes:p.actualClubMinutes,away:p.loanMinutes??0}));
 console.log(JSON.stringify({build,hash:digest(raw),last,days,exits,finish,returned,contributions}));
 process.exit(0);
}
const second=process.argv[4],cases=['pbhgsu5-6','pdgyzgo-5'];
const {source,w}=deserialize(gunzipSync(file(checkpoint)));
assert.equal(digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')),build);
assert.equal(source.build,build);
assert.equal(source.node,process.versions.node);
assert.equal(source.seed,23901);
assert(!source.ingreep);
const observe=src=>{
 function hook(mark,code){
  assert.equal(src.split(mark).length,2,mark);
  src=src.replace(mark,code+'\n'+mark);
 }
 hook('const loan=type===\'Huur\'||type===\'Verhuur\';',
  "if(from==='c68'||to==='c68')globalThis.bayern327.move(w,p,from,to,fee,type);");
 hook('const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);',
  "if(t.id==='c68'&&w.day===13||globalThis.bayern327.inspect(w,p))globalThis.bayern327.grade(pact,terms,grade,review,build,answer);");
 hook('return best&&Object.assign(best,L.preference42(w,t,buyer,p,best,answer))',
  "if(t.id==='c68'&&w.day===13)globalThis.bayern327.discuss(w,t,buyer,p,best,review,options);");
 hook('changed.add(t);changed.add(buyer);signed.add(buyer);',
  "if(globalThis.bayern327.inspect(w,p))globalThis.bayern327.first(w,best);if(t.id==='c68'&&w.day===13)globalThis.bayern327.winner(w,best,pending);");
 hook('const reason=preference<0?pathway.reason||p.name+\' vindt de rol en de zekerheid van deze huur te beperkt.\':',
  "if(parent.id==='c68'&&w.day===13)globalThis.bayern327.offer({ownerValue,compensation,valueOfService,quoted,share,option,goal:deal.goal,rights:deal.rights,back,send,standby,protectionCost,protection,promised,returnValue,retained,home,lostDepth,futureLoss,target,covered,preference,tenantValue,trust});");
 return src;
};
const {world_career:C,world_loans:L,world_recruitment:R,world_deals:D,world_emergency:E,
       core_players:Q}=await engine(undefined,undefined,observe);
const id='c68',other=['c38','c72'],ratings=t=>t.roster.map(Q.overall).sort((a,b)=>b-a);
const pick=(x,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,x?.[k]]));
const person=p=>({id:p.id,name:p.name,rating:Q.overall(p),contract:p.contract,weekly:Q.wage(p),
 role:p.mood17?.role,request:p.mood17?.request,injury:p.injuredUntil,suspended:p.suspended20,
 loan:p.loan&&{...pick(p.loan,'owner start end42 fee share option must28'),goal:p.loan.pact27?.goal}});
const moves=[],talks=[],signed=[],stores=[],checks=[],earlier=[];
const grades=new WeakMap();
let offer;
globalThis.bayern327={
 inspect(w,p){return second&&w.day===12&&cases.includes(p.id)},
 first(w,x){
  const {p,t,buyer:b,pact}=x;
  const {report,options,school,held,terms}=grades.get(pact);
  earlier.push({state:structuredClone(w),id:p.id,from:t.id,b:b.id,report:structuredClone(report),
   options,school,held,terms,score:x.score,answer:pick(pact,'goal rights ownerValue preference chance')});
 },
 move(w,p,from,to,fee,type){
  moves.push({day:w.day,p:person(p),from,to,fee,type,players:ratings(w.teams[id]),cash:w.teams[id].cash});
 },
 offer(o){offer=o},
 grade(pact,l,g,r,x,answer){
  grades.set(pact,{choice:offer,terms:pick(l,'share fee option must28 end42'),
   grade:pick(g,'interest score burden loss continuity opportunity work idle overlap extra unfunded roomAfter'),
   penalty:g.timing?.penalty,depth:pick(r.depth,'workload ready42 near42 needSubs pressure wageRoom'),
   scout:{rating:Q.overall(r.report),...pick(r.report,'confidence margin49 potential')},
   report:r.report,options:structuredClone(r.options),school:structuredClone(r.school),held:pick(r,'held heldBids heldPay delayedPay'),slots:r.need.coverPlan,
   answer:pick(answer,'share42 willingness willing credibility42'),
   future:r.future&&pick(r.future,'conviction uncertainty access')});
 },
 discuss(w,t,b,p,x,r,options){
  if(!other.includes(b.id))return;
  talks.push({p:p.name,to:b.name,stage:options?.discussed?'hercontrole':'markt',
   remaining:ratings(t),...pick(r.pathway,'minutesHome minutesAway parentGap needNow benchRisk'),
   score:x?.score,fee:x?.fee});
 },
 winner(w,x,pending){
  const {p,t,buyer:b,pact}=x;
  const {report,options,school,...g}=grades.get(pact);
  const competitors=pending.flat().filter(q=>q.p===p||q.buyer===b).map(q=>[q.p.name,q.buyer.name,q.score,q.player,q.ownerScore]);
  signed.push({day:w.day,to:b.id,...pick(x,'score ownerScore player'),name:p.name,pact,...g,competitors});
  stores.push({state:structuredClone(w),id:p.id,b:b.id,report:structuredClone(report),options,school,share:x.share,option:!!x.option});
 }
};
function check(day){
 const saved=read(day),target=JSON.parse(file(dir+'/2-'+day+'-opslag.json'));
 assert(w.exact&&w.perHalf===20&&!w.owner21?.active&&!w.coach&&w.unemployed20&&w.day===day&&w.year===2&&w.seed===23901);
 assert.equal(saved.build,build);
 assert.equal(saved.clubs.length,272);
 for(const q of saved.clubs){
  const t=w.teams[q.id],all=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
  assert(!D.controls42(w,t));
  assert.deepEqual([t.cash,all.map(x=>x.id),all.filter(p=>E.playable(w,t,p)).length],[q.cash,q.roster,q.ready]);
 }
 assert.deepEqual((w.globe20.transfers||[]).filter(m=>m[0]===w.year&&m[7]==='Huur'),saved.moves);
 const bytes=Buffer.byteLength(JSON.stringify(w));
 assert.equal(bytes,target.bytes);
 assert.equal(saved.games,0);
 assert(!w.fixtures.some(f=>f.sc));
 checks.push({day,clubs:saved.clubs.length,bytes,loans:saved.moves.length});
}
check(0);
await C.advanceInBatches(w,{until:16,stop:false},()=>assert.fail('Er zijn geen wedstrijden vóór dag 17'));
check(17);
assert.equal(signed.length,2);
const traits=['power','aim','mass','stamina'];
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' verschilt van '+b);
function exposure(m,s,mode){
 // Each control starts with the actual contracts, cash, scouting report
 // and player response on this desk. No change reaches the replay.
 const v=structuredClone(s.state),t=v.teams[id],b=v.teams[s.b],p=t.roster.find(q=>q.id===s.id);
 const attributes=(x,changes)=>{for(const key of traits)x[key]=Math.max(1,changes(x,key))};
 const report=structuredClone(s.report);
 const g=t.roster.find(q=>q.name==='Ermir Gjasula');
 if(mode==='zesde 69')attributes(g,()=>69);
 if(mode==='ondergrens')attributes(report,(x,k)=>x[k]-x.margin49);
 if(mode==='bekende techniek')attributes(report,(_,k)=>p[k]);
 if(mode==='verborgen plafond')p.potential=99;
 if(mode==='geen eerdere huurdoelen'){
  for(const x of b.roster)if(x.loan?.pact27)x.loan.pact27.goal=0;
 }
 const r=L.review42(v,t,b,p,report);
 const base=pick(m.pact,'goal rights refund42 cause42 penalty42');
 let policy=null;
 if(mode==='zonder terughaalrecht')policy={...base,rights:0};
 if(mode==='zonder doel')policy={...base,goal:0};
 if(mode==='zonder huursom')policy={...base,fee28:0};
 if(mode==='zonder huursom of recht')policy={...base,fee28:0,rights:0};
 const q=L.offer27(v,t,b,p,s.share,s.option,policy,0,r);
 const a={...offer};
 Object.assign(r,m.held,{options:structuredClone(s.options),school:structuredClone(s.school)});
 const testTerms={...m.terms,fee:policy?.fee28??m.terms.fee};
 const grade=L.tenant42(v,b,p,q,testTerms,r);
 const value=grade.score;
 const returns=t.roster.filter(x=>x!==p&&E.playable(v,t,x)).map(Q.overall).sort((a,b)=>b-a);
 const out={mode,remaining:returns,report:Q.overall(report),...pick(q,'ok reason rights goal preference chance ownerValue'),
  ...pick(r.pathway,'minutesHome minutesAway parentGap needNow benchRisk'),
  ...pick(a,'quoted compensation standby'),net:a.ownerValue+a.compensation,conflict:r.competition.conflict49,
  opportunity:grade.opportunity,tenant:Number.isFinite(value)?value:null};
 if(mode==='feitelijk'){
  m.replay={...pick(q,'ownerValue goal rights preference ok'),path:r.pathway,a:r.a,b:r.b};
  const team=(t)=>{
   const d=R.view14(v,t),n=R.recruitmentNeed(t,d);
   return {players:t.roster.map(person),cash:t.cash,visie:pick(d,'coverDay42 entryReady44 ready42 wageRoom target pressure workload future near42 quality cover returning'),
    nood:D.recoverySale11(v,t),plan:n.coverPlan,raming:R.squad42(v,t,1).five.map(x=>x.name),
    reservelijst:L.onLoan22(v,t).map(person)};
  };
  m.seller=team(t);m.buyer=team(b);
  m.weeks=52*L.remaining42(v,p);
  m.displaced=pick(r.competition,'investment broken conflict49 player largest');
  m.traits={actual:pick(p,traits.join(' ')),estimate:pick(report,traits.join(' '))};
  m.loanMemory=r.mem;
  m.prior=b.roster.filter(x=>x.loan).map(x=>{
   const due=m.terms.end42??x.loan?.end42;
   const until=x.loan?.end42&&due?Math.min(due,x.loan.end42):due;
   const before=R.minutes42(v,b,x,undefined,'now',undefined,until);
   const add=skill=>{
    const temp={...skill,loan:{...m.terms,owner:t.id,year:v.year,start:v.day}};
    b.roster.push(temp);
    const after=R.minutes42(v,b,x,undefined,'now',undefined,until);
    assert(b.roster.pop()===temp);
    return after.minutes;
   };
   return {name:x.name,id:x.id,goal:x.loan.pact27.goal,until,available:before.available*90,
    before:before.minutes,withReport:add(report),withTechnique:add(p)};
  });
 }
 return out;
}
for(const [i,s] of stores.entries()){
 const m=signed[i];
 const modes=['feitelijk','ondergrens','bekende techniek','verborgen plafond','zonder terughaalrecht','zonder doel',
  'zonder huursom','zonder huursom of recht','geen eerdere huurdoelen','zesde 69'];
 m.controls=modes.map(x=>exposure(m,s,x));
 const actual=m.controls[0];
 close(actual.ownerValue,m.pact.ownerValue);close(actual.preference,m.pact.preference);
 close(actual.quoted,m.terms.fee);
 const club=w.teams[s.b],player=club.roster.find(q=>q.id===s.id);
 m.return17={reason:L.eligible27(w,club,player,1),cost:L.settlement42(w,player.loan,1).net};
}
console.log(JSON.stringify({source,checks,moves,talks,signed}));
if(second){
 const current=digest(file(second+'/world/game-worker.js'));
 assert.equal(current,'4727f2572a1111a0e274dee5c4c4a52124612a5efe9e56f7f9d6e34edf8951fb');
 process.env.SSL_SITE=second;
 const next=await engine();
 assert.equal(earlier.length,2);
 const results=earlier.map(s=>{
  const player=s.state.teams[s.from].roster.find(x=>x.id===s.id);
  const prepare=(loans,recruitment,players,mode)=>{
   const v=structuredClone(s.state),owner=v.teams[s.from],club=v.teams[s.b],p=owner.roster.find(x=>x.id===s.id);
   const report=structuredClone(s.report);
   if(mode==='bekende techniek')for(const k of traits)report[k]=p[k];
   if(mode==='verborgen plafond')p.potential=99;
   const r=loans.review42(v,owner,club,p,report);
   const minimum=recruitment.lowerReport49?.(report);
   const claim=loans.offer27(v,owner,club,p,s.terms.share,false,null,0,r);
   if(mode==='zonder marge'){
    r.lowerShare49=r.goalChance49;
    Object.assign(claim,loans.offer27(v,owner,club,p,s.terms.share,false,null,0,r));
   }
   Object.assign(r,s.held,{options:structuredClone(s.options),school:structuredClone(s.school)});
   const terms=structuredClone(s.terms);
   if(claim.penalty42)terms.pact27={penalty42:claim.penalty42};
   const score=loans.tenant42(v,club,p,claim,terms,r);
   const wish=r.goalChance49*(.50+.32*r.a.youth+.12*r.b.risk);
   const estimate=recruitment.minutes42(v,club,report,undefined,'now',undefined,terms.end42);
   return {mode,scout:players.overall(report),minimum:minimum&&players.overall(minimum),
    games:estimate.games,rank5:estimate.firstFive,estimate:estimate.minutes,wish,
    ...pick(r,'goalChance49 lowerShare49'),risk:r.b.risk,youth:r.a.youth,
    ...pick(claim,'ok reason goal rights ownerValue preference chance refund42 cause42 penalty42 minutesHome minutesAway possible'),
    tenant:score.score,unfunded:score.unfunded};
  };
  const old=prepare(L,R,Q,'feitelijk');
  for(const [k,v] of Object.entries(s.answer))close(v,old[k]);
  const variants=['feitelijk','zonder marge','bekende techniek','verborgen plafond'].map(mode=>
   prepare(next.world_loans,next.world_recruitment,next.core_players,mode));
  const row=signed.find(x=>x.to===s.b).prior.find(x=>x.id===s.id);
  return {day:s.state.day,id:s.id,name:player.name,from:s.state.teams[s.from].name,to:s.state.teams[s.b].name,
   actual:Q.overall(player),attributes:pick(player,traits.join(' ')),estimate:pick(s.report,traits.join(' ')),
   ...pick(s.report,'margin49 confidence'),terms:s.terms,observed:s.answer,score:s.score,old,variants,nextDay:row};
 });
 writeFileSync(process.argv[5],JSON.stringify({build,current,checks,results})+'\n');
}
