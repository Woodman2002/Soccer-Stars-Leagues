// Fixed inputs for financial and trading boundaries from the approved
// 2.46.1 worker 9615739a94d8f3c3f18d468f69c62f5ccd5a33e4bc9a0b29d4f9762791e08e05.
// JSON.stringify({format:'ssl-backup-1',w:C.createWorld('c0',seed)}).
// Every test gets a fresh copy. No current behaviour is supplied here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const checksum={
 23903:'53d4ecd8cbf6982a8f212584e03cbfb0b8ca2f7fcf2edd558711060bfadeb168',
 123:'5ddff2dc7a718686c606fda6e6a3c954cd0353a47701cab21a259e78483b8fdf',
 23901:'e57cac4895c9426349a41d92eae04a38d3715eb97548b20fd6de7fce0f614e32'
};
// Only the changed fields from original C.createWorld(club,seed)
// exports. The optional profile never reconstructs an older game engine.
function aanstelling(w,club){
 const bytes=readFileSync(new URL('./beginstanden/aanstellingen.json',import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'5c79a5a9355465aa9792446cd2d228de5cfaaf7cb9c5d1f6be1f704d29d2803e');
 const data=JSON.parse(bytes);
 const key=w.seed===23901?String(club):w.seed+'/'+club;
 assert.ok(Object.hasOwn(data,key));
 for(const [keys,value] of data[key]){
  const key=keys.pop(),obj=keys.reduce((o,k)=>o[k],w);
  if(value===undefined)delete obj[key];else obj[key]=value;
 }
 if(club===null)assert.ok(w.unemployed20);else assert.equal(w.club,club);
 return w;
}
export function oudeBeginstand(seed,club='c0'){
 assert.ok(Object.hasOwn(checksum,seed));
 const data=gunzipSync(readFileSync(new URL('./beginstanden/'+seed+'.json.gz',import.meta.url)));
 assert.equal(createHash('sha256').update(data).digest('hex'),checksum[seed]);
 const {w}=JSON.parse(data);
 return club==='c0'?w:aanstelling(w,club);
}

// The dividend boundary relies on the exact opening payroll and cash
// reserves of 2.48. Reproduce the input with tools/fondsopening49.mjs.
// Every calculation and posting still runs in the current game.
export function fondsenBeginstand(){
 const bytes=gunzipSync(readFileSync(new URL('./beginstanden/fondsen123.json.gz',import.meta.url)));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'83027cd5e28e10e275c473121ad019d449eae6ce119a04f17dfaa575c282a8e6');
 return JSON.parse(bytes);
}
