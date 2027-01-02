// Herleid het onderlinge deel van coach21 uit de afspraken bij indiensttreding.
// Alleen gedateerde, definitieve overgangen uit vertrouwde eigen spelkopieën.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';

const [src,out,first='1',last=first]=process.argv.slice(2);
assert.ok(src&&out&&+last>=+first&&+first>0,'node tools/trainerbetaling49.mjs BRONMAP UITVOER EERSTE_JAAR LAATSTE_JAAR');
const site=process.env.SSL_SITE||'dist/site';
const build=createHash('sha256').update(readFileSync(site+'/world/game-worker.js')).digest('hex');
const eur=a=>Math.round((a||0)*1000);
mkdirSync(out,{recursive:true});
for(let year=+first;year<=+last;year++){
 const save=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-172-close.v8.gz')));
 const w=save.w;
 assert.equal(save.build,build);
 assert.ok(w.finished&&w.year===year&&w.unemployed20&&!w.owner21?.active&&!w.coach);
 const records=[],seen=new Set();
 const books=JSON.parse(gunzipSync(readFileSync(src+'/season-'+year+'-cash.json.gz')));
 assert.deepEqual([books.year,books.seed,books.build],[year,w.seed,build]);
 const clubs={};
 for(const t of Object.values(w.teams)){
  const b=books.clubs[t.id].ledger;
  clubs[t.id]={inkomend:0,uitgaand:0,netto:eur(b.coach21),salaris:eur(b.coachPaid11)};
 }
 for(const t of Object.values(w.teams))for(const x of t.coachingHistory||[]){
  if(x.year!==year||!(x.buyout>0))continue;
  const key=JSON.stringify([t.id,x.from,x.day,x.id]);
  assert.ok(x.day>=0&&x.day<=w.day&&x.id&&clubs[x.from]&&t.id!==x.from&&!seen.has(key),key);
  seen.add(key);
  const payment=eur(x.buyout);
  clubs[t.id].uitgaand+=payment;
  clubs[x.from].inkomend+=payment;
  records.push({jaar:year,dag:x.day,trainer:x.id,naam:x.name,betaler:t.id,ontvanger:x.from,afkoop:payment});
 }
 for(const [id,q]of Object.entries(clubs)){
  q.uitbetaald=q.inkomend-q.uitgaand-q.netto;
  q.overige=q.uitbetaald-q.salaris;
  assert.ok(q.overige>=0,JSON.stringify({id,year,q}));
 }
 writeFileSync(out+'/trainerbetaling-'+year+'.json',JSON.stringify({year,seed:w.seed,build,records,clubs}));
 console.log(year,records.length,'overstappen met vergoeding',records.reduce((s,q)=>s+q.afkoop,0),'euro');
}
