import {readFileSync as read} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

// Exact opening of 23901 before the new wage steps. It retains the
// uncontracted Álvarez and all contemporary rival terms. A fresh game
// can legitimately leave the same player with his previous employer.
// Captured and checked against six starts by tools/startloon49.mjs.
export function voorLoonstap49(club=null){
 const data=read(new URL('./beginstanden/startloon49.json.gz',import.meta.url));
 assert.equal(createHash('sha256').update(data).digest('hex'),'4b2c1414854c98c8f659ea670d7a9a47df65615bdf4617c2169b010bef6f6dda');
 const {build,seed,w,roles}=JSON.parse(unpack(data));
 assert.equal(seed,23901);
 assert.equal(build,'89ad49fa3bbcb1b1e1bc88658f204da848032e97ff732567bbd15b23ecb17d6b');
 assert.ok(Object.hasOwn(roles,String(club)));
 for(const [keys,value] of roles[String(club)]){
  const k=keys.at(-1),o=keys.slice(0,-1).reduce((a,b)=>a[b],w);
  if(value===undefined)delete o[k];else o[k]=value;
 }
 if(club===null)assert.ok(w.unemployed20);else assert.equal(w.club,club);
 return w;
}
