// Derive all metrics from immutable observations. Never import or rerun a career.
import {createReadStream,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createGunzip,gunzipSync} from 'node:zlib';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {core_random:{hash,random},talent29:Y}=await engine();
const src=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.44/data';
mkdirSync(out,{recursive:true});
let duration=0;
while(duration<10&&existsSync(join(src,'after-'+(duration+1)+'.v8')))duration++;
assert(duration>0,'Een volledige jaargrens is vereist');
let build,worldSeed;
const input=(year,stage)=>{
 const x=JSON.parse(gunzipSync(readFileSync(join(src,'season-'+year+'-'+stage+'.json.gz'))));
 build??=x.build;
 assert.equal(x.build,build);assert.equal(x.year,year);worldSeed??=x.seed;assert.ok(Number.isInteger(worldSeed));assert.equal(x.seed,worldSeed);
 return x;
};
async function* records(file,filter){
 const stream=createReadStream(join(src,file)).pipe(createGunzip());
 for await(const line of createInterface({input:stream,crlfDelay:Infinity}))if(line&&(!filter||line.includes(filter)))yield JSON.parse(line);
}
const fmt=x=>x==null?'':typeof x==='number'?String(+x.toFixed(5)).replace('.',','):String(x);
const q=x=>'"'+fmt(x).replaceAll('"','""')+'"';
function csv(name,h,rows){
 const header=h.split('|');
 const file=join(out,'spelers44-'+name+'.csv');
 const body=[header,...rows].map(r=>{assert.equal(r.length,header.length,name);return r.map(q).join(';')});
 writeFileSync(file,'\uFEFF'+body.join('\r\n')+'\r\n');
}
const text=[],say=(...s)=>text.push(...s,'');
const table=(header,rows)=>{
 const h=header.split('|');
 const draw=r=>'| '+r.map(x=>fmt(x)||'—').join(' | ')+' |';
 say(draw(h),draw(h.map(()=>'---')),...rows.map(r=>{assert.equal(h.length,r.length,header);return draw(r)}));
};
const sum=xs=>xs.reduce((a,b)=>a+b,0),avg=xs=>xs.length?sum(xs)/xs.length:null;
const n=(xs,f)=>xs.reduce((s,x)=>s+Number(!!f(x)),0);
const pct=(k,m)=>m?100*k/m:null;
const fraction=(k,m)=>m?k+' ('+fmt(+pct(k,m).toFixed(1))+'%)':'—';
const yearDay=(y,d)=>'S'+y+' d'+d;
const statuses=['club','extern','vrij'],pro=p=>p&&statuses.includes(p.status),job=p=>p&&['club','extern'].includes(p.status);
const ageBands=[0,21,24,28,32,36],band=(x,cuts)=>cuts.findLast(a=>a<=x);
const skills=['kracht','precisie','massa','conditie'];
const life=new Map(),registries=[null],orgs={},names={},years=[];
const get=id=>{if(!life.has(id))life.set(id,{id,jobs:[],routes:[],bids:[],agent:[],reviews:[],known:[],development:[]});return life.get(id)};
const bucket=(m,key,row)=>{if(!m.has(key))m.set(key,[]);m.get(key).push(row)};
const country=[],results=[],flows=[],moves=[],parts=[],external=[],border=[],timeline=[],outsideFree=[];
const entryRaw=new Map(),growth=new Map(),estimated=new Map(),schools=[],activity=[],quality=[];
// The first log contains both S1 d1 and S1 d172 draws, followed by
// S2 d0 abroad. Each intake starts at index 20 (domestic) or 0
// (external), independently of other cohorts in the same log file.
const arrivals=new Map(),openingPupils=new Map(),matchedDraws=new Set();
function draw(club,cohort,education,raw,year,day,reconstructed=false){
 const key=club+'/'+cohort,abroad=club.startsWith('ext');
 assert(Number.isFinite(raw)&&Number.isFinite(education),key+' ongeldige invoer');
 assert(Number.isInteger(cohort)&&cohort>=0&&cohort<=duration);
 const index=arrivals.get(key)||0;
 arrivals.set(key,index+1);
 const seed=hash(abroad?[worldSeed,cohort+1,club,index,'instroom'].join('/'):[worldSeed,cohort,club,20+index,'youth'].join('/'));
 const address=key+'/'+seed;
 assert(!entryRaw.has(address),address+' dubbele trekking');
 entryRaw.set(address,{raw,education,cohort,club,year,day,index,reconstructed});
}
function verifyDraw(id,school,year,level,initial){
 const seed=parseInt(id.split('-')[0].slice(1),36),key=school+'/'+(year-1)+'/'+seed;
 const obs=entryRaw.get(key);
 assert(obs&&obs.club===school&&obs.cohort+1===year,id+' ontbrekende trekking '+key);
 assert(!matchedDraws.has(key),id+' hergebruikte trekking '+key);
 const r=random(hash(seed+'/vaardigheden')),scale=6+14*r();
 const offsets=skills.map(()=>scale*(r()+r()-1));
 const means=offsets.map(v=>obs.raw+v-avg(offsets));
 const rounded=means.map(x=>Math.max(1,Math.min(99,Math.round(x))));
 if(initial)assert.deepEqual(initial,rounded,id+' eerste attributen');
 assert.equal(Math.round(avg(rounded)),level,id+' eerste rating');
 matchedDraws.add(key);
 return {obs,means,rounded};
}
for(let y=1;y<=duration+1;y++){
 const s=input(y,'opening'),pool=new Map();
 const add=(p,status,club,rank)=>{
  assert(!pool.has(p.id),'Dubbele inschrijving '+p.id);
  const a=get(p.id);a.name??=p.name;a.nat??=p.nat;
  pool.set(p.id,{id:p.id,age:p.age,level:p.rating,rank,status,club,years:p.contract,prior:p.previous?.club,why:p.previous?.exit42});
 };
 for(const [id,t] of Object.entries(s.clubs)){
  orgs[id]=t.name;
  t.roster.sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id,'en')).forEach((p,i)=>add(p,'club',id,i+1));
 }
 s.external42.forEach(p=>add(p,p.young42?'externe jeugd':'extern',p.club));
 s.academy42.forEach(p=>add(p,'jeugd',p.club));s.freeRegistration42.forEach(p=>add(p,'vrij'));
 // The opening already includes newly generated pupils except at the
 // playable schools in S1. Separate new intakes from returning pupils.
 for(const p of [...s.academy42,...s.external42.filter(p=>p.young42)]){
  if((p.entry??p.school?.[1])!==y)continue;
  assert(!openingPupils.has(p.id),p.id+' dubbele instroom bij opening');
  openingPupils.set(p.id,{club:p.club,year:y,level:p.rating});
 }
 registries.push(pool);
 years.push({y,eco:s.externalEconomy42});
 for(const t of s.externalEconomy42){
  // Opening external intake was already present when observation began.
  if(y!==1)continue;
  const r=random(hash([worldSeed,t.id,1,'opleiding buitenland'].join('/')));
  const cap=t.reach*(.5+r());
  for(let wait=-Math.log(1-r());wait<cap;wait-=Math.log(1-r())){
   const raw=Y.entry42({seed:worldSeed},t.id,0,t.education,r);
   draw(t.id,0,t.education,raw,1,0,true);
  }
 }
}
for(let year=1;year<=duration;year++){
 const x=input(year,'players'),start=registries[year],end=registries[year+1];
 const players=[...x.rows,...x.external42],byId=new Map(players.map(p=>[p.id,p]));
 assert.equal(players.length,byId.size);
 for(const p of players){
  const a=get(p.id);a.name??=p.name;a.nat??=p.nat;
  if(p.entry){
   a.school??=p.origin;a.year??=p.entry;a.level??=p.entryRating;
   a.contractYear??=p.promoted;a.contractClub??=p.graduateClub;a.contractLevel??=p.firstContractRating;
   a.ownGame||=p.playedForAcademy;
  }
  a.jobs.push({year,age:p.age,team:p.team,played:p.actualClubMinutes??p.minutes??0,starts:p.starts,days:p.work?.[2],intl:p.intl||0,injuries:p.injuries||[]});
 }
 const games=new Map(),used=new Map(),beforeClose=new Map(),signs=[],lastCamp=new Map(),national=[],seenCodes=new Set();
 const regMap=new Map();
 for await(const [y,d,key,...row] of records('spelers44-'+year+'.jsonl.gz')){
  const [id,t,...rest]=row;
  const a=['leerling','bod','agent','keuze','belang','antwoord','vrij contract','toets','einde','route','groei'].includes(key)?get(id):null;
  switch(key){
   case 'instroom':{
    assert(id.startsWith('ext')?t===year&&y===year+1&&d===0:
     y===year&&(t===year&&d===172||year===1&&t===0&&d===1),id+' onverwachte instroomdatum '+yearDay(y,d));
    draw(id,t,rest[0],rest[1],y,d);break;
   }
   case 'leerling':{
    const [cohort,name,nat,age,level,...values]=rest;
    a.year??=cohort;a.name??=name;a.school??=t;a.nat??=nat;
    if(y===cohort&&!a.firstSeen){a.firstSeen=[y,d];a.entryAge=age;a.initial=values.slice(0,4);a.observed=level}
    if(values[4])a.known.push([y,d,values[4]]);
    break;
   }
   case 'bod':if(!rest[4])a.bids.push([y,d,t,'opleiding',rest[1],rest[2],rest[3],rest[5]]);break;
   case 'agent':a.agent.push([y,d]);break;
   case 'belang':case 'toets':case 'keuze':a.reviews.push([y,d,t,key,...rest]);break;
   case 'antwoord':if(rest[0])a.contractDate??=[y,d,rest[0],'opleiding'];break;
   case 'vrij contract':a.contractDate??=[y,d,t,'vrij'];break;
   case 'debuut':get(t).debut??=[y,d,id,...rest];break;
   case 'route':a.routes.push([y,d,t,...rest]);if(rest[2]==='outside')a.exit=[y,d,'ander werk vanuit opleiding',rest[0],t];break;
   case 'einde':a.exit=[y,d,rest[2]?'ander werk vanuit vrije markt':'pensioen',rest[1],t,rest[3],rest[4]];break;
   case 'groei':{
    const [club,base,trained,extra,work,previous,tests,measured,attrs,delta,profile,minutes,intl,estimate]=rest;
    if(!attrs||!delta)break;
    const origin=base||attrs.map((v,j)=>v-delta[j]);
    const level=Math.round(sum(origin)/4),activity=(minutes||0)+(intl||0)+(estimate||0);
    const player=byId.get(id);
    const row={year:y,id,age:t,club,base:origin,level,activity,delta,profile,attrs,minutes,intl,estimate};
    growth.set(y+'/'+id,row);a.development.push(row);
    for(let j=0;j<4;j++)parts.push([y,id,t,level,activity,skills[j],origin[j],player?.aptitude?.[j],
     Math.sqrt(Math.max(0,1-(origin[j]/99)**2)),extra?.[j],work?.[2],trained?.[j],previous?.[j],
     measured?tests[j]/measured:null,attrs[j],delta[j],profile]);
    break;
   }
   case 'afloop':beforeClose.set(id,{cash:t,receipts:rest[0],reach:rest[1],education:rest[2],people:rest[3]});break;
   case 'kans extern':{
    const [minutes,observed]=rest;
    assert.ok(minutes>0&&minutes<=90+1e-8);
    if(!estimated.has(id))estimated.set(id,new Map());
    const hired=estimated.get(id),prior=hired.get(t)||0;
    const chance=1-(1-prior)*(1-minutes/90);
    assert.ok(Math.abs(observed-chance)<1e-8,t+' doorstroom');
    hired.set(t,chance);
    activity.push([y,d,id,t,minutes,prior,observed]);break;
   }
   case 'opleiding extern':{
    const [close,receipts,payroll,fee,scouts,proceeds,reach,education,graduates,use,trials,lost,teaching=0]=rest;
    const start=beforeClose.get(id),next=years[y].eco.find(a=>a.id===id);
    assert.deepEqual([next.last.opening,next.last.closing,next.reach,next.education],[t,close,reach,education]);
    const total=sum([...(estimated.get(id)?.values()||[])]);
    assert.ok(Math.abs(use-total)<1e-8&&use<=graduates+1e-8,id+' geschatte doorstroom');
    assert.equal(next.last.teaching??0,teaching,id+' opleidingskosten');
    assert.ok(Math.abs(t+receipts-payroll-teaching-fee-scouts+proceeds-close)<.002,id+' kas');
    const net=+(close-t).toFixed(3);
    const capacity=Math.min(net,close);
    for(const delta of [reach-start.reach,education-start.education])
     assert.ok(capacity===0?delta===0:capacity*delta>=0,id+' opleiding');
    schools.push([y,id,t,close,net,receipts,payroll,fee,scouts,proceeds,start.reach,reach,start.education,education,
     graduates,use,(use+.5)/(graduates+1),trials,lost,teaching]);break;
   }
   case 'vrij extern':outsideFree.push([y,d,id,t,...rest]);break;
   case 'tekent':signs.push({year:y,day:d,id,team:t,renew:rest[0],nat:rest[1],wage:rest[2],years:rest[3],fee:rest[4],free:rest[5],school:rest[6]});break;
   case 'plaatsing':case 'opening':case 'kamp':{
    const [calls,opponents]=rest;
    if(key==='opening'&&regMap.has(d+'/'+id)){
     const prior=regMap.get(d+'/'+id);
     assert.deepEqual(t.filter(p=>!p[2]),prior.fresh);
     assert.deepEqual(opponents,prior.agenda);break;
    }
    const fresh=t.filter(p=>!p[2]),available=new Set(fresh.map(p=>p[0]));
    assert.equal(new Set(calls).size,calls.length);
    assert.ok(calls.every(pid=>available.has(pid)),yearDay(y,d)+' ongeldige oproep '+id);
    const prior=lastCamp.get(id);
    const continuing=key==='kamp'&&prior?.d===d-1&&prior.d>0;
    const changes=continuing?calls.filter(p=>!prior.calls.includes(p)):[];
    const lost=continuing?prior.calls.filter(p=>!calls.includes(p)):[];
    if(key==='kamp')lastCamp.set(id,{d,calls});
    else if(key==='opening'){
     for(const [pid,,,passport] of t){
      assert(!seenCodes.has(pid));seenCodes.add(pid);get(pid).nat??=passport??id.slice(1);
     }
    }
    const row={y,d,id,agenda:opponents,key,calls,fresh,lost,changes,excluded:t.filter(p=>p[2]),start:!continuing};
    national.push(row);if(key!=='plaatsing')regMap.set(d+'/'+id,row);
    break;
   }
   case 'interland':bucket(used,id+'/'+t,rest);break;
   case 'score':games.set(id,[y,d,...row]);break;
  }
 }
 for await(const e of records('season-'+year+'-events.jsonl.gz','"event":"free-proposal"')){
  const a=life.get(e.player);
  if(a?.year&&(!a.contractDate||e.year<a.contractDate[0]||e.year===a.contractDate[0]&&e.day<=a.contractDate[1]))
   a.bids.push([e.year,e.day,e.club,'vrij',e.weekly,e.years,e.due]);
 }
 assert.equal(seenCodes.size,start.size);
 for(const r of national)nationRow(r,used);
 for(const [match,[y,d,,h,a,sc,winner,reason,code,group,stage,forfeit]] of games){
  const row=side=>regMap.get(d+'/'+side);
  const f=row(h),g=row(a);
  assert(f&&g,'Ontbrekende selectie '+match);
  const sides=[h,a].map(id=>(used.get(match+'/'+id)||[]).filter(v=>v[2]>0).map(v=>v[0]));
  const short=f.calls.length<5||g.calls.length<5;
  assert.equal(!!forfeit,short,match);
  if(short)assert.equal(sides.flat().length,0);
  results.push([y,d,match,code,group,stage,h,a,f.fresh.length,g.fresh.length,f.calls.length,g.calls.length,
   sides[0].length,sides[1].length,sc.join('–'),winner,!!forfeit,reason]);
 }
 for(const f of x.externalFlows42){
  const startP=start.get(f.id),endP=end.get(f.id);
  border.push([year,f.day,f.id,get(f.id).nat,f.from,f.to,f.loan,f.share,f.price*1000,f.weekly*1000,
   startP?.status,startP?.club,endP?.status,endP?.club,f.loan&&f.from===endP?.club]);
 }
 const old=[...start.values()].filter(p=>p.status==='extern'),next=[...end.values()].filter(p=>p.status==='extern');
 for(const id of new Set(old.concat(next).map(x=>x.id))){
  const p=start.get(id),q=end.get(id),a=get(id),was=p?.status==='extern',now=q?.status==='extern';
  const direct=x.externalFlows42.filter(f=>f.id===id);
  const statusBefore=p?.status||a.school&&'nieuwe leerling',statusAfter=q?.status||a.exit?.[2];
  const change=was&&now?p.club===q.club?'gebleven':'extern gewisseld':was?'uit':'in';
  const mark={year,id,nat:a.nat,from:p?.club,to:q?.club,was,now,statusBefore,statusAfter,change};
  flows.push(mark);
  moves.push([year,id,a.name,a.nat,a.school,statusBefore,p?.club,statusAfter,q?.club,change,
   direct.map(f=>f.day+' '+f.from+'→'+f.to+(f.loan?' huur':' koop')).join(' / '),p?.prior,q?.why,a.contractYear===year]);
 }
 for(const t of years[year-1].eco){
  const c=beforeClose.get(t.id),oldHere=old.filter(p=>p.club===t.id),nextHere=next.filter(p=>p.club===t.id);
  const remains=n(oldHere,p=>end.get(p.id)?.club===t.id&&end.get(p.id).status==='extern');
  const arrivals=nextHere.length-remains,outgoing=oldHere.length-remains;
  assert.equal(oldHere.length+arrivals-outgoing,nextHere.length);
  const renewals=signs.filter(s=>s.team===t.id&&s.renew);
  const direct=x.externalFlows42.filter(f=>f.from===t.id||f.to===t.id);
  const classes=players.filter(p=>p.entry===year&&p.origin===t.id);
  external.push([year,t.id,oldHere.length,remains,arrivals,outgoing,nextHere.length,
   n(c?.people||[],p=>p[1]===1&&!p[2]),renewals.length,renewals.map(s=>s.id+' d'+s.day).join(' / '),
   n(oldHere,p=>end.get(p.id)?.status==='vrij'),n(oldHere,p=>get(p.id).exit?.[0]===year),
   n(nextHere,p=>start.get(p.id)?.status==='vrij'),n(nextHere,p=>get(p.id).contractYear===year),
   n(direct,f=>f.to===t.id&&f.loan),n(direct,f=>f.from===t.id&&f.loan),t.cash,t.receipts,c?.cash,t.reach,t.education,
   classes.length,n(classes,p=>p.entryRating>=70),n(classes,p=>p.entryRating>=90),n(classes,p=>p.promoted===year)]);
 }
 for(const s of signs)timeline.push([s.year,s.day,s.id,s.team,s.nat,s.renew,s.wage,s.years,s.fee,s.free,s.school]);
}
function nationRow(r,used){
  const appearances=r.key==='kamp'?r.agenda.flatMap(([match])=>used.get(match+'/'+r.id)||[]).filter(a=>a[2]>0):[];
  assert.ok(appearances.every(([id])=>r.calls.includes(id)));
  const codes=r.agenda.map(x=>x[3]).filter(Boolean);
  country.push([r.y,r.d,r.id,r.key!=='kamp'?r.key:r.start?'oproep':'kamp',r.fresh.length,r.calls.length,appearances.length,
   ...['club','extern','vrij','jeugd','jeugd extern'].map(k=>n(r.fresh,x=>x[1]===k)),r.excluded.map(p=>p[0]+' '+p[2]).join(' '),
   r.lost.join(' '),r.changes.join(' '),r.calls.join(' '),r.fresh.map(p=>p[0]).join(' '),appearances.map(p=>p[0]+' '+fmt(p[2])).join(' / '),
   [...new Set(codes)].join(' / '),r.agenda.map(x=>x[2]).join(' '),r.agenda.map(x=>x[0]+' d'+x[1]).join(' / ')]);
 }
