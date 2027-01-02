// 39-19. Use only trusted simulation files. This is an offline measurement.
// It never loads an active player's browser or changes the checkpoint.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {basename} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';

const size=x=>Buffer.byteLength(JSON.stringify(x));
const sha=file=>createHash('sha256').update(file).digest('hex');
// Object keys, values and one adjacent comma. All selected fields occur
// within objects retaining other properties. Do not count nulls as absent.
function field(o,key){
 if(o?.[key]===undefined)return 0;
 const bytes=size(key)+1+size(o[key]);
 return bytes+Number(Object.keys(o).some(k=>k!==key&&o[k]!==undefined));
}
const groups=['tactiek','contacten','nieuws','voorzieningen','financien'];
function measure(w){
 const parts=Object.fromEntries(groups.map(k=>[k,0]));
 const included=(o,selection)=>{
  if(!o)return;
  const seen=new Set();
  for(const [area,keys] of Object.entries(selection)){
   for(const k of keys.split(' ')){
    assert(!seen.has(k)&&groups.includes(area));seen.add(k);
    parts[area]+=field(o,k);
   }
  }
 };
 included(w,{
  tactiek:'formationBook',
  contacten:'follow28 watchlist scout offers incoming inbox28 foreignBids42 preBids42 crossBids42 reports15 requests17 jobContacts invitation friendlyRequests pitches28',
  nieuws:'news',
  voorzieningen:'buildQueue',
  financien:'tv44 private21'
 });
 let applied=0,care46=0,bid49=0,tags=0;
 for(const n of w.news)if(n.bid49){bid49+=field(n,'bid49');tags++}
 const teams=Object.values(w.teams);
 for(const t of teams){
  included(t,{
   tactiek:'formation clubStyle lastFormationReview',
   contacten:'eyes29 scoutReports42 search28 loanLinks27 trades28',
   voorzieningen:'site37 facilities projects9 construction',
   financien:'flows ledger outlook42 bank10 debt20 licence'
  });
  const d=t.site37?.desk42;
  if(d?.care46){care46+=field(d,'care46');applied++}
 }
 const friendlyRequests=field(w,'friendlyRequests');
 const extra={care46,applied,bid49,tags,friendlyRequests,requests:w.friendlyRequests?.length||0};
 const bytes=size(w);
 assert(care46<=parts.voorzieningen&&bid49<=parts.nieuws&&friendlyRequests<=parts.contacten);
 // Check the exact total by omitting only the new fields from serialization.
 // There is no second copy in the running game.
 const excluded=new Set(['bid49','care46','friendlyRequests']);
 const minimal=JSON.stringify(w,(k,v)=>excluded.has(k)?undefined:v);
 assert.equal(bytes-Buffer.byteLength(minimal),care46+bid49+friendlyRequests);
 const fixtures=size(w.fixtures),history=size(w.history);
 const rest=bytes-fixtures-history-Object.values(parts).reduce((a,b)=>a+b,0);
 assert(rest>0);
 const days=new Set(w.fixtures.filter(f=>typeof f.packed23==='string').map(f=>f.day));
 // Local integrity hashes go in meta/, never in a JSON backup.
 const localHashBytes=days.size*field({hash:'x',compressed46:'0'.repeat(64)},'compressed46');
 return {seed:w.seed,year:w.year,day:w.day,clubs:teams.length,games:w.fixtures.filter(f=>f.sc).length,
  bytes,fixtures,history,...parts,rest,extra,localHashBytes};
}
function load(path){
 const source=readFileSync(path),hash=sha(source);
 const file=path.endsWith('.gz')?gunzipSync(source):source;
 const {w,build}=path.includes('.v8')?deserialize(file):JSON.parse(file);
 const row=measure(w);
 assert.equal(hash,sha(readFileSync(path)),'Bestand tijdens meting veranderd');
 return {file:basename(path),hash,build,...row};
}
async function controlled(){
 const {engine}=await import('./bundle.mjs');
 const {oudeBeginstand}=await import('./beginstand.mjs');
 const {world_career:C,world_incoming:I,world_deals:D,world_recruitment:R}=await engine();
 const w=oudeBeginstand(23901,'c23'),t=w.teams.c23,b=w.teams.c0;
 b.cash=500000;
 const p=t.roster.find(x=>x.id==='p13kc1bu-6');
 const deal=D.aiDeal(w,b,p,t,100,0,{},100,R.report9(w,b,p));
 I.submit28(w,b,{seller:t,p,fee:100,deal});
 const first=measure(w);
 assert.equal(first.extra.tags,1);
 const y=C.createWorld('c0',249037);delete y.invitation;
 assert(C.requestFriendly(y,'c1',5,true)&&C.requestFriendly(y,'c2',5));
 const second=measure(y);
 assert.equal(second.extra.requests,2);
 C.replyFriendly(y,'c2',false);
 C.advance(y,{until:1,arrive:1,stop:false});
 const resolved=measure(y);
 assert.equal(resolved.extra.requests,0);
 console.log(JSON.stringify({probe:true,bid:first.extra,requested:second.extra,resolved:resolved.extra}));
}
const paths=process.argv.slice(2);
assert(paths.length,'Gebruik node tests/veldomvang49.mjs [--proef] STAND.v8 [STAND.v8.gz ...]');
for(const path of paths){
 if(path==='--proef')await controlled();
 else console.log(JSON.stringify(load(path)));
}
