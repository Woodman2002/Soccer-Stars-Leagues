// Read trusted local duration checkpoints. No change to a career, no
// substitution of invented history and no automatic signing for a user.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {core_match_stats:M}=await engine();
function report(w){
 const g=w.globe20,all=[...w.free,...Object.values(w.teams).flatMap(t=>t.roster.concat(t.intake14?.players||[])),
  ...Object.values(g.nations).flatMap(n=>n.depth21||[])];
 const retired=g.retired.map(row=>({id:row[0],name:row[1],life20:JSON.parse(row[9])})),players=all.concat(retired);
 assert.equal(players.length,new Set(players.map(p=>p.id)).size);
 const former=new Map(retired.filter(a=>a.life20.coach26).map(a=>[a.id,a]));
 const coaches=[...g.coaches,...Object.values(w.teams).flatMap(t=>[t.boss20,t.assistant40]),...Object.values(g.nations).map(n=>n.coach)]
  .filter(c=>c?.id?.startsWith('ex'));
 assert.equal(new Set(coaches.map(c=>c.id)).size,coaches.length);
 for(const c of coaches){
  assert.equal(former.get(c.id.slice(2))?.name,c.name);
  const rating=Object.values(w.teams).find(t=>t.boss20===c)?.manager??c.rating;
  assert.ok(rating>=1&&rating<=99,JSON.stringify([c.name,c.id,rating]));
 }
 const finals=[];
 for(const h of w.history)for(const f of h.reports||[])if(f.stage===5&&f.packed23){
  const report=M.unpackReport23(f.packed23);
  for(const p of report.rows||[]){
   const prev=former.get(p.id);
   if(!prev)continue;
   assert.equal(p.name,prev.name);
   finals.push({season:h.year,match:f.id,club:p.s?f.a:f.h,id:p.id,name:p.name,minutes:p.minutes,retired:prev.life20.end26,
    next:w.hall32?.people?.['ex'+p.id]?.q});
  }
 }
 const first=[],after=[],same=[];
 let decisions=0,unknown=0,early=0;
 const prior={},status={},history={},keys=new Set(['Contract afgelopen','Einde contract']);
 for(const p of players){
  const life=p.life20,school=p.school29||life?.school29,events=life?.events||[];
  const state=p.mood17?.departure42?.status;
  if(state)status[state]=(status[state]||0)+1;
  for(const e of events)if(keys.has(e[2])){
   decisions++;
   const reason=typeof e[6]==='string'?e[6]:p.prior20?.year===e[0]&&p.prior20.club===e[3]?p.prior20.exit42:null;
   if(!reason)unknown++;else history[reason]=(history[reason]||0)+1;
  }
  if(!life?.firstCap26||!school?.[1])continue;
  if(!school[4]){early++;continue}
  const [capYear,capDay]=life.firstCap26;
  const contract=events.find(e=>e[3]===school[4]&&e[0]===school[3]&&['Contract','Jeugdcontract'].includes(e[2]));
  const col=!contract?same:capYear<contract[0]||capYear===contract[0]&&capDay<contract[1]?first:
   capYear===contract[0]&&capDay===contract[1]?same:after;
  col.push([p.id,p.name,life.firstCap26,contract?.slice(0,2),school[0],school[4]]);
 }
 for(const p of w.free){
  const code=p.prior20?.exit42||'onbekend';
  prior[code]=(prior[code]||0)+1;
 }
 return {year:w.year,day:w.day,ids:players.length,retired:retired.filter(p=>!p.life20.outside&&!p.life20.job29).length,
  outside:retired.filter(p=>p.life20.outside).length,jobs:retired.filter(p=>p.life20.job29).length,
  coaches:coaches.length,former:former.size,finals,free:w.free.length,prior,status,decisions,unknown,history,
  academy:{early,first,after:after.length,example:after[0],sameOrUnknown:same.length}};
}
const files=process.argv.slice(2);
const save=files[0]==='--backup'&&files.splice(0,2)[1];
assert.ok(files.length&&(!save||files.length===1),'Geef één of meer lokale V8-bestanden. Bij --backup alleen één bron.');
for(const file of files){
 const bytes=readFileSync(file),{w}=deserialize(file.endsWith('.gz')?gunzipSync(bytes):bytes);
 console.log(JSON.stringify({file,...report(w)}));
 if(save)writeFileSync(save,gzipSync(JSON.stringify({format:'ssl-backup-1',w})),{flag:'wx'});
}