// The last opening is an actual registration snapshot, with no later camp.
const finalCodes=new Set(),finalCountries=new Set();
for await(const [y,d,key,id,pool,calls,agenda] of records('spelers44-'+(duration+1)+'.jsonl.gz','"opening"')){
 if(key!=='opening'||y!==duration+1||finalCountries.has(id))continue;
 assert.equal(d,0);
 finalCountries.add(id);
 for(const [pid] of pool){
  assert.ok(registries[y].has(pid)&&!finalCodes.has(pid));finalCodes.add(pid);
 }
 nationRow({y,d,id,agenda,key,calls,fresh:pool.filter(p=>!p[2]),lost:[],changes:[],excluded:pool.filter(p=>p[2])});
}
assert.equal(finalCodes.size,registries.at(-1).size);
const people=[...life.values()],last=registries.at(-1),first=registries[1];
const pupils=people.filter(p=>p.year&&p.year<=duration);
const status=(a,point=duration+1)=>registries[point]?.get(a.id)?.status||(a.exit&&a.exit[0]<point?a.exit[2]:'onbekend');
const origin=a=>a.school?.startsWith('ext')?'extern':'acht landen';
const decisions=[],classes=[],paths=[],gifts=[],openings=[],employers=[],exits=[];
const label=(t)=>orgs[t]||t;
const worldRows=[],tops=[];
for(const a of pupils){
 a.bids.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const start=a.firstSeen,contract=a.contractDate,firstBid=a.bids[0],debut=a.debut;
 const active=a.jobs.filter(j=>j.played>0);
 const totalDays=sum(a.jobs.map(j=>j.days||0));
 const route=a.routes.map(([year,day,t,age,open,decision])=>yearDay(year,day)+' '+decision+' ('+age+')').join(' / ');
 paths.push([a.id,a.name,a.nat,a.school,origin(a),a.year,start?.[1],a.entryAge,a.level,a.observed,
  firstBid?.[0],firstBid?.[1],firstBid?.[2],firstBid?.[3],firstBid?.[6],a.contractYear,contract?.[1],a.contractClub,contract?.[3],
  a.contractLevel,active[0]?.year,debut?.[1],debut?.[2],debut?.[3],debut?.[4],!!a.ownGame,totalDays,route,status(a)]);
 const birth=openingPupils.get(a.id);
 if(a.year>1||origin(a)==='extern'){
  assert.deepEqual(birth,{club:a.school,year:a.year,level:a.level},a.id+' eerste registratie bij opening');
  openingPupils.delete(a.id);
 }
 const {obs,means,rounded}=verifyDraw(a.id,a.school,a.year,a.level,a.initial);
 gifts.push([a.year,a.id,a.school,a.level,obs.education,obs.raw,...means,...rounded,
  n(means,v=>v>=98.5&&v<99.5),n(means,v=>v>=99.5),n(rounded,v=>v===99),
  obs.reconstructed?'reconstructie':'waarnemer',obs.year,obs.day,obs.index+1,!!a.initial]);
 if(a.level>=70){
  const desks=new Set([a.school,...a.known.flatMap(x=>x[2]),...a.bids.map(x=>x[2]),...a.reviews.map(x=>x[2])]);
  for(const id of desks){
   const b=a.bids.filter(x=>x[2]===id),r=a.reviews.filter(x=>x[2]===id);
   const fit=r.filter(x=>x[3]==='belang'),positive=fit.filter(x=>x[4]>0);
   const check=r.filter(x=>x[3]==='toets'),choice=r.filter(x=>x[3]==='keuze');
   const known=a.known.filter(x=>x[2].includes(id));
   const reasons=Object.entries(Object.groupBy(check.filter(x=>x[9]),x=>x[9])).map(([k,v])=>v.length+' × '+k).join(' / ');
   decisions.push([a.id,a.name,a.level,a.year,a.school,id,label(id),known.map(x=>yearDay(...x)).join(' / '),
    a.agent.map(x=>yearDay(...x)).join(' / '),fit.length,positive.length,fit.length?Math.max(...fit.map(x=>x[4])):null,
    check.length,reasons,b.length,b.map(x=>yearDay(...x)+' → d'+(x[6]??x[1])+' · '+fmt(1000*x[4])+' euro/wk'+(x[7]==null?'':' · tekengeld '+fmt(x[7]*1000)+' euro')).join(' / '),
    choice.map(x=>yearDay(...x)+' '+(x[9]||(x[10]?'akkoord':'geweigerd'))+' · score '+fmt(x[11])+' grens '+fmt(x[12])).join(' / '),
    a.contractClub,a.contractYear,status(a),route]);
  }
 }
}
for(const a of people.filter(a=>a.exit)){
 const [year,day,why,age,employer,injuries,free]=a.exit;
 const jobs=a.jobs.filter(x=>x.year<=year),max=jobs.at(-1);
 exits.push([year,day,a.id,a.name,a.nat,a.school,a.year,a.entryAge,a.contractYear,a.contractClub,age,why,employer,
  injuries,free,max?.age,max?.injuries.map(x=>x[1]).join(' / '),sum(jobs.map(x=>x.played)),!!registries[year+1]?.has(a.id)]);
}
for(let y=1;y<=duration+1;y++){
 const pool=[...registries[y].values()],pros=pool.filter(pro),clubs=pool.filter(p=>p.status==='club');
 const top=pros.toSorted((a,b)=>b.level-a.level||a.id.localeCompare(b.id,'en'));
 const same=p=>get(p.id).jobs.find(q=>q.year===y);
 worldRows.push([y,pros.length,...[85,90,93,95].map(k=>n(pros,p=>p.level>=k)),avg(top.slice(0,10).map(p=>p.level)),
  avg(top.slice(0,50).map(p=>p.level)),clubs.length,n(clubs,p=>p.age<21),avg(clubs.filter(p=>p.rank<=5).map(p=>p.age)),
  avg(clubs.filter(p=>p.rank>5).map(p=>p.age)),n(pros,p=>p.status==='extern'),n(pros,p=>p.status==='vrij')]);
 for(const level of [0,70,75,80,85,90,93,95]){
  const members=pros.filter(p=>p.level>=level),end=registries[y+1];
  const reviews=members.map(p=>growth.get(y+'/'+p.id)).filter(Boolean);
  const unemployed=members.filter(p=>p.status==='vrij');
  const sameFree=unemployed.filter(p=>end?.get(p.id)?.status==='vrij');
  const noClub=reviews.filter(r=>!r.minutes);
  quality.push([y,level,members.length,pct(members.length,pros.length),
   n(members,p=>p.status==='club'),n(members,p=>p.status==='extern'),unemployed.length,
   n(members,p=>p.age<21),n(members,p=>get(p.id).year!=null),avg(members.map(p=>p.age)),
   avg(members.slice().sort((a,b)=>a.level-b.level).slice(Math.floor((members.length-1)/2),Math.floor(members.length/2)+1).map(p=>p.level)),
   ...(end?[reviews.length,members.length-reviews.length,noClub.length,n(noClub,p=>p.estimate>0),
    n(noClub,p=>!p.estimate),n(reviews,r=>!r.activity),sameFree.length,n(unemployed,p=>job(end.get(p.id)))]:Array(8).fill(null))]);
 }
 for(const b of ageBands){
  const c=clubs.filter(p=>band(p.age,ageBands)===b),slices=c.map(same).filter(Boolean);
  const leaving=exits.filter(x=>x[0]===y&&band(x[10],ageBands)===b);
  openings.push([y,b,c.length,n(c,p=>p.rank<=5),n(c,p=>p.rank>5),avg(c.map(p=>p.years)),
   y<=duration?n(slices,p=>p.starts>0):null,y<=duration?n(slices,p=>p.played>0&&!p.starts):null,y<=duration?n(slices,p=>!p.played):null,
   y<=duration?n(pupils,a=>a.debut?.[0]===y&&band(a.debut[3],ageBands)===b):null,
   y<=duration?n(leaving,r=>r[11]==='pensioen'):null,y<=duration?n(leaving,r=>r[11]!=='pensioen'):null]);
 }
 for(const level of [90,93,95]){
  const old=registries[y-1]||new Map();
  const current=registries[y];
  const high=p=>pro(p)&&p.level>=level;
  for(const id of new Set([...old.keys(),...current.keys()])){
   const a=get(id),before=old.get(id),after=current.get(id);
   if(!high(before)&&!high(after))continue;
   const earlier=registries.slice(1,y-1).some(x=>high(x.get(id)));
   const action=y===1?'start':high(after)?high(before)?'behoud':earlier?'terugkeer':pro(before)?'eigen groei':'instroom':pro(after)?'terugval':'vertrek';
   tops.push([y,level,id,a.name,action,before?.level,after?.level,a.year,a.level,a.contractLevel,a.debut?.[4],a.school,after?.club,status(a,y)]);
  }
 }
 if(y>duration)break;
}
for(const group of ['acht landen','extern']){
 for(let elapsed=1;elapsed<=duration;elapsed++)for(let y=1;y+elapsed<=duration+1;y++){
  const asOf=y+elapsed,cohort=pupils.filter(p=>origin(p)===group&&p.year===y);
  const N=cohort.length,signatures=cohort.filter(p=>p.contractYear<asOf);
  const interest=cohort.filter(p=>p.bids[0]?.[0]<asOf);
  const withMinutes=cohort.filter(p=>p.jobs.some(j=>j.year<asOf&&j.played>0));
  const retained=signatures.filter(a=>job(registries[asOf].get(a.id)));
  const own=signatures.filter(a=>a.contractClub===a.school);
  const inTraining=n(cohort,p=>['jeugd','externe jeugd'].includes(status(p,asOf)));
  const days=cohort.map(a=>sum(a.jobs.filter(j=>j.year<asOf).map(j=>j.days||0)));
  const initial=[...registries[y].values()],later=[...registries[asOf].values()];
  const domestic=p=>p.status===(group==='extern'?'extern':'club');
  const posts=n(initial,domestic),expiring=n(initial,p=>domestic(p)&&p.years===1);
  classes.push([group,y,elapsed,N,interest.length,pct(interest.length,N),signatures.length,pct(signatures.length,N),
   withMinutes.length,pct(withMinutes.length,N),retained.length,pct(retained.length,N),pct(retained.length,signatures.length),
   own.length,n(own,p=>p.debut?.[0]<asOf&&p.debut[2]===p.school),
   n(cohort,a=>status(a,asOf)==='vrij'),inTraining,n(cohort,a=>a.exit?.[0]<asOf),
   n(signatures,p=>!p.bids.length||p.bids[0][0]>=asOf),n(signatures,p=>!p.contractDate),
   n(withMinutes,p=>!p.debut),n(cohort,p=>!p.firstSeen),avg(cohort.filter(p=>p.entryAge).map(p=>p.entryAge)),
   avg(days),posts,expiring,n(later,domestic),n(initial,p=>p.status==='vrij'),n(signatures,a=>a.contractDate?.[3]==='vrij')]);
 }
}
for(let y=1;y<=duration;y++)for(const code of new Set(country.filter(x=>x[0]===y).map(x=>x[2]))){
 const rows=flows.filter(x=>x.year===y&&x.nat===code.slice(1));
 const begin=n(rows,x=>x.was),finish=n(rows,x=>x.now),inflow=n(rows,x=>!x.was),outflow=n(rows,x=>!x.now);
 assert.equal(begin+inflow-outflow,finish);
 employers.push([y,code,begin,inflow,outflow,finish,n(rows,x=>x.change==='extern gewisseld'),n(rows,x=>x.statusBefore==='vrij'),n(rows,x=>x.statusAfter==='vrij')]);
}
csv('opleiding','speler|naam|land|opleider|groep|lichting|dag eerste meting|leeftijd|niveau opleiding|niveau eerste meting|eerste bod jaar|dag bod|bieder|soort|deadline|contractjaar|dag contract|eerste club|route|niveau contract|minuten jaar|dag debuut|club debuut|leeftijd debuut|niveau debuut|inzet bij opleider|gewogen trainingsdagen|opleidingskeuzes|eindstatus',paths);
csv('beslissers','speler|naam|eerste niveau|lichting|opleider|werkgever|naam werkgever|bekend op peildagen|zaakwaarnemer actief|beoordelingen|positief|hoogste score|haalbaarheidstoetsen|beletsel|biedingen|datum deadline loon|antwoorden|eerste werkgever|contractjaar|eindstatus|keuzes op jaargrens',decisions);
csv('lichtingen','groep|lichting|jaren|totaal|aanbod|% aanbod van cohort|contract|% contract van cohort|minuten|% minuten van cohort|baan over|% baan van cohort|% baan van contracten|bij opleider|debuut bij opleider|vrij|in opleiding|vertrokken|contract zonder datum bod|contract zonder dag|minuten zonder debuutdatum|aanmelding zonder meting|gem leeftijd|gem gewogen dagen|banen begin|laatste contractjaar|banen einde|vrije concurrenten begin|contract via vrije markt',classes);
csv('uitstroom','jaar|dag|speler|naam|land|opleider|lichting|bij aanmelding|contractjaar|werkgever|leeftijd|soort|club uitstroom|ernstig letsel ooit|vrije jaren|leeftijd voor sluiting|duur diagnoses dit seizoen|clubminuten|nog actief',exits);
csv('leeftijd','opening|leeftijd vanaf|clubspelers|beste vijf|overige|gem contract|basis dit jaar|alleen ingevallen|geen inzet|debuten uit opleiding|pensioen wereldwijd|ander werk wereldwijd',openings);
csv('kwaliteit','opening|grens vanaf|prof en vrij|% van allen|acht landen|extern|vrij|onder 21|uit gevolgde lichting|gem leeftijd|mediaan rating|beoordeeld|beoordeling ontbreekt|geen officiële clubminuten|daarvan wel externe raming|daarvan geen externe raming|geen activiteit inclusief interlands|vrij op beide openingen|vrij naar baan',quality);
csv('wereld','opening|prof en vrij|85+|90+|93+|95+|beste 10|beste 50|acht landen|U21|leeftijd beste vijf|leeftijd overige|extern|vrij',worldRows);
csv('grenzen','opening|grens|id|naam|route|vorige score|nieuwe score|lichting|opleiding|contract|debuut|opleider|club|status',tops);
// Newly generated pupils at the last opening have observed draws and a
// registration but no completed year. Check them without adding a cohort.
for(const [id,p] of openingPupils){
 assert.equal(p.year,duration+1,id+' niet gevolgde eerdere instroom');
 verifyDraw(id,p.club,p.year,p.level);
}
assert.equal(gifts.length,pupils.length,'ontbrekende leerling');
assert.equal(matchedDraws.size,entryRaw.size,'ongekoppelde trekkingen');
csv('instroom','lichting|id|opleider|rating|opleiding|basis|ruw kracht|ruw precisie|ruw massa|ruw conditie|kracht|precisie|massa|conditie|afgerond op 99|afgekapt op 99|99 totaal|bron basis|jaar trekking|dag trekking|volgnummer bij opleider in lichting|eerste kenmerken waargenomen',gifts);
csv('ontwikkeling','jaar|speler|leeftijd|niveau|activiteit|eigenschap|begin|aanleg|ruimtefactor|extra|gewogen oefendagen|voor jaarafrekening|eerdere uitdaging|gemeten uitdaging|eind|verschil|eindprofiel',parts);
assert.equal(schools.length,years.slice(0,-1).reduce((n,r)=>n+r.eco.length,0),'buitenlandse schoolrekeningen');
csv('schoolbudget','jaar|werkgever|begin k€|eind k€|netto k€|ontvangsten|loon|transfers en premies|scouting|overige opbrengst|begin bereik|eind bereik|begin opleiding|eind opleiding|eigen promoties cumulatief|verwachte debutanten cumulatief|doorstroomraming|contract na vrije route cumulatief|elders getekend cumulatief|opleidingskosten k€',schools);
csv('schoolkansen','jaar|dag|werkgever|id|minutenraming|eerder geschatte kans|bijgewerkte kans',activity);
csv('extern','jaar|werkgever|begin|gebleven|toegevoegd|uitgestroomd|eind|gelijktijdige afloop|verlengd|momenten|naar vrij|gestopt|uit vrij|eerste contract|huur in|huur uit|kas in k€|inkomsten in k€|kas voor afrekening in k€|bereik|opleiding|instroom|70+|90+|direct contract',external);
csv('paspoort','jaar|land|extern begin|instroom|uitstroom|extern eind|andere externe werkgever|uit vrij|naar vrij',employers);
csv('bewegingen','jaar|id|naam|land|opleiding|van status|van|naar status|naar|overgang|directe bewegingen|eerdere club|reden|eerste contract',moves);
csv('contracten-extern','jaar|dag|id|werkgever|land|verlenging|loon k€|jaren|premie k€|vrij sinds|opleiding',timeline);
csv('vrij-extern','jaar|dag|speler|vorige werkgever|werkgever|vrij sinds seizoen|weekloon k€|jaren|premie k€|voorcontract|paspoort|opleiding',outsideFree);
csv('grensverkeer','jaar|dag|speler|land|van|naar|huur|loonaandeel|prijs euro|loon euro|status opening|plaats opening|status volgende opening|plaats volgende opening|terug bij verhuurder op volgende opening',border);
csv('landen','jaar|dag|land|moment|beschikbaar|opgeroepen|ingezet|club|extern|vrij|jeugd|jeugd extern|niet inzetbaar|afgevallen|vervangers|oproepen|beschikbare spelers|daadwerkelijke minuten|toernooi|tegenstander|duel met speeldag',country);
csv('interlands','jaar|dag|duel|toernooi|groep|fase|thuis|uit|beschikbaar thuis|beschikbaar uit|oproep thuis|oproep uit|inzet thuis|inzet uit|score|winnaar|reglementair|reden',results);
// Compare skills on overlapping support. Keep exact age and use 5-point
// bands for both overall and the individual attribute, with like usage.
// Each four-skill cell gets the same weight for every skill. Specialists
// have at least three points over the next skill and an eight-point span.
const cells=new Map(),paired=[];
for(const r of growth.values()){
 const sorted=r.base.slice().sort((a,b)=>b-a);
 for(let j=0;j<4;j++){
  const specialist=r.base[j]===sorted[0]&&sorted[0]-sorted[1]>=3&&sorted[0]-sorted[3]>=8;
  const key=[r.age,band(r.activity,[0,1,450,900,1350]),Math.floor(r.level/5)*5,Math.floor(r.base[j]/5)*5,specialist].join('/');
  if(!cells.has(key))cells.set(key,skills.map(()=>[]));
  cells.get(key)[j].push(r.delta[j]);
 }
}
for(const [key,groups] of cells){
 const weight=Math.min(...groups.map(a=>a.length));if(!weight)continue;
 paired.push([...key.split('/'),weight,...groups.map(g=>g.length),...groups.map(avg)]);
}
csv('vergelijking','leeftijd|inzet vanaf|rating vanaf|eigenschap vanaf|specialisme|gewicht|n kracht|n precisie|n massa|n conditie|groei kracht|groei precisie|groei massa|groei conditie',paired);
const compare=g=>{
 const weight=sum(g.map(x=>x[5]));
 return [weight,...skills.map((_,j)=>weight?sum(g.map(x=>x[5]*x[10+j]))/weight:null)];
};
const weighted=[['alle',...compare(paired)],['specialisten',...compare(paired.filter(x=>x[4]==='true'))],
 ['jonger dan 25',...compare(paired.filter(x=>+x[0]<25))],['25 t/m 30',...compare(paired.filter(x=>+x[0]>=25&&+x[0]<=30))],
 ['ouder dan 30',...compare(paired.filter(x=>+x[0]>30))]];
