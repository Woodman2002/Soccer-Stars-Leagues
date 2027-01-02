// Independent reconstruction of the entire national pyramid from archived
// scores. Run with before-N-17.v8.gz snapshots taken by tools/simulate.mjs.
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_competitions:K,world_finance:F}=await engine();
const files=process.argv.slice(2);
assert(files.length,'Geef de bestanden voor dag 17 mee');
const countries=['Nederland','Engeland','Duitsland','Spanje','Italië','Frankrijk','België','Portugal'];
const tie=(x,y)=>y.pts-x.pts||y.gf-y.ga-x.gf+x.ga||y.gf-x.gf;
function count(id,games){
 const r={id,home:0,away:0,w:0,d:0,l:0,gf:0,ga:0};
 for(const [h,a,g1,g2,,,,,,,forfeit] of games)if(h===id||a===id){
  const [ours,theirs]=h===id?[g1,g2]:[g2,g1];
  r[h===id?'home':'away']++;
  r.gf+=ours;r.ga+=theirs;
  r[forfeit?.double||ours<theirs?'l':ours>theirs?'w':'d']++;
 }
 r.pts=3*r.w+r.d;
 assert.equal(r.w+r.l+r.d,r.home+r.away);
 return r;
}
for(const file of files){
 const raw=deserialize(gunzipSync(readFileSync(file))),w=raw.w||raw,h=w.history[0];
 assert.equal(w.day,17);assert.equal(w.year,h.year+1);
 const idName=id=>w.teams[id]?.name||id;
 let n=0,clubs=0,missing=0,ties=0,decisions=0;
 const scores=h.scores.concat(h.reports.map(f=>[f.h,f.a,...f.sc,f.day,f.type,f.code,f.stage,f.prizes,f.gate,f.forfeit14]));
 const exits=new Set(Object.keys(h.clubs).filter(id=>h.clubs[id].withdrawn11));
 for(const country of countries){
  const records=Object.keys(h.clubs).filter(id=>w.teams[id]?.country===country&&!exits.has(id)&&!h.clubs[id].uncontested22);
  for(let d=0;d<4;d++){
   const code=country+'/'+d;
   const ids=records.filter(id=>h.clubs[id].division===d).sort((a,b)=>h.clubs[a].place-h.clubs[b].place);
   const games=scores.filter(([a,b,,,,type,league])=>type==='league'&&league===code&&!exits.has(a)&&!exits.has(b));
   assert.equal(games.length,ids.length*(ids.length-1),code);
   assert.equal(new Set(games.map(([a,b])=>a+'/'+b)).size,games.length);
   const rows=ids.map(id=>{
    const row=count(id,games);
    const rec=h.clubs[id],p=rec.points42;
    assert.equal(row.home,ids.length-1);assert.equal(row.away,ids.length-1);
    assert.equal(row.pts,p.earned);
    assert.equal(row.pts-p.deducted,p.total);
    row.pts-=p.deducted;
    if(file===files[0]&&country==='Nederland')console.log([code,rec.place,idName(id),row.home,row.away,row.w,row.d,row.l,row.gf,row.ga,row.gf-row.ga,p.earned,p.deducted,p.total,rec.sport42+1,rec.admitted42===false?'geen':rec.next+1].join(';'));
    return row;
   });
   for(let p=1;p<rows.length;p++){
    const a=rows[p-1],b=rows[p];assert.ok(tie(a,b)<=0);
    if(tie(a,b)===0){
     ties++;
     const tied=new Set(rows.filter(r=>tie(r,a)===0).map(r=>r.id));
     const mini=games.filter(([x,y])=>tied.has(x)&&tied.has(y));
     const cmp=tie(count(a.id,mini),count(b.id,mini));
     assert.ok(cmp<=0);
     if(!cmp){
      assert.ok(scores.some(([x,y,,,,type,league])=>type==='decider'&&league===code&&tied.has(x)&&tied.has(y)));
      decisions++;
     }
    }
   }
   if(d===0)assert.equal(ids[0],h.champions[country]);
   n+=games.length;clubs+=ids.length;missing+=8-ids.length;
  }
 }
 console.log('S'+h.year,{n,clubs,missing,ties,decisions,exits:exits.size});
 const schedule=w.fixtures.filter(f=>f.type!=='friendly').map(f=>[f.id,f.h,f.a,f.day]);
 K.registration22(w);w.registered42=w.year;
 for(const f of w.fixtures.filter(f=>f.type==='supercup')){
  const conflicts=w.fixtures.filter(g=>g!==f&&[g.h,g.a].some(id=>id===f.h||id===f.a)&&Math.abs(g.day-f.day)<3);
  assert.deepEqual(conflicts,[]);
 }
 const retained=new Map(w.fixtures.map(f=>[f.id,[f.id,f.h,f.a,f.day]]));
 for(const row of schedule)if(retained.has(row[0]))assert.deepEqual(retained.get(row[0]),row);
 const finals=w.fixtures.filter(f=>f.type==='supercup').sort((a,b)=>a.day-b.day);
 w.day=18;F.saleDay9(w);
 for(const f of finals){
  const before=K.europeContribution(w);
  w.day=f.day;
  assert.ok(C.simulateFixture(w,f,true));
  assert.equal(w.winners[f.code],f.winner);
  assert.deepEqual(before,K.europeContribution(w));
  assert.ok(f.sc&&f.stats&&!f.forfeit14&&!f.prizes);
  console.log(w.year,f.day,f.code,idName(f.h),f.sc.join('-'),idName(f.a),f.pens||'',idName(f.winner),f.attendance,f.gate);
 }
 assert.equal(finals.length,w.year===2?8:9);
}
