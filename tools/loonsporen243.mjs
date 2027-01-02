// Reconcile the raw sign17 observations with the actual 'Verlenging'
// entries kept by 2.43. Read only a trusted, local herhaal243 checkpoint.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';

const [dir,out]=process.argv.slice(2);
assert.ok(dir&&out,'node tools/loonsporen243.mjs HERHALING UIT');
const raw=read(dir+'/hervat.v8.gz'),{w,build}=deserialize(unpack(raw));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.deepEqual([w.seed,w.perHalf,w.year,w.day],[23901,20,3,0]);
const digest=createHash('sha256').update(raw);
const seen=new Set(),logs=new Map(),history=[],excluded=[],ratings=new Map();
function visit(id,life){
 assert.ok(!seen.has(id),'Dubbel geregistreerd '+id);
 seen.add(id);
 for(const [year,day,kind,club,weekly] of life?.events||[]){
  if(kind!=='Verlenging'||year>2||club.startsWith('ext'))continue;
  const key=[year,day,club,id,weekly].join('/');
  logs.set(key,(logs.get(key)||0)+1);
 }
}
for(const t of Object.values(w.teams)){
 for(const p of [...t.roster,...(t.intake14?.players||[])])visit(p.id,p.life20);
}
for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])visit(p.id,p.life20);
for(const p of w.free)visit(p.id,p.life20);
for(const [id,,,,,,,,,life] of w.globe20.retired)visit(id,JSON.parse(life));
const euros=n=>{
 assert.ok(Number.isFinite(n)&&Math.abs(Math.round(n*1000)-n*1000)<1e-6);
 return Math.round(n*1000);
};
const prior=new Map(),bids=new Map(),sameYear=new Set();
let next=[1,0];
for(let y=1;y<=2;y++)for(let d=0;d<=168;d+=14){
 assert.deepEqual(next,[y,d]);
 const block=read(dir+'/periode-'+y+'-'+d+'.jsonl.gz');
 digest.update(block);
 const lines=unpack(block).toString().trimEnd().split('\n');
 const [year,day,last]=JSON.parse(lines.at(-1));
 assert.equal(last,'transactions');
 next=[year,day];
 for(const line of lines){
  if(!/^\[\d+,\d+,"(?:opening|sign|pre)",/.test(line))continue;
  const [season,date,kind,...a]=JSON.parse(line);
  if(season>2)continue;
  if(kind==='opening'){
   for(const [club,,,,,,players] of a[2])for(const [id,,,level] of players)
    ratings.set(season+'/'+id,level);
   continue;
  }
  if(kind==='pre'){
   const [buyer,id,employer,weekly,sign,accepted]=a;
   if(!accepted)continue;
   const key=[season,employer,id].join('/');
   if(!bids.has(key))bids.set(key,[]);
   bids.get(key).push({buyer,date,weekly:euros(weekly),sign:euros(sign)});
   continue;
  }
  const [club,id,prev,ok,role,years,pay,fee,terms,,weeks,name]=a;
  const earlier=prior.get(id);
  prior.set(id,{season,club,role,weekly:pay});
  if(club.startsWith('ext'))continue;
  const key=[season,date,club,id,pay].join('/');
  if(!logs.get(key)){
   if(prev[0]===club)excluded.push([season,date,club,id]);
   continue;
  }
  logs.set(key,logs.get(key)-1);
  assert.equal(!!ok,true);
  assert.equal(prev[0],club);
  const old=euros(prev[3]),weekly=euros(pay),sign=euros(fee);
  const remaining=52*years-weeks,held=52*prev[4]-weeks;
  assert.ok(old>0&&weekly>0&&sign>=0&&remaining>0&&held>=0&&years>prev[4]);
  const start=ratings.get('1/'+id),later=ratings.get('2/'+id);
  const keyPlayer=[season,club,id].join('/');
  // Only proposals actually admitted before this signature. The old
  // trace omits the expiry and final recheck. Do not infer either.
  const offered=bids.get(keyPlayer)||[];
  bids.delete(keyPlayer);
  history.push({season,date,club,id,name,role,age:prev[6],years,old,weekly,sign,
   previous:prev[4],remaining,held,lower:weekly<old,
   change:season===2&&start!=null&&later!=null?later-start:null,
   earlier:earlier?.season===1&&earlier.club===club&&season===2,
   repeat:sameYear.has(keyPlayer),offered,
   bonus:['appearance','goal28','promotion','title28','europe28'].some(k=>terms?.[k]>0)});
  sameYear.add(keyPlayer);
 }
}
assert.deepEqual(next,[3,0]);
assert.equal([...logs.values()].reduce((a,b)=>a+b,0),0,'Handtekening ontbreekt');
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const rows=[];
function group(year,label,items){
 const low=items.filter(x=>x.lower);
 const fixed=x=>x.weekly*x.remaining+x.sign;
 const count=f=>low.filter(f).length;
 rows.push([year,label,items.length,low.length,sum(items,x=>52*x.old),sum(items,x=>52*x.weekly),
  sum(low,x=>x.sign),count(x=>fixed(x)<x.remaining*x.old-1e-6),count(x=>fixed(x)<x.held*x.old-1e-6),
  count(x=>x.bonus),count(x=>x.offered.length),count(x=>x.offered.some(o=>o.weekly>x.weekly))]);
}
for(const year of [1,2]){
 const all=history.filter(x=>x.season===year);
 group(year,'alle',all);
 group(year,'eerste per speler en club',all.filter(x=>!x.repeat));
 group(year,'opnieuw bij dezelfde club',all.filter(x=>x.repeat));
 for(const n of [1,2])group(year,n+' resterend',all.filter(x=>x.previous===n));
 for(const [label,filter] of [['tot 24',x=>x.age<24],['24 tot 30',x=>x.age>=24&&x.age<30],['vanaf 30',x=>x.age>=30]])
  group(year,label,all.filter(filter));
 if(year===2){
  for(const [label,f] of [['gestegen',x=>x.change>0],['gelijk',x=>x.change===0],['gedaald',x=>x.change<0],['onbekend',x=>x.change==null]])
   group(year,label,all.filter(f));
  group(year,'laatste handtekening in S1 bij zelfde club',all.filter(x=>x.earlier));
  group(year,'overig',all.filter(x=>!x.earlier));
 }
 const withOffer=all.filter(x=>x.lower&&x.offered.some(o=>o.weekly>x.weekly));
 if(withOffer.length)console.log('Vergelijkbaar bod bij indiening',JSON.stringify(withOffer[0]));
}
mkdirSync(out,{recursive:true});
const header='seizoen;groep;handtekeningen;lager;oud_op_jaarbasis;nieuw_op_jaarbasis;tekengeld_bij_lager;ook_lager_incl_tekengeld;minder_vast_over_hele_looptijd;lager_met_premie;lager_met_ingediend_voorcontract;lager_met_hoger_extern_weekloon';
write(out+'/loon243.csv',header+'\n'+rows.map(a=>a.join(';')+'\n').join(''));
console.log('Bronnen',digest.digest('hex'),'Uitgesloten',JSON.stringify(excluded));