say('# Spelers en landen in '+readFileSync(new URL('../VERSION',import.meta.url),'utf8').trim(),
 'Startwaarde '+worldSeed+', '+duration+' afgesloten seizoenen en '+(duration+1)+' openingen. De berekening leest de dagwaarnemingen, de registraties en de jaarafrekeningen. Elke code komt per opening één keer voor. Alle CSV-bestanden in dit hoofdstuk beginnen met `spelers44-`. Een lege cel staat voor een ontbrekende of niet toepasselijke meting.',
 '## Beroepsmarkt, leeftijd en uitstroom');
table('Opening|Prof en vrij|85+|90+|93+|95+|Top 10|Top 50|Club|U21|Beste vijf jr|Overige jr|Extern|Vrij',worldRows);
say('De kwaliteitsgroepen overlappen. `kwaliteit.csv` geeft per grens ook de vrije spelers, twee opeenvolgende vrije registraties, betaalde banen na een vrije registratie en ontbrekende beoordelingen. Iemand die op twee openingen vrij was kan daar tussendoor hebben gewerkt. Geen clubinzet betekent hier nul officiële clubminuten én geen geraamde buitenlandse activiteit in het daaropvolgende seizoen. Een interland is geen clubminuut. De slotopening heeft geen vervolgjaar.');
table('S|Mediaan|70+|75+|80+|85–89|80+ vrij|80+ beide vrij|80+ beoordeeld|80+ geen clubinzet',
 worldRows.map(([year])=>{
  const at=k=>quality.find(r=>r[0]===year&&r[1]===k);
  const high=at(80);
  return [year,at(0)[10],at(70)[2],at(75)[2],high[2],at(85)[2]-at(90)[2],high[6],high[17],high[11],high[15]];
 }));
