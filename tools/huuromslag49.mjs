// Controleer de hele route naar de inschrijving voor een club uit de zomerproef.
// Er wordt per dag gemeten en alleen de al door de club bekeken voorstellen geteld.
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync as file} from 'node:fs';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const [root,archive,arg,id]=process.argv.slice(2);
const year=Number(arg),build=createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const original=file(archive+'/jaar-'+year+'-met.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line));
assert(original.length===6&&original.every(x=>x.tips&&x.build===build&&x.year===year));
const {world_career:C,world_deals:D,world_recruitment:R,world_emergency:E,world_licence:V}=await engine();
const {w}=deserialize(gunzipSync(file(root+'/before-'+year+'-0.v8.gz')));
assert.deepEqual([w.seed,w.year,w.day,w.prepared,w.exact,w.perHalf],[23901,year,0,-1,true,20]);
w.partners49=JSON.parse(file(archive+'/standen/'+year+'.json','utf8'));
const initial=w.globe20.transfers?.length||0;
const t=w.teams[id];
const desk=D.loanSearch42,search=R.recruitBetweenSeasons;
let contact=[];
D.loanSearch42=function(...args){
 const result=desk.apply(this,args),list=result.shortlist;
 result.shortlist=function(b,...rest){
  const found=list.call(this,b,...rest);
  if(b===t)contact.push({loans:found.length,offers:result.offers.length});
  return found;
 };
 return result;
};
R.recruitBetweenSeasons=function(...args){
 const result=search.apply(this,args),order=result.get(t);
 contact.push({discussed:order?.discussed?.size??0,alternatives:order?.choices?.length??0});
 return result;
};
while(true){
 const ref=original.find(x=>x.day===w.day);
 const tx=w.globe20.transfers||[];
 if(ref){
  const small=[],high=[];
  let rented=0;
  for(const s of Object.values(w.teams)){
   const active=s.roster.filter(p=>E.registered(s,p));
   const ready=active.filter(p=>E.playable(w,s,p)).length,n=active.filter(p=>p.loan).length;
   if(ready<7)small.push([s.name,ready]);
   if(n>=4)high.push([s.name,n,active.length]);
   rented+=n;
  }
  assert.deepEqual([small,high,rented,tx.length-initial],[ref.small,ref.high.map(a=>a.slice(0,3)),ref.rented,ref.moves]);
 }
 const players=t.roster.filter(p=>E.registered(t,p));
 const ready=players.filter(p=>E.playable(w,t,p)).length;
 const games=w.fixtures.filter(f=>[f.h,f.a].includes(t.id)&&!['intl','friendly'].includes(f.type)&&!f.withdrawn22);
 const moves=tx.filter(x=>x[0]===year&&x[1]===w.day-1&&[x[4],x[5]].includes(id));
 console.log(JSON.stringify({build,year,id,name:t.name,day:w.day,ready,cash:t.cash,debt:t.debt,playerDue:t.playerDue11,
  coachDue:t.salaryDue22,watch:t.watch11,ban:!!V.banned(t,w.year),sanction:t.licence?.action,
  size:players.length,own:players.filter(p=>!p.loan).length,games:games.length,contact,moves,
  roster:players.map(p=>[p.id,p.name,p.loan?.owner,p.injuredUntil,p.suspended20])}));
 if(w.day===27)break;
 const day=w.day;
 contact=[];
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
}
