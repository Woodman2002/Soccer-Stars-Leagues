// Meet uitsluitend vertrouwde lokale uitvoer van de vrije loopbaan. Geen spelcode uitvoeren.
import {readFileSync as file,writeFileSync as write,existsSync as exists,renameSync,mkdirSync,readdirSync,statSync} from 'node:fs';
import {gunzipSync as unpack,gzipSync as pack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {execFileSync} from 'node:child_process';

const series=process.env.SSL_KOOP_REEKS||'definitief';
assert(['definitief','slot336','slot337','slot338','slot339','slot340','slot341','slot342','slot343'].includes(series));
const current=series!=='definitief';
const engine=current?process.env.SSL_KOOP_BUILD:
 'dc51b0a8fe78963fa1510424fb2ef1d75de035af49df4d80fd7a4ab0fe04a5bc';
assert.match(engine,/^[0-9a-f]{64}$/);
const base=fileURLToPath(new URL('../docs/meting-3.0/duur327/koopmeting/',import.meta.url));
const root=current?join(base,series):base;
const runs=series==='slot336'?{slot336:[23901,1]}:series==='slot337'?{slot337:[23901,2],zonder337:[23901,2]}:
 series==='slot338'?{slot338:[23901,1]}:
 series==='slot339'?{slot339:[23901,2],zonder339:[23901,2]}:
 series==='slot343'?{slot343:[23901,10],zonder343:[23901,2],vrij717:[717,2],vrij8921:[8921,2]}:
 series==='slot342'?{slot342:[23901,10],zonder342:[23901,2],vrij717:[717,2],vrij8921:[8921,2]}:
 series==='slot341'?{slot341:[23901,10],zonder341:[23901,2],vrij717:[717,2],vrij8921:[8921,2]}:
 current?{slot340:[23901,10],zonder340:[23901,2],vrij717:[717,2],vrij8921:[8921,2]}:
 {definitief:[23901,2],zondercontact:[23901,2]};
const hash=x=>createHash('sha256').update(x).digest('hex');
const unpacked=f=>JSON.parse(unpack(file(f)));
const key=l=>[l.id,l.club,l.owner,l.start,l.option??null];
function source(meta,name){
 assert.equal(meta.build,engine);
 assert.equal(meta.seed,runs[name][0]);
 assert.equal(meta.ingreep??null,['zondercontact','zonder337','zonder339','zonder340','zonder341','zonder342','zonder343'].includes(name)?'zonder-partners':null);
}
function save(f,data){
 mkdirSync(root,{recursive:true});
 if(exists(f)){assert.deepEqual(unpacked(f),data);return}
 write(f+'.nieuw',pack(JSON.stringify(data)));
 renameSync(f+'.nieuw',f);
}
function capture(dir,name,year,day){
 const path=join(root,name+'-'+year+'-'+day+'.json.gz');
 if(exists(path))return true;
 const state=join(dir,'laatste.v8.gz');
 if(!exists(state))return false;
 const raw=file(state),{w,source:meta}=deserialize(unpack(raw));
 if(w.year!==year||w.day!==day)return false;
 source(meta,name);
 assert.equal(w.seed,meta.seed);
 assert(w.unemployed20&&!w.owner21?.active&&!w.coach&&w.perHalf===20&&w.exact);
 const measurements=unpacked(join(dir,year+'-'+day+(w.finished?'-slot':'')+'.json.gz'));
 source(measurements,name);
 assert.equal(measurements.year,year);
 assert.equal(measurements.day,day);
 const actual=[];
 for(const t of Object.values(w.teams))for(const p of t.roster){
  const l=p.loan;
  if(!l)continue;
  assert.equal(l.year,year);
  assert(!l.purchase42&&!l.must28||l.option>0);
  actual.push({id:p.id,club:t.id,owner:l.owner,start:l.start,option:l.option??null,
   must:!!l.must28,purchase:l.purchase42||null});
 }
 assert.deepEqual(actual.map(key),measurements.loans.map(key));
 const priced=actual.filter(l=>l.option!=null);
 save(path,{name,year,day,build:meta.build,seed:w.seed,source:hash(raw),loans:actual.length,priced});
 console.log(name,year,day,actual.length,'huur',priced.length,'koopbedrag',priced.filter(l=>l.purchase||l.must).length,'plicht');
 return true;
}

const archive=name=>resolve('../scratch/controle327',name);
const target=(name,y,d)=>join(root,name+'-'+y+'-'+d+'.json.gz');
const latest=dir=>{
 let best=[0,-1];
 for(const p of readdirSync(dir)){
  const m=/^(\d+)-(\d+)-opslag\.json$/.exec(p);
  if(!m)continue;
  const [y,d]=m.slice(1).map(Number);
  if(y>best[0]||y===best[0]&&d>best[1])best=[y,d];
 }
 return best;
};
async function watch(names){
 console.log('Waarnemer',process.pid,names.join(', '));
 const last=new Map(),errors=new Set(),done=new Set();
 const marker=join(root,'stop');
 while(!exists(marker)&&done.size<names.length){
  for(const name of names){
   if(done.has(name))continue;
   const dir=archive(name),state=join(dir,'laatste.v8.gz');
   if(!exists(state))continue;
   const v=statSync(state).mtimeMs;
   if(last.get(name)===v)continue;
   const [y,d]=latest(dir);
   if(y>runs[name][1]){done.add(name);continue}
   if(y<1)continue;
   try{
    // Geef de hele spelwereld en decompressiebuffers na één meting terug aan het systeem.
    if(!exists(target(name,y,d)))execFileSync(process.execPath,
      [fileURLToPath(import.meta.url),'--moment',name],{stdio:['ignore','inherit','inherit']});
    if(exists(target(name,y,d)))last.set(name,v);
   }catch(error){
    const tag=name+'/'+y+'/'+d;
    if(!errors.has(tag))console.error(tag,error.message.slice(0,320));
    errors.add(tag);
    last.set(name,v);
   }
   await delay(50);
  }
  await delay(1000);
 }
 console.log('Meting beëindigd',Array.from(errors));
}

function classify(l){
 assert(Number.isSafeInteger(l.option)&&l.option>=0);
 const x=l.purchase;
 if(!x&&!l.must)return {vorm:'optie',trigger:'',duels:0,depot:0,vooruit:0,later:0};
 assert(l.option>0);
 const trigger=x?.trigger??'date';
 assert(['games','date','promotion','europe','title'].includes(trigger));
 if(trigger==='games')assert(Number.isSafeInteger(x.games)&&x.games>=1);
 assert.equal(l.must,trigger==='date'||!!x?.met);
 const depot=x?.deposit??l.option,vooruit=x?.advance??0,later=x?.later??0;
 assert([depot,vooruit,later].every(n=>Number.isSafeInteger(n)&&n>=0));
 assert(depot+vooruit+later<=l.option);
 return {vorm:trigger==='date'?'vast':'voorwaardelijk',trigger,duels:x?.games||0,depot:depot*1000,vooruit:vooruit*1000,later:later*1000};
}
const id=l=>JSON.stringify([l.id,l.club,l.owner,l.start]);
function measure(name,y,days){
 const records=new Map(),observed=[],indirect=[],moves=new Map();
 let priced=0,active=0;
 for(const d of days){
  const q=unpacked(join(archive(name),y+'-'+d+(d===172?'-slot':'')+'.json.gz'));
  source(q,name);
  assert(q.year===y&&q.day===d);
  const own=new Map(q.clubs.map(t=>[t.id,t.name]));
  const seen=new Set();
  for(const [year,start,player,person,owner,club,,type] of q.moves){
   if(!own.has(club))continue;
   assert(year===y&&type==='Huur');
   const r={id:player,club,owner,start};
   assert(!seen.has(id(r)),'Dubbel contract op één dag');
   seen.add(id(r));
   moves.set(id(r),r);
  }
  const f=target(name,y,d);
  let live;
  if(exists(f)){
   const r=unpacked(f);
   assert(r.name===name&&r.build===engine&&r.year===y&&r.day===d&&r.seed===q.seed);
   assert.equal(r.loans,q.loans.length);
   assert.deepEqual(r.priced.map(key),q.loans.filter(l=>l.option!=null).map(key));
   live=new Map(r.priced.map(l=>[id(l),l]));
   observed.push(d);
  }else indirect.push(d);
  for(const l of q.loans){
   const code=id(l),current=records.get(code);
   if(current){
    assert.equal(current.koopprijs,(l.option??0)*1000);
    assert.equal(current.prijsbekend,l.option!=null);
   }
   const r=current??{...moves.get(code),id:l.id,club:l.club,owner:l.owner,start:l.start,
    speler:l.name,huurder:own.get(l.club),verhuurder:own.get(l.owner)??l.owner,
    prijsbekend:l.option!=null,koopprijs:(l.option??0)*1000,
    vorm:l.option==null?'zonder':'onbekend',eerste:d};
   if(l.option!=null&&live){
    const detail=live.get(code);
    const terms=classify(detail);
    if(r.direct!=null)for(const [k,v] of Object.entries(terms))assert.equal(r[k],v);
    Object.assign(r,terms);
    r.direct??=d;
    if(detail.purchase?.met)r.gehaald??=d;
   }
   r.laatste=d;
   records.set(code,r);
  }
  active=q.loans.length;
  priced=q.loans.filter(r=>r.option!=null).length;
 }
 for(const [key,r] of moves)if(!records.has(key))records.set(key,{...r,vorm:'onbekend'});
 const list=[...records.values()];
 function count(match){
  const rows=list.filter(match);
  return [rows.length,new Set(rows.map(r=>r.club)).size];
 }
 const amounts=['depot','vooruit','later'];
 const counts=Object.fromEntries(['alle','zonder','optie','voorwaardelijk','vast','onbekend',...amounts]
  .map(k=>[k,count(r=>k==='alle'||k===r.vorm||amounts.includes(k)&&r[k]>0)]));
 assert.equal(counts.alle[0],['zonder','optie','voorwaardelijk','vast','onbekend'].reduce((n,k)=>n+counts[k][0],0));
 const examples=list.filter(r=>r.vorm!=='zonder');
 const end=days.at(-1);
 return {reeks:name,jaar:y,dag:end,dagstanden:observed,alleen_registratie:indirect,
  registraties:moves.size,actief:active,actief_met_koopbedrag:priced,
  aantallen:counts,contracten:examples};
}
function check(){
 const l={option:75,must:false,purchase:null};
 assert.equal(classify(l).vorm,'optie');
 const games={trigger:'games',games:3,deposit:38,later:18,advance:0};
 const initial=classify({...l,purchase:games});
 assert.equal(initial.vorm,'voorwaardelijk');
 assert.equal(initial.depot,38000);
 assert.equal(initial.later,18000);
 assert.deepEqual(classify({...l,must:true,purchase:{...games,met:true}}),initial);
 assert.deepEqual(classify({...l,must:true,purchase:{trigger:'date',advance:75,deposit:0,later:0}}),
   {vorm:'vast',trigger:'date',duels:0,depot:0,vooruit:75000,later:0});
 assert.equal(classify({...l,must:true}).depot,75000);
 assert.throws(()=>classify({...l,purchase:{...games,advance:38}}));
 assert.throws(()=>classify({...l,purchase:games,must:true}));
 console.log('Indeling en bedragen gecontroleerd. Geen contract aan de meting toegevoegd.');
}
function summary(names,saveResult){
 const result=[];
 for(const name of names){
  const dir=archive(name);
  if(!exists(dir))continue;
  const years=new Map();
  for(const f of readdirSync(dir)){
   const m=/^(\d+)-(\d+)(?:-slot)?\.json\.gz$/.exec(f);
   if(!m||+m[1]>runs[name][1])continue;
   const y=+m[1];
   if(!years.has(y))years.set(y,[]);
   years.get(y).push(+m[2]);
  }
  for(const [y,days] of [...years].sort(([a],[b])=>a-b)){
   const row=measure(name,y,days.sort((a,b)=>a-b));
   result.push(row);
   console.log(JSON.stringify(row));
  }
 }
 if(saveResult){
  assert(result.length);
  const out=join(root,'jaargangen.json.gz');
  write(out+'.nieuw',pack(JSON.stringify({engine,result})));
  renameSync(out+'.nieuw',out);
 }
}
const names=process.argv.length>3?process.argv.slice(3):Object.keys(runs);
assert(names.every(n=>Object.hasOwn(runs,n)));
if(process.argv[2]==='--waak')await watch(names);
else if(process.argv[2]==='--controle')check();
else if(process.argv[2]==='--moment'){
 assert.equal(names.length,1);
 const name=names[0],dir=archive(name),[year,day]=latest(dir);
 if(year>=1&&year<=runs[name][1])capture(dir,name,year,day);
}else if(process.argv[2]==='--lees'||!process.argv[2])summary(names,false);
else if(process.argv[2]==='--bewaar'&&process.argv.length===3)summary(names,true);
else throw Error('Gebruik --waak of --lees, eventueel met reeksnamen, of --bewaar voor alle reeksen.');