const pension=exits.filter(x=>x[11]==='pensioen'),early=pension.filter(x=>x[6]);
const unfinished=pupils.filter(a=>!a.exit);
say('De beste vijf zijn de vijf hoogst gewaardeerde spelers per speelbare club inclusief wachtkamers. In `leeftijd.csv` staan daarnaast de werkelijke basisplaatsen, invalbeurten en debuten in het volgende speeljaar. Bij een overstap blijft het leeftijdsvak van de openingsdag staan. Pensioen en ander werk worden naar leeftijd bij vertrek geteld.',
 'Van de '+pension.length+' geregistreerde pensioneringen komen er '+early.length+' uit gevolgde jeugdlichtingen. De '+unfinished.length+' van '+pupils.length+' leerlingen die nog in het personenregister staan, hebben een onvolledig waargenomen loopbaan. Bij de beginprofs ontbreekt het stuk vóór de start. Van alle vertrekkers kwamen er '+n(exits,x=>x[18])+' tegelijk voor in de volgende actieve registratie. Uitstroom, vrije status en einde opleiding zijn gescheiden in `uitstroom.csv` en `opleiding.csv`.');
if(early.length)table('Naam|Aangemeld|Vertrek|Leeftijd|Ernstig letsel ooit|Vrije jaren|Clubminuten',
 early.map(x=>[x[3],x[6],yearDay(x[0],x[1]),x[10],x[13]||0,x[14]||0,x[17]]));
