import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

// Compare the optimised formatter to the original Dutch, UTC-based dates.
// The calendar belongs to the individual save and can start in July or August.
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
for(const file of ['world/game-worker.js','ui/game.js'])test('Kalender en contractdatums in '+file,async()=>{
 const {world_career:C,contract16}=await engine(file,file.startsWith('ui/')?'ui/month.js':null,
  code=>code+'\nexport {contract16};\n');
 let days=0,contracts=0;
 for(const year of [1,2,3,7,10,75,76,101])for(const aug16 of [false,true])for(const long16 of [false,true]){
  const w={year,aug16,long16,day:0};
  const end=long16?320:172;
  for(let day=0;day<=end;day++){
   const ref=new Date(Date.UTC(2025+year,aug16?7:6,5+day)).toLocaleDateString('nl-NL',{day:'numeric',month:'short',timeZone:'UTC'});
   assert.equal(C.dateLabel(w,day),ref);
   days++;
  }
  for(const years of [1,2,3,4]){
   const ref=new Date(Date.UTC(2025+year+years-1,years===1&&aug16?7:6,5+(years===1?end:172)));
   assert.equal(contract16(w,years),ref.toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}));
   contracts++;
  }
  assert.equal(C.dateLabel(w),aug16?'5 aug':'5 jul');
 }
 assert.equal(C.dateLabel({year:1},NaN),'–');
 console.log(file,days,'daglabels en',contracts,'contractdatums');
});
