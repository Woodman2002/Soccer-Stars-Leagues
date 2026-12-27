import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C}=await engine();
const a=C.createWorld(null,23901), b=structuredClone(a);
const diff=(a,b,key='')=>{
 if(a===b)return;
 if(a&&b&&typeof a==='object'&&typeof b==='object'){
  for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],key+'.'+k);
 } else console.log(key,String(a).slice(0,40),String(b).slice(0,40));
};
C.advance(a,{until:2,stop:false});
for(const day of [0,1,2])C.advance(b,{until:day,stop:false});
diff(a,b);
// With fewer worker calls, the *last update* in the manager archive is older.
// Verify every other property first. Then compare everything on the same day.
const view=structuredClone(a);
assert.equal(view.hall32.check+2,b.hall32.check);
view.hall32.check=b.hall32.check;
assert.equal(JSON.stringify(view)===JSON.stringify(b),true);
C.advance(a,{until:2,stop:false});C.advance(b,{until:2,stop:false});
console.log('op gelijke peildatum');
diff(a,b);
assert.equal(JSON.stringify(a)===JSON.stringify(b),true);