say('Een eerdere diagnose is geen bewijs van pensionering door letsel. De beslissing gebruikt ook leeftijd, slijtage, conditie, speeltijd en werkzekerheid.',
 '## Van jeugdplaats naar werkgever',
 'Elke rij volgt een volledige lichting tot dezelfde jaargrens. Bod, contract, positieve officiële clubminuten en baan op de einddatum zijn gedeeld door alle leerlingen uit die lichting. Het eerste aanbod omvat ook de gewone vrije markt. Een buitenlandse inzetraming geldt alleen als leerervaring. Een baan op de einddatum kan bij een andere werkgever zijn. Zie `lichtingen.csv` voor alle tussenliggende meetduren, alternatieve noemers, ontbrekende datums en leeftijd en `opleiding.csv` voor elke afzonderlijke route.');
const matched=classes.filter(r=>r[2]===Math.min(5,duration));
table('Markt|Lichting|N|Aanbod|Contract|Minuten|Baan behouden|Oefendagen|Banen begin|Afloop|Vrij begin',
 matched.map(r=>[r[0],r[1],r[3],...[4,6,8,10].map(i=>fraction(r[i],r[3])),r[23],r[24],r[25],r[27]]));
const domestic=pupils.filter(a=>origin(a)==='acht landen'),hired=domestic.filter(a=>a.contractYear);
const no=pupils.filter(a=>a.level>=70&&!a.contractYear);
const openingContracts=pupils.filter(a=>a.contractYear);
for(const a of openingContracts)if(a.contractDate){
 assert.equal(a.contractYear,a.contractDate[0],a.id+' contractjaar');
 assert.equal(a.contractClub,a.contractDate[2],a.id+' eerste werkgever');
}
const replies=pupils.filter(a=>a.bids.some(([y,d])=>a.reviews.some(x=>x[3]==='keuze'&&!x[9]&&x[10]===false&&x[0]===y&&x[1]<d&&d-x[1]<7)));
say('Afloop is het aantal contracten met één resterend jaar bij de aanmelding. Vrij begin is de wereldwijde vrije groep inclusief eerdere leerlingen. Oefendagen tellen naar de feitelijke toegang tot training. Het gaat om de hele meetduur, inclusief dagen na ondertekening.',
 'Eerste contracten bij de opleidingen in de acht landen '+hired.length+', waarvan '+n(hired,a=>a.contractClub===a.school)+' bij de opleider en '+n(hired,a=>a.ownGame)+' met geregistreerde inzet voor die opleider. Over beide groepen tekenden '+n(openingContracts,a=>a.contractDate?.[3]==='vrij')+' via de vrije markt. Bij '+n(openingContracts,a=>!a.bids.length)+' contracten ontbreekt de datum van een waargenomen aanbieding en bij '+n(openingContracts,a=>!a.contractDate)+' de dag van ondertekening. Bij '+n(pupils,a=>a.jobs.some(j=>j.played>0)&&!a.debut)+' dossiers met officiële minuten ontbreekt de debuutdatum.',
 'Binnen zes dagen na afwijzing van ten minste één persoonlijk pakket werd bij '+replies.length+' verschillende leerlingen een nieuw aanbod geregistreerd. Dit kan ook een ander voorstel van dezelfde werkgever zijn. Die telling beschrijft beslissingen en meet geen causaal effect tegenover een andere loopbaan.',
 'Van de '+no.length+' jongeren vanaf 70 zonder getekend contract hadden '+n(no,a=>a.bids.length)+' een waargenomen voorstel. Er staan nog '+n(no,a=>status(a).includes('jeugd'))+' in opleiding en '+n(no,a=>status(a)==='vrij')+' vrij geregistreerd. Van hen hebben '+n(no,a=>a.exit)+' het register verlaten. `beslissers.csv` geeft per werkgever bereik op d0, 1, 26, 164 en 172, werkelijk uitgevoerde beoordelingen, voorbehouden bij het budget, antwoord en deadline. Een ontbrekende beoordeling bewijst geen weigering. De scoregrens bij een antwoord is één van de voorwaarden, naast bijvoorbeeld het persoonlijk minimumloon.');
