// Meet echte aftrappen, kaartverkoop en inschrijving in een eigen externe proef.
// node tools/aftrap49.mjs MAP_PROEF AANTAL_VOLTOOIDE_JAREN MAP_UITVOER
import assert from 'node:assert/strict';
import {readFileSync as file,mkdirSync,writeFileSync as save} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const worker=join(process.env.SSL_SITE||'dist/site','world/game-worker.js');
const digest=createHash('sha256').update(file(worker)).digest('hex');
const {world_career:C,world_competitions:K,world_licence:V}=await engine();

const [folder,last,destination]=process.argv.slice(2);
assert.ok(folder&&Number.isInteger(+last)&&+last>0&&destination);
const raw=path=>unpack(file(join(folder,path)));
let build,seed;
function read(path){
 const item=path.endsWith('.v8.gz')?deserialize(raw(path)):JSON.parse(raw(path));
 build??=item.build;seed??=item.seed;
 assert.equal(item.build,build,path);assert.equal(build,digest,path);
 if(item.seed!=null)assert.equal(item.seed,seed,path);
 return item;
}
const map=(rows,key='id')=>{
 const data=new Map(rows.map(r=>[r[key],r]));
 assert.equal(data.size,rows.length);
 return data;
};
const sum=(rows,get)=>rows.reduce((n,r)=>n+get(r),0);
const amount=v=>Math.round((v||0)*1000);
const unique=(values,label)=>assert.equal(new Set(values).size,values.length,label);
const count=(rows,p)=>sum(rows,x=>Number(!!p(x)));
function* log(path){
 const text=raw(path).toString();
 let k=0;
 while(k<text.length){
  let j=text.indexOf('\n',k);
  if(j<0)j=text.length;
  if(j>k)yield JSON.parse(text.slice(k,j));
  k=j+1;
 }
}
// De historische telling gebruikte niveau 6 als grens. Toets daarnaast
// het feitelijke verbod, ook als het dossier nog een oude uitspraak bevat.
// Dag 17 wordt in een losse kopie opnieuw verwerkt tot aan de inschrijving.
function admission(y,opened,registered){
 const flags=new Map();
 function verify(world,rows,key){
  for(const [id,t] of Object.entries(world.teams)){
   const r=rows.get(id),label=[key,y,id].join('/');
   assert.ok(r,label);
   assert.equal(amount(t.cash),amount(r[4]),label);
   assert.equal(t.watch11?.level||0,r[8],label);
   assert.equal(!!t.pending22,!!r[9],label);
   const fit=t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==t.id&&
    !(p.injuredUntil>world.day||p.suspended20>world.day));
   assert.deepEqual(fit.map(p=>p.id),r[21].filter(p=>p[5]).map(p=>p[0]),label);
   if(!flags.has(id))flags.set(id,{});
   flags.get(id)[key]=+V.banned(t,y);
  }
 }
 verify(read('before-'+y+'-0.v8.gz').w,opened,'verbod_open');
 const sample=read('before-'+y+'-17.v8.gz').w;
 assert.equal(sample.day,17);
 assert.equal(sample.year,y);
 assert.ok(sample.unemployed20&&!sample.coach&&!sample.owner21?.active);
 for(const [id,t] of Object.entries(sample.teams))flags.get(id).voor_controle=+V.banned(t,y);
 const apply=K.registration22;
 let calls=0;
 try{
  K.registration22=w=>{
   assert.equal(w.day,17);
   calls++;
   const result=apply(w);
   verify(w,registered,'verbod17');
   return result;
  };
  C.advance(sample,{until:17,stop:false});
  assert.equal(calls,1);
 }finally{K.registration22=apply}
 return flags;
}
const clubs=[],divisions=[],failures=[],cross=[];
for(let season=1;season<=+last;season++){
 const y=season;
 const start=read('before-'+y+'-27.v8.gz').w;
 assert.equal(start.seed,seed);assert.equal(start.year,y);assert.equal(start.day,27);
 const opening=read('season-'+y+'-opening.json.gz').clubs;
 const games=read('duels-'+y+'.json.gz').results;
 const byFixture=map(games);
 const squads=read('season-'+y+'-lineups.json.gz');
 assert.equal(squads.missing,0);
 const teams=map(squads.games);
 const finish=read('season-'+y+'-cash.json.gz').clubs;
 const years=Object.entries(start.teams);
 const planned=start.fixtures.filter(f=>f.type==='league');
 const rows=games.filter(f=>f.type==='league');
 const exits=new Map();
 for(const event of read('before-'+y+'-172-close.v8.gz').w.withdrawals22||[]){
  if(event.year!==y)continue;
  for(const id of event.cancelled11||[])exits.set(id,event);
 }
 const opened=new Map(),registered=new Map(),checks=new Map();
 for(const r of log('continuity-'+y+'.jsonl.gz')){
  const [year,day,phase,id]=r;
  if(year!==y)continue;
  if(day>17)break;
  if(phase==='opening'||phase==='registration'){
   const list=phase==='opening'?opened:registered;
   assert.equal(day,phase==='opening'?0:17);assert.ok(!list.has(id));
   list.set(id,r);
  }
 }
 for(const r of log('herstel-'+y+'.jsonl.gz')){
  if(r.year!==y)continue;
  if(r.day>17)break;
  if(r.event==='entry')checks.set(r.id,r);
 }
 const flags=admission(y,opened,registered);
 const sums=new Map();
 const ledger=id=>{
  if(!sums.has(id))sums.set(id,{gate:0,merch9:0,catering37:0,goods9:0,event9:0});
  return sums.get(id);
 };
 for(const f of games){
  const real=teams.get(f.id);
  if(f.type==='intl')continue;
  if(f.forfeit){
   assert.ok(!real&&!f.sales&&!f.gate&&!f.attendance&&!f.stats,f.id);
   assert.ok(f.absence?.length===2,f.id);
   for(const [side,team] of f.absence.entries()){
    const players=team.roster;
    assert.equal(team.id,side?f.a:f.h);
    assert.equal(count(players,p=>p.available),f.forfeit.available[side]);
    assert.equal(!!f.forfeit.absent[side],f.forfeit.available[side]<5);
    for(const p of players)failures.push({jaar:y,dag:f.day,duel:f.id,soort:f.type,club:team.id,naam:team.name,
     speler:p.id,persoon:p.name,inzetbaar:+p.available,geblesseerd:+(p.injury>f.day),
     geschorst:+(p.suspension>f.day),interland:+!!p.duty,contract:p.contract});
   }
   continue;
  }
  assert.ok(real&&!real.quick,f.id);
  assert.deepEqual([real.day,real.type,real.score],[f.day,f.type,f.sc],f.id);
  for(const [side,t] of real.teams.entries()){
   assert.equal(t.club,side?f.a:f.h);
   unique(t.entries.map(p=>p.id),f.id);
   const five=t.entries.filter(p=>p.start);
   assert.equal(five.length,5,f.id);
   assert.ok(t.entries.some(p=>p.minutes>0),f.id);
  }
  if(f.type==='friendly')continue;
  const a=f.sales;
  assert.ok(a,f.id);
  assert.equal(a.single+a.served,f.attendance);
  assert.ok(f.attendance<=f.capacity);
  assert.equal(a.single*a.price,amount(f.gate));
  assert.equal(amount(a.net),amount(f.gate));
  assert.equal(amount(a.cost),23*a.shirts+6*a.scarves);
  const c=ledger(f.h);
  c.gate+=amount(a.net)+amount(a.released);
  c.goods9-=amount(a.cost);c.event9-=amount(a.organisation);
  c.catering37+=amount(a.hospitality);c.merch9+=amount(a.revenue);
 }
 for(const [id,t] of years){
  const o=opened.get(id),reg=registered.get(id),entry=checks.get(id);
  assert.ok(o&&reg&&opening[id],id);
  const cash=finish[id]?.ledger;
  assert.ok(cash,id);
  const sums=ledger(id);
  for(const [key,n] of Object.entries(sums))assert.equal(amount(cash[key]),n,[y,id,key].join('/'));
  const playerIDs=row=>new Set(row[21].map(x=>x[0]));
  const first=playerIDs(o),later=playerIDs(reg);
  assert.equal(count(o[21],p=>p[5]),o[10]);
  assert.equal(count(reg[21],p=>p[5]),reg[10]);
  const support=entry?.venues?.filter(k=>['stand','medical','training'].includes(k))||[];
  let injured=0,suspended=0;
  if(entry){
   const valid=entry.roster.filter(([,contract,,,owner,slot])=>contract>0&&slot==null&&owner!==id);
   const fit=valid.filter(([, ,hurt,ban])=>!(hurt>17||ban>17));
   assert.equal(fit.length,reg[10],id);
   injured=count(valid,p=>p[2]>17);
   suspended=count(valid,p=>p[3]>17);
   if(fit.length<5||support.length)assert.equal(!!reg[9],true,id);
  }else assert.ok(reg[14],id);
  const fixtures=games.filter(f=>f.type!=='intl'&&f.type!=='friendly'&&[f.h,f.a].includes(id));
  const sanctions=fixtures.filter(f=>f.forfeit?.absent[+(f.a===id)]);
  const dates=fixtures.filter(f=>!f.forfeit);
  unique(dates.map(f=>f.day),id+' twee wedstrijden tegelijk');
  const arrivals=[...later].filter(key=>!first.has(key));
  const departures=[...first].filter(key=>!later.has(key));
  clubs.push({jaar:y,club:id,naam:t.name,land:t.country,klasse_start:opening[id].division,
   bedrag_open:amount(o[4]),niveau_open:o[8],...flags.get(id),fit_open:o[10],selectie_open:first.size,
   bedrag17:amount(reg[4]),niveau17:reg[8],fit17:reg[10],selectie17:later.size,
   instroom:arrivals.length,vertrokken:departures.length,letsel17:injured,schorsing17:suspended,
   mist_voorziening:support.join(' + '),niet_ingeschreven:+!!reg[9],
   herstel:+(o[10]<5&&reg[10]>=5),ontbrekend_open:Math.max(0,5-o[10]),
   verschil_verbod:+(flags.get(id).verbod_open!==+(o[8]>=6)),uitgespeeld:dates.length,reglementair:fixtures.length-dates.length,zelf_verstek:sanctions.length,
   wedstrijddagen:fixtures.length,kaartverkoop:sums.gate});
 }
 const year=clubs.filter(r=>r.jaar===y);
 for(const ban of [0,1])for(const short of [0,1]){
  const sub=year.filter(r=>r.verbod_open===ban&&+(r.fit17<5)===short);
  cross.push({jaar:y,verbod:ban,onder_vijf:short,clubs:sub.length,
   geweigerd:count(sub,r=>r.niet_ingeschreven),geen_duels:count(sub,r=>!r.wedstrijddagen),
   tekort_open:count(sub,r=>r.ontbrekend_open),hersteld:count(sub,r=>r.herstel),
   verschil_niveau:count(sub,r=>r.verschil_verbod),
   eigen_verstek:count(sub,r=>r.zelf_verstek),verbod_opgeheven:count(sub,r=>ban&&!r.verbod17)});
 }
 const tiers=new Map();
 for(const country of new Set(year.map(r=>r.land)))for(let d=0;d<4;d++)tiers.set(country+'/'+d,[]);
 for(const [id,t] of years)if(t.division<4&&!t.pending22&&!t.insolvent22)tiers.get(t.country+'/'+t.division).push(id);
 assert.equal(tiers.size,32);
 for(const [code,ids] of tiers){
  const draft=planned.filter(f=>f.code===code),results=rows.filter(f=>f.code===code);
  const n=ids.length;
  assert.ok(n<=8);
  assert.equal(draft.length,n*Math.max(0,n-1),code);
  const pairs=new Set(draft.map(f=>f.h+'/'+f.a));
  for(const a of ids)for(const b of ids)if(a!==b)assert.ok(pairs.has(a+'/'+b),code+' '+a+'/'+b);
  const rounds=Object.values(Object.groupBy(draft,f=>f.stage));
  let byes=0;
  for(const games of rounds){
   const present=games.flatMap(f=>[f.h,f.a]);
   unique(present,code);
   assert.equal(n-present.length,n%2,code);
   byes+=n-present.length;
  }
  for(const id of ids)assert.equal(count(rounds,a=>!a.some(f=>f.h===id||f.a===id)),n>1&&n%2?2:0,id);
  for(const f of draft){
   const actual=byFixture.get(f.id);
   if(!actual){assert.ok(exits.has(f.id),f.id);continue}
   assert.deepEqual([f.h,f.a,f.stage,code,f.type],[actual.h,actual.a,actual.stage,actual.code,actual.type]);
  }
  const cancelled=count(draft,f=>!byFixture.has(f.id));
  const forfait=count(results,f=>f.forfeit);
  const started=results.filter(f=>!f.forfeit);
  const places=sum(started,f=>sum(teams.get(f.id).teams,t=>count(t.entries,p=>p.start)));
  assert.equal(results.length+cancelled,draft.length,code);
  assert.equal(places,10*started.length);
  assert.equal(560-places,10*(56-draft.length+cancelled+forfait));
  divisions.push({jaar:y,divisie:code,clubs:n,ronden:rounds.length,vrij:byes,
   gepland:draft.length,geannuleerd:cancelled,verstek:forfait,gespeeld:started.length,
   later_ingetrokken:count(started,f=>f.withdrawn),basisplaatsen:places,
   losse_kaarten:sum(started,f=>amount(f.sales.net)),seizoenkaarten:sum(started,f=>amount(f.sales.released))});
 }
 const levels=divisions.filter(r=>r.jaar===y);
 const stat=k=>sum(levels,r=>r[k]);
 assert.equal(stat('gepland'),planned.length);
 assert.equal(stat('gespeeld')+stat('verstek'),rows.length);
 console.log('S'+y,year.length,'clubs',stat('gepland'),'gepland',stat('vrij'),'vrije plaatsen',stat('geannuleerd'),'geannuleerd',
  stat('verstek'),'verstek',stat('gespeeld'),'gespeeld',stat('basisplaatsen'),'basisplaatsen',stat('losse_kaarten')+stat('seizoenkaarten'),'euro kaartverkoop competitie');
}
mkdirSync(destination,{recursive:true});
for(const [name,rows] of Object.entries({Inschrijving:clubs,Aftrap:divisions,Kruistelling:cross,Verstek:failures})){
 const safe=value=>{
  if(value==null)return '';
  if(typeof value==='number')return value;
  return '"'+(/^[\s=+@-]/u.test(value)?"'":'')+String(value).replaceAll('"','""')+'"';
 };
 const cols=Object.keys(rows[0]||{jaar:null,dag:null,duel:null,soort:null,club:null,naam:null,speler:null,persoon:null,inzetbaar:null,geblesseerd:null,geschorst:null,interland:null,contract:null});
 const text=[cols,...rows.map(row=>cols.map(key=>row[key]))].map(row=>row.map(safe).join(';')).join('\r\n');
 save(join(destination,name+'.csv'),'\uFEFF'+text+'\r\n');
}
const focus=clubs.filter(r=>r.verbod_open||r.verbod17||r.fit_open<5||r.fit17<5||
 r.niet_ingeschreven||r.zelf_verstek).map(r=>[r.jaar,r.club]);
save(join(destination,'keuzeclubs.json'),JSON.stringify({seed,build,years:+last,focus}));
console.log('Wereld',seed,build,'·',clubs.length,'clubjaren,',failures.length,'spelersregels bij verstek');
