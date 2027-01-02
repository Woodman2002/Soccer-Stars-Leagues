// Controleer de levensloop van iedere speler in de gesloten boeken.
// Gebruik ook de archieven van uitgestroomde spelers en externe werkgevers.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const [src,dir,out,term]=process.argv.slice(2);
const years=Number(term);
assert.ok(src&&dir&&out&&years>0,'SIMULATIEMAP SITE UIT AFGESLOTEN_JAREN');
const digest=name=>createHash('sha256').update(readFileSync(dir+'/world/game-'+name+'.js')).digest('hex');
const {w,build,roundBuild,seed}=deserialize(readFileSync(src+'/after-'+years+'.v8'));
assert.deepEqual([build,roundBuild,seed,w.year,w.day,w.exact,w.perHalf,!!w.unemployed20],
 [digest('worker'),digest('round'),23901,years+1,0,true,20,true]);
const all=new Map();
const keep=new Set(['Contract','Verlenging','Optie gelicht','Jeugdcontract','Contract afgelopen','Einde contract',
 'Contract ontbonden','Faillissement','Terug na huur','Koopoptie','Huur','Verhuur','Einde huur','Transfer','Transfervrij']);
function add(p){
 const rows=p.life20?.events?.filter(e=>e[0]<=years&&keep.has(e[2]))||[];
 if(!rows.length)return;
 assert.ok(!all.has(p.id),p.id);
 all.set(p.id,{id:p.id,name:p.name,rows});
}
for(const t of Object.values(w.teams)){
 t.roster.forEach(add);
 t.intake14?.players?.forEach(add);
}
w.free.forEach(add);
for(const t of Object.values(w.globe20.nations))(t.depth21||[]).forEach(add);
for(const [id,name,,,,,,,,archive] of w.globe20.retired)add({id,name,life20:JSON.parse(archive)});
// A loan can already have been recalled and the player sold before
// the first regular price snapshot. Use an intermediate registration
// to recover the actual agreed share, never an assumed percentage.
const key=(id,owner,tenant,day)=>[id,owner,tenant,day].join('/');
const short=[];
for(let y=1;y<=years;y++){
 const data=JSON.parse(gunzipSync(readFileSync(out+'/contractbasis-'+y+'.json.gz')));
 assert.deepEqual([data.year,data.build,data.round],[y,build,roundBuild]);
 const clubs=new Set(data.halves[0].clubs.map(x=>x.id)),known=new Set();
 for(const h of data.halves.slice(0,4))for(const p of h.positions){
  if(p.owner)known.add(key(p.id,p.owner,p.club,p.start));
 }
 const wanted=new Map();
 for(const p of all.values())for(const [year,start,kind,club,,owner]of p.rows){
  if(year!==y||!['Huur','Verhuur'].includes(kind)||!clubs.has(club))continue;
  const name=key(p.id,owner,club,start);
  if(!known.has(name))wanted.set(name,{id:p.id,start,club,owner});
 }
 for(const day of [17,19,22]){
  if(![...wanted.values()].some(x=>x.start<day))continue;
  const path=src+'/before-'+y+'-'+day+'.v8.gz';
  if(!existsSync(path))continue;
  const snap=deserialize(gunzipSync(readFileSync(path)));
  assert.deepEqual([snap.build,snap.roundBuild,snap.seed,snap.w.year,snap.w.day],[build,roundBuild,seed,y,day]);
  for(const [name,q] of wanted){
   const p=snap.w.teams[q.club].roster.find(x=>x.id===q.id);
   if(p?.loan?.owner!==q.owner||p.loan.start!==q.start)continue;
   const rate=Math.round(p.week17*1000);
   assert.ok(Number.isInteger(rate)&&rate>0);
   short.push({...q,year:y,source:day,rate,share:p.loan.share??1,stop:p.loan.end42??172});
   wanted.delete(name);
  }
 }
 assert.equal(wanted.size,0,'Geen waargenomen loonverdeling voor '+y+' '+[...wanted.keys()].join(', '));
}
console.log('Tussen twee reguliere opnamen teruggeroepen',JSON.stringify(short));
mkdirSync(out,{recursive:true});
writeFileSync(out+'/loonboek.json.gz',gzipSync(JSON.stringify({build,roundBuild,seed,years,short,people:[...all.values()]})));
console.log(build,years,all.size);