const examples=no.toSorted((a,b)=>b.level-a.level).slice(0,4);
for(const a of [...examples]){
 const other=pupils.filter(x=>x.year===a.year&&x.entryAge===a.entryAge&&x.contractYear).sort((x,y)=>Math.abs(x.level-a.level)-Math.abs(y.level-a.level))[0];
 if(other&&!examples.includes(other))examples.push(other);
}
if(examples.length)table('Naam|Jaar|Leeftijd|Sterkte|Opleiding|Positief bevonden|Voorstellen|Eerste baan|Eindstatus',
 examples.map(a=>[a.name,a.year,a.entryAge,a.level,label(a.school),new Set(a.reviews.filter(r=>r[3]==='belang'&&r[4]>0).map(r=>r[2])).size,a.bids.length,label(a.contractClub),status(a)]));
say('## Uitzonderlijke waarden en ontwikkeling',
 'De waarden in `instroom.csv` volgen de ongeronde individuele invoer door de vier eigenschappen heen. Bij de '+n(gifts,r=>r[17]==='reconstructie')+' externe leerlingen van de eerste opening ontbreken de oorspronkelijke ongeronde trekkingen omdat zij al in de wereld stonden toen de waarneming begon. Hun invoer is gereconstrueerd uit de oorspronkelijke toevalsreeks en de opgeslagen opleidingskwaliteit. De overige '+n(gifts,r=>r[17]==='waarnemer')+' trekkingen zijn rechtstreeks waargenomen. De bron, datum en positie binnen de lichting staan per persoon in het bestand. De registratie op de slotopening telt nog '+openingPupils.size+' nieuwe leerlingen met gecontroleerde instroomrating en zonder gevolgd seizoen. Zij tellen hieronder niet mee. Bij '+gifts.length+' van '+pupils.length+' gevolgde instromers is de eerste rating gecontroleerd en bij '+n(gifts,r=>r[21])+' ook elk van de vier eerste eigenschappen. Van hun '+(4*gifts.length)+' eigenschappen werden er '+sum(gifts.map(r=>r[14]))+' normaal op 99 afgerond en '+sum(gifts.map(r=>r[15]))+' na afronding boven 99 begrensd. Er begonnen '+n(gifts,r=>r[3]===99)+' personen op 99 en '+n(gifts,r=>r[3]>=90)+' op minstens 90.',
 'De openingsgroep bevat alle profs en vrije spelers inclusief degenen die nog geen contract hadden. `grenzen.csv` scheidt per persoon behoud, eerste instroom, eigen groei, terugkeer, terugval en vertrek. Het huidige aantal is geen maat voor de kwaliteit van alle toekomstige opvolgers.');
