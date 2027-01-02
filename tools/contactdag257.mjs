// Meet één bestaande dag. De waarnemer geeft geen naam of aanbod aan de clubs.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,...sites]=process.argv.slice(2);
const hash=x=>createHash('sha256').update(x).digest('hex');
const original='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const body=file(join(base,'before-5-17.v8.gz'));
for(const site of sites){
 process.env.SSL_SITE=resolve(site);
 const {w,build}=deserialize(unpack(body)),t=w.teams.c19;
 assert.deepEqual([build,w.year,w.day,w.seed,t.roster.length],[original,5,17,23901,2]);
 const a={bron:hash(body),build:hash(file(join(site,'world/game-worker.js'))),vragen:0,eigen:0,vergelijkingen:0,
  herkenning:[],oproep:{},huur:[],ontvangen:[],afspraak:[]};
 const seen=new Map();
 globalThis.waarnemer257={
  a,contact(t,p){let xs=seen.get(t.id);if(!xs)seen.set(t.id,xs=[]);xs.push(p.id)},
  match(t,p,s){a.herkenning.push([t.id,p.id,p.name,s.id])}
 };
 const {world_career:C}=await engine(undefined,undefined,s=>{
  const after=s.includes('function formerClub49(');
  a.na=after;
  const observe='globalThis.waarnemer257';
  for(const [x,y] of [
   ['function known42(w,t,p,seller){',observe+'.a.vragen++;'],
   ['seen.add(p.id);a.looked++;',observe+'.contact(buyer,p);'],
   ['const reach=2+Math.floor(scout.market/34),choices=[];',observe+'.a.oproep[buyer.id]=[reach,dossiers.length,options?.seen?.size];'],
   ["const answer=proposal(w,buyer,p,t,2,undefined,'loan');",observe+'.a.huur.push([buyer.id,t.id,p.id,p.name,!!answer?.willing]);'],
   ['if(bid)choices.push(bid);','if(bid)'+observe+'.a.ontvangen.push([buyer.id,bid.p.id,bid.fee,bid.share]);'],
   ['changed.add(t);changed.add(buyer);signed.add(buyer);',observe+'.a.afspraak.push([buyer.id,p.id,fee,share]);']
  ]){
   assert.equal(s.split(x).length,2,x);s=s.replace(x,x+y);
  }
  if(after){
   const line='return link<contacts+visibility||formerClub49(w,t,p)';
   assert.equal(s.split(line).length,2);
   s=s.replace(line,'if(link<contacts+visibility)return true;'+observe+'.a.vergelijkingen++;const match=formerClub49(w,t,p);if(match)'+observe+'.match(t,p,seller);return match;');
   const actual='const ids=new Set();\n const past=r=>';
   assert.equal(s.split(actual).length,2);s=s.replace(actual,observe+'.a.eigen++;'+actual);
  }
  return s;
 });
 const start=performance.now(),counter=process.cpuUsage();
 C.advance(w,{until:17,stop:false});
 const cpu=process.cpuUsage(counter);
 a.ms={cpu:(cpu.user+cpu.system)/1000,wall:Math.round(performance.now()-start)};
 assert.equal(w.day,18);
 a.acties={};
 for(const [id,names] of seen)a.acties[id]=[names.length,hash(JSON.stringify(names)),id===t.id?names:undefined];
 a.volendam=[t.roster.length,t.pending22,t.watch11?.level,Math.round(t.cash*1000),Math.round((t.playerDue11+t.salaryDue22)*1000)];
 a.transfers=w.globe20.transfers.filter(x=>x[0]===5&&x[1]===17);
 a.tenders=(w.tenders28||[]).map(x=>[x.owner,x.id,x.due]);
 a.buitenland=(w.crossBids42||[]).map(x=>[x.from,x.to,x.id,x.due]);
 a.velden=Object.fromEntries(Object.keys(w).map(k=>[k,hash(JSON.stringify(w[k])??'')]));
 a.spel=hash(JSON.stringify(w));
 a.verandering=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,hash(JSON.stringify(t))]));
 console.log(JSON.stringify(a));
}
