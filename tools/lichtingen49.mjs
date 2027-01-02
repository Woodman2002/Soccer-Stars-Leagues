// Externe proef. Lees uitsluitend de eigen, lokaal gegenereerde controlemappen.
// Jaarafrekeningen hebben geen bieddata. Laat die kolommen dan leeg.
import {createInterface} from 'node:readline';
import {createReadStream,readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createGunzip,gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {data_nations:{LEAGUE}}=await engine();
const [source,out,last]=process.argv.slice(2);
const through=last==null?Infinity:Number(last);
assert.ok(through===Infinity||Number.isInteger(through)&&through>=1);
assert(source&&out,'node tools/lichtingen49.mjs BRONMAP UITVOERMAP [JAREN]');
const file=f=>join(source,f),raw=f=>gunzipSync(readFileSync(file(f)));
const data=(y,stage)=>'season-'+y+'-'+stage+'.json.gz';
let end=0;
while(end<through&&existsSync(file(data(end+1,'players')))&&existsSync(file(data(end+2,'opening'))))end++;
if(last!=null)assert.equal(end,through,'Niet alle gevraagde jaren zijn voltooid');
assert.ok(end,'Volledige jaarrekening én volgende opening nodig');
let build,seed;
const read=(y,key)=>{
 const x=JSON.parse(raw(data(y,key)));
 build??=x.build;seed??=x.seed;
 assert.equal(x.year,y);assert.equal(x.seed,seed);assert.equal(x.build,build);
 return x;
};
const proposals=y=>file('season-'+y+'-events.jsonl.gz');
const observed=y=>existsSync(file('spelers44-'+y+'.jsonl.gz'));
async function freeBids(y){
 const input=createReadStream(proposals(y)),decoded=createGunzip();
 input.on('error',e=>decoded.destroy(e));
 for await(const line of createInterface({input:input.pipe(decoded),crlfDelay:Infinity})){
  if(!line.includes('"free-proposal"'))continue;
  const e=JSON.parse(line);
  if(e.event!=='free-proposal')continue;
  assert.equal(e.year,y);
  const a=players.get(e.player);
  if(!a?.entry||a.entry>y||a.signed<y)continue;
  const signed=a.signDate;
  if(signed&&(signed.year<y||signed.year===y&&signed.day<e.day))continue;
  // held describes deferred consideration. A same-day offer is still an offer.
  a.bids.push({year:y,day:e.day,club:e.club,free:true,due:e.due,immediate:!e.held});
 }
}
const count=(rows,p)=>rows.reduce((n,x)=>n+Number(!!p(x)),0);
const pct=(k,n)=>n?+(100*k/n).toFixed(3):null;
const avg=a=>a.length?+(a.reduce((s,n)=>s+n,0)/a.length).toFixed(3):null;
const years=[],players=new Map(),registries=[],hasLog=[];
const rows=(a,g)=>a.filter(g).map(r=>r.entryRating).filter(Number.isFinite);
function add(r){
 if(!players.has(r.id))players.set(r.id,{id:r.id,bids:[],known:[],interest:[],tests:[],responses:[],routes:[],years:[]});
 return players.get(r.id);
}
function visit(a,y,d,age,rating){
 if(!a.first||y<a.first.year||y===a.first.year&&d<a.first.day)a.first={year:y,day:d,age,rating};
}
function register(y,key,r,t){
 const map=registries[y];
 assert.ok(!map.has(r.id),'dubbele inschrijving '+r.id);
 map.set(r.id,{key,club:t,age:r.age,rating:r.rating});
 if(key==='jeugd'&&(r.entry??r.school?.[1])===y)visit(add(r),y,0,r.age,r.rating);
}
for(let y=1;y<=end+1;y++){
 const s=read(y,'opening');
 years[y]=s.clubs;
 registries[y]=new Map();
 for(const [club,t] of Object.entries(s.clubs))for(const r of t.roster)register(y,'prof',r,club);
 for(const r of s.external42)register(y,r.young42?'jeugd':'extern',r,r.club);
 for(const r of s.academy42)register(y,'jeugd',r,r.club);
 for(const r of s.freeRegistration42)register(y,'vrij',r);
 if(y>end)break;
 const x=read(y,'players');
 for(const r of [...x.rows,...x.external42])if(r.entry){
  const a=add(r);
  a.entry??=r.entry;a.entryRating??=r.entryRating;a.origin??=r.origin;
  a.group??=r.origin?.startsWith('ext')?'extern':'acht landen';
  a.name??=r.name;a.country??=r.nat;
  assert.equal(a.entry,r.entry);assert.equal(a.entryRating,r.entryRating);assert.equal(a.origin,r.origin);
  a.signed??=r.promoted;a.contractClub??=r.graduateClub;a.contractRating??=r.firstContractRating;
  a.firstMatchRating??=r.firstPlayedRating;
  a.years.push({year:y,rating:r.rating,age:r.age,team:r.team,status:r.status,
    official:r.actualClubMinutes??r.minutes??0,estimate:r.estimated||0,starts:r.starts});
  visit(a,y,172,r.age,r.rating);
 }
 hasLog[y]=observed(y)&&existsSync(proposals(y));
 if(!observed(y))continue;
 for(const line of raw('spelers44-'+y+'.jsonl.gz').toString('utf8').trim().split('\n')){
  const [year,day,event,id,t,...values]=JSON.parse(line);
  const a=players.get(event==='debuut'?t:id);
  if(!a||year>y)continue;
  const stamp={year,day,club:t};
  switch(event){
   case 'leerling':{
    const [entry,,,age,rating,,,,,known]=values;
    if(entry===year){
     visit(a,year,day,age,rating);
     if(!a.initialSkills){
      a.initialSkills=values.slice(5,9);
      a.skillDay=day;
      assert.equal(a.initialSkills.length,4);
      assert.equal(Math.round(a.initialSkills.reduce((s,n)=>s+n,0)/4),rating);
     }
    }
    if(known)a.known.push({year,day,known});break;
   }
   case 'bod':if(!values[4])a.bids.push({...stamp,due:values[3]});break;
   case 'antwoord':if(values[0])a.signDate??={year,day,club:values[0]};break;
   case 'vrij contract':a.signDate??={...stamp,free:true};break;
   case 'debuut':a.debutDate??={year,day,club:id};break;
   case 'belang':if(values[0]>0)a.interest.push(stamp);break;
   case 'toets':if(values[5])a.tests.push({...stamp,reason:values[5]});break;
   case 'keuze':a.responses.push({...stamp,reason:values[5],accepted:values[6],score:values[7],minimum:values[8]});break;
   case 'route':a.routes.push({...stamp,open:values[1],status:values[2]});break;
  }
 }
 if(hasLog[y])await freeBids(y);
}
// The first domestic intake is absent from the initial opening. A true
// checkpoint can improve a first sighting, never supply an unobserved bid.
for(const day of [1,2,17]){
 const path='before-1-'+day+'.v8.gz';
 if(!existsSync(file(path)))continue;
 const saved=deserialize(raw(path));assert.equal(saved.build,build);assert.equal(saved.seed,seed);
 const w=saved.w;assert.equal(w.day,day);assert.equal(w.year,1);
 for(const p of [...Object.values(w.teams).flatMap(t=>[...t.roster,...t.intake14?.players||[]]),...w.free,
    ...Object.values(w.globe20.nations).flatMap(n=>n.depth21||[])]){
  const a=players.get(p.id);
  if(a?.entry===1)visit(a,1,day,p.age,Math.round((p.power+p.aim+p.mass+p.stamina)/4));
 }
}
const pupils=[...players.values()].filter(a=>a.entry&&a.entry<=end);
for(const a of pupils){
 a.bids.sort((a,b)=>a.year-b.year||a.day-b.day);
 a.entryDivision=years[a.entry][a.origin]?.division;
 a.schoolCountry=a.group==='extern'?a.origin.slice(3):LEAGUE[years[a.entry][a.origin]?.country];
 assert.ok(a.schoolCountry&&a.country);
 a.foreign=a.schoolCountry!==a.country;
 a.peak=Math.max(a.first.rating,...a.years.map(r=>r.rating),...registries.slice(a.entry).map(g=>g.get(a.id)?.rating??0));
 a.openings=registries.slice(a.entry+1).map((g,j)=>({year:a.entry+1+j,...g.get(a.id)}));
 assert.equal(a.entry,a.first.year);
 a.wentPro=!!a.signed;
 assert.ok(!a.signDate||a.signDate.year===a.signed,a.id+' ondertekening');
}
const groups=[],ages=[];
for(let n=1;n<=end;n++)for(let y=1;y+n<=end+1;y++)for(const group of ['acht landen','extern']){
 const until=y+n,cohort=pupils.filter(a=>a.group===group&&a.entry===y);
 const logged=hasLog.slice(y,until).every(Boolean);
 const bid=a=>a.bids[0]?.year<until,signed=a=>a.signed<until;
 const period=a=>a.years.filter(x=>x.year<until);
 const played=a=>period(a).some(x=>x.official>0);
 const estimateOnly=a=>!played(a)&&period(a).some(x=>x.estimate>0);
 const regular=a=>period(a).some(x=>x.official>0&&x.starts>=5);
 const status=a=>registries[until].get(a.id)?.key;
 const N=cohort.length,offers=logged?count(cohort,bid):null;
 const contracts=count(cohort,signed),minutes=count(cohort,played);
 const retained=count(cohort,a=>signed(a)&&['prof','extern'].includes(status(a)));
 const summary={group,entry:y,followed:n,observedBids:logged,N,offers,offerPct:logged?pct(offers,N):null,
  contracts,contractsPct:pct(contracts,N),minutes,minutesPct:pct(minutes,N),minutesPctSigned:pct(minutes,contracts),
  estimatedOnly:count(cohort,estimateOnly),retained,retainedPct:pct(retained,N),retainedPctSigned:pct(retained,contracts),
  free:count(cohort,a=>status(a)==='vrij'),pupils:count(cohort,a=>status(a)==='jeugd'),absent:count(cohort,a=>!status(a)),
  contractsWithoutBid:logged?count(cohort,a=>signed(a)&&!bid(a)):null,offersUndocumented:logged?null:N,contractsWithoutDay:count(cohort,a=>signed(a)&&!a.signDate),
  playedWithoutDay:count(cohort,a=>played(a)&&!(a.debutDate?.year<until)),entryAbroad:count(cohort,a=>a.foreign)};
 assert.equal(retained+summary.free+summary.pupils+summary.absent,N,'ontbrekende profstatus');
 for(const [key,f] of [['all',()=>true],['signed',signed],['played',played],['regular',regular]]){
  const values=rows(cohort,f);summary[key+'Measured']=values.length;summary[key+'Mean']=avg(values);
 }
 summary.offersViaFree=logged?count(cohort,a=>bid(a)&&a.bids[0].free):null;
 summary.firstOffersWithoutDeadline=logged?count(cohort,a=>bid(a)&&a.bids[0].due==null):null;
 summary.withoutFirstPro=count(cohort,a=>signed(a)&&!Number.isFinite(a.contractRating));
 summary.firstProMean=avg(cohort.filter(signed).map(a=>a.contractRating).filter(Number.isFinite));
 summary.firstObservedMean=avg(cohort.map(a=>a.first.rating).filter(Number.isFinite));
 summary.firstObservedLater=count(cohort,a=>a.first.day>0);
 summary.firstObservedDifferent=count(cohort,a=>a.first.rating!==a.entryRating);
 groups.push(summary);
 for(const subset of Object.values(Object.groupBy(cohort,r=>r.first.day+'/'+r.first.age))){
  const {age,day}=subset[0].first;
  const same=subset.filter(a=>a.years.some(r=>r.year===until-1));
  ages.push({group,entry:y,followed:n,firstDay:day,age,N:subset.length,mean:avg(rows(subset,()=>true)),observed:avg(subset.map(a=>a.first.rating)),
   signed:count(subset,signed),firstPro:avg(subset.filter(signed).map(a=>a.contractRating).filter(Number.isFinite)),
   played:count(subset,played),regular:count(subset,regular),lastKnown:same.length,last:avg(same.map(a=>a.years.find(r=>r.year===until-1).rating))});
 }
}
// The threshold group contains contracted players only. A free agent
// remains a registered person but has left paid employment at the opening.
const paths=[];
for(const grade of [90,93,95]){
 const seen=new Set(),pro=p=>p&&['prof','extern'].includes(p.key),above=p=>pro(p)&&p.rating>=grade;
 for(let y=1;y<=end+1;y++){
  const prior=registries[y-1]??new Map(),current=registries[y];
  let total=count([...prior.values()],above);
  for(const id of new Set([...prior.keys(),...current.keys()])){
   const a=prior.get(id),b=current.get(id);
   if(!above(a)&&!above(b))continue;
   const movement=above(b)?y===1?'start':above(a)?'behoud':seen.has(id)?'terugkeer':pro(a)?'groei':'instroom':pro(b)?'terugval':'vertrek';
   const z=players.get(id);
   paths.push({year:y,grade,id,movement,before:a?.rating,after:b?.rating,from:a?.key,to:b?.key,club:b?.club,
    school:z?.origin,entry:z?.entryRating,signed:z?.contractRating,division:z?.entryDivision});
   if(above(b))seen.add(id);
   total+=Number(!!above(b))-Number(!!above(a));
  }
  assert.equal(total,count([...current.values()],above));
 }
}
mkdirSync(out,{recursive:true});
writeFileSync(join(out,'leerlingen49.jsonl'),pupils.map(a=>JSON.stringify(a)).join('\n')+'\n');
for(const [name,data] of Object.entries({lichtingen49:groups,leeftijden49:ages,top49:paths})){
 if(!data.length)continue;
 const cols=Object.keys(data[0]);
 writeFileSync(join(out,name+'.csv'),[cols.join(';'),...data.map(r=>cols.map(k=>r[k]??'').join(';'))].join('\n')+'\n');
}
console.log(JSON.stringify({seed,build,end,N:pupils.length}));
for(const r of groups)console.log(JSON.stringify(r));