const endTop=[...last.values()].filter(p=>pro(p)&&p.level>=95);
table('Grens|Start|Instroom|Eigen groei|Terugkeer|Terugval|Vertrek|Slot|Nieuwe jeugd ooit|Daarvan lager begonnen',
 [90,93,95].map(k=>{
  const g=tops.filter(r=>r[1]===k);
  const c=new Set(g.filter(r=>r[7]&&r[6]>=k).map(r=>r[2]));
  return [k,...['start','instroom','eigen groei','terugkeer','terugval','vertrek'].map(tag=>n(g,r=>r[4]===tag)),n(g,r=>r[0]===duration+1&&r[6]>=k),c.size,n([...c],id=>get(id).level<k)];
 }));
if(endTop.length)table('Naam|Start|Opleiding|Eerste contract|Debuut|Eind|Club',
 endTop.map(p=>{const a=get(p.id);return [a.name,first.get(a.id)?.level,a.level,a.contractLevel,a.debut?.[4],p.level,label(p.club)]}));
say('De gepaarde vergelijking gebruikt exact dezelfde leeftijd, vijfpuntsvakken voor beginrating en beginkenmerk en dezelfde inzetklasse. De grenzen voor inzet zijn 0, 1, 450, 900 en 1.350 minuten inclusief geschatte buitenlandse inzet. Een specialist heeft zijn sterkste eigenschap minstens drie punten boven de tweede en minstens acht boven de zwakste. Binnen elk vak krijgt ieder kenmerk hetzelfde gewicht, gelijk aan het kleinste aantal metingen van de vier. Vakken zonder volledige overlap dragen niets bij. Het gewicht is per kenmerk. De afzonderlijke waarnemingen staan in `ontwikkeling.csv`, de gewichten en celgemiddelden in `vergelijking.csv`.');
table('Vergelijking|Gewicht|Schotkracht|Precisie|Massa|Conditie',weighted);
say('Het jaarmodel laat technische leersnelheid langzamer afnemen en geeft precisie een hogere opbrengst van wedstrijden. Cumulatieve belasting en leeftijd tellen zwaarder bij schotkracht en conditie. Extra sessies vervangen gewone oefentijd op hetzelfde kenmerk. De correctie houdt geen rekening met elk verschil in aanleg, diagnose of begeleiding.',
 '## Buitenlandse werkgevers',
 'De tabel telt per jaar de openingsregistraties in het buitenland. Toegevoegd en uit gelden over alle externe werkgevers samen. Een verhuizing tussen twee externe clubs telt bij beide werkgevers en verandert dat totaal niet. Afloop gaat over contracten op het moment van afrekenen, na terugkeer uit huur. Verlengd betreft geregistreerde verlengingen. In `extern.csv` staan de onderliggende werkgeversgegevens en in `paspoort.csv` de nationaliteiten. `bewegingen.csv` en `grensverkeer.csv` koppelen transacties aan beide openingen. Ook een vrije tussenperiode tussen twee peildata wordt apart zichtbaar bij een nieuwe ondertekening in `vrij-extern.csv`. Een directe aankomst via een voorcontract kan daarbij administratief een vrij ogenblik hebben zonder dat de speler opnieuw op de open markt kwam.');
