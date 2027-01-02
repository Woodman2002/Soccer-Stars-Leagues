import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync as zip} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [archive,site,out,mode,from='1',to=from]=process.argv.slice(2);
assert.ok(mode&&+from>=1&&+to>=+from);
const old=mode==='240';
const sha=name=>createHash('sha256').update(read(site+'/world/game-'+name+'.js')).digest('hex');
const build=sha('worker'),round=sha('round');
process.env.SSL_SITE=site;
const {world_facilities:G,world_finance:F}=old?{}:await engine();
const cash=x=>Math.round((x||0)*1000);
mkdirSync(out,{recursive:true});
for(let y=+from;y<=+to;y++){
 const data=deserialize(old?unpack(read(archive+'/after-'+y+'.v8.gz')):read(archive+'/after-'+y+'.v8'));
 const {w}=data,m=data.meta||data;
 assert.deepEqual([m.build,m.roundBuild,m.seed,w.perHalf,w.year,w.day],[build,round,23901,20,y+1,0]);
 const h=w.history.find(h=>h.year===y);
 assert.ok(h);
 const clubs={},games=Object.fromEntries(Object.keys(w.teams).map(id=>[id,{played:0,walkover:0,league:0}]));
 const all=[...h.reports,...h.scores.map(([h,a,x,y,day,type,,,,,forfeit14])=>({h,a,day,type,forfeit14}))];
 for(const match of all)for(const id of [match.h,match.a]){
  if(!games[id])continue;
  const g=games[id];
  if(match.forfeit14)g.walkover++;
  else{
   g.played++;
   if(match.type==='league'||match.type==='wait')g.league++;
  }
 }
 const start=Date.UTC(2025+y,w.aug16?7:6,5)/86400000;
 for(const t of Object.values(w.teams)){
  const g=t.site37,r=h.clubs[t.id];
  assert.ok(r||h.unrankedMoney22?.[t.id],t.id+' niet in jaarboek');
  const events=(g?.history||[]).filter(([date,kind,type])=>date>=start&&date<start+300&&kind==='stand'&&['sale','service'].includes(type)).map(([date,,,level,amount,seats,previous])=>({day:date-start,level,price:cash(amount),seats,previous}));
  const row=clubs[t.id]={name:t.name,country:t.country,division:t.division+1,closing:cash(t.cash),capacity:g?.seats,maintenance:cash(t.facilities?.maintenance),
   entered:!!r,uncontested:!!r?.uncontested22,withdrawn:r?.withdrawn11||0,previous:r?r.division+1:null,
   ...games[t.id],
   right:cash(g?.right42),rent:cash(g?.rent42),exit:cash(g?.exit44),service:cash(g?.service42),moved:!!g?.moved,events,
   licence:t.licence?.action,level:t.watch11?.level,ban:!!t.watch11?.ban,status:!!t.insolvent22};
  if(!old&&(events.length||row.right||row.service)){
   const exit=G.serviceTerms44(w,t);
   const b=F.settlement(w,t,null,1,true);
   const m=F.budgetForecast(w,t);
   Object.assign(row,{room:cash(F.venueRate42(w,t,{annual:true})),rate:cash(b.income),operating:cash(b.operating),projected:cash(m.prudent29),
     payments:cash(F.shortTerm42(w,t).total),reserve:cash(F.reserved44(w,t)),option:exit&&{cost:cash(exit.fee),saving:cash(exit.saving),spendable:cash(exit.free),reason:exit.reason}});
  }
 }
 const estates=(w.estates22||[]).filter(e=>e.year===y).map(e=>({id:e.id,day:e.day,name:e.name,closed:e.closed,owed:cash(e.unpaid)}));
 const facts={mode,build,round,y,clubs,estates,results:all.length,observer:w.unemployed20,user:w.club};
 const values=Object.values(clubs),changes=values.flatMap(c=>c.events);
 console.log(mode,y,values.length,estates.length,changes.length,values.filter(g=>g.right).length);
 write(out+'/'+mode+'-'+y+'.json.gz',zip(JSON.stringify(facts)));
}
