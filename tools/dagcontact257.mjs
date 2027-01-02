// Eén bestaande marktdag, zonder toestand terug te schrijven.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join,resolve} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,groep,...sites]=process.argv.slice(2);
const wanted=new Set(file(groep,'utf8').trim().split('\n').map(JSON.parse)
 .flatMap(row=>row.first.flatMap(g=>g.rows.filter(x=>x.huur).map(x=>x.id))));
const hash=x=>createHash('sha256').update(x).digest('hex');
const original='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const body=file(join(base,'before-5-17.v8.gz'));
for(const site of sites){
 process.env.SSL_SITE=resolve(site);
 const {w,build}=deserialize(unpack(body)),t=w.teams.c19;
 assert.deepEqual([build,w.year,w.day,w.seed,t.roster.length],[original,5,17,23901,2]);
 const a={bron:hash(body),build:hash(file(join(site,'world/game-worker.js'))),zoek:[],contact:[],voorstel:[],gehuurd:[]};
 globalThis.vraag257={a,wanted};
 const {world_recruitment:R,world_career:C,world_deals:D,world_loans:L}=await engine(undefined,undefined,s=>{
  for(const [x,y] of [
   ["const answer=proposal(w,buyer,p,t,2,undefined,'loan');",
    "if(buyer.id==='c19'||globalThis.vraag257.wanted.has(p.id))globalThis.vraag257.a.contact.push([buyer.id,t.id,p.id,p.name,!!answer?.willing]);"],
   ['const reach=2+Math.floor(scout.market/34),choices=[];',
    "if(buyer.id==='c19')globalThis.vraag257.a.zoek.push({reach,offered:offers.length,seen:options?.seen.size,pool:dossiers.length,keuze:dossiers.filter(x=>globalThis.vraag257.wanted.has(x.p.id)||dossiers.indexOf(x)<reach).map(x=>[x.p.id,dossiers.indexOf(x)+1,x.tried,x.likely])});"],
   ['if(bid)choices.push(bid);',
    "if(bid&&(buyer.id==='c19'||globalThis.vraag257.wanted.has(bid.p.id)))globalThis.vraag257.a.voorstel.push([buyer.id,bid.p.id,bid.fee,bid.share]);"],
   ['changed.add(t);changed.add(buyer);signed.add(buyer);',
    "if(buyer.id==='c19'||globalThis.vraag257.wanted.has(p.id))globalThis.vraag257.a.gehuurd.push([buyer.id,p.id,fee,share]);"]
  ]){
   assert.equal(s.split(x).length,2,x);s=s.replace(x,x+y);
  }
  return s;
 });
 a.voor=t.loanCalls49.entries.map(x=>[...x]);
 const before=hash(JSON.stringify(w));
 a.bekend=R.withViews14(w,()=>D.loanSearch42(w).offers.filter(x=>wanted.has(x.p.id))
  .map(({p,t:s})=>[p.id,p.name,s.name,R.known42(w,t,p,s),!!t.eyes29?.[p.id],!!t.search28?.[p.id],!!p.available20,!!p.mood17?.request]));
 assert.equal(hash(JSON.stringify(w)),before);
 C.advance(w,{until:17,stop:false});
 assert.equal(w.day,18);
 a.na=t.loanCalls49?.entries;
 a.beeld=[t.roster.length,t.pending22,t.watch11?.level,Math.round(t.cash*1000),Math.round((t.playerDue11+t.salaryDue22)*1000)];
 a.laatste=[...wanted].map(id=>[id,Object.values(w.teams).find(t=>t.roster.some(p=>p.id===id))?.id]);
 console.log(JSON.stringify(a));
}