const totals=Array.from({length:duration},(_,i)=>{
 const period=flows.filter(x=>x.year===i+1),t=external.filter(x=>x[0]===i+1);
 const col=j=>sum(t.map(row=>row[j]));
 const row=[i+1,n(period,x=>x.was),n(period,x=>!x.was),n(period,x=>!x.now),n(period,x=>x.now),
  n(period,x=>x.statusBefore==='vrij'),n(period,x=>x.statusAfter==='vrij'),col(7),col(8),col(21),n(t,r=>r[18]<0)];
 assert.equal(row[1]+row[2]-row[3],row[4]);
 return row;
});
table('S|Begin|Toegevoegd|Uit|Slot|Uit vrij|Naar vrij|Afloop|Verlengd|Instroom jeugd|Kas negatief',totals);
say('Voor elke externe werkgever sluit `schoolbudget.csv` aan op de rekening van dat jaar en op de volgende opening. Een kasoverschot kan het opleidingsbereik vergroten en uitputting kan het verkleinen. Onderwijs en bereik reageren op de afgesloten rekening, met een kleinere relatieve reactie bij een groter netwerk. `schoolkansen.csv` bevat per eigen doorgestroomde leerling uitsluitend een inschatting van de kans op gebruik door de opleider. De kans op nog geen inzet wordt bij elke toegewezen speeldatum vermenigvuldigd met het aandeel dat hij niet speelt. Er is geen officiële wedstrijd geboekt.');
table('S|Scholen|Resultaat positief|Kas negatief|Bereik groter|Bereik kleiner|Eigen contracten cumulatief|Geraamde debutanten cumulatief',
 totals.map(([year])=>{
  const g=schools.filter(r=>r[0]===year);
  return [year,g.length,n(g,r=>r[4]>0),n(g,r=>r[3]<0),n(g,r=>r[11]>r[10]),n(g,r=>r[11]<r[10]),sum(g.map(r=>r[14])),sum(g.map(r=>r[15]))];
 }));
const destinations=side=>border.filter(r=>r[side].startsWith('ext')&&!r[side===4?5:4].startsWith('ext'));
table('Directe route|Aantal|Waarvan huur|Speler terug bij verhuurder op volgende opening',[['Naar acht landen',destinations(4)],['Naar externe clubs',destinations(5)]].map(([label,g])=>[label,g.length,n(g,r=>r[6]),n(g,r=>r[14])]));
say('De speler kan na een geldige terugkeer vóór de volgende opening een andere werkgever krijgen of stoppen. De externe school gebruikt hetzelfde instroommodel met eigen opleidingskwaliteit en bereik. Uit '+n(pupils,a=>origin(a)==='extern')+' leerlingen kwamen '+n(pupils,a=>origin(a)==='extern'&&a.contractYear)+' eerste contracten. De nieuwe externe lichtingen bevatten '+n(pupils,a=>origin(a)==='extern'&&a.level>=90)+' spelers vanaf 90.',
 '## Internationale inzetbaarheid',
 'De voorronde wordt bij de seizoensopening getrokken. Toernooi en land bepalen de toegang. Een klein spelersbestand sluit een land niet vooraf uit. Bij het WK doen alle aangesloten landen mee aan de groepsronde. De eerste oproep en elke vervanging gebruiken de dan beschikbare geregistreerde personen. `landen.csv` geeft hun codes en de telling per herkomst, met blessure of schorsing, afvallers, aanvullingen en daadwerkelijke minuten. `interlands.csv` koppelt die gegevens aan tegenstanders, groep en uitslag. Bij plaatsing in de volgende ronde of een beslissingsduel geldt de stand ná de wedstrijd. De inschrijving daarvoor is op dat moment nog geen nieuwe oproep. Nul inzet staat bij nul officiële minuten, ook bij reglementaire uitslagen.');
const metrics=[];
for(let i=1;i<=duration+1;i++){
 const c=country.filter(r=>r[0]===i),at=c.filter(r=>r[3]==='opening'),call=c.filter(r=>r[3]==='oproep'),r=results.filter(a=>a[0]===i);
 metrics.push([i,at.length,n(at,x=>x[4]<9),n(at,x=>x[4]<5),
  ...(i>duration?Array(5).fill(null):[call.length,n(call,x=>x[4]<5),sum(c.map(x=>x[14]?x[14].split(' ').length:0)),r.length,n(r,x=>x[16])])]);
}
table('S|Landen|Opening onder 9|Onder 5|Oproepen|Onder 5|Vervangers|Duels|Reglementair',metrics);
const vulnerable=country.filter(r=>r[3]==='opening'&&r[4]<9);
const relevant=[...new Set(['nNCL','nJOR','nPER',...vulnerable.map(r=>r[2]),...results.filter(r=>r[16]).flatMap(r=>[r[6],r[7]])])];
table('Land|Openingen onder 9|Onder 5|Minimaal beschikbaar op speeldag|Duels|Reglementair',
 relevant.map(id=>{
  const c=country.filter(r=>r[2]===id&&r[3]==='opening'),r=results.filter(a=>[a[6],a[7]].includes(id));
  return [id,n(c,x=>x[4]<9),n(c,x=>x[4]<5),r.length?Math.min(...r.map(x=>x[x[6]===id?8:9])):null,r.length,n(r,x=>x[16])];
 }));
const wk=results.filter(r=>r[3]==='Wereldkampioenschap'&&([r[6],r[7]].includes('nNCL')||r[16]));
if(wk.length)table('S|Dag|Thuis|Uit|Beschikbaar|Selectie|Ingezet|Uitslag|Reglementair',wk.map(r=>[r[0],r[1],r[6],r[7],r[8]+' / '+r[9],r[10]+' / '+r[11],r[12]+' / '+r[13],r[14],r[16]]));
say('De groepsuitslag telt in de stand. Een partij zonder volledig vijftal kan dus punten en doelsaldo van de tegenstander veranderen. Vóór een definitieve kwalificatie worden groepsplaatsen en vervolgens gelijke posities over groepen vergeleken. Hieruit volgt geen garantie op vijf beschikbare spelers. Voor de gevolgen per wedstrijd zijn alleen werkelijke uitslagen meegenomen.');
writeFileSync(join(out,'spelers44.md'),text.join('\n')+'\n');
console.log(JSON.stringify({duration,build,people:people.length,pupils:pupils.length,decisions:decisions.length,growth:growth.size,gifts:gifts.length,exits:exits.length,early:early.length,metrics}));
